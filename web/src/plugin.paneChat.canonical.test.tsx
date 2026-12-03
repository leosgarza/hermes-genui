// The pane chat buttons against a fake host that models the SIGNED APP's canonical gateway, measured on
// /Applications/Hermes.app (backend 90f5ed2c, sandbox sbx-mcfix, 2026-12-02):
//   • session.create answers like the canonical create (it IS a create + resume): the receipt carries a numeric
//     `revision`, and the renderer's fence adopts it — a later rename is sent fenced on expected_revision.
//   • a create whose `title` already exists resolves to the EXISTING session (gateway title-as-identity), so two
//     New chats titled in the same second would land in one chat unless the title is unique per click.
//   • session.title is rewritten client-side into session.mutate op=rename. With no revision adopted for the
//     session it THROWS "Session revision unavailable; reopen the session before editing metadata" before any
//     request goes out. Its receipt is the server's rename receipt — {ok:true, operation:"rename", ...} — not the
//     legacy {title, pending:false}.
//   • a canonical create persists the DB row at once, so openSession(stored) resolves; an unpersisted draft 404s.
//   • composer.submit and composer.insertText are address-routed: they refuse (false) until the opened chat's
//     composer is mounted, and mounting lands a beat AFTER openSession resolves.
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fakeHost = vi.hoisted(() => ({
  newChat: undefined as undefined | (() => void),
  composer: undefined as undefined | Record<string, unknown>,
  request: undefined as undefined | ((method: string, params?: Record<string, unknown>) => Promise<unknown>),
  openSession: undefined as undefined | ((storedSessionId: string, options?: Record<string, unknown>) => Promise<void>),
}));

vi.mock("@hermes/plugin-sdk", () => ({
  host: fakeHost,
  TRANSCRIPT_DIRECTIVE_AREA: "transcript.directive",
  CHAT_EMPTY_AREA: "chat.empty",
}));

import plugin from "./plugin";
import { projectHomeActions } from "./host/projectHomeActions";

const PROJECT_ID = "PJ-20261023-001";
const DESKTOP_PROJECT = "p_e082de3a";
const PRIMARY = "/Users/leocadiogarza/Projects/garzaos-mission-control";
const HOME_TITLE = "Mission Control — home";
const GO_DEEPER = "Let's dig into Mission Control: how is it going and what's next?";

const HOST_CREATE_OPTIONS = new Set(["request_id", "source", "cwd", "cwd_explicit", "model", "provider", "toolsets",
  "reasoning", "profile", "cols", "title", "hidden", "follow_profile_config", "service_tier"]);

type Stored = { storedId: string; title: string; revision: number; persisted: boolean };

/** The canonical gateway + the renderer's rename fence as one switchboard. `legacyReceipts: true` models the old
 *  dev-server answer (create without a revision); the default models the signed app exactly. */
