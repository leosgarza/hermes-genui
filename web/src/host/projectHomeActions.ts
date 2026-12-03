import type { Draft } from "../blocks/actions/explicit";
import { actsBeforeTheModel } from "../core/fields";
import { type DraftResult, NEW_CHAT_ATTEMPTS, NEW_CHAT_STEP_MS, newChatActions, type NewChatHost, type OpenResult, type OpenTarget, type Rest, type SendOptions, type SendResult } from "./actions";

type ProjectHomeHost = NewChatHost & {
  composer?: {
    setDraft?: (address: string, text: string) => boolean | Promise<boolean>;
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
  if (!result) return false;
  // The signed app rewrites session.title into the canonical session.mutate op=rename; its receipt is the
  // server's rename receipt (ok:true, the new revision, and the stored title — measured on 90f5ed2c). The
  // ok flag is the commit witness; an echoed title must be the one we asked for.
  if (result.ok === true) return result.title === undefined || result.title === title;
  return result.title === title && result.pending !== true; // the pre-canonical answer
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
  const minute = String(now.getMinutes()).padStart(2, "0");
  const second = String(now.getSeconds()).padStart(2, "0");
  return `${MONTHS[now.getMonth()]} ${now.getDate()}, ${hour}:${minute}:${second} ${now.getHours() < 12 ? "AM" : "PM"}`;
}

/** A bare home is not a Desktop workspace. Unlike newChat(), this does not inherit the entered project. */
async function createUnfiledChat(host: ProjectHomeHost): Promise<string | null> {
  const place = record(await host.request!("projects.for_cwd", { cwd: "~" }));
  const home = nonEmpty(place?.cwd);
  if (place?.project !== null || place.branch !== "" || !home?.startsWith("/")) return null;
  const nonce = globalThis.crypto?.randomUUID?.();
  if (!nonce) return null;
  const created = createdSession(await host.request!("session.create", {
    source: "desktop", cwd: home, cwd_explicit: true, request_id: nonce,
  }));
  return created?.storedId ?? null;
}

/** Allocate in the project's primary folder, then title and open the newly allocated chat. */
async function createProjectChat(
  host: ProjectHomeHost,
  rest: Rest | undefined,
  projectId: string,
): Promise<string | null> {
  if (!PROJECT_ID.test(projectId) || !rest || !host.request) return null;
  const mapRow = parseProjectHome(await rest(`/project-homes/${encodeURIComponent(projectId)}`));
  if (!mapRow) return null;
  const primaryPath = await projectPrimaryPath(host, mapRow.desktop_project);
  if (!primaryPath) return null;
  const nonce = globalThis.crypto?.randomUUID?.();
  if (!nonce) return null; // Never fall back to a clock-based id, even across renderer resets.
  const title = `${mapRow.name} — chat ${stamp()} · ${nonce}`;
  // A title on canonical create means "resume by title or create" (including #N continuations).
  // Allocate by a fresh request ID alone so the rename can only target this click's new session.
  const created = createdSession(await host.request("session.create", {
    source: "desktop",
    cwd: primaryPath,
    cwd_explicit: true,
    request_id: nonce,
  }));
  return created && await persistCreatedHome(host, created, title) ? created.storedId : null;
}

/** The project's home chat id. A project-tagged action ALWAYS resolves to a home or THROWS: if the project map cannot
 *  be read or validated, or the home cannot be created or saved, the button reports a failure. It must never quietly
 *  land in an unfiled blank chat (that was the reported defect). */
async function resolveHomeSession(
  host: ProjectHomeHost,
  rest: Rest | undefined,
  projectId: string,
): Promise<string> {
  if (!PROJECT_ID.test(projectId) || !rest || !host.request) throw new Error("project map unavailable");
  const mapRow = parseProjectHome(await rest(`/project-homes/${encodeURIComponent(projectId)}`));
  if (!mapRow) throw new Error("project map unusable");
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
  { attempts, stepMs }: Required<Options>,
): Promise<SendResult | null> {
  if (!host.openSession || !host.composer?.submit) return null;
  await host.openSession(storedId, { awaitHydration: true });
  // The opened chat's composer mounts a beat AFTER openSession resolves (measured on the signed app), so the
  // first as-if-typed Enter can find no mounted surface and is refused — nothing was admitted. Retry the same
  // way the new-chat draft loop does, and only fall back to the draft once the submits are spent.
  if (!actsBeforeTheModel(text)) {
    for (let attempt = 1; ; attempt += 1) {
      let ack = false;
      try {
        ack = host.composer.submit(storedId, text);
      } catch {
        break; // the submit call died: fall back to the draft
      }
      if (ack) return "sent";
      if (attempt >= attempts) break;
      await new Promise((resolve) => setTimeout(resolve, stepMs));
    }
  }

  try {
    for (let attempt = 1; ; attempt += 1) {
      if (await host.composer.insertText?.(storedId, text, { mode: "block" })) {
        try {
          host.composer.focus?.(storedId);
        } catch {
          // The draft was acknowledged; a missed focus does not undo it.
        }
        return actsBeforeTheModel(text) ? "blocked" : "drafted";
      }
      if (attempt >= attempts) break;
      await new Promise((resolve) => setTimeout(resolve, stepMs));
    }
  } catch {
    // The address is no longer mounted; report that the message was not delivered.
  }
  return null;
}

/** Open the project's one home chat and submit this button's message there. Only untagged (non-project) sends and hosts without session support take the old route. */
export function projectHomeActions(
  host: ProjectHomeHost | undefined,
  rest: Rest | undefined,
  { attempts, stepMs }: Options = {},
): { send(text: string, opts?: SendOptions): Promise<SendResult>; open(target: OpenTarget): Promise<OpenResult>; draft(target: Draft): Promise<DraftResult> } {
  let sendQueue: Promise<void> = Promise.resolve();
  const retry: Required<Options> = { attempts: attempts ?? NEW_CHAT_ATTEMPTS, stepMs: stepMs ?? NEW_CHAT_STEP_MS };

  const resolveHome = (projectId: string): Promise<string> => {
    if (!host) return Promise.reject(new Error("no host"));
    return resolveHomeSession(host, rest, projectId);
  };

  return {
    draft({ text, project }) {
      if (!host?.composer?.setDraft || !host.openSession || !host.request) return Promise.resolve("nowhere");
      const pending = sendQueue.then(async (): Promise<DraftResult> => {
        try {
          const storedId = project ? await createProjectChat(host, rest, project) : await createUnfiledChat(host);
          if (!storedId) return "failed";
          await host.openSession!(storedId, { awaitHydration: true });
          for (let attempt = 1; ; attempt += 1) {
            if (await host.composer?.setDraft?.(storedId, text) === true) return "drafted";
            if (attempt >= retry.attempts) return "failed";
            await new Promise((resolve) => setTimeout(resolve, retry.stepMs));
          }
        } catch {
          return "failed";
        }
      });
      sendQueue = pending.then(() => undefined, () => undefined);
      return pending;
    },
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
          return (await submitToHome(host, storedId, text, retry)) ?? "failed";
        } catch {
          // A project home that cannot be read, created, saved or opened must never fall through to a new chat.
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
