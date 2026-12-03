// The board's render, as the Desktop host calls it: the tag's directive renders a BlockTag under the DOM the host draws
// the message in. A tap's route is decided by WHERE that board is drawn: inside a chat transcript the composer takes the
// text (as before); anywhere else (Mission Control) a tap opens a new chat with it. sessionId is NOT the signal: the host
// passes one on plugin pages too, and a composer then takes the text in a chat the board is not in (the live bug).
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fakeHost = vi.hoisted(() => ({
  newChat: undefined as undefined | (() => void),
  composer: undefined as undefined | Record<string, unknown>,
  request: undefined as undefined | ((method: string, params?: Record<string, unknown>) => Promise<unknown>),
  openSession: undefined as undefined | ((id: string) => Promise<void>),
}));

vi.mock("@hermes/plugin-sdk", () => ({
  host: fakeHost,
  TRANSCRIPT_DIRECTIVE_AREA: "transcript.directive",
  CHAT_EMPTY_AREA: "chat.empty",
}));

import plugin from "./plugin";

const BOARD = "3d728216";

/** Mounts the tag's directive output as the host does: a BlockTag for `blocks`, under `wrapper`'s DOM. */
function mountBoard(opts: {
  sessionId: string | undefined;
  wrapper: "transcript" | "assistant" | "page";
  blocks: unknown[];
  project?: unknown;
}) {
  const stored = { blocks: opts.blocks };
  const ctx = {
    rest: vi.fn(async (path: string) => path === `/blocks/${BOARD}` ? stored
      : path === "/project-homes/PJ-20261203-001" ? opts.project : undefined),
    register: vi.fn((_c: unknown) => () => {}),
    setInterval: vi.fn(() => () => {}),
  };
  plugin.register(ctx as never);
  const tag = ctx.register.mock.calls
    .map((c) => c[0] as { id: string; data?: { render: (p: unknown) => unknown } })
    .find((c) => c.id === "hermes-genui-tag");
  if (!tag?.data) throw new Error("tag not registered");
  const directive = tag.data.render({ attrs: { id: BOARD }, sessionId: opts.sessionId, streaming: false }) as never;
  const inner =
    opts.wrapper === "transcript" ? (
      <div data-slot="aui_thread-viewport">{directive}</div>
    ) : opts.wrapper === "assistant" ? (
      <div data-slot="aui_assistant-message-root">{directive}</div>
    ) : (
      <div data-page="mission-control">{directive}</div>
    );
  return render(inner);
}

/** A single button that sends `label` (run) as the user's message when tapped. */
async function tap(label: string): Promise<void> {
  fireEvent.click(await screen.findByRole("button", { name: label }));
}

const goDeeper = [{ type: "button", label: "Go deeper", run: "Go deeper" }];

function composer(insertResolves = true) {
  return {
    submit: vi.fn(() => false),
    insertText: vi.fn(async () => insertResolves),
    focus: vi.fn(),
    setDraft: vi.fn(async () => true),
  };
}

describe("select a sibling tab by key", () => {
  afterEach(cleanup);

  it("ignores a missing key and switches only the containing rail for button and row taps", async () => {
    fakeHost.newChat = vi.fn();
    fakeHost.composer = { ...composer(), submit: vi.fn(() => true) };
    mountBoard({ wrapper: "transcript", sessionId: "s-current", blocks: [
      { type: "tabs", style: "rail", tabs: [
        { key: "portfolio", label: "Portfolio", children: [
          { type: "button", label: "Missing tab", tab: "Loose questions" },
          { type: "list", items: [{ title: "Two loose ideas", tab: "loose" }] },
        ] },
        { key: "loose", label: "🔴 Loose questions", children: [
          { type: "actions", items: [{ label: "Back to Portfolio", tab: "portfolio" }] },
        ] },
      ] },
      { type: "tabs", tabs: [
        { key: "other", label: "Other", children: [{ type: "text", text: "Unrelated" }] },
        { key: "loose", label: "Other Loose", children: [{ type: "text", text: "Not this one" }] },
      ] },
    ] });
    await tap("Missing tab");
    expect(screen.getByRole("tab", { name: "Portfolio" }).getAttribute("aria-selected")).toBe("true");
    await tap("Two loose ideas");
    expect(screen.getByRole("tab", { name: /Loose questions/ }).getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: /Loose questions/ }));
    expect(screen.getByRole("tab", { name: "Other" }).getAttribute("aria-selected")).toBe("true");
    await tap("Back to Portfolio");
    expect(screen.getByRole("tab", { name: "Portfolio" }).getAttribute("aria-selected")).toBe("true");
    expect(fakeHost.composer!.submit).not.toHaveBeenCalled();
    expect(fakeHost.composer!.insertText).not.toHaveBeenCalled();
    expect(fakeHost.composer!.setDraft).not.toHaveBeenCalled();
    expect(fakeHost.newChat).not.toHaveBeenCalled();
  });
});