function canonicalGateway(options: { legacyReceipts?: boolean; echoRenameTitle?: boolean } = {}) {
  const legacy = options.legacyReceipts === true;
  const echoTitle = options.echoRenameTitle !== false;
  const sessions = new Map<string, Stored>();
  const adoptedRevisions = new Map<string, number>(); // runtime id -> revision the RENDERER has adopted (the fence)
  let counter = 0;
  let mounted: string | null = null;                 // the stored chat whose composer the app has mounted
  const calls: string[] = [];
  const map: { home_session: string | null } = { home_session: null };

  const rest = vi.fn(async (path: string, init?: { method?: string; body?: unknown }) => {
    if (path === "/blocks/a1b2c3d4") return { blocks: [{ type: "actions", items: [
      { label: "Continue chat", run: "Open the Mission Control chat", project_id: PROJECT_ID, open: "home" },
      { label: "New chat", run: "Start a new Mission Control chat", project_id: PROJECT_ID, open: "new" },
      { label: "Mission Control 3", run: "Open the chat: Mission Control 3", open: "session", session: "s-seed" },
    ] }] };
    if (path === "/blocks/e5f6a7b8") return { blocks: [{ type: "actions", items: [
      { label: "Go deeper", run: GO_DEEPER, project_id: PROJECT_ID },
    ] }] };
    if (path === `/project-homes/${PROJECT_ID}`) {
      if (init?.method === "PUT") {
        const value = (init.body as { home_session: string }).home_session;
        if (map.home_session !== null && map.home_session !== value) throw new Error("409: different home");
        map.home_session = value;
        return { ok: true, home_session: value };
      }
      return { name: "Mission Control", desktop_project: DESKTOP_PROJECT, home_session: map.home_session };
    }
    throw new Error(`unexpected REST path: ${path}`);
  });

  const request = vi.fn(async (method: string, params?: Record<string, unknown>) => {
    calls.push(method);
    if (method === "projects.project_sessions") {
      const rows = [...sessions.values()].filter((s) => s.persisted);
      return { project: { id: DESKTOP_PROJECT, sessionIds: rows.map((s) => s.storedId),
        previewSessions: rows.map((s) => ({ id: s.storedId, title: s.title })), repos: [] } };
    }
    if (method === "projects.list") return { projects: [{ id: DESKTOP_PROJECT, primary_path: PRIMARY, folders: [] }] };
    if (method === "session.create") {
      const unsupported = Object.keys(params ?? {}).filter((k) => !HOST_CREATE_OPTIONS.has(k));
      if (unsupported.length) throw new Error(`Canonical gateway does not support explicit session options: ${unsupported.join(", ")}`);
      const title = String(params?.title ?? "");
      // Title-as-identity (gateway/session_local_title.resolve_titled_session): the name resolves to the latest
      // "<name> #N" continuation when one exists, else to the bare title.
      let row = title ? [...sessions.values()].reverse().find((s) => s.title === title || s.title.startsWith(title + " #")) : undefined;
      if (!row) {
        row = { storedId: `s-${++counter}`, title, revision: 1, persisted: true };
        sessions.set(row.storedId, row);
      }
      const runtimeId = `runtime-${row.storedId}`;
      if (!legacy) adoptedRevisions.set(runtimeId, row.revision); // the renderer adopts the receipt's revision
      return {
        session_id: runtimeId, stored_session_id: row.storedId, message_count: 0, messages: [], info: {},
        ...(!legacy ? { revision: row.revision, execution_generation: 0 } : {}),
      };
    }
    if (method === "session.title") {
      const runtimeId = String(params?.session_id ?? "");
      const title = String(params?.title ?? "");
      const revision = adoptedRevisions.get(runtimeId);
      if (revision === undefined) throw new Error("Session revision unavailable; reopen the session before editing metadata");
      const row = sessions.get(runtimeId.replace(/^runtime-/, ""));
      if (!row) throw new Error("404: {\"detail\":\"Not Found\"}");
      row.title = title;
      row.revision = revision + 1;
      adoptedRevisions.set(runtimeId, row.revision);
      return { ok: true, session_id: runtimeId, operation: "rename", revision: row.revision,
        ...(echoTitle ? { title } : {}) };
    }
    throw new Error(`unexpected gateway method: ${method}`);
  });

  let openToken = 0;
  const openSession = vi.fn(async (storedSessionId: string) => {
    calls.push("openSession");
    const row = sessions.get(storedSessionId);
    if (!row || !row.persisted) throw new Error("404: {\"detail\":\"Not Found\"}");
    // The measured race: openSession resolves while the target chat's composer is NOT yet mounted; the mount
    // lands a beat later (the first submit after a cross-page open found no mounted surface).
    const token = ++openToken;
    mounted = null;
    setTimeout(() => { if (token === openToken) mounted = storedSessionId; }, 30);
  });

  const gateway = { lastSubmitAcked: null as string | null };
  const submit = vi.fn((sessionId: string | null, _text: string) => {
    const ack = sessionId !== null && sessionId === mounted;
    if (ack) gateway.lastSubmitAcked = sessionId;
    return ack;
  });
  const insertText = vi.fn(async (sessionId: string | null) => sessionId !== null && sessionId === mounted);

  sessions.set("s-seed", { storedId: "s-seed", title: "Mission Control 3", revision: 4, persisted: true });
  return { rest, map, request, openSession, submit, insertText, sessions, calls, gateway, isMounted: () => mounted };
}

