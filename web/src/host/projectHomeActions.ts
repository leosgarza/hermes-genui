import { actsBeforeTheModel } from "../core/fields";
import { newChatActions, type NewChatHost, type Rest, type SendOptions, type SendResult } from "./actions";

type ProjectHomeHost = NewChatHost & {
  composer?: NewChatHost["composer"] & {
    insertText?: (sessionId: string | null, text: string, options?: { mode?: "block" | "inline" | "prefix" }) => Promise<boolean>;
    submit?: (sessionId: string | null, text: string) => boolean;
    focus?: (sessionId: string | null) => void;
  };
  request?: (method: string, params?: Record<string, unknown>) => Promise<unknown>;
  openSession?: (storedSessionId: string, options?: { awaitHydration?: boolean }) => Promise<void>;
};

type ProjectHome = { name: string; desktop_project: string; home_session: string | null };
type Options = { attempts?: number; stepMs?: number };

const PROJECT_ID = /^PJ-\d{8}-\d{3}$/;

function record(value: unknown): Record<string, any> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, any> : null;
}

function nonEmpty(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function parseProjectHome(value: unknown): ProjectHome | null {
  const row = record(value);
  const name = nonEmpty(row?.name);
  const desktopProject = nonEmpty(row?.desktop_project);
  const homeSession = row?.home_session;
  if (!name || !desktopProject?.startsWith("p_") ||
      !(homeSession === null || (typeof homeSession === "string" && nonEmpty(homeSession)))) return null;
  return { name, desktop_project: desktopProject, home_session: homeSession === null ? null : nonEmpty(homeSession)! };
}

function projectSessionId(value: unknown, title: string, desktopProject: string): string | null | undefined {
  const project = record(record(value)?.project);
  const sessionIds = project?.sessionIds;
  if (project?.id !== desktopProject || !Array.isArray(sessionIds)) return undefined;
  const owned = new Set(sessionIds.filter((id): id is string => typeof id === "string" && Boolean(id)));
  const sessions: Record<string, any>[] = [];
  const collect = (rows: unknown) => {
    if (Array.isArray(rows)) {
      for (const row of rows) {
        const parsed = record(row);
        if (parsed) sessions.push(parsed);
      }
    }
  };
  collect(project.previewSessions);
  if (Array.isArray(project.repos)) {
    for (const repo of project.repos) {
      const groups = record(repo)?.groups;
      if (Array.isArray(groups)) {
        for (const group of groups) collect(record(group)?.sessions);
      }
    }
  }
  const matches = [...new Set(sessions
    .filter((session) => session.title === title && typeof session.id === "string" && owned.has(session.id))
    .map((session) => session.id as string))];
  if (matches.length > 1) return undefined;
  return matches[0] ?? null;
}

function createdSession(value: unknown): { runtimeId: string; storedId: string } | null {
  const row = record(value);
  const runtimeId = nonEmpty(row?.session_id);
  const storedId = nonEmpty(row?.stored_session_id);
  return runtimeId && storedId ? { runtimeId, storedId } : null;
}

async function resolveHomeSession(
  host: ProjectHomeHost,
  rest: Rest | undefined,
  projectId: string,
): Promise<string | null> {
  if (!PROJECT_ID.test(projectId) || !rest || !host.request) return null;
  const mapRow = parseProjectHome(await rest(`/project-homes/${encodeURIComponent(projectId)}`));
  if (!mapRow) return null;
  if (mapRow.home_session) return mapRow.home_session;

  const title = `${mapRow.name} — home`;
  const projectTree = await host.request("projects.project_sessions", { project_id: mapRow.desktop_project });
  const existingHome = projectSessionId(projectTree, title, mapRow.desktop_project);
  if (existingHome === undefined) return null;
  let storedId = existingHome;

  if (!storedId) {
    const projectsResult = record(await host.request("projects.list"));
    const projects = Array.isArray(projectsResult?.projects) ? projectsResult.projects : [];
    const project = projects.map(record).find((candidate) => candidate?.id === mapRow.desktop_project) ?? null;
    const folders = Array.isArray(project?.folders) ? project.folders.map(record) : [];
    const primaryPath = nonEmpty(project?.primary_path) ??
      nonEmpty(folders.find((folder) => folder?.is_primary)?.path) ?? nonEmpty(folders[0]?.path);
    if (!primaryPath) return null;
    const created = createdSession(await host.request("session.create", {
      title,
      source: "desktop",
      cwd: primaryPath,
      cwd_explicit: true,
      idempotency_key: `mission-control-home:${projectId}`,
    }));
    if (!created) return null;
    storedId = created.storedId;
  }

  // A project chat is not a home until the authoritative map can resolve it for routing,
  // including Kanban creation hooks. Persist and read it back before opening the chat.
  try {
    await rest(`/project-homes/${encodeURIComponent(projectId)}`, {
      method: "PUT",
      body: { home_session: storedId },
    });
    const saved = parseProjectHome(await rest(`/project-homes/${encodeURIComponent(projectId)}`));
    if (saved?.home_session !== storedId) return null;
  } catch {
    // Do not open an unregistered home: its Kanban jobs could not be attributed reliably.
    return null;
  }
  return storedId;
}

async function submitToHome(
  host: ProjectHomeHost,
  storedId: string,
  text: string,
): Promise<SendResult | null> {
  if (!host.openSession || !host.composer?.submit) return null;
  await host.openSession(storedId, { awaitHydration: true });
  if (!actsBeforeTheModel(text) && host.composer.submit(storedId, text)) return "sent";

  try {
    if (await host.composer.insertText?.(storedId, text, { mode: "block" })) {
      try {
        host.composer.focus?.(storedId);
      } catch {
        // The draft was acknowledged; a missed focus does not undo it.
      }
      return actsBeforeTheModel(text) ? "blocked" : "drafted";
    }
  } catch {
    // The address is no longer mounted; legacy fallback below preserves the old behavior.
  }
  return null;
}

/** Open the project's one home chat and submit this button's message there; failures retain the old new-chat route. */
export function projectHomeActions(
  host: ProjectHomeHost | undefined,
  rest: Rest | undefined,
  { attempts, stepMs }: Options = {},
): Pick<{ send(text: string, opts?: SendOptions): Promise<SendResult> }, "send"> {
  const pendingHomes = new Map<string, Promise<string | null>>();
  const resolveHome = (projectId: string): Promise<string | null> => {
    if (!host) return Promise.resolve(null);
    const pending = pendingHomes.get(projectId);
    if (pending) return pending;
    const resolution = resolveHomeSession(host, rest, projectId).catch(() => null);
    pendingHomes.set(projectId, resolution);
    void resolution.then(() => {
      if (pendingHomes.get(projectId) === resolution) pendingHomes.delete(projectId);
    });
    return resolution;
  };

  return {
    async send(text, opts) {
      const fallback = newChatActions(host, { attempts, stepMs });
      const projectId = nonEmpty(opts?.projectId);
      if (!host || !projectId || !host.openSession || !host.composer?.submit) return fallback.send(text);
      try {
        const storedId = await resolveHome(projectId);
        if (storedId) {
          const result = await submitToHome(host, storedId, text);
          if (result) return result;
        }
      } catch {
        // Missing/broken map, stale Desktop API, or a failed open all take the established safe path.
      }
      return fallback.send(text);
    },
  };
}