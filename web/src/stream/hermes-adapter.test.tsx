import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { clearAllStreamingState, getCallPreview, peekProvisionalBoard, resetToolProgress, setStreamingMaster, streamedCallKey, takeProvisionalBoard } from "./streamed-board-store";
import { registerShowBlocksStreaming, StreamedBoardPreview } from "./hermes-adapter";
import { registerToolProgressFill } from "./tool-progress";

beforeEach(() => { setStreamingMaster(true); }); // legacy cases assumed the old default-on; say so out loud now

afterEach(() => {
  cleanup();
  clearAllStreamingState();
  resetToolProgress();
});

const flush = async () => { for (let i = 0; i < 8; i += 1) await Promise.resolve(); };

const props = {
  final: false,
  aborted: false,
  argumentsText: "",
  callKey: "index:0",
  callId: "call-1",
  callIndex: 0,
  offset: 0,
  sessionId: "session-1",
  toolName: "show_blocks",
  turnId: "turn-1",
  running: true,
};

describe("Hermes show_blocks streaming adapter", () => {
  it("draws only complete validated pieces and hands the same board to the returned tag", async () => {
    const listeners = new Map<string, (event: any) => void>();
    const registered: any[] = [];
    const ctx = {
      register: (entry: unknown) => { registered.push(entry); return () => {}; },
      onEvent: (type: string, listener: (event: any) => void) => {
        listeners.set(type, listener);
        return () => listeners.delete(type);
      },
      onDispose: () => {},
    };
    registerShowBlocksStreaming(ctx);
    const call = render(<StreamedBoardPreview {...props} />);
    const delta = listeners.get("tool.arguments.delta")!;
    const first = '{"blocks":[{"type":"heading","text":"Quarterly"}';

    act(() => delta({ type: "tool.arguments.delta", seq: 1, session_id: props.sessionId,
      payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey,
        call_id: props.callId, call_index: 0, tool_name: "show_blocks", fragment: first,
        offset: 0, final: false, aborted: false } }));
    expect(await screen.findByText("Quarterly")).toBeTruthy();

    const tail = ',{"type":"text","text":"Still being written"';
    act(() => delta({ type: "tool.arguments.delta", seq: 2, session_id: props.sessionId,
      payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey,
        call_id: props.callId, call_index: 0, tool_name: "show_blocks", fragment: tail,
        offset: first.length, final: false, aborted: false } }));
    expect(screen.queryByText("Still being written")).toBeNull();

    const close = "}";
    act(() => delta({ type: "tool.arguments.delta", seq: 3, session_id: props.sessionId,
      payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey,
        call_id: props.callId, call_index: 0, tool_name: "show_blocks", fragment: close,
        offset: first.length + tail.length, final: false, aborted: false } }));
    expect(await screen.findByText("Still being written")).toBeTruthy();
    expect(call.container.querySelectorAll(".hb-stream-preview .hb-blocks")).toHaveLength(1);

    const finish = "]}";
    act(() => delta({ type: "tool.arguments.delta", seq: 4, session_id: props.sessionId,
      payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey,
        call_id: props.callId, call_index: 0, tool_name: "show_blocks", fragment: finish,
        offset: first.length + tail.length + close.length, final: true, aborted: false } }));

    const complete = listeners.get("tool.complete")!;
    act(() => complete({ type: "tool.complete", session_id: props.sessionId, payload: {
      name: "show_blocks", tool_id: props.callId,
      result: 'Drawn. Paste ::blocks{id="7f3a09bc"}',
    } }));

    expect(call.container.querySelector(".hb-stream-preview")).toBeNull();
    expect(getCallPreview(streamedCallKey(props.sessionId, props.turnId, props.callKey))).toBeNull();
    const pending = peekProvisionalBoard(props.sessionId, "7f3a09bc");
    expect(pending?.blocks.map((block) => block.type)).toEqual(["heading", "text"]);
    expect(registered).toHaveLength(1);
    expect(registered[0].area).toBe("transcript.toolArguments");
    expect(registered[0].data.tools).toEqual(["show_blocks"]);
  });

  it("removes a provisional board immediately when the provider aborts", async () => {
    const listeners = new Map<string, (event: any) => void>();
    const ctx = {
      register: () => () => {},
      onEvent: (type: string, listener: (event: any) => void) => {
        listeners.set(type, listener);
        return () => listeners.delete(type);
      },
      onDispose: () => {},
    };
    registerShowBlocksStreaming(ctx);
    render(<StreamedBoardPreview {...props} />);
    const delta = listeners.get("tool.arguments.delta")!;
    const first = '{"blocks":[{"type":"heading","text":"Gone"}';
    act(() => delta({ type: "tool.arguments.delta", seq: 1, session_id: props.sessionId,
      payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey,
        call_id: props.callId, call_index: 0, tool_name: "show_blocks", fragment: first,
        offset: 0, final: false, aborted: false } }));
    expect(await screen.findByText("Gone")).toBeTruthy();

    act(() => delta({ type: "tool.arguments.delta", seq: 2, session_id: props.sessionId,
      payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey,
        call_id: props.callId, call_index: 0, tool_name: "show_blocks", fragment: "",
        offset: first.length, final: true, aborted: true } }));
    expect(screen.queryByText("Gone")).toBeNull();
    expect(document.querySelector(".hb-stream-preview")).toBeNull();
  });

  describe("keeping the finished preview on screen until the real board draws", () => {
    function setup() {
      const listeners = new Map<string, (event: any) => void>();
      const ctx = {
        register: () => () => {},
        onEvent: (type: string, listener: (event: any) => void) => {
          listeners.set(type, listener);
          return () => listeners.delete(type);
        },
        onDispose: () => {},
      };
      registerShowBlocksStreaming(ctx);
      // The same shape Hermes uses: a slot wrapper, an inner box, then the plugin preview.
      const thread = document.createElement("div");
      document.body.appendChild(thread);
      const slot = document.createElement("div");
      slot.setAttribute("data-slot", "tool-argument-preview");
      slot.className = "slot-classes";
      const inner = document.createElement("div");
      inner.className = "inner-classes";
      slot.appendChild(inner);
      thread.appendChild(slot);
      const view = render(<StreamedBoardPreview {...props} />, { container: inner.appendChild(document.createElement("div")) });
      const delta = listeners.get("tool.arguments.delta")!;
      const send = (fragment: string, offset: number, final = false) => act(() => delta({
        type: "tool.arguments.delta", seq: offset + 1, session_id: props.sessionId,
        payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey,
          call_id: props.callId, call_index: 0, tool_name: "show_blocks", fragment, offset, final, aborted: false } }));
      const complete = (result: string, error?: unknown) => act(() => listeners.get("tool.complete")!({
        type: "tool.complete", session_id: props.sessionId, payload: { name: "show_blocks", tool_id: props.callId, result, error } }));
      return { listeners, thread, slot, view, send, complete };
    }
    const body = '{"blocks":[{"type":"heading","text":"Held heading"}]}';

    afterEach(() => { document.body.innerHTML = ""; vi.useRealTimers(); });

    it("leaves one still copy where the preview was, then lets go once the real tag adopts the board", async () => {
      const { thread, slot, view, send, complete } = setup();
      send(body, 0, true);
      expect(await screen.findByText("Held heading")).toBeTruthy();
      // Hermes removes its slot on the same event that finishes the tool.
      act(() => { view.unmount(); slot.remove(); });
      complete('Drawn. Paste ::blocks{id="7f3a09bc"}');
      const held = thread.querySelectorAll("[data-hb-settling]");
      expect(held).toHaveLength(1);
      expect(held[0].className).toBe("slot-classes");
      expect(held[0].firstElementChild?.className).toBe("inner-classes");
      expect(held[0].getAttribute("aria-hidden")).toBe("true");
      expect(held[0].textContent).toContain("Held heading");

      expect(takeProvisionalBoard(props.sessionId, "7f3a09bc")).toBeTruthy();
      expect(thread.querySelectorAll("[data-hb-settling]")).toHaveLength(1); // not before the real board has painted
      await new Promise((resolve) => setTimeout(resolve, 80));
      expect(thread.querySelectorAll("[data-hb-settling]")).toHaveLength(0);
    });

    it("puts the still copy back in the same place in the turn (before the row that followed the preview) and takes it out of the layout the moment the real board is adopted", async () => {
      const { thread, slot, view, send, complete } = setup();
      const after = document.createElement("div");
      after.setAttribute("data-testid", "after-row");
      thread.appendChild(after);
      send(body, 0, true);
      expect(await screen.findByText("Held heading")).toBeTruthy();
      act(() => { view.unmount(); slot.remove(); });
      complete('Drawn. Paste ::blocks{id="7f3a09c0"}');
      const held = thread.querySelector("[data-hb-settling]") as HTMLElement;
      expect(held.nextElementSibling).toBe(after);
      expect(held.style.display).not.toBe("none");

      expect(takeProvisionalBoard(props.sessionId, "7f3a09c0")).toBeTruthy();
      // out of the flow at once (no stacked double board for even one frame), removed a moment later
      expect(held.style.display).toBe("none");
      expect(thread.querySelectorAll("[data-hb-settling]")).toHaveLength(1);
      await new Promise((resolve) => setTimeout(resolve, 80));
      expect(thread.querySelectorAll("[data-hb-settling]")).toHaveLength(0);
    });

    it("never leaves a copy behind when the tool errors, the turn ends, or the tag never comes", async () => {
      const failed = setup();
      failed.send(body, 0, true);
      await screen.findByText("Held heading");
      failed.complete("", { message: "boom" });
      expect(failed.thread.querySelectorAll("[data-hb-settling]")).toHaveLength(0);
      cleanup();
      document.body.innerHTML = "";

      const ended = setup();
      ended.send(body, 0, true);
      await screen.findByText("Held heading");
      ended.complete('Drawn. Paste ::blocks{id="7f3a09bd"}');
      expect(ended.thread.querySelectorAll("[data-hb-settling]")).toHaveLength(1);
      act(() => ended.listeners.get("message.complete")!({ type: "message.complete", session_id: props.sessionId, payload: {} }));
      expect(ended.thread.querySelectorAll("[data-hb-settling]")).toHaveLength(0);
      cleanup();
      document.body.innerHTML = "";

      vi.useFakeTimers();
      const lost = setup();
      lost.send(body, 0, true);
      lost.complete('Drawn. Paste ::blocks{id="7f3a09be"}');
      expect(lost.thread.querySelectorAll("[data-hb-settling]")).toHaveLength(1);
      act(() => { vi.advanceTimersByTime(10_500); });
      expect(lost.thread.querySelectorAll("[data-hb-settling]")).toHaveLength(0);
    });

    it("draws nothing extra when there is no preview slot to copy", async () => {
      const listeners = new Map<string, (event: any) => void>();
      registerShowBlocksStreaming({ register: () => () => {}, onEvent: (t, l) => { listeners.set(t, l); return () => {}; }, onDispose: () => {} });
      render(<StreamedBoardPreview {...props} />);
      act(() => listeners.get("tool.arguments.delta")!({ type: "tool.arguments.delta", seq: 1, session_id: props.sessionId,
        payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey, call_id: props.callId,
          call_index: 0, tool_name: "show_blocks", fragment: body, offset: 0, final: true, aborted: false } }));
      await screen.findByText("Held heading");
      act(() => listeners.get("tool.complete")!({ type: "tool.complete", session_id: props.sessionId,
        payload: { name: "show_blocks", tool_id: props.callId, result: 'Drawn. Paste ::blocks{id="7f3a09bf"}' } }));
      expect(document.querySelectorAll("[data-hb-settling]")).toHaveLength(0);
    });
  });

  it("stops drawing at a list the server would refuse, so a board that will fail never appears piece by piece", async () => {
    const listeners = new Map<string, (event: any) => void>();
    registerShowBlocksStreaming({
      register: () => () => {},
      onEvent: (type: string, listener: (event: any) => void) => { listeners.set(type, listener); return () => {}; },
      onDispose: () => {},
    });
    const view = render(<div data-slot="tool-argument-preview"><div><StreamedBoardPreview {...props} /></div></div>);
    // `details` instead of `items`: the exact shape Claude Haiku wrote when the server answered "list needs at least one item with a title".
    const args = '{"blocks":[{"type":"heading","text":"Kept heading"},{"type":"list","title":"No rows","details":["a","b"]},{"type":"text","text":"After the bad list"}]}';
    act(() => listeners.get("tool.arguments.delta")!({ type: "tool.arguments.delta", seq: 1, session_id: props.sessionId,
      payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey, call_id: props.callId,
        call_index: 0, tool_name: "show_blocks", fragment: args, offset: 0, final: false, aborted: false } }));
    expect(await screen.findByText("Kept heading")).toBeTruthy();
    expect(screen.queryByText("No rows")).toBeNull();
    expect(screen.queryByText("After the bad list")).toBeNull();
    expect(view.container.querySelectorAll(".hb-stream-preview .hb-blocks > *")).toHaveLength(1);

    act(() => listeners.get("tool.arguments.delta")!({ type: "tool.arguments.delta", session_id: props.sessionId, payload: {
      session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey, call_id: props.callId,
      call_index: 0, tool_name: "show_blocks", fragment: "", offset: args.length, final: true, aborted: false,
    } }));
    act(() => listeners.get("tool.complete")!({ type: "tool.complete", session_id: props.sessionId, payload: {
      name: "show_blocks", tool_id: props.callId, error: "Not drawn. list needs at least one item with a title" } }));
    expect(view.container.querySelector("[data-hb-retrying]")).toBeTruthy();
    expect(view.container.querySelector("[data-hb-retrying] .hb-stream-preview-label")?.textContent).toBe("Retrying board");
    expect(peekProvisionalBoard(props.sessionId, "7f3a09bc")).toBeNull();

    render(<StreamedBoardPreview {...props} callKey="index:retry" callId="call-retry" callIndex={1} />);
    act(() => listeners.get("tool.arguments.delta")!({ type: "tool.arguments.delta", session_id: props.sessionId, payload: {
      session_id: props.sessionId, turn_id: props.turnId, call_key: "index:retry", call_id: "call-retry",
      call_index: 1, tool_name: "show_blocks", fragment: '{"blocks":[{"type":"heading","text":"Retry"}]}',
      offset: 0, final: false, aborted: false,
    } }));
    expect(await screen.findByText("Retry")).toBeTruthy();
    await act(async () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    expect(view.container.querySelector("[data-hb-retrying]")).toBeNull();
  });

  it("still draws a list whose rows are plain strings or carry a name", async () => {
    const listeners = new Map<string, (event: any) => void>();
    registerShowBlocksStreaming({
      register: () => () => {},
      onEvent: (type: string, listener: (event: any) => void) => { listeners.set(type, listener); return () => {}; },
      onDispose: () => {},
    });
    render(<StreamedBoardPreview {...props} />);
    const args = '{"blocks":[{"type":"list","title":"Plain","items":["Third Wave",{"name":"Dyu"}]}]}';
    act(() => listeners.get("tool.arguments.delta")!({ type: "tool.arguments.delta", seq: 1, session_id: props.sessionId,
      payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey, call_id: props.callId,
        call_index: 0, tool_name: "show_blocks", fragment: args, offset: 0, final: false, aborted: false } }));
    expect(await screen.findByText("Third Wave")).toBeTruthy();
    expect(screen.getByText("Dyu")).toBeTruthy();
  });

  it("with streaming_boards off, draws nothing live and keeps no provisional board", async () => {
    setStreamingMaster(false);
    const listeners = new Map<string, (event: any) => void>();
    registerShowBlocksStreaming({
      register: () => () => {},
      onEvent: (type: string, listener: (event: any) => void) => { listeners.set(type, listener); return () => {}; },
      onDispose: () => {},
    });
    render(<StreamedBoardPreview {...props} />);
    const args = '{"blocks":[{"type":"heading","text":"Must stay hidden"}]}';
    act(() => listeners.get("tool.arguments.delta")!({ type: "tool.arguments.delta", seq: 1, session_id: props.sessionId,
      payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey, call_id: props.callId,
        call_index: 0, tool_name: "show_blocks", fragment: args, offset: 0, final: true, aborted: false } }));
    act(() => listeners.get("tool.complete")!({ type: "tool.complete", session_id: props.sessionId, payload: {
      name: "show_blocks", tool_id: props.callId, result: 'Drawn. Paste ::blocks{id="7f3a09bc"}' } }));
    expect(screen.queryByText("Must stay hidden")).toBeNull();
    expect(document.querySelector(".hb-stream-preview")).toBeNull();
    expect(getCallPreview(streamedCallKey(props.sessionId, props.turnId, props.callKey))).toBeNull();
    expect(peekProvisionalBoard(props.sessionId, "7f3a09bc")).toBeNull();
  });

  it("stays silent while the status answer is still pending, and drops what arrived early when the answer is off", async () => {
    setStreamingMaster(false); // this case is about the pending answer, not the legacy default-on setup above
    let answerStatus!: (answer: unknown) => void;
    const statusPending = new Promise<unknown>((resolve) => { answerStatus = resolve; });
    const listeners = new Map<string, (event: any) => void>();
    const register = (type: string, listener: (event: any) => void) => {
      listeners.set(type, listener);
      return () => listeners.delete(type);
    };
    const ctx = { register: () => () => {}, onEvent: register, onDispose: () => {} };
    registerShowBlocksStreaming(ctx);
    const rest = vi.fn(async (path: string) => (path === "/tool-progress/status" ? statusPending : { ok: true }));
    registerToolProgressFill(ctx, rest);
    render(<StreamedBoardPreview {...props} />);
    const args = '{"blocks":[{"type":"heading","text":"Early arrival"}]}';
    act(() => listeners.get("tool.arguments.delta")!({ type: "tool.arguments.delta", seq: 1, session_id: props.sessionId,
      payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey,
        call_id: props.callId, call_index: 0, tool_name: "show_blocks", fragment: args,
        offset: 0, final: true, aborted: false } }));
    act(() => listeners.get("tool.complete")!({ type: "tool.complete", session_id: props.sessionId, payload: {
      name: "show_blocks", tool_id: props.callId, result: 'Drawn. Paste ::blocks{id="7f3a09bc"}' } }));
    expect(screen.queryByText("Early arrival")).toBeNull();
    expect(document.querySelector(".hb-stream-preview")).toBeNull();
    expect(getCallPreview(streamedCallKey(props.sessionId, props.turnId, props.callKey))).toBeNull();
    expect(peekProvisionalBoard(props.sessionId, "7f3a09bc")).toBeNull();

    // The off answer lands late: nothing that arrived before it may surface afterwards either.
    answerStatus({ active: false, streaming: false });
    await flush();
    act(() => listeners.get("tool.arguments.delta")!({ type: "tool.arguments.delta", seq: 2, session_id: props.sessionId,
      payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey,
        call_id: props.callId, call_index: 0, tool_name: "show_blocks", fragment: args,
        offset: 0, final: true, aborted: false } }));
    act(() => listeners.get("tool.complete")!({ type: "tool.complete", session_id: props.sessionId, payload: {
      name: "show_blocks", tool_id: props.callId, result: 'Drawn. Paste ::blocks{id="7f3a09bc"}' } }));
    expect(screen.queryByText("Early arrival")).toBeNull();
    expect(document.querySelector(".hb-stream-preview")).toBeNull();
    expect(getCallPreview(streamedCallKey(props.sessionId, props.turnId, props.callKey))).toBeNull();
    expect(peekProvisionalBoard(props.sessionId, "7f3a09bc")).toBeNull();
    expect(rest.mock.calls.filter((c) => String((c as unknown[])[0]).includes("/draft"))).toEqual([]);
  });

  it("keeps host events silent when streaming is configured but the helper is inactive", async () => {
    setStreamingMaster(false);
    let answerStatus!: (answer: unknown) => void;
    const statusPending = new Promise<unknown>((resolve) => { answerStatus = resolve; });
    const listeners = new Map<string, (event: any) => void>();
    const ctx = { register: () => () => {}, onEvent: (type: string, listener: (event: any) => void) => {
      listeners.set(type, listener); return () => listeners.delete(type);
    }, onDispose: () => {} };
    registerShowBlocksStreaming(ctx);
    const rest = vi.fn(async (path: string) => (path === "/tool-progress/status" ? statusPending : { ok: true }));
    registerToolProgressFill(ctx, rest);
    render(<StreamedBoardPreview {...props} />);
    answerStatus({ active: false, streaming: true });
    await flush();
    const args = '{"blocks":[{"type":"heading","text":"Inactive helper"}]}';
    act(() => listeners.get("tool.arguments.delta")!({ type: "tool.arguments.delta", seq: 1, session_id: props.sessionId,
      payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey,
        call_id: props.callId, call_index: 0, tool_name: "show_blocks", fragment: args,
        offset: 0, final: true, aborted: false } }));
    act(() => listeners.get("tool.complete")!({ type: "tool.complete", session_id: props.sessionId, payload: {
      name: "show_blocks", tool_id: props.callId, result: 'Drawn. Paste ::blocks{id="7f3a09bc"}' } }));
    expect(screen.queryByText("Inactive helper")).toBeNull();
    expect(document.querySelector(".hb-stream-preview")).toBeNull();
    expect(getCallPreview(streamedCallKey(props.sessionId, props.turnId, props.callKey))).toBeNull();
    expect(peekProvisionalBoard(props.sessionId, "7f3a09bc")).toBeNull();
    expect(rest.mock.calls.filter((c) => String((c as unknown[])[0]).includes("/draft"))).toEqual([]);
  });

  it("starts drawing once a delayed on answer lands, and keeps the enabled control green", async () => {
    setStreamingMaster(false); // this case is about the pending answer, not the legacy default-on setup above
    let answerStatus!: (answer: unknown) => void;
    const statusPending = new Promise<unknown>((resolve) => { answerStatus = resolve; });
    const listeners = new Map<string, (event: any) => void>();
    const register = (type: string, listener: (event: any) => void) => {
      listeners.set(type, listener);
      return () => listeners.delete(type);
    };
    const ctx = { register: () => () => {}, onEvent: register, onDispose: () => {} };
    registerShowBlocksStreaming(ctx);
    const rest = vi.fn(async (path: string) => (path === "/tool-progress/status" ? statusPending : { ok: true }));
    registerToolProgressFill(ctx, rest);
    render(<StreamedBoardPreview {...props} />);
    const args = '{"blocks":[{"type":"heading","text":"After the answer"}]}';
    act(() => listeners.get("tool.arguments.delta")!({ type: "tool.arguments.delta", seq: 1, session_id: props.sessionId,
      payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey,
        call_id: props.callId, call_index: 0, tool_name: "show_blocks", fragment: args,
        offset: 0, final: false, aborted: false } }));
    expect(screen.queryByText("After the answer")).toBeNull();

    answerStatus({ active: true, streaming: true });
    await flush();
    // The early fragment was dropped while the answer was pending, not buffered: the next delta
    // carries the whole board afresh (offset 0 again), and only then does anything draw.
    act(() => listeners.get("tool.arguments.delta")!({ type: "tool.arguments.delta", seq: 2, session_id: props.sessionId,
      payload: { session_id: props.sessionId, turn_id: props.turnId, call_key: props.callKey,
        call_id: props.callId, call_index: 0, tool_name: "show_blocks", fragment: args,
        offset: 0, final: true, aborted: false } }));
    expect(await screen.findByText("After the answer")).toBeTruthy(); // past the helper grace window
  });
});
