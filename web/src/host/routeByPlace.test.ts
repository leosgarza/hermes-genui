import { describe, expect, it, vi } from "vitest";
import { type Actions, newChatActions, routeByPlace } from "./actions";

/** An in-chat route and an outside route, each recording what it was asked. */
function routes() {
  const inChat = {
    send: vi.fn(async () => "sent" as const),
    fill: vi.fn(),
  };
  const outside = {
    send: vi.fn(async () => "drafted" as const),
    fill: vi.fn(),
  };
  const actions: Actions = { send: inChat.send, fill: inChat.fill, outside, rest: undefined };
  return { inChat, outside, actions };
}

/** A DOM place: a node under an optional ancestor with the given data-slot (null: a plain page). */
function placeUnder(slot: string | null): Element {
  const parent = document.createElement("div");
  if (slot) parent.setAttribute("data-slot", slot);
  const leaf = document.createElement("div");
  parent.appendChild(leaf);
  return leaf;
}

describe("routeByPlace: the route follows where the board is drawn, not the session", () => {
  it("a board inside a transcript viewport takes the in-chat route", async () => {
    const { inChat, outside, actions } = routes();
    const routed = routeByPlace(actions, () => placeUnder("aui_thread-viewport"));
    await expect(routed.send("Plan day 2")).resolves.toBe("sent");
    expect(inChat.send).toHaveBeenCalledWith("Plan day 2", undefined);
    expect(outside.send).not.toHaveBeenCalled();
  });

  it("a board inside an assistant message root takes the in-chat route", async () => {
    const { inChat, outside, actions } = routes();
    routeByPlace(actions, () => placeUnder("aui_assistant-message-root")).fill("Add Gion");
    expect(inChat.fill).toHaveBeenCalledWith("Add Gion");
    expect(outside.fill).not.toHaveBeenCalled();
  });

  it("a board on a plain page takes the outside route, whatever the session (the live bug)", async () => {
    const { inChat, outside, actions } = routes();
    const routed = routeByPlace(actions, () => placeUnder(null));
    await expect(routed.send("Go deeper")).resolves.toBe("drafted");
    expect(outside.send).toHaveBeenCalledWith("Go deeper", undefined);
    expect(inChat.send).not.toHaveBeenCalled();
  });

  it("the guard holds on the outside route: a command is drafted in a new chat, never submitted, answered blocked", async () => {
    const newChat = vi.fn();
    const composer = { submit: vi.fn(() => true), insertText: vi.fn(async () => true), focus: vi.fn(), setDraft: vi.fn(async () => true) };
    const { inChat, actions } = routes();
    const routed = routeByPlace({ ...actions, outside: newChatActions({ newChat, composer }) }, () => placeUnder(null));
    await expect(routed.send("/reset")).resolves.toBe("blocked");
    expect(newChat).toHaveBeenCalledTimes(1);
    expect(composer.setDraft).toHaveBeenCalledWith("new", "/reset");
    expect(composer.submit).not.toHaveBeenCalled();
    expect(composer.insertText).not.toHaveBeenCalled();
    expect(inChat.send).not.toHaveBeenCalled();
  });

  it("with no newChat on the host, the outside route answers nowhere and the in-chat composer is never called", async () => {
    const composer = { submit: vi.fn(() => true), insertText: vi.fn(async () => true), focus: vi.fn(), setDraft: vi.fn(async () => true) };
    const { inChat, actions } = routes();
    const routed = routeByPlace({ ...actions, outside: newChatActions({ composer }) }, () => placeUnder(null));
    await expect(routed.send("Go deeper")).resolves.toBe("nowhere");
    expect(composer.setDraft).not.toHaveBeenCalled();
    expect(composer.insertText).not.toHaveBeenCalled();
    expect(inChat.send).not.toHaveBeenCalled();
  });

  it("the send options ride along to the route taken", async () => {
    const { outside, actions } = routes();
    const routed = routeByPlace(actions, () => placeUnder(null));
    await routed.send("Go deeper", { force: true });
    expect(outside.send).toHaveBeenCalledWith("Go deeper", { force: true });
  });

  it("with no place to read (the node is gone) the board is outside, the same as a plain page", async () => {
    const { outside, inChat, actions } = routes();
    await routeByPlace(actions, () => null).send("Go deeper");
    expect(outside.send).toHaveBeenCalled();
    expect(inChat.send).not.toHaveBeenCalled();
  });

  it("a board with no outside route keeps the in-chat route everywhere (tests and previews)", async () => {
    const { inChat, actions } = routes();
    const { outside: _omit, ...withoutOutside } = actions;
    await routeByPlace(withoutOutside, () => placeUnder(null)).send("Go deeper");
    expect(inChat.send).toHaveBeenCalledWith("Go deeper", undefined);
  });

  it("the place is read at each tap, not captured at render", async () => {
    const { inChat, outside, actions } = routes();
    let inside = false;
    const routed = routeByPlace(actions, () => (inside ? placeUnder("aui_thread-viewport") : placeUnder(null)));
    await routed.send("first");
    inside = true;
    await routed.send("second");
    expect(outside.send).toHaveBeenCalledWith("first", undefined);
    expect(inChat.send).toHaveBeenCalledWith("second", undefined);
  });

  it("keeps the other values of the context (rest, blockId, sessionScope) untouched", () => {
    const rest = vi.fn(async () => undefined);
    const { actions } = routes();
    const routed = routeByPlace({ ...actions, rest, blockId: "3d728216", sessionScope: "s1" }, () => null);
    expect(routed.rest).toBe(rest);
    expect(routed.blockId).toBe("3d728216");
    expect(routed.sessionScope).toBe("s1");
  });
});
