// The board's render, as the Desktop host calls it: the tag's directive renders a BlockTag under the DOM the host draws
// the message in. A tap's route is decided by WHERE that board is drawn: inside a chat transcript the composer takes the
// text (as before); anywhere else (Mission Control) a tap opens a new chat with it. sessionId is NOT the signal: the host
// passes one on plugin pages too, and a composer then takes the text in a chat the board is not in (the live bug).
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fakeHost = vi.hoisted(() => ({
  newChat: undefined as undefined | (() => void),
  composer: undefined as undefined | Record<string, unknown>,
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
}) {
  const stored = { blocks: opts.blocks };
  const ctx = {
    rest: vi.fn(async (path: string) => (path === `/blocks/${BOARD}` ? stored : undefined)),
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

  it("a tap inside a transcript viewport is submitted to the composer of the board's own chat (upstream #104), and opens no new chat", async () => {
    fakeHost.composer!.submit = vi.fn(() => true);
    mountBoard({ sessionId: "s1", wrapper: "transcript", blocks: goDeeper });
    await tap("Go deeper");
    await waitFor(() => expect(fakeHost.composer!.submit).toHaveBeenCalledWith("s1", "Go deeper"));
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