describe("explicit new-chat drafts", () => {
  beforeEach(() => {
    fakeHost.newChat = vi.fn();
    fakeHost.composer = { ...composer(), submit: vi.fn(() => true) };
  });
  afterEach(() => {
    fakeHost.request = undefined;
    fakeHost.openSession = undefined;
    cleanup();
  });

  it.each(["page", "transcript", "assistant"] as const)("opens an unfiled draft from %s without sending", async (wrapper) => {
    const text = "New idea for NEMO: ";
    fakeHost.openSession = vi.fn(async () => {});
    fakeHost.request = vi.fn(async (method: string) => {
      if (method === "projects.for_cwd") return { project: null, cwd: "/Users/preview", branch: "" };
      if (method === "session.create") return { session_id: "r-loose", stored_session_id: "s-loose" };
      throw new Error(method);
    });
    mountBoard({ wrapper, sessionId: "s-current", blocks: [{ type: "button", label: "New idea", draft: { text } }] });
    await tap("New idea");
    await waitFor(() => expect(fakeHost.composer!.setDraft).toHaveBeenCalledExactlyOnceWith("s-loose", text));
    expect(fakeHost.request).toHaveBeenNthCalledWith(1, "projects.for_cwd", { cwd: "~" });
    expect(fakeHost.request).toHaveBeenNthCalledWith(2, "session.create", {
      source: "desktop", cwd: "/Users/preview", cwd_explicit: true, request_id: expect.any(String),
    });
    expect(fakeHost.request).toHaveBeenCalledTimes(2);
    expect(fakeHost.openSession).toHaveBeenCalledExactlyOnceWith("s-loose", { awaitHydration: true });
    expect(fakeHost.newChat).not.toHaveBeenCalled();
    expect(fakeHost.composer!.submit).not.toHaveBeenCalled();
    expect(fakeHost.composer!.insertText).not.toHaveBeenCalled();
  });

  it.each(["page", "transcript"] as const)("allocates and drafts in a fresh project chat from %s", async (wrapper) => {
    const project = "PJ-20261203-001";
    const text = "Let's talk about idea: " + "A long title ".repeat(30);
    fakeHost.openSession = vi.fn(async () => {});
    fakeHost.request = vi.fn(async (method: string) => {
      if (method === "projects.list") return { projects: [{ id: "p_preview", primary_path: "/preview-project" }] };
      if (method === "session.create") return { session_id: "r-fresh", stored_session_id: "s-fresh" };
      if (method === "session.title") return { ok: true };
      throw new Error(method);
    });
    mountBoard({ wrapper, sessionId: "s-current", project: { name: "Preview", desktop_project: "p_preview", home_session: "s-home" },
      blocks: [{ type: "list", items: [{ title: "Talk about it", draft: { text, project } }] }] });
    await tap("Talk about it");
    await waitFor(() => expect(fakeHost.composer!.setDraft).toHaveBeenCalledExactlyOnceWith("s-fresh", text));
    expect(fakeHost.request).toHaveBeenCalledWith("session.create", {
      source: "desktop", cwd: "/preview-project", cwd_explicit: true, request_id: expect.any(String),
    });
    expect(fakeHost.openSession).toHaveBeenCalledExactlyOnceWith("s-fresh", { awaitHydration: true });
    expect(fakeHost.newChat).not.toHaveBeenCalled();
    expect(fakeHost.composer!.submit).not.toHaveBeenCalled();
    expect(fakeHost.composer!.insertText).not.toHaveBeenCalled();
  });

  it.each([
    { project: { id: "p_home" }, cwd: "/Users/preview", branch: "" },
    { project: null, cwd: "/Users/preview", branch: "main" },
    { project: null, cwd: "~", branch: "" },
  ])("does not allocate a supposedly unfiled chat if the home directory is unsafe (%o)", async (lookup) => {
    fakeHost.openSession = vi.fn(async () => {});
    fakeHost.request = vi.fn(async (method: string) => {
      if (method === "projects.for_cwd") return lookup;
      throw new Error(method);
    });
    mountBoard({ wrapper: "transcript", sessionId: "s-current", blocks: [
      { type: "button", label: "New idea", draft: { text: "New idea: " } },
    ] });
    await tap("New idea");
    await screen.findByText("Could not prepare that draft — nothing was sent.");
    expect(fakeHost.request).toHaveBeenCalledExactlyOnceWith("projects.for_cwd", { cwd: "~" });
    expect(fakeHost.newChat).not.toHaveBeenCalled();
    expect(fakeHost.openSession).not.toHaveBeenCalled();
    expect(fakeHost.composer!.setDraft).not.toHaveBeenCalled();
    expect(fakeHost.composer!.submit).not.toHaveBeenCalled();
  });

  it("fails closed on malformed routes or unavailable project mappings", async () => {
    fakeHost.request = vi.fn(async () => { throw new Error("must not call the host without a project map"); });
    fakeHost.openSession = vi.fn(async () => {});
    mountBoard({ wrapper: "transcript", sessionId: "s-current", blocks: [
      { type: "button", label: "Unsafe fallback", draft: null, run: "Send me" },
      { type: "actions", items: [{ label: "Unknown project", draft: { text: "Draft me ", project: "PJ-20261203-001" } }] },
    ] });
    await tap("Unknown project");
    await screen.findByText("Could not prepare that draft — nothing was sent.");
    expect(screen.queryByRole("button", { name: "Unsafe fallback" })).toBeNull();
    expect(fakeHost.request).not.toHaveBeenCalled();
    expect(fakeHost.openSession).not.toHaveBeenCalled();
    expect(fakeHost.newChat).not.toHaveBeenCalled();
    expect(fakeHost.composer!.setDraft).not.toHaveBeenCalled();
    expect(fakeHost.composer!.submit).not.toHaveBeenCalled();
  });
});