function mount(gw: ReturnType<typeof canonicalGateway>) {
  const ctx = { rest: gw.rest as never, register: vi.fn((_c: unknown) => () => {}), setInterval: vi.fn(() => () => {}) };
  plugin.register(ctx as never);
  const tag = ctx.register.mock.calls.map((c) => c[0] as { id: string; data?: { render: (p: unknown) => unknown } })
    .find((c) => c.id === "hermes-genui-tag");
  fakeHost.request = gw.request as never;
  fakeHost.openSession = gw.openSession as never;
  fakeHost.newChat = vi.fn();
  fakeHost.composer = { submit: gw.submit, insertText: gw.insertText, focus: vi.fn(), setDraft: vi.fn(async () => true) };
  const pane = tag!.data!.render({ attrs: { id: "a1b2c3d4" }, streaming: false }) as never;
  const strip = tag!.data!.render({ attrs: { id: "e5f6a7b8" }, streaming: false }) as never;
  return render(<div>{pane}{strip}</div>);
}

// Keep an actual fixed second: moving only an offset can cross a real second during waitFor.
const RealDate = Date;
const FIXED_TIME = new RealDate(2026, 11, 2, 11, 42, 7).getTime();
let clockOffset = 0;
beforeEach(() => {
  clockOffset = 0;
  class ShiftedDate extends RealDate {
    constructor(...args: unknown[]) { super(...(args.length ? args : [FIXED_TIME + clockOffset]) as []); }
    static now() { return FIXED_TIME + clockOffset; }
  }
  vi.stubGlobal("Date", ShiftedDate);
});
afterEach(() => { vi.unstubAllGlobals(); cleanup(); });

