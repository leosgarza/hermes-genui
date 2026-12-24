import { describe, expect, it, vi } from "vitest";
import { createActionCoordinator } from "./actionCoordinator";
import { ACK_TIMEOUT_MS } from "./actions";

function host() {
  return {
    send: vi.fn(async (_text: string): Promise<unknown> => "sent"),
    draft: vi.fn(async (_text: string): Promise<unknown> => "drafted"),
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;

  const promise = new Promise<T>(yes => {
    resolve = yes;
  });

  return { promise, resolve };
}

describe("standalone action coordinator", () => {
  it("provides a stable initial snapshot", () => {
    const actions = createActionCoordinator(host());

    expect(actions.getSnapshot()).toEqual({
      available: true,
      status: "idle",
    });

    expect(actions.getSnapshot()).toBe(actions.getSnapshot());
  });

  it("reports pending synchronously and waits for confirmation", async () => {
    const bridge = host();
    const pending = deferred<unknown>();
    bridge.send.mockReturnValueOnce(pending.promise);

    const actions = createActionCoordinator(bridge);
    const observed: string[] = [];

    actions.subscribe(() => {
      observed.push(actions.getSnapshot().status);
    });

    const result = actions.send("Continue");

    expect(actions.getSnapshot().status).toBe("pending");
    expect(bridge.send).toHaveBeenCalledExactlyOnceWith("Continue");

    pending.resolve("sent");

    expect(await result).toBe("sent");
    expect(actions.getSnapshot().status).toBe("sent");
    expect(observed).toEqual(["pending", "sent"]);
  });

  it("does not queue or dispatch a second overlapping action", async () => {
    const bridge = host();
    const pending = deferred<unknown>();
    bridge.send.mockReturnValueOnce(pending.promise);

    const actions = createActionCoordinator(bridge);
    const first = actions.send("Continue");

    expect(await actions.send("Continue")).toBe("failed");
    expect(await actions.send("Another choice")).toBe("failed");
    expect(await actions.fill("Draft this")).toBe("failed");

    expect(actions.getSnapshot().status).toBe("pending");
    expect(bridge.send).toHaveBeenCalledTimes(1);
    expect(bridge.draft).not.toHaveBeenCalled();

    pending.resolve("sent");
    expect(await first).toBe("sent");

    // No queued operation starts after the first settles.
    expect(bridge.send).toHaveBeenCalledTimes(1);
    expect(bridge.draft).not.toHaveBeenCalled();
  });

  it("also serializes actions while a draft is pending", async () => {
    const bridge = host();
    const pending = deferred<unknown>();
    bridge.draft.mockReturnValueOnce(pending.promise);

    const actions = createActionCoordinator(bridge);
    const first = actions.fill("Draft this");

    expect(await actions.send("Continue")).toBe("failed");
    expect(await actions.fill("Another draft")).toBe("failed");

    expect(actions.getSnapshot().status).toBe("pending");
    expect(bridge.send).not.toHaveBeenCalled();
    expect(bridge.draft).toHaveBeenCalledTimes(1);

    pending.resolve("drafted");
    expect(await first).toBe("drafted");
    expect(actions.getSnapshot().status).toBe("drafted");
  });

  it("allows a later deliberate action after confirmation", async () => {
    const bridge = host();
    const actions = createActionCoordinator(bridge);

    expect(await actions.send("First")).toBe("sent");
    expect(await actions.send("Second")).toBe("sent");

    expect(bridge.send).toHaveBeenNthCalledWith(1, "First");
    expect(bridge.send).toHaveBeenNthCalledWith(2, "Second");
  });

  it("routes explicit fill only to the draft operation", async () => {
    const bridge = host();
    const actions = createActionCoordinator(bridge);

    expect(await actions.fill("A short message")).toBe("drafted");

    expect(bridge.draft).toHaveBeenCalledExactlyOnceWith(
      "A short message",
    );
    expect(bridge.send).not.toHaveBeenCalled();
    expect(actions.getSnapshot().status).toBe("drafted");
  });

  it("preserves the forced-send policy and its ceiling", async () => {
    const bridge = host();
    const actions = createActionCoordinator(bridge);

    expect(await actions.send("x".repeat(500), {
      force: true,
    })).toBe("sent");

    expect(await actions.send("x".repeat(501), {
      force: true,
    })).toBe("drafted");

    expect(bridge.send).toHaveBeenCalledExactlyOnceWith(
      "x".repeat(500),
    );

    expect(bridge.draft).toHaveBeenCalledExactlyOnceWith(
      "x".repeat(501),
    );
  });

  it.each([
    "sent", "drafted", "blocked", "failed", "closed", "unknown",
  ])("publishes the actual acknowledgement %s", async answer => {
    const bridge = host();
    bridge.send.mockResolvedValueOnce(answer);

    const actions = createActionCoordinator(bridge);

    expect(await actions.send("Continue")).toBe(answer);
    expect(actions.getSnapshot().status).toBe(answer);

    expect(bridge.send).toHaveBeenCalledTimes(1);
    expect(bridge.draft).not.toHaveBeenCalled();
  });

  it("does not retry or draft after a rejected acknowledgement", async () => {
    const bridge = host();

    bridge.send.mockRejectedValueOnce(
      new Error("connection lost"),
    );

    const actions = createActionCoordinator(bridge);

    expect(await actions.send("Continue")).toBe("unknown");
    expect(actions.getSnapshot().status).toBe("unknown");

    expect(bridge.send).toHaveBeenCalledTimes(1);
    expect(bridge.draft).not.toHaveBeenCalled();
  });

  it("does not turn a malformed draft acknowledgement into success", async () => {
    const bridge = host();
    bridge.draft.mockResolvedValueOnce(undefined);

    const actions = createActionCoordinator(bridge);

    expect(await actions.fill("Draft")).toBe("unknown");
    expect(actions.getSnapshot().status).toBe("unknown");

    expect(bridge.draft).toHaveBeenCalledTimes(1);
    expect(bridge.send).not.toHaveBeenCalled();
  });

  it("preserves uncertainty after a timeout and late acknowledgement", async () => {
    vi.useFakeTimers();

    try {
      const bridge = host();
      const pending = deferred<unknown>();
      bridge.send.mockReturnValueOnce(pending.promise);

      const actions = createActionCoordinator(bridge);
      const result = actions.send("Continue");

      await vi.advanceTimersByTimeAsync(ACK_TIMEOUT_MS);

      expect(await result).toBe("unknown");
      expect(actions.getSnapshot().status).toBe("unknown");

      pending.resolve("sent");
      await Promise.resolve();

      expect(actions.getSnapshot().status).toBe("unknown");
      expect(bridge.send).toHaveBeenCalledTimes(1);
      expect(bridge.draft).not.toHaveBeenCalled();
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("does not enable a missing or incomplete bridge", async () => {
    for (const bridge of [
      undefined, null, {}, { send: vi.fn() },
    ]) {
      const actions = createActionCoordinator(bridge);

      expect(actions.getSnapshot().available).toBe(false);
      expect(await actions.send("Continue")).toBe("nowhere");
      expect(await actions.fill("Draft")).toBe("nowhere");
    }
  });

  it("revokes a pending capability and ignores late success", async () => {
    const bridge = host();
    const pending = deferred<unknown>();
    bridge.send.mockReturnValueOnce(pending.promise);

    const actions = createActionCoordinator(bridge);
    const result = actions.send("Continue");

    actions.dispose();

    expect(await result).toBe("unknown");

    expect(actions.getSnapshot()).toEqual({
      available: false,
      status: "unknown",
    });

    pending.resolve("sent");

    expect(await actions.send("Later")).toBe("closed");
    expect(await actions.fill("Later draft")).toBe("closed");

    expect(actions.getSnapshot().status).toBe("unknown");
    expect(bridge.send).toHaveBeenCalledTimes(1);
    expect(bridge.draft).not.toHaveBeenCalled();
  });

  it("unsubscribes feedback listeners", async () => {
    const actions = createActionCoordinator(host());
    const observed = vi.fn();
    const unsubscribe = actions.subscribe(observed);

    await actions.send("First");

    expect(observed).toHaveBeenCalledTimes(2);

    unsubscribe();

    await actions.send("Second");

    expect(observed).toHaveBeenCalledTimes(2);
  });

  it("does not let a feedback listener alter delivery results", async () => {
    const bridge = host();
    const actions = createActionCoordinator(bridge);

    actions.subscribe(() => {
      throw new Error("view failed");
    });

    expect(await actions.send("Continue")).toBe("sent");
    expect(bridge.send).toHaveBeenCalledTimes(1);
  });

  it("does not dispatch if invalidated before the host call", async () => {
    const bridge = host();
    const actions = createActionCoordinator(bridge);

    actions.subscribe(() => {
      if (actions.getSnapshot().status === "pending") {
        actions.dispose();
      }
    });

    expect(await actions.send("Continue")).toBe("closed");
    expect(actions.getSnapshot().available).toBe(false);
    expect(bridge.send).not.toHaveBeenCalled();
    expect(bridge.draft).not.toHaveBeenCalled();
  });

  it("rejects a reentrant invocation during pending notification", async () => {
    const bridge = host();
    const actions = createActionCoordinator(bridge);

    let second: Promise<unknown> | undefined;

    actions.subscribe(() => {
      if (actions.getSnapshot().status === "pending") {
        second = actions.send("Second");
      }
    });

    expect(await actions.send("First")).toBe("sent");
    expect(await second).toBe("failed");
    expect(bridge.send).toHaveBeenCalledExactlyOnceWith("First");
  });
});
