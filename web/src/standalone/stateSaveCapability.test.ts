import { describe, expect, it, vi } from "vitest";
import {
  createStateSaveCoordinator,
} from "./stateSaveCapability";
import type {
  BoardState,
  SaveResult,
} from "./stateSaveCoordinator";

async function settle() {
  for (let i = 0; i < 10; i++) {
    await Promise.resolve();
  }
}

describe("standalone persistence capability", () => {
  it("requires an explicitly supplied save capability", () => {
    const rest = vi.fn();
    const send = vi.fn();
    const draft = vi.fn();

    for (const candidate of [
      undefined,
      null,
      {},
      { rest, send, draft },
      { saveState: true },
    ]) {
      const store = createStateSaveCoordinator(
        {},
        candidate,
      );

      expect(store.getStatus()).toBe("unavailable");
      expect(store.edit("0", [1])).toBe(false);

      store.dispose();
    }

    expect(rest).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
    expect(draft).not.toHaveBeenCalled();
  });

  it("supports persistence independently of chat capabilities", async () => {
    const saveState = vi.fn(
      async (_state: BoardState): Promise<SaveResult> =>
        "saved",
    );

    const store = createStateSaveCoordinator(
      { historical: 42 },
      { saveState },
    );

    expect(store.getStatus()).toBe("idle");
    expect(saveState).not.toHaveBeenCalled();

    expect(store.edit("0", [1])).toBe(true);

    await settle();

    expect(saveState.mock.calls).toEqual([
      [{ historical: 42, "0": [1] }],
    ]);

    expect(store.getStatus()).toBe("saved");

    store.dispose();
  });

  it("captures the original method and receiver exactly once", async () => {
    const original = vi.fn(
      async (_state: BoardState): Promise<SaveResult> =>
        "saved",
    );

    const replacement = vi.fn(
      async (_state: BoardState): Promise<SaveResult> =>
        "failed",
    );

    const host = { saveState: original };

    const store = createStateSaveCoordinator({}, host);

    host.saveState = replacement;

    expect(store.edit("0", [1])).toBe(true);

    await settle();

    expect(original).toHaveBeenCalledTimes(1);
    expect(original.mock.contexts[0]).toBe(host);
    expect(original.mock.calls[0]).toHaveLength(1);
    expect(replacement).not.toHaveBeenCalled();
    expect(store.getStatus()).toBe("saved");

    store.dispose();
  });

  it("fails closed when the capability property cannot be read", () => {
    const host = Object.defineProperty(
      {},
      "saveState",
      {
        get() {
          throw new Error("Unavailable capability");
        },
      },
    );

    const store = createStateSaveCoordinator({}, host);

    expect(store.getStatus()).toBe("unavailable");
    expect(store.edit("0", [1])).toBe(false);

    store.dispose();
  });

  it("does not authorize an invalid initial state", () => {
    const saveState = vi.fn(
      async (_state: BoardState): Promise<SaveResult> =>
        "saved",
    );

    for (const initial of [undefined, null, [], "invalid"]) {
      const store = createStateSaveCoordinator(
        initial,
        { saveState },
      );

      expect(store.getStatus()).toBe("unavailable");
      expect(store.edit("0", [1])).toBe(false);

      store.dispose();
    }

    expect(saveState).not.toHaveBeenCalled();
  });

  it("does not accept synchronous or malformed acknowledgements", async () => {
    for (const response of [
      "saved",
      "failed",
      true,
      null,
      undefined,
      { ok: true },
      Promise.resolve({ ok: true }),
      Promise.resolve("unexpected"),
    ]) {
      const saveState = vi.fn(() => response);

      const store = createStateSaveCoordinator(
        {},
        { saveState },
      );

      expect(store.edit("0", [1])).toBe(true);

      await settle();

      expect(store.getStatus()).toBe("unknown");
      expect(store.edit("1", [2])).toBe(false);
      expect(saveState).toHaveBeenCalledTimes(1);

      store.dispose();
    }
  });

  it("preserves confirmed failure and uncertain delivery outcomes", async () => {
    for (const outcome of ["failed", "unknown"] as const) {
      const saveState = vi.fn(async () => outcome);
      const send = vi.fn();
      const draft = vi.fn();
      const rest = vi.fn();

      const store = createStateSaveCoordinator(
        {},
        { saveState, send, draft, rest },
      );

      expect(store.edit("0", [1])).toBe(true);
      expect(store.edit("1", [2])).toBe(true);

      await settle();

      expect(store.getStatus()).toBe(outcome);
      expect(saveState).toHaveBeenCalledTimes(1);
      expect(send).not.toHaveBeenCalled();
      expect(draft).not.toHaveBeenCalled();
      expect(rest).not.toHaveBeenCalled();

      store.dispose();
    }
  });

  it("treats thrown and rejected calls as unknown", async () => {
    const hosts = [
      {
        saveState() {
          throw new Error("Dispatch interrupted");
        },
      },
      {
        async saveState() {
          throw new Error("Acknowledgement interrupted");
        },
      },
    ];

    for (const host of hosts) {
      const store = createStateSaveCoordinator({}, host);

      expect(store.edit("0", [1])).toBe(true);

      await settle();

      expect(store.getStatus()).toBe("unknown");
      expect(store.edit("1", [2])).toBe(false);

      store.dispose();
    }
  });

  it("revokes pending work and does not reuse an expired owner", async () => {
    let finish!: (result: SaveResult) => void;

    const saveState = vi.fn(
      (_state: BoardState) =>
        new Promise<SaveResult>((resolve) => {
          finish = resolve;
        }),
    );

    const host = { saveState };

    const store = createStateSaveCoordinator({}, host);

    expect(store.edit("0", [0])).toBe(true);
    expect(store.edit("0", [0, 1])).toBe(true);

    store.dispose();

    finish("saved");

    await settle();

    expect(store.getStatus()).toBe("unavailable");
    expect(store.edit("1", [2])).toBe(false);
    expect(saveState).toHaveBeenCalledTimes(1);

    const replacement = createStateSaveCoordinator(
      { "0": [3] },
      host,
    );

    expect(replacement.getStatus()).toBe("idle");
    expect(saveState).toHaveBeenCalledTimes(1);

    replacement.dispose();
  });
});
