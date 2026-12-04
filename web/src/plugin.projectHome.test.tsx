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
// @ts-expect-error The generated desktop bundle is plain JavaScript with no declaration file.
import desktopBundle from "../../desktop/plugin.js";

const BOARD = "3d728216";
const PROJECT_ID = "PJ-20261024-002";
const RUN = "What's next for GOS.ai?";
const HOME_SESSION = "s-project-home";
const HOME_TITLE = "GOS.ai — home";

type MapMode = "valid" | "missing" | "broken" | "stale";

function mountBoard(
  wrapper: "page" | "transcript",
  mapMode: MapMode = "valid",
  projectId = PROJECT_ID,
  home: { name: string; desktop_project: string; home_session: string | null } = {
    name: "GOS.ai", desktop_project: "p_50f6b8bc", home_session: null,
  },
  failHomeWrite = false,
  implementation: typeof plugin = plugin,
) {
  const map = { ...home };
  const block = {
    type: "actions",
    items: [{ label: "What's next?", run: RUN, project_id: projectId }],
  };
  const ctx = {
    rest: vi.fn(async (path: string, init?: { method?: string; body?: unknown }) => {
      if (path === `/blocks/${BOARD}`) return { blocks: [block] };
      if (path === `/project-homes/${projectId}`) {
        if (mapMode === "missing") throw new Error("503: project-home map unavailable");
        if (mapMode === "broken") return { name: "GOS.ai", home_session: null };
        if (init?.method === "PUT") {
          if (failHomeWrite) throw new Error("503: project-home map write unavailable");
          const body = init.body as { home_session?: string };
          map.home_session = body.home_session ?? null;
          return { ...map };
        }
        if (mapMode === "stale") return { ...map, home_session: home.home_session };
        return { ...map };
      }
      throw new Error(`unexpected REST path: ${path}`);
    }),
    register: vi.fn((_c: unknown) => () => {}),
    setInterval: vi.fn(() => () => {}),
  };
  implementation.register(ctx as never);
  const tag = ctx.register.mock.calls
    .map((c) => c[0] as { id: string; data?: { render: (p: unknown) => unknown } })
    .find((c) => c.id === "hermes-genui-tag");
  if (!tag?.data) throw new Error("tag not registered");
  const directive = tag.data.render({ attrs: { id: BOARD }, sessionId: undefined, streaming: false }) as never;
  const content = wrapper === "transcript"
    ? <div data-slot="aui_thread-viewport">{directive}</div>
    : <div data-page="mission-control">{directive}</div>;
  return { ...render(content), ctx, map };
}

async function tap(): Promise<void> {
  fireEvent.click(await screen.findByRole("button", { name: "What's next?" }));
}

function setUpHost() {
  let opened = "";
  fakeHost.newChat = vi.fn();
  fakeHost.composer = {
    submit: vi.fn((sessionId: string | null, _text: string) => sessionId === opened && Boolean(opened)),
    setDraft: vi.fn(async (address: string, _text: string) => address === "new"),
    insertText: vi.fn(async () => true),
    focus: vi.fn(),
  };
  fakeHost.request = vi.fn(async (method: string, params?: Record<string, unknown>) => {
    if (method === "projects.project_sessions") return { project: {
      id: "p_50f6b8bc", sessionIds: [], previewSessions: [], repos: [],
    } };
    if (method === "projects.list") return { projects: [
      { id: "p_50f6b8bc", primary_path: "/Users/leocadiogarza/Projects/GOS-ai" },
    ] };
    if (method === "session.create") return { session_id: "runtime-project-home", stored_session_id: HOME_SESSION };
    if (method === "session.title") return { title: params?.title, pending: false };
    throw new Error(`unexpected gateway method: ${method} ${JSON.stringify(params)}`);
  });
  fakeHost.openSession = vi.fn(async (storedSessionId: string) => { opened = storedSessionId; });
  return { host: fakeHost };
}

