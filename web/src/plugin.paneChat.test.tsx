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
const HOME = "s-home";
const RECENT = "s-recent-1";

// The options Hermes Desktop's real session.create accepts (apps/desktop/src/api/canonical-protocol.ts prepareCreate).
// Anything else makes the real host throw — the fake used to accept everything, which hid idempotency_key.
const HOST_CREATE_OPTIONS = new Set(["request_id", "source", "cwd", "model", "provider", "toolsets", "reasoning", "profile",
  "cols", "title", "hidden", "follow_profile_config", "service_tier", "cwd_explicit"]);

function mount(wrapper: "page" | "transcript", implementation: typeof plugin = plugin, homeSession: string | null = null) {
  const map = { name: "GOS.ai", desktop_project: "p_50f6b8bc", home_session: homeSession };
  const block = { type: "actions", items: [
    { label: "Continue chat", run: "Open the GOS.ai chat", project_id: PROJECT_ID, open: "home" },
    { label: "New chat", run: "Start a new GOS.ai chat", project_id: PROJECT_ID, open: "new" },
    { label: "Compare bot usage", run: "Open the chat Compare bot usage", open: "session", session: RECENT },
  ] };
  const ctx = {
    rest: vi.fn(async (path: string, init?: { method?: string; body?: unknown }) => {
      if (path === `/blocks/${BOARD}`) return { blocks: [block] };
      if (path === `/project-homes/${PROJECT_ID}`) {
        if (init?.method === "PUT") { map.home_session = (init.body as { home_session: string }).home_session; return { ok: true }; }
        return { ...map };
      }
      throw new Error(`unexpected REST path: ${path}`);
    }),
    register: vi.fn((_c: unknown) => () => {}),
    setInterval: vi.fn(() => () => {}),
  };
  implementation.register(ctx as never);
  const tag = ctx.register.mock.calls.map((c) => c[0] as { id: string; data?: { render: (p: unknown) => unknown } })
    .find((c) => c.id === "hermes-genui-tag");
  const directive = tag!.data!.render({ attrs: { id: BOARD }, sessionId: undefined, streaming: false }) as never;
  const content = wrapper === "transcript" ? <div data-slot="aui_thread-viewport">{directive}</div> : <div>{directive}</div>;
  return { ...render(content), ctx, map };
}

const created: string[] = [];

beforeEach(() => {
  created.length = 0;
  fakeHost.newChat = vi.fn();
  fakeHost.composer = { submit: vi.fn(() => true), setDraft: vi.fn(async () => true), insertText: vi.fn(async () => true), focus: vi.fn() };
  fakeHost.request = vi.fn(async (method: string, params?: Record<string, unknown>) => {
    if (method === "projects.project_sessions") return { project: { id: "p_50f6b8bc", sessionIds: [], previewSessions: [], repos: [] } };
    if (method === "projects.list") return { projects: [{ id: "p_50f6b8bc", primary_path: "/Users/leocadiogarza/Projects/GOS-ai" }] };
    if (method === "session.create") {
      const unsupported = Object.keys(params ?? {}).filter((k) => !HOST_CREATE_OPTIONS.has(k));
      if (unsupported.length) throw new Error(`Canonical gateway does not support explicit session options: ${unsupported.join(", ")}`);
      const id = created.length ? `s-new-${created.length}` : HOME;
      created.push(id);
      return { session_id: `runtime-${id}`, stored_session_id: id };
    }
    if (method === "session.title") return { title: params?.title, pending: false };
    throw new Error(`unexpected gateway method: ${method}`);
  });
  fakeHost.openSession = vi.fn(async () => {});
});
afterEach(cleanup);

