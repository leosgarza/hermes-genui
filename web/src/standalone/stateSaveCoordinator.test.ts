import { describe, expect, it, vi } from "vitest";
import {
  StateSaveCoordinator,
  type BoardState,
  type SaveResult,
} from "./stateSaveCoordinator";

function controlledTransport() {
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
  for (let i = 0; i < 10; i++) {
    await Promise.resolve();
  }
}

describe("standalone state save coordinator", () => {
  it("cannot save without an explicit transport", () => {
    const store = new StateSaveCoordinator({});

    expect(store.getStatus()).toBe("unavailable");
    expect(store.edit("0", [1])).toBe(false);
  });

  it("rejects invalid initial state instead of assuming an empty board", () => {
    for (const invalid of [
      undefined,
      null,
      [],
      "invalid",
      42,
    ]) {
      const host = controlledTransport();
      const store = new StateSaveCoordinator(
        invalid,
        host.send,
      );

      expect(store.getStatus()).toBe("unavailable");
      expect(store.edit("0", [1])).toBe(false);
      expect(host.send).not.toHaveBeenCalled();
    }
  });

  it("rejects new edits after disposal", () => {
    const host = controlledTransport();
    const store = new StateSaveCoordinator(
      {},
      host.send,
    );

    store.dispose();

    expect(store.edit("0", [1])).toBe(false);
    expect(host.send).not.toHaveBeenCalled();
  });

  it("preserves unrelated historical values and reports confirmed saves", async () => {
    const host = controlledTransport();

    const original = {
      "0": [0],
      "k:historical": { budget: 500 },
      future: { value: 42 },
    };

    const store = new StateSaveCoordinator(
      original,
      host.send,
    );

    expect(store.getStatus()).toBe("idle");
    expect(host.send).not.toHaveBeenCalled();

    expect(store.edit("0", [0, 1])).toBe(true);

    expect(store.getStatus()).toBe("saving");

    expect(host.send).toHaveBeenCalledTimes(1);

    expect(host.requests[0].state).toEqual({
      "0": [0, 1],
      "k:historical": { budget: 500 },
      future: { value: 42 },
    });

    expect(original["0"]).toEqual([0]);

    host.requests[0].finish("saved");
    await settle();

    expect(store.getStatus()).toBe("saved");
  });

  it("serializes writes and coalesces newer waiting edits", async () => {
    const host = controlledTransport();
    const store = new StateSaveCoordinator(
      { future: 42 },
      host.send,
    );

    expect(store.edit("0", [0])).toBe(true);
    expect(store.edit("0", [0, 1])).toBe(true);
    expect(store.edit("1", [2])).toBe(true);

    expect(host.send).toHaveBeenCalledTimes(1);

    expect(host.requests[0].state).toEqual({
      future: 42,
      "0": [0],
    });

    host.requests[0].finish("saved");
    await settle();

    expect(host.send).toHaveBeenCalledTimes(2);

    expect(host.requests[1].state).toEqual({
      future: 42,
      "0": [0, 1],
      "1": [2],
    });

    expect(store.getStatus()).toBe("saving");

    host.requests[1].finish("saved");
    await settle();

    expect(store.getStatus()).toBe("saved");
  });

  it("does not automatically dispatch waiting edits after a failed save", async () => {
    const host = controlledTransport();
    const store = new StateSaveCoordinator(
      {},
      host.send,
    );

    expect(store.edit("0", [0])).toBe(true);
    expect(store.edit("0", [0, 1])).toBe(true);

    host.requests[0].finish("failed");
    await settle();

    expect(store.getStatus()).toBe("failed");
    expect(host.send).toHaveBeenCalledTimes(1);
  });

  it("suspends writes after an uncertain save outcome", async () => {
    const host = controlledTransport();
    const store = new StateSaveCoordinator(
      {},
      host.send,
    );

    expect(store.edit("0", [0])).toBe(true);
    expect(store.edit("0", [0, 1])).toBe(true);

    host.requests[0].finish("unknown");
    await settle();

    expect(store.getStatus()).toBe("unknown");

    expect(store.edit("1", [2])).toBe(false);
    expect(host.send).toHaveBeenCalledTimes(1);
    expect(store.getStatus()).toBe("unknown");
  });

  it("rejects oversized UTF-8 state without dispatch", async () => {
    const host = controlledTransport();
    const store = new StateSaveCoordinator(
      {},
      host.send,
    );

    expect(store.edit("0", [0])).toBe(true);

    host.requests[0].finish("saved");
    await settle();

    // 7,000 three-byte characters exceed 20 KiB.
    expect(store.edit("1", "界".repeat(7000))).toBe(false);

    expect(host.send).toHaveBeenCalledTimes(1);
  });

  it("does not dispatch queued work or apply late acknowledgements after disposal", async () => {
    const host = controlledTransport();
    const store = new StateSaveCoordinator(
      {},
      host.send,
    );

    expect(store.edit("0", [0])).toBe(true);
    expect(store.edit("0", [0, 1])).toBe(true);

    store.dispose();

    expect(store.getStatus()).toBe("unavailable");

    host.requests[0].finish("saved");
    await settle();

    expect(store.getStatus()).toBe("unavailable");
    expect(store.edit("1", [2])).toBe(false);
    expect(host.send).toHaveBeenCalledTimes(1);
  });

  it("treats a rejected transport promise as an unknown outcome", async () => {
    const send = vi.fn(async (): Promise<SaveResult> => {
      throw new Error("Connection interrupted");
    });

    const store = new StateSaveCoordinator({}, send);

    expect(store.edit("0", [0])).toBe(true);
    await settle();

    expect(store.getStatus()).toBe("unknown");
    expect(store.edit("1", [2])).toBe(false);
    expect(send).toHaveBeenCalledTimes(1);
  });
});
