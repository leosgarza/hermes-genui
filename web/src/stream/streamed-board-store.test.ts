import { afterEach, describe, expect, it, vi } from "vitest";

import {
  clearAllStreamingState,
  clearCallPreview,
  getCallPreview,
  peekProvisionalBoard,
  retainProvisionalBoard,
  streamedCallKey,
  subscribeCallPreview,
  takeProvisionalBoard,
  setCallPreview,
} from "./streamed-board-store";

afterEach(() => clearAllStreamingState());

describe("streamed board state", () => {
  it("notifies only the owning call and drops settled call previews", () => {
    const key = streamedCallKey("session-a", "turn-1", "index:0");
    const unrelated = streamedCallKey("session-b", "turn-1", "index:0");
    const changed = vi.fn();
    const off = subscribeCallPreview(key, changed);

    setCallPreview(unrelated, { sessionId: "session-b", turnId: "turn-1", callKey: "index:0",
      callId: "call-b", status: "open", blocks: [] });
    expect(changed).not.toHaveBeenCalled();
    setCallPreview(key, { sessionId: "session-a", turnId: "turn-1", callKey: "index:0",
      callId: "call-a", status: "open", blocks: [] });
    expect(changed).toHaveBeenCalledTimes(1);
    expect(getCallPreview(key)?.callId).toBe("call-a");

    clearCallPreview(key);
    expect(changed).toHaveBeenCalledTimes(2);
    expect(getCallPreview(key)).toBeNull();
    off();
    setCallPreview(key, { sessionId: "session-a", turnId: "turn-1", callKey: "index:0",
      callId: "call-a", status: "open", blocks: [] });
    expect(changed).toHaveBeenCalledTimes(2);
  });

  it("hands completed pieces to one matching board tag exactly once", () => {
    const blocks = [{ type: "heading", text: "Quarterly" } as const];
    retainProvisionalBoard("session-a", "7f3a09bc", "turn-1", blocks);

    expect(peekProvisionalBoard("session-a", "7f3a09bc")?.blocks).toBe(blocks);
    expect(peekProvisionalBoard("session-b", "7f3a09bc")).toBeNull();
    expect(takeProvisionalBoard("session-a", "7f3a09bc")?.blocks).toBe(blocks);
    expect(takeProvisionalBoard("session-a", "7f3a09bc")).toBeNull();
  });

  it("expires stale board handoffs and bounds the handoff cache", () => {
    vi.useFakeTimers();
    try {
      retainProvisionalBoard("session-a", "00000001", "turn-1", [{ type: "text", text: "old" }]);
      vi.advanceTimersByTime(121_000);
      expect(peekProvisionalBoard("session-a", "00000001")).toBeNull();

      for (let index = 1; index <= 30; index += 1) {
        const id = index.toString(16).padStart(8, "0");
        retainProvisionalBoard("session-a", id, "turn-1", [{ type: "text", text: String(index) }]);
      }
      expect(peekProvisionalBoard("session-a", "00000001")).toBeNull();
      expect(peekProvisionalBoard("session-a", "0000001e")).not.toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