describe.each([["source", plugin], ["built bundle", desktopBundle]] as const)("pane chat buttons (%s)", (_name, impl) => {
  it("Continue creates the home once (only options the real host accepts), then reopens the same chat", async () => {
    const { map } = mount("page", impl as typeof plugin);
    fireEvent.click(await screen.findByRole("button", { name: "Continue chat" }));
    await waitFor(() => expect(fakeHost.openSession).toHaveBeenCalledWith(HOME, { awaitHydration: true }));
    expect(map.home_session).toBe(HOME);
    fireEvent.click(screen.getByRole("button", { name: "Continue chat" }));
    await waitFor(() => expect(fakeHost.openSession).toHaveBeenCalledTimes(2));
    expect(fakeHost.openSession).toHaveBeenNthCalledWith(2, HOME, { awaitHydration: true });
    expect(created).toEqual([HOME]); // one creation, two opens
    expect(fakeHost.composer!.submit).not.toHaveBeenCalled(); // nothing is sent
    expect(fakeHost.newChat).not.toHaveBeenCalled();
  });

  it("Continue opens an existing home without creating anything", async () => {
    mount("page", impl as typeof plugin, "s-existing");
    fireEvent.click(await screen.findByRole("button", { name: "Continue chat" }));
    await waitFor(() => expect(fakeHost.openSession).toHaveBeenCalledWith("s-existing", { awaitHydration: true }));
    expect(fakeHost.request).not.toHaveBeenCalled();
  });

  it("New chat creates a fresh titled chat in the project folder, every time", async () => {
    mount("page", impl as typeof plugin, "s-existing");
    fireEvent.click(await screen.findByRole("button", { name: "New chat" }));
    await waitFor(() => expect(fakeHost.openSession).toHaveBeenCalledWith(HOME, { awaitHydration: true }));
    fireEvent.click(screen.getByRole("button", { name: "New chat" }));
    await waitFor(() => expect(fakeHost.openSession).toHaveBeenCalledTimes(2));
    expect(created).toHaveLength(2);
    const calls = (fakeHost.request as ReturnType<typeof vi.fn>).mock.calls.filter(([m]) => m === "session.create");
    expect(calls[0][1]).toMatchObject({ cwd: "/Users/leocadiogarza/Projects/GOS-ai", cwd_explicit: true });
    // New allocates without a title (canonical titled create can resume an old chat), then names the new row.
    expect(calls.every(([, params]) => params.title === undefined)).toBe(true);
    const titles = (fakeHost.request as ReturnType<typeof vi.fn>).mock.calls.filter(([m]) => m === "session.title")
      .map(([, params]) => params.title);
    expect(titles).toHaveLength(2);
    expect(titles.every((title) => /^GOS\.ai — chat /.test(title))).toBe(true);
    expect(new Set(titles).size).toBe(2);
    expect(calls[0][1].request_id).not.toEqual(calls[1][1].request_id);
  });

  it("a recent-chat button opens that saved chat without a project lookup", async () => {
    mount("page", impl as typeof plugin);
    fireEvent.click(await screen.findByRole("button", { name: "Compare bot usage" }));
    await waitFor(() => expect(fakeHost.openSession).toHaveBeenCalledWith(RECENT, { awaitHydration: true }));
    expect(fakeHost.request).not.toHaveBeenCalled();
  });

  it("says so, and changes nothing, when the chat cannot be opened", async () => {
    fakeHost.openSession = vi.fn(async () => { throw new Error("gone"); });
    mount("page", impl as typeof plugin);
    fireEvent.click(await screen.findByRole("button", { name: "Compare bot usage" }));
    expect((await screen.findByRole("status")).textContent).toContain("Could not open that chat");
    expect(fakeHost.newChat).not.toHaveBeenCalled();
  });

  it("works the same from a board drawn inside a chat transcript", async () => {
    mount("transcript", impl as typeof plugin, "s-existing");
    fireEvent.click(await screen.findByRole("button", { name: "Continue chat" }));
    await waitFor(() => expect(fakeHost.openSession).toHaveBeenCalledWith("s-existing", { awaitHydration: true }));
  });
});
