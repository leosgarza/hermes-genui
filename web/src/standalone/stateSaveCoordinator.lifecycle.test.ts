import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  STATE_SAVE_TIMEOUT_MS,
  StateSaveCoordinator,
  type BoardState,
  type SaveResult,
  type SaveStatus,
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
  for (let i = 0; i < 10; i++) {
    await Promise.resolve();
  }
}

afterEach(() => {
  vi.useRealTimers();
});

describe("standalone save coordinator lifecycle", () => {
  it("publishes saving and saved with stable subscription methods", async () => {
    const host = controlled();
    const store = new StateSaveCoordinator({}, host.send);

    const statuses: SaveStatus[] = [];
    const unsubscribe = store.subscribe(() => {
      statuses.push(store.getStatus());
    });

    const readStatus = store.getStatus;

    expect(readStatus()).toBe("idle");
    expect(store.edit("0", [1])).toBe(true);

    expect(statuses).toEqual(["saving"]);

    host.requests[0].finish("saved");
    await settle();

    expect(statuses).toEqual(["saving", "saved"]);

    unsubscribe();
    store.dispose();

    expect(statuses).toEqual(["saving", "saved"]);
    expect(readStatus()).toBe("unavailable");
  });

  it("does not publish saved between queued snapshots", async () => {
    const host = controlled();
    const store = new StateSaveCoordinator({}, host.send);

    const statuses: SaveStatus[] = [];

    store.subscribe(() => {
      statuses.push(store.getStatus());
    });

    expect(store.edit("0", [0])).toBe(true);
    expect(store.edit("0", [0, 1])).toBe(true);

    host.requests[0].finish("saved");
    await settle();

    expect(host.send).toHaveBeenCalledTimes(2);
    expect(store.getStatus()).toBe("saving");
    expect(statuses).toEqual(["saving"]);

    host.requests[1].finish("saved");
    await settle();

    expect(statuses).toEqual(["saving", "saved"]);

    store.dispose();
  });

  it("times out without dispatching queued edits", async () => {
    vi.useFakeTimers();

    const host = controlled();
    const store = new StateSaveCoordinator({}, host.send);

    expect(store.edit("0", [0])).toBe(true);
    expect(store.edit("0", [0, 1])).toBe(true);

    await vi.advanceTimersByTimeAsync(
      STATE_SAVE_TIMEOUT_MS - 1,
    );

    expect(store.getStatus()).toBe("saving");

    await vi.advanceTimersByTimeAsync(1);

    expect(store.getStatus()).toBe("unknown");
    expect(host.send).toHaveBeenCalledTimes(1);
    expect(store.edit("1", [2])).toBe(false);

    host.requests[0].finish("saved");
    await settle();

    expect(store.getStatus()).toBe("unknown");
    expect(host.send).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("gives each serialized request its own timeout", async () => {
    vi.useFakeTimers();

    const host = controlled();
    const store = new StateSaveCoordinator({}, host.send);

    expect(store.edit("0", [0])).toBe(true);
    expect(store.edit("0", [0, 1])).toBe(true);

    await vi.advanceTimersByTimeAsync(20_000);

    host.requests[0].finish("saved");
    await settle();

    expect(host.send).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(
      STATE_SAVE_TIMEOUT_MS - 1,
    );

    expect(store.getStatus()).toBe("saving");

    await vi.advanceTimersByTimeAsync(1);

    expect(store.getStatus()).toBe("unknown");

    host.requests[1].finish("saved");
    await settle();

    expect(store.getStatus()).toBe("unknown");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("clears timeouts on confirmed failure", async () => {
    vi.useFakeTimers();

    const host = controlled();
    const store = new StateSaveCoordinator({}, host.send);

    expect(store.edit("0", [1])).toBe(true);
    expect(vi.getTimerCount()).toBe(1);

    host.requests[0].finish("failed");
    await settle();

    expect(store.getStatus()).toBe("failed");
    expect(vi.getTimerCount()).toBe(0);

    await vi.advanceTimersByTimeAsync(
      STATE_SAVE_TIMEOUT_MS * 2,
    );

    expect(store.getStatus()).toBe("failed");
    expect(host.send).toHaveBeenCalledTimes(1);
  });

  it("revokes outstanding timers and acknowledgements on disposal", async () => {
    vi.useFakeTimers();

    const host = controlled();
    const store = new StateSaveCoordinator({}, host.send);

    const statuses: SaveStatus[] = [];

    store.subscribe(() => {
      statuses.push(store.getStatus());
    });

    expect(store.edit("0", [0])).toBe(true);
    expect(store.edit("0", [0, 1])).toBe(true);
    expect(vi.getTimerCount()).toBe(1);

    store.dispose();
    store.dispose();

    expect(vi.getTimerCount()).toBe(0);
    expect(statuses).toEqual(["saving", "unavailable"]);

    host.requests[0].finish("saved");
    await settle();

    await vi.advanceTimersByTimeAsync(
      STATE_SAVE_TIMEOUT_MS * 2,
    );

    expect(store.getStatus()).toBe("unavailable");
    expect(host.send).toHaveBeenCalledTimes(1);
    expect(statuses).toEqual(["saving", "unavailable"]);
  });

  it("isolates throwing status observers", async () => {
    const host = controlled();
    const store = new StateSaveCoordinator({}, host.send);

    const statuses: SaveStatus[] = [];

    store.subscribe(() => {
      throw new Error("Observer failed");
    });

    store.subscribe(() => {
      statuses.push(store.getStatus());
    });

    expect(store.edit("0", [1])).toBe(true);

    host.requests[0].finish("saved");
    await settle();

    expect(store.getStatus()).toBe("saved");
    expect(statuses).toEqual(["saving", "saved"]);
    expect(host.send).toHaveBeenCalledTimes(1);

    store.dispose();
  });

  it("does not dispatch after synchronous observer revocation", () => {
    vi.useFakeTimers();

    const host = controlled();
    const store = new StateSaveCoordinator({}, host.send);

    store.subscribe(() => {
      if (store.getStatus() === "saving") {
        store.dispose();
      }
    });

    store.edit("0", [1]);

    expect(store.getStatus()).toBe("unavailable");
    expect(host.send).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
    expect(store.edit("1", [2])).toBe(false);
  });
});
