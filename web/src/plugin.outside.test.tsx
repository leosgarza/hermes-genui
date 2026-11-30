// The board's render, as the Desktop host calls it: outside a chat (Mission Control, no sessionId) a tap opens a new
// chat with the message; inside a chat the tap goes to the composer exactly as before.
import { beforeEach, describe, expect, it, vi } from "vitest";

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
import { SENT_WORDS } from "./host/actions";

/** What the tag's render hands the board: the BlockActions value it provides. */
function boardActions(sessionId: string | undefined) {
  const ctx = {
    rest: vi.fn(async () => undefined),
    register: vi.fn((_c: unknown) => () => {}),
    setInterval: vi.fn(() => () => {}),
  };
  plugin.register(ctx as never);
  const tag = ctx.register.mock.calls
    .map((c) => c[0] as { id: string; data?: { render: (p: unknown) => { props: { value: Record<string, any> } } } })
    .find((c) => c.id === "hermes-genui-tag");
  if (!tag?.data) throw new Error("tag not registered");
  return tag.data.render({ attrs: { id: "3d728216" }, sessionId, streaming: false }).props.value;
}

function composer() {
  return {
    submit: vi.fn(() => true),
    insertText: vi.fn(async () => true),
    focus: vi.fn(),
    setDraft: vi.fn(async () => true),
  };
}

describe("the board outside a chat (no sessionId)", () => {
  beforeEach(() => {
    fakeHost.newChat = vi.fn();
    fakeHost.composer = composer();
  });

  it("a tap opens a new chat and drafts the message there, and submits nothing", async () => {
    const actions = boardActions(undefined);
    await expect(actions.send("Go deeper")).resolves.toBe("drafted");
    expect(fakeHost.newChat).toHaveBeenCalledTimes(1);
    expect(fakeHost.composer!.setDraft).toHaveBeenCalledWith("new", "Go deeper");
    expect(fakeHost.composer!.submit).not.toHaveBeenCalled();
  });

  it("fill opens a new chat and drafts the text there", async () => {
    boardActions(undefined).fill("Add Gion");
    await vi.waitFor(() => expect(fakeHost.composer!.setDraft).toHaveBeenCalledWith("new", "Add Gion"));
    expect(fakeHost.newChat).toHaveBeenCalledTimes(1);
  });

  it("a host without newChat says No chat here.", async () => {
    fakeHost.newChat = undefined;
    await expect(boardActions(undefined).send("Go deeper")).resolves.toBe("nowhere");
    expect(SENT_WORDS.nowhere).toBe("No chat here.");
    expect(fakeHost.composer!.setDraft).not.toHaveBeenCalled();
  });

  it("a command message stays draft-only", async () => {
    await expect(boardActions(undefined).send("/reset")).resolves.toBe("blocked");
    expect(fakeHost.composer!.submit).not.toHaveBeenCalled();
    expect(fakeHost.composer!.setDraft).toHaveBeenCalledWith("new", "/reset");
  });
});

describe("the board inside a chat (sessionId in scope)", () => {
  beforeEach(() => {
    fakeHost.newChat = vi.fn();
    fakeHost.composer = composer();
  });

  it("a short tap is submitted to the composer exactly as before, and opens no new chat", async () => {
    await expect(boardActions("s1").send("Plan day 2")).resolves.toBe("sent");
    expect(fakeHost.composer!.submit).toHaveBeenCalledWith(null, "Plan day 2");
    expect(fakeHost.newChat).not.toHaveBeenCalled();
    expect(fakeHost.composer!.setDraft).not.toHaveBeenCalled();
  });

  it("fill goes to the composer exactly as before", async () => {
    boardActions("s1").fill("Add Gion");
    await vi.waitFor(() => expect(fakeHost.composer!.insertText).toHaveBeenCalledWith(null, "Add Gion", { mode: "block" }));
    expect(fakeHost.newChat).not.toHaveBeenCalled();
  });

  it("the value carries the session scope and the block id as before", () => {
    const actions = boardActions("s1");
    expect(actions.sessionScope).toBe("s1");
    expect(actions.blockId).toBe("3d728216");
    expect(typeof actions.rest).toBe("function");
  });
});
