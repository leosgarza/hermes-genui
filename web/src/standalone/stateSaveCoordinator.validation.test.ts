import { describe, expect, it, vi } from "vitest";
import {
  StateSaveCoordinator,
  type BoardState,
  type SaveResult,
} from "./stateSaveCoordinator";

function controlled() {
  const requests: {
    state: BoardState;
    finish: (result: SaveResult) => void;
  }[] = [];

  const send = vi.fn((state: BoardState) =>
    new Promise<SaveResult>((finish) => {
      requests.push({ state, finish });
    }),
  );

  return { send, requests };
}

async function settle() {
  for (let index = 0; index < 10; index++) {
    await Promise.resolve();
  }
}

describe("standalone save coordinator validation", () => {
  it("rejects unsupported nested JSON and does not invoke getters", () => {
    const host = controlled();

    const cyclic: BoardState = {};
    cyclic.self = cyclic;

    const getter = vi.fn(() => 42);

    const accessor = Object.defineProperty({}, "value", {
      enumerable: true,
      get: getter,
    });

    const invalid = [
      { x: undefined },
      { x: NaN },
      { x: Infinity },
      { x: 1n },
      { x: new Date() },
      { x: Symbol("invalid") },
      { x: () => 42 },
      { x: new Array(2) },
      { x: "\uD800" },
      { x: cyclic },
      { x: accessor },
    ];

    for (const value of invalid) {
      const store = new StateSaveCoordinator(
        value,
        host.send,
      );

      expect(store.getStatus()).toBe("unavailable");
      expect(store.edit("0", [1])).toBe(false);
    }

    expect(getter).not.toHaveBeenCalled();
    expect(host.send).not.toHaveBeenCalled();
  });

  it("keeps accepted edits intact when an invalid edit is rejected", async () => {
    const host = controlled();
    const store = new StateSaveCoordinator(
      {},
      host.send,
    );

    expect(store.edit("0", [0])).toBe(true);
    expect(store.edit("0", [0, 1])).toBe(true);

    expect(store.edit("1", undefined)).toBe(false);
    expect(store.edit("2", { nested: NaN })).toBe(false);

    host.requests[0].finish("saved");
    await settle();

    expect(host.requests).toHaveLength(2);
    expect(host.requests[1].state).toEqual({
      "0": [0, 1],
    });

    host.requests[1].finish("saved");
    await settle();

    expect(store.getStatus()).toBe("saved");
  });

  it("isolates initial state, edit inputs, and outgoing snapshots", async () => {
    const host = controlled();

    const initial = {
      historical: { nested: [1] },
    };

    const store = new StateSaveCoordinator(
      initial,
      host.send,
    );

    initial.historical.nested.push(99);

    const edit = [0];

    expect(store.edit("0", edit)).toBe(true);

    edit.push(99);

    expect(host.requests[0].state).toEqual({
      historical: { nested: [1] },
      "0": [0],
    });

    const first = host.requests[0].state;

    (first["0"] as number[]).push(88);

    (
      first.historical as { nested: number[] }
    ).nested.push(88);

    expect(store.edit("1", [2])).toBe(true);

    host.requests[0].finish("saved");
    await settle();

    expect(host.requests[1].state).toEqual({
      historical: { nested: [1] },
      "0": [0],
      "1": [2],
    });

    host.requests[1].finish("saved");
    await settle();

    expect(store.getStatus()).toBe("saved");
  });

  it("preserves prototype-sensitive historical keys as plain data", async () => {
    const host = controlled();

    const initial = JSON.parse(
      '{"__proto__":{"marker":true},"constructor":{"old":1}}',
    );

    const store = new StateSaveCoordinator(
      initial,
      host.send,
    );

    expect(store.edit("0", [1])).toBe(true);

    const state = host.requests[0].state;

    expect(
      Object.prototype.hasOwnProperty.call(
        state,
        "__proto__",
      ),
    ).toBe(true);

    expect(state["__proto__"]).toEqual({
      marker: true,
    });

    expect(state["constructor"]).toEqual({
      old: 1,
    });

    expect(Object.getPrototypeOf(state)).toBeNull();
    expect(({} as BoardState).marker).toBeUndefined();

    host.requests[0].finish("saved");
    await settle();
  });

  it("accounts for server separator whitespace at the state-size boundary", async () => {
    const host = controlled();
    const store = new StateSaveCoordinator(
      {},
      host.send,
    );

    // Python serializes this as {"x": "..."}:
    // nine bytes of structure plus the string contents.
    const boundary = "a".repeat(20 * 1024 - 9);

    expect(
      store.edit("x", boundary + "a"),
    ).toBe(false);

    expect(host.send).not.toHaveBeenCalled();

    expect(store.edit("x", boundary)).toBe(true);

    expect(host.requests).toHaveLength(1);

    host.requests[0].finish("saved");
    await settle();

    expect(store.getStatus()).toBe("saved");
  });

  it("treats a synchronous transport exception as unknown", async () => {
    const send = vi.fn(
      (_state: BoardState): Promise<SaveResult> => {
        throw new Error("Transport interrupted");
      },
    );

    const store = new StateSaveCoordinator({}, send);

    expect(store.edit("0", [1])).toBe(true);
    await settle();

    expect(store.getStatus()).toBe("unknown");
    expect(store.edit("1", [2])).toBe(false);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("does not accept malformed runtime acknowledgements as success", async () => {
    for (const result of [
      true,
      null,
      undefined,
      { ok: true },
      "unexpected",
    ]) {
      const send = vi.fn(async () =>
        result as unknown as SaveResult,
      );

      const store = new StateSaveCoordinator({}, send);

      expect(store.edit("0", [1])).toBe(true);
      await settle();

      expect(store.getStatus()).toBe("unknown");
      expect(store.edit("1", [2])).toBe(false);
      expect(send).toHaveBeenCalledTimes(1);
    }
  });

  it("does not resume a failed whole-state writer implicitly", async () => {
    const host = controlled();
    const store = new StateSaveCoordinator(
      {},
      host.send,
    );

    expect(store.edit("0", [1])).toBe(true);

    host.requests[0].finish("failed");
    await settle();

    expect(store.getStatus()).toBe("failed");
    expect(store.edit("1", [2])).toBe(false);
    expect(host.send).toHaveBeenCalledTimes(1);
  });
});