describe("pane chat buttons against the signed app's canonical gateway", () => {
  it("Continue creates the home once and reopens the same chat (fenced rename, ok receipt)", async () => {
    const gw = canonicalGateway();
    mount(gw);
    fireEvent.click(await screen.findByRole("button", { name: "Continue chat" }));
    await waitFor(() => expect(gw.map.home_session).toBeTruthy());
    const home = gw.map.home_session!;
    expect(gw.sessions.get(home)!.title).toBe(HOME_TITLE);
    expect(gw.calls.filter((c) => c === "session.create")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Continue chat" }));
    await waitFor(() => expect(gw.openSession).toHaveBeenCalledTimes(2));
    expect(gw.openSession).toHaveBeenNthCalledWith(2, home, { awaitHydration: true });
    expect(gw.calls.filter((c) => c === "session.create")).toHaveLength(1); // create-once, then reuse
    expect(fakeHost.newChat).not.toHaveBeenCalled();
    expect(gw.submit).not.toHaveBeenCalled(); // opening sends nothing
  });

  it("New chat twice in the same minute files TWO different chats", async () => {
    const gw = canonicalGateway();
    mount(gw);
    fireEvent.click(await screen.findByRole("button", { name: "New chat" }));
    await waitFor(() => expect(gw.openSession).toHaveBeenCalledTimes(1));
    const first = gw.openSession.mock.calls[0][0] as string;
    clockOffset = 1_000; // same minute, different second
    fireEvent.click(screen.getByRole("button", { name: "New chat" }));
    await waitFor(() => expect(gw.openSession).toHaveBeenCalledTimes(2));
    const second = gw.openSession.mock.calls[1][0] as string;
    expect(second).not.toBe(first);
    expect(gw.sessions.get(second)!.title).toMatch(/^Mission Control — chat /);
    expect(gw.sessions.get(first)!.title).toMatch(/^Mission Control — chat /);
    expect(gw.sessions.get(first)!.title).not.toBe(gw.sessions.get(second)!.title);
  });

  it("New chat after pane re-registration opens a fresh session in the same second", async () => {
    const gw = canonicalGateway();
    const firstMount = mount(gw);
    fireEvent.click(await screen.findByRole("button", { name: "New chat" }));
    await waitFor(() => expect(gw.openSession).toHaveBeenCalledTimes(1));
    const first = gw.openSession.mock.calls[0][0];
    const before = { ...gw.sessions.get(first) };
    firstMount.unmount();
    mount(gw);
    fireEvent.click(await screen.findByRole("button", { name: "New chat" }));
    await waitFor(() => expect(gw.openSession).toHaveBeenCalledTimes(2));
    expect(gw.openSession.mock.calls[1][0]).not.toBe(first);
    expect(gw.sessions.get(first)).toEqual(before);
  });

  const newTarget = { kind: "new", projectId: PROJECT_ID } as const;
  const actions = (gw: ReturnType<typeof canonicalGateway>) => projectHomeActions(gw, gw.rest);

  it("simultaneous New calls from independent panes open two fresh sessions", async () => {
    const gw = canonicalGateway();
    expect(await Promise.all([actions(gw).open(newTarget), actions(gw).open(newTarget)])).toEqual(["opened", "opened"]);
    expect(new Set(gw.openSession.mock.calls.map(([id]) => id)).size).toBe(2);
    expect(gw.request.mock.calls.filter(([method]) => method === "session.title")).toHaveLength(2);
  });

  it("repeated New calls in one second never reopen or rename the old continuation", async () => {
    const gw = canonicalGateway();
    const original = { storedId: "s-original", title: "Mission Control — chat Dec 2, 11:42:07 AM #2", revision: 9, persisted: true };
    gw.sessions.set(original.storedId, { ...original });
    const pane = actions(gw);
    for (let click = 0; click < 5; click += 1) expect(await pane.open(newTarget)).toBe("opened");
    const ids = gw.openSession.mock.calls.map(([id]) => id);
    expect(new Set(ids).size).toBe(5);
    expect(ids).not.toContain(original.storedId);
    expect(gw.sessions.get(original.storedId)).toEqual(original);
    const renames = gw.request.mock.calls.filter(([method]) => method === "session.title");
    expect(renames.map(([, params]) => params?.session_id)).toEqual(ids.map((id) => `runtime-${id}`));
  });

  it("a rename receipt that omits the title echo still counts as saved (canonical ok:true)", async () => {
    const gw = canonicalGateway({ echoRenameTitle: false });
    mount(gw);
    fireEvent.click(await screen.findByRole("button", { name: "Continue chat" }));
    await waitFor(() => expect(gw.openSession).toHaveBeenCalledTimes(1));
    expect(gw.map.home_session).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull(); // no complaint: opened, nothing to say
  });

  it("Go deeper lands in the home chat even though the composer mounts after openSession resolves", async () => {
    const gw = canonicalGateway();
    mount(gw);
    fireEvent.click(await screen.findByRole("button", { name: "Go deeper" }));
    await waitFor(() => expect(gw.map.home_session).toBeTruthy());
    const home = gw.map.home_session!;
    // The first submit finds no mounted surface (false, nothing admitted); the retry after the mount must land it.
    await waitFor(() => expect(gw.gateway.lastSubmitAcked).toBe(home), { timeout: 4000 });
    expect(gw.submit.mock.calls.some(([sid, text]) => sid === home && text === GO_DEEPER)).toBe(true);
    expect(screen.queryByRole("status")).toBeNull(); // a send the host acknowledged says nothing in the pane
  });

  it("a recent-chat button opens the saved chat without touching the gateway", async () => {
    const gw = canonicalGateway();
    mount(gw);
    fireEvent.click(await screen.findByRole("button", { name: "Mission Control 3" }));
    await waitFor(() => expect(gw.openSession).toHaveBeenCalledWith("s-seed", { awaitHydration: true }));
    expect(gw.calls.filter((c) => c.startsWith("session.") || c.startsWith("projects."))).toEqual([]);
  });

  it("when the backend never lets the fence adopt a revision, the tap fails visibly and files nothing", async () => {
    const gw = canonicalGateway({ legacyReceipts: true });
    mount(gw);
    fireEvent.click(await screen.findByRole("button", { name: "Continue chat" }));
    expect((await screen.findByRole("status")).textContent).toContain("Could not open that chat");
    expect(gw.map.home_session).toBeNull(); // nothing was PUT
  });
});