describe("Mission Control project-home buttons", () => {
  beforeEach(() => { setUpHost(); });
  afterEach(cleanup);

  it("creates a titled home chat in the Desktop Project once, then reopens and reuses it", async () => {
    const { map, ctx } = mountBoard("page");

    await tap();
    await waitFor(() => expect(fakeHost.composer!.submit).toHaveBeenCalledWith(HOME_SESSION, RUN));
    expect(fakeHost.request).toHaveBeenCalledWith("session.create", expect.objectContaining({
      title: HOME_TITLE,
      source: "desktop",
      cwd: "/Users/leocadiogarza/Projects/GOS-ai",
      cwd_explicit: true,
      request_id: `mission-control-home-${PROJECT_ID}`,
    }));
    expect(fakeHost.request).toHaveBeenCalledWith("session.title", {
      session_id: "runtime-project-home",
      title: HOME_TITLE,
    });
    expect(fakeHost.request).not.toHaveBeenCalledWith("projects.set_active", expect.anything());
    expect(map.home_session).toBe(HOME_SESSION);
    expect(fakeHost.openSession).toHaveBeenCalledWith(HOME_SESSION, { awaitHydration: true });

    await tap();
    await waitFor(() => expect(fakeHost.composer!.submit).toHaveBeenCalledTimes(2));
    expect(fakeHost.openSession).toHaveBeenNthCalledWith(2, HOME_SESSION, { awaitHydration: true });
    expect(fakeHost.request).toHaveBeenCalledTimes(4); // project_sessions, projects.list, session.create, session.title; second click uses saved id
    expect(fakeHost.newChat).not.toHaveBeenCalled();
    const homeReads = ctx.rest.mock.calls.filter(([path]) => path === `/project-homes/${PROJECT_ID}`);
    expect(homeReads).toHaveLength(4); // lookup, write, read-back, then reuse on the second click
    expect(ctx.rest).toHaveBeenCalledWith(`/project-homes/${PROJECT_ID}`, {
      method: "PUT",
      body: { home_session: HOME_SESSION },
    });
  });

  it("runs project-home routing from the generated Desktop bundle", async () => {
    const { ctx, map } = mountBoard("page", "valid", PROJECT_ID, undefined, false, desktopBundle);

    await tap();
    await waitFor(() => expect(fakeHost.composer!.submit).toHaveBeenCalledWith(HOME_SESSION, RUN));

    expect(map.home_session).toBe(HOME_SESSION);
    expect(fakeHost.openSession).toHaveBeenCalledWith(HOME_SESSION, { awaitHydration: true });
    expect(fakeHost.newChat).not.toHaveBeenCalled();
    expect(ctx.rest).toHaveBeenCalledWith(`/project-homes/${PROJECT_ID}`, {
      method: "PUT",
      body: { home_session: HOME_SESSION },
    });
  });

  it("creates only one home when the owner taps twice before the first request finishes", async () => {
    const { ctx } = mountBoard("page");
    const button = await screen.findByRole("button", { name: "What's next?" });
    let openGeneration = 0;
    let opened = "";
    fakeHost.composer!.submit = vi.fn((sessionId: string | null) => sessionId === opened && Boolean(opened));
    fakeHost.openSession = vi.fn((storedSessionId: string) => {
      const generation = ++openGeneration;
      // Match the installed Desktop SDK: a later open supersedes and rejects the earlier open.
      return new Promise<void>((resolve, reject) => {
        queueMicrotask(() => {
          if (generation !== openGeneration) {
            reject(new Error("Session open was superseded by a newer selection."));
            return;
          }
          opened = storedSessionId;
          resolve();
        });
      });
    });

    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() => expect(fakeHost.composer!.submit).toHaveBeenCalledTimes(2));

    const request = fakeHost.request as unknown as { mock: { calls: [string, unknown?][] } };
    const creates = request.mock.calls.filter(([method]) => method === "session.create");
    expect(creates).toHaveLength(1);
    expect(fakeHost.composer!.submit).toHaveBeenNthCalledWith(1, HOME_SESSION, RUN);
    expect(fakeHost.composer!.submit).toHaveBeenNthCalledWith(2, HOME_SESSION, RUN);
    expect(ctx.rest.mock.calls.filter(([path, init]) => path === `/project-homes/${PROJECT_ID}` && init?.method === "PUT")).toHaveLength(1);
    expect(fakeHost.newChat).not.toHaveBeenCalled();
  });

  it("reuses an existing same-title chat only when the Desktop Project itself lists it", async () => {
    const existingHome = "existing-home-in-project";
    const wrongProjectHome = "same-title-chat-in-another-project";
    fakeHost.request = vi.fn(async (method: string, params?: Record<string, unknown>) => {
      if (method === "projects.project_sessions") return { project: {
        id: "p_50f6b8bc",
        sessionIds: [existingHome],
        previewSessions: [],
        repos: [{ id: "/Users/leocadiogarza/Projects/GOS-ai", groups: [{ sessions: [{ id: existingHome, title: HOME_TITLE }] }] }],
      } };
      if (method === "projects.get") return { project: { id: "p_50f6b8bc", primary_path: "/Users/leocadiogarza/Projects/GOS-ai" } };
      if (method === "session.list") return { sessions: [{ id: wrongProjectHome, title: HOME_TITLE }] };
      if (method === "session.create") throw new Error("an existing home in this project must be reused");
      throw new Error(`unexpected gateway method: ${method} ${JSON.stringify(params)}`);
    });
    const { ctx } = mountBoard("page");

    await tap();
    await waitFor(() => expect(fakeHost.composer!.submit).toHaveBeenCalledWith(existingHome, RUN));

    expect(fakeHost.request).toHaveBeenCalledWith("projects.project_sessions", { project_id: "p_50f6b8bc" });
    expect(fakeHost.request).not.toHaveBeenCalledWith("session.list", expect.anything());
    expect(fakeHost.request).not.toHaveBeenCalledWith("session.create", expect.anything());
    expect(ctx.rest).toHaveBeenCalledWith(`/project-homes/${PROJECT_ID}`, {
      method: "PUT",
      body: { home_session: existingHome },
    });
    expect(fakeHost.openSession).toHaveBeenCalledWith(existingHome, { awaitHydration: true });
  });

  it("persists a new home title and project workspace before mapping it, so a failed first send survives a backend restart", async () => {
    const durableSessions = new Map<string, { title: string; cwd: string }>();
    let liveSession: { title: string; cwd: string } | null = null;
    const request = vi.fn(async (method: string, params?: Record<string, unknown>) => {
      if (method === "projects.project_sessions") {
        const rows = [...durableSessions].filter(([, session]) => session.cwd === "/Users/leocadiogarza/Projects/GOS-ai");
        const sessions = rows.map(([id, session]) => ({ id, title: session.title }));
        return { project: {
          id: "p_50f6b8bc",
          sessionIds: rows.map(([id]) => id),
          previewSessions: sessions,
          repos: [{ id: "/Users/leocadiogarza/Projects/GOS-ai", groups: [{ sessions }] }],
        } };
      }
      if (method === "projects.list") return { projects: [
        { id: "p_50f6b8bc", primary_path: "/Users/leocadiogarza/Projects/GOS-ai" },
      ] };
      if (method === "session.create") {
        liveSession = { title: String(params?.title), cwd: String(params?.cwd) };
        return { session_id: "runtime-project-home", stored_session_id: HOME_SESSION };
      }
      if (method === "session.title") {
        if (!liveSession || params?.session_id !== "runtime-project-home") throw new Error("no live session to title");
        liveSession.title = String(params.title);
        durableSessions.set(HOME_SESSION, { ...liveSession });
        return { title: liveSession.title, pending: false };
      }
      throw new Error(`unexpected gateway method: ${method} ${JSON.stringify(params)}`);
    });
    fakeHost.request = request;
    fakeHost.composer!.submit = vi.fn(() => false);
    fakeHost.composer!.insertText = vi.fn(async () => false);
    const { map, ctx } = mountBoard("page");

    await tap();
    await waitFor(() => expect(request).toHaveBeenCalledWith("session.title", {
      session_id: "runtime-project-home",
      title: HOME_TITLE,
    }));
    const titleCallIndex = request.mock.calls.findIndex(([method]) => method === "session.title");
    const mapPutCallIndex = ctx.rest.mock.calls.findIndex(([path, init]) =>
      path === `/project-homes/${PROJECT_ID}` && init?.method === "PUT");
    expect(titleCallIndex).toBeGreaterThanOrEqual(0);
    expect(mapPutCallIndex).toBeGreaterThanOrEqual(0);
    expect(request.mock.invocationCallOrder[titleCallIndex]).toBeLessThan(
      ctx.rest.mock.invocationCallOrder[mapPutCallIndex],
    );
    await waitFor(() => expect(fakeHost.composer!.submit).toHaveBeenCalledWith(HOME_SESSION, RUN));

    expect(durableSessions.get(HOME_SESSION)).toEqual({
      title: HOME_TITLE,
      cwd: "/Users/leocadiogarza/Projects/GOS-ai",
    });
    expect(map.home_session).toBe(HOME_SESSION);
    expect(fakeHost.newChat).not.toHaveBeenCalled();

    // A backend restart drops the minted runtime draft but keeps the durable store.
    liveSession = null;
    const afterRestart = await fakeHost.request!("projects.project_sessions", { project_id: "p_50f6b8bc" }) as {
      project: { id: string; sessionIds: string[]; repos: Array<{ groups: Array<{ sessions: Array<{ id: string; title: string }> }> }> };
    };
    expect(afterRestart.project.id).toBe("p_50f6b8bc");
    expect(afterRestart.project.sessionIds).toContain(HOME_SESSION);
    expect(afterRestart.project.repos[0].groups[0].sessions).toContainEqual({ id: HOME_SESSION, title: HOME_TITLE });

    fakeHost.composer!.submit = vi.fn((sessionId: string | null) => sessionId === HOME_SESSION);
    await tap();
    await waitFor(() => expect(fakeHost.composer!.submit).toHaveBeenCalledWith(HOME_SESSION, RUN));
    expect(fakeHost.openSession).toHaveBeenLastCalledWith(HOME_SESSION, { awaitHydration: true });
    expect(request.mock.calls.filter(([method]) => method === "session.create")).toHaveLength(1);
    expect(fakeHost.newChat).not.toHaveBeenCalled();
  });

  it("does not open a project home unless its session mapping was saved", async () => {
    const { ctx, map } = mountBoard("page", "valid", PROJECT_ID, undefined, true);

    await tap();
    // A mapped project whose home cannot be saved says so; it never drops the text into an unfiled blank chat.
    expect((await screen.findByRole("status")).textContent).toContain("Send failed");

    expect(map.home_session).toBeNull();
    expect(fakeHost.openSession).not.toHaveBeenCalled();
    expect(fakeHost.composer!.submit).not.toHaveBeenCalled();
    expect(fakeHost.composer!.setDraft).not.toHaveBeenCalled();
    expect(fakeHost.newChat).not.toHaveBeenCalled();
    expect(ctx.rest.mock.calls.some(([, init]) => init?.method === "PUT")).toBe(true);
  });

  it("requires a read-back to confirm a newly saved home session", async () => {
    const { ctx, map } = mountBoard("page", "stale");

    await tap();
    expect((await screen.findByRole("status")).textContent).toContain("Send failed");

    expect(map.home_session).toBe(HOME_SESSION);
    expect(fakeHost.openSession).not.toHaveBeenCalled();
    expect(fakeHost.newChat).not.toHaveBeenCalled();
    expect(fakeHost.composer!.setDraft).not.toHaveBeenCalled();
    const mapCalls = ctx.rest.mock.calls.filter(([path]) => path === `/project-homes/${PROJECT_ID}`);
    expect(mapCalls.some(([, init]) => init?.method === "PUT")).toBe(true);
    expect(mapCalls.some(([, init]) => init?.method !== "PUT")).toBe(true);
  });

  it.each([
    ["source", "missing"], ["source", "broken"], ["built bundle", "missing"], ["built bundle", "broken"],
  ] as const)("a project button fails visibly, never an unfiled chat, when the project-home map is %s/%s", async (which, mode) => {
    mountBoard("page", mode, PROJECT_ID, undefined, false, which === "source" ? undefined : desktopBundle);
    await tap();
    expect((await screen.findByRole("status")).textContent).toContain("Send failed");
    expect(fakeHost.newChat).not.toHaveBeenCalled();
    expect(fakeHost.composer!.setDraft).not.toHaveBeenCalled();
    expect(fakeHost.composer!.submit).not.toHaveBeenCalled();
    expect(fakeHost.openSession).not.toHaveBeenCalled();
  });

  it("keeps in-chat buttons on the existing active composer path even when they carry a project id", async () => {
    const { map } = mountBoard("transcript");
    await tap();
    await waitFor(() => expect(fakeHost.composer!.submit).toHaveBeenCalledWith(null, RUN));
    expect(fakeHost.openSession).not.toHaveBeenCalled();
    expect(fakeHost.request).not.toHaveBeenCalled();
    expect(fakeHost.newChat).not.toHaveBeenCalled();
    expect(map.home_session).toBeNull();
  });

  it.each([
    ["PJ-20261118-003", "Cold Print Lab", "p_d0275783", "local-a010dba2207203ab5590ea9828cbe6e81fa573b687b9995d2664357b77d49a20"],
    ["PJ-20261201-001", "Home Printing", "p_f4dd7ecf", "local-9ce6b044e2ab8420c04d6faf4154e2e52f2a02ca19a216d31c5021edb2dc7fd7"],
  ] as const)("routes the non-tab project %s to its supplied home session", async (projectId, name, desktopProject, homeSession) => {
    const { ctx } = mountBoard("page", "valid", projectId, {
      name,
      desktop_project: desktopProject,
      home_session: homeSession,
    });

    await tap();
    await waitFor(() => expect(fakeHost.composer!.submit).toHaveBeenCalledWith(homeSession, RUN));
    expect(ctx.rest.mock.calls.some(([path]) => path === `/project-homes/${projectId}`)).toBe(true);
    expect(fakeHost.openSession).toHaveBeenCalledWith(homeSession, { awaitHydration: true });
    expect(fakeHost.request).not.toHaveBeenCalled();
    expect(fakeHost.newChat).not.toHaveBeenCalled();
  });
});