describe("a board on a plugin page (Mission Control), outside any chat transcript", () => {
  beforeEach(() => {
    fakeHost.newChat = vi.fn();
    fakeHost.composer = composer(true);
  });
  afterEach(cleanup);

  it("the live bug: a truthy sessionId and a composer that takes text still opens a new chat; the background composer is NOT called", async () => {
    mountBoard({ sessionId: "s-last-chat", wrapper: "page", blocks: goDeeper });
    await tap("Go deeper");
    await waitFor(() => expect(fakeHost.composer!.setDraft).toHaveBeenCalledWith("new", "Go deeper"));
    expect(fakeHost.newChat).toHaveBeenCalledTimes(1);
    expect(fakeHost.composer!.insertText).not.toHaveBeenCalled();
    expect(fakeHost.composer!.submit).not.toHaveBeenCalled();
  });

  it("no sessionId: a new chat with the message, and nothing is submitted", async () => {
    mountBoard({ sessionId: undefined, wrapper: "page", blocks: goDeeper });
    await tap("Go deeper");
    await waitFor(() => expect(fakeHost.composer!.setDraft).toHaveBeenCalledWith("new", "Go deeper"));
    expect(fakeHost.newChat).toHaveBeenCalledTimes(1);
    expect(fakeHost.composer!.submit).not.toHaveBeenCalled();
  });

  it("no newChat on the host: the tap reaches no composer at all", async () => {
    fakeHost.newChat = undefined;
    mountBoard({ sessionId: "s-last-chat", wrapper: "page", blocks: goDeeper });
    await tap("Go deeper");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(fakeHost.composer!.setDraft).not.toHaveBeenCalled();
    expect(fakeHost.composer!.insertText).not.toHaveBeenCalled();
    expect(fakeHost.composer!.submit).not.toHaveBeenCalled();
  });

});

describe("a board inside a chat transcript", () => {
  beforeEach(() => {
    fakeHost.newChat = vi.fn();
    fakeHost.composer = composer(true);
  });
  afterEach(cleanup);

  it("a tap inside a transcript viewport is submitted to the composer exactly as before, and opens no new chat", async () => {
    fakeHost.composer!.submit = vi.fn(() => true);
    mountBoard({ sessionId: "s1", wrapper: "transcript", blocks: goDeeper });
    await tap("Go deeper");
    await waitFor(() => expect(fakeHost.composer!.submit).toHaveBeenCalledWith(null, "Go deeper"));
    expect(fakeHost.newChat).not.toHaveBeenCalled();
    expect(fakeHost.composer!.setDraft).not.toHaveBeenCalled();
  });

  it("an assistant message root counts as inside a chat too, with no sessionId", async () => {
    fakeHost.composer!.submit = vi.fn(() => true);
    mountBoard({ sessionId: undefined, wrapper: "assistant", blocks: goDeeper });
    await tap("Go deeper");
    await waitFor(() => expect(fakeHost.composer!.submit).toHaveBeenCalledWith(null, "Go deeper"));
    expect(fakeHost.newChat).not.toHaveBeenCalled();
  });

  it("inside a chat a composer that refuses the text does not open a new chat (the in-chat answer stands)", async () => {
    fakeHost.composer!.submit = vi.fn(() => false);
    fakeHost.composer!.insertText = vi.fn(async () => false);
    mountBoard({ sessionId: "s1", wrapper: "transcript", blocks: goDeeper });
    await tap("Go deeper");
    await waitFor(() => expect(fakeHost.composer!.insertText).toHaveBeenCalled());
    expect(fakeHost.newChat).not.toHaveBeenCalled();
    expect(fakeHost.composer!.setDraft).not.toHaveBeenCalled();
  });
});
