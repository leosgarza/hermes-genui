import { actsBeforeTheModel } from "../core/fields";
import { newChatActions, type NewChatHost, type OpenResult, type OpenTarget, type Rest, type SendOptions, type SendResult } from "./actions";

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

async function persistCreatedHome(
  host: ProjectHomeHost,
  session: { runtimeId: string; storedId: string },
  title: string,
): Promise<boolean> {
  if (!host.request) return false;
  const result = record(await host.request("session.title", {
    session_id: session.runtimeId,
    title,
  }));
  return result?.title === title && result.pending !== true;
}

async function projectPrimaryPath(host: ProjectHomeHost, desktopProject: string): Promise<string | undefined> {
  const projectsResult = record(await host.request!("projects.list"));
  const projects = Array.isArray(projectsResult?.projects) ? projectsResult.projects : [];
  const project = projects.map(record).find((candidate) => candidate?.id === desktopProject) ?? null;
  const folders = Array.isArray(project?.folders) ? project.folders.map(record) : [];
  return nonEmpty(project?.primary_path) ??
    nonEmpty(folders.find((folder) => folder?.is_primary)?.path) ?? nonEmpty(folders[0]?.path);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function stamp(now = new Date()): string {
  const hour = now.getHours() % 12 || 12;
  return `${MONTHS[now.getMonth()]} ${now.getDate()}, ${hour}:${String(now.getMinutes()).padStart(2, "0")} ${now.getHours() < 12 ? "AM" : "PM"}`;
}

/** A brand-new chat filed under the project: created in the project's primary folder (which is what files a chat
 *  under a Desktop Project) and titled at once, so it is stored and can be opened by its saved id. */
async function createProjectChat(host: ProjectHomeHost, rest: Rest | undefined, projectId: string): Promise<string | null> {
  if (!PROJECT_ID.test(projectId) || !rest || !host.request) return null;
  const mapRow = parseProjectHome(await rest(`/project-homes/${encodeURIComponent(projectId)}`));
  if (!mapRow) return null;
  const primaryPath = await projectPrimaryPath(host, mapRow.desktop_project);
  if (!primaryPath) return null;
  const title = `${mapRow.name} — chat ${stamp()}`;
  const created = createdSession(await host.request("session.create", {
    title,
    source: "desktop",
    cwd: primaryPath,
    cwd_explicit: true,
    request_id: globalThis.crypto?.randomUUID?.() ?? `mission-control-new-${projectId}-${Date.now()}`,
  }));
  if (!created || !(await persistCreatedHome(host, created, title))) return null;
  return created.storedId;
}

/** The project's home chat id. `null` only when there is no usable project map to route by (the legacy new-chat route
 *  then stands). Once a project is mapped, any failure to create or save its home THROWS: a mapped project's button
 *  must never quietly land in an unfiled blank chat. */
async function resolveHomeSession(
  host: ProjectHomeHost,
  rest: Rest | undefined,
  projectId: string,
): Promise<string | null> {
  if (!PROJECT_ID.test(projectId) || !rest || !host.request) return null;
  let mapRow: ProjectHome | null;
  try {
    mapRow = parseProjectHome(await rest(`/project-homes/${encodeURIComponent(projectId)}`));
  } catch {
    return null;
  }
  if (!mapRow) return null;
  if (mapRow.home_session) return mapRow.home_session;

  const title = `${mapRow.name} — home`;
  const projectTree = await host.request("projects.project_sessions", { project_id: mapRow.desktop_project });
  const existingHome = projectSessionId(projectTree, title, mapRow.desktop_project);
  if (existingHome === undefined) throw new Error("project chat list unavailable");
  let storedId = existingHome;

  if (!storedId) {
    const primaryPath = await projectPrimaryPath(host, mapRow.desktop_project);
    if (!primaryPath) throw new Error("project has no folder");
    // Hermes Desktop's session.create takes no idempotency_key (the host refuses unknown create options); a stable
    // request_id is its replay guard, so a retry after a failed map write finds the same chat.
    const created = createdSession(await host.request("session.create", {
      title,
      source: "desktop",
      cwd: primaryPath,
      cwd_explicit: true,
      request_id: `mission-control-home-${projectId}`,
    }));
    if (!created || !(await persistCreatedHome(host, created, title))) throw new Error("home chat was not saved");
    storedId = created.storedId;
  }

  // A project chat is not a home until the authoritative map can resolve it for routing,
  // including Kanban creation hooks. Persist and read it back before opening the chat.
  await rest(`/project-homes/${encodeURIComponent(projectId)}`, {
    method: "PUT",
    body: { home_session: storedId },
  });
  const saved = parseProjectHome(await rest(`/project-homes/${encodeURIComponent(projectId)}`));
  // Do not open an unregistered home: its Kanban jobs could not be attributed reliably.
  if (saved?.home_session !== storedId) throw new Error("home chat link was not saved");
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
    // The address is no longer mounted; report that the message was not delivered.
  }
  return null;
}

/** Open the project's one home chat and submit this button's message there. Only an unusable map takes the old route. */
export function projectHomeActions(
  host: ProjectHomeHost | undefined,
  rest: Rest | undefined,
  { attempts, stepMs }: Options = {},
): { send(text: string, opts?: SendOptions): Promise<SendResult>; open(target: OpenTarget): Promise<OpenResult> } {
  let sendQueue: Promise<void> = Promise.resolve();
  const resolveHome = (projectId: string): Promise<string | null> => {
    if (!host) return Promise.resolve(null);
    return resolveHomeSession(host, rest, projectId);
  };

  return {
    send(text, opts) {
      const fallback = newChatActions(host, { attempts, stepMs });
      const projectId = nonEmpty(opts?.projectId);
      if (!host || !projectId || !host.openSession || !host.composer?.submit) return fallback.send(text);

      // Desktop's openSession supersedes any earlier open globally. Serialize the whole
      // open-and-submit, not just home resolution, so fast or cross-project taps cannot
      // reject one another and then accidentally create an unrelated new chat.
      const send = sendQueue.then(async () => {
        try {
          const storedId = await resolveHome(projectId);
          if (!storedId) return fallback.send(text); // absent/broken map keeps the established behavior
          return (await submitToHome(host, storedId, text)) ?? "failed";
        } catch {
          // A mapped home that cannot be created, saved or opened must never fall through to a new chat.
          return "failed";
        }
      });
      sendQueue = send.then(() => undefined, () => undefined);
      return send;
    },
    /** Open a chat without sending anything: the project's home (made on first use), a new chat filed under the
     *  project, or one saved chat. Shares the send queue — Desktop's openSession supersedes an earlier open. */
    open(target) {
      if (!host || !host.openSession) return Promise.resolve("nowhere");
      const open = sendQueue.then(async (): Promise<OpenResult> => {
        try {
          const storedId = target.kind === "session" ? nonEmpty(target.session)
            : target.kind === "home" ? await resolveHome(target.projectId)
            : await createProjectChat(host, rest, target.projectId);
          if (!storedId) return "failed";
          await host.openSession!(storedId, { awaitHydration: true });
          return "opened";
        } catch {
          return "failed";
        }
      });
      sendQueue = open.then(() => undefined, () => undefined);
      return open;
    },
  };
}