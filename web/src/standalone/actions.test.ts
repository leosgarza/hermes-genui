import { describe, expect, it, vi } from "vitest";
import {
  createStandaloneActions,
  MAX_ACTION_BYTES,
  ACK_TIMEOUT_MS,
} from "./actions";

function fakeHost(
  sent: unknown = "sent",
  drafted: unknown = "drafted",
) {
  return {
    send: vi.fn(async (_text: string) => sent),
    draft: vi.fn(async (_text: string) => drafted),
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

describe("standalone message policy", () => {
  it.each([
    [1, false, "send"],
    [119, false, "send"],
    [120, false, "send"],
    [121, false, "draft"],
    [500, false, "draft"],
    [501, false, "draft"],
    [120, true, "send"],
    [121, true, "send"],
    [499, true, "send"],
    [500, true, "send"],
    [501, true, "draft"],
  ] as const)(
    "%i code units, force=%s uses %s",
    async (length, force, operation) => {
      const host = fakeHost();
      const actions = createStandaloneActions(host);
      const text = "x".repeat(length);

      expect(await actions.send(text, { force })).toBe(
        operation === "send" ? "sent" : "drafted",
      );

      expect(host[operation]).toHaveBeenCalledExactlyOnceWith(text);
      expect(
        host[operation === "send" ? "draft" : "send"],
      ).not.toHaveBeenCalled();
    },
  );

  it("counts UTF-16 code units without cutting Unicode text", async () => {
    const host = fakeHost();
    const actions = createStandaloneActions(host);
    const short = "😀".repeat(60);
    const long = "😀".repeat(61);

    expect(short.length).toBe(120);
    expect(await actions.send(short)).toBe("sent");
    expect(await actions.send(long)).toBe("drafted");

    expect(host.send).toHaveBeenCalledExactlyOnceWith(short);
    expect(host.draft).toHaveBeenCalledExactlyOnceWith(long);
  });

  it.each([
    "/reset",
    " !example",
    " @file:example.txt",
    "Read @url:https://example.org",
    "Review @diff",
    "Review @staged",
    "\u200b/reset",
    "\u200d!example",
    "\ufeff@file:example.txt",
    "Read @fi\u200ble:example.txt",
  ])("never directly submits guarded text: %s", async (text) => {
    const host = fakeHost();
    const actions = createStandaloneActions(host);

    expect(await actions.send(text, { force: true })).toBe("blocked");
    expect(host.send).not.toHaveBeenCalled();
    expect(host.draft).toHaveBeenCalledExactlyOnceWith(text);
  });

  it.each([
    "Email person@example.org",
    "Meet @ 5pm",
    "Plan day two",
  ])("does not overblock ordinary text: %s", async (text) => {
    const host = fakeHost();

    expect(await createStandaloneActions(host).send(text)).toBe("sent");
    expect(host.send).toHaveBeenCalledExactlyOnceWith(text);
    expect(host.draft).not.toHaveBeenCalled();
  });

  it("explicit draft never becomes an automatic send", async () => {
    const host = fakeHost();

    expect(
      await createStandaloneActions(host).draft("Short message"),
    ).toBe("drafted");

    expect(host.send).not.toHaveBeenCalled();
    expect(host.draft).toHaveBeenCalledExactlyOnceWith("Short message");
  });

  it("preserves the exact submitted text", async () => {
    const host = fakeHost();
    const text = "  A message\nwith details.\t ";

    expect(await createStandaloneActions(host).send(text)).toBe("sent");
    expect(host.send).toHaveBeenCalledExactlyOnceWith(text);
  });
});

describe("bounded action payloads", () => {
  it.each(["", " ", "\n\t", "\u00a0"])(
    "rejects blank text without dispatch",
    async (text) => {
      const host = fakeHost();
      const actions = createStandaloneActions(host);

      expect(await actions.send(text)).toBe("failed");
      expect(await actions.draft(text)).toBe("failed");
      expect(host.send).not.toHaveBeenCalled();
      expect(host.draft).not.toHaveBeenCalled();
    },
  );

  it("rejects invalid runtime payload types", async () => {
    const host = fakeHost();
    const actions = createStandaloneActions(host);

    for (const value of [null, undefined, 123, {}, []]) {
      expect(
        await actions.send(value as unknown as string),
      ).toBe("failed");
    }

    expect(host.send).not.toHaveBeenCalled();
    expect(host.draft).not.toHaveBeenCalled();
  });

  it("accepts the exact UTF-8 ceiling", async () => {
    const host = fakeHost();
    const text = "x".repeat(MAX_ACTION_BYTES);

    expect(await createStandaloneActions(host).send(text)).toBe("drafted");
    expect(host.draft).toHaveBeenCalledExactlyOnceWith(text);
  });

  it("rejects text beyond the UTF-8 ceiling without truncating", async () => {
    const host = fakeHost();
    const actions = createStandaloneActions(host);

    const text = "x".repeat(MAX_ACTION_BYTES + 1);

    expect(await actions.send(text)).toBe("failed");
    expect(await actions.draft(text)).toBe("failed");

    expect(host.send).not.toHaveBeenCalled();
    expect(host.draft).not.toHaveBeenCalled();
  });

  it("enforces a byte limit rather than only string length", async () => {
    const host = fakeHost();
    const actions = createStandaloneActions(host);
    const text = "é".repeat(MAX_ACTION_BYTES / 2);

    expect(await actions.draft(text)).toBe("drafted");
    expect(await actions.draft(text + "é")).toBe("failed");

    expect(host.draft).toHaveBeenCalledExactlyOnceWith(text);
  });
});

describe("truthful host acknowledgements", () => {
  it.each([
    "sent", "drafted", "blocked", "failed", "closed", "unknown",
  ] as const)("preserves send acknowledgement %s", async (answer) => {
    const host = fakeHost(answer);

    expect(await createStandaloneActions(host).send("Hello")).toBe(answer);
    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.draft).not.toHaveBeenCalled();
  });

  it.each([
    "drafted", "failed", "closed", "unknown",
  ] as const)("preserves draft acknowledgement %s", async (answer) => {
    const host = fakeHost("sent", answer);

    expect(await createStandaloneActions(host).draft("Hello")).toBe(answer);
    expect(host.draft).toHaveBeenCalledTimes(1);
    expect(host.send).not.toHaveBeenCalled();
  });

  it.each([
    "failed", "closed", "unknown",
  ] as const)("does not claim a blocked draft was kept: %s", async (answer) => {
    const host = fakeHost("sent", answer);

    expect(
      await createStandaloneActions(host).send("/reset"),
    ).toBe(answer);

    expect(host.send).not.toHaveBeenCalled();
    expect(host.draft).toHaveBeenCalledTimes(1);
  });

  it.each([
    true, false, null, undefined, "ok", "nowhere", { sent: true },
  ])("rejects malformed host acknowledgements", async (answer) => {
    const host = fakeHost();

    // Passing undefined to fakeHost's default parameter would
    // substitute "sent", rather than test a missing acknowledgement.
    host.send.mockResolvedValueOnce(answer);

    expect(await createStandaloneActions(host).send("Hello")).toBe("unknown");
    expect(host.send).toHaveBeenCalledExactlyOnceWith("Hello");
    expect(host.draft).not.toHaveBeenCalled();
  });

  it.each(["sent", "blocked"])(
    "does not accept incompatible draft acknowledgement %s",
    async (answer) => {
      const host = fakeHost("sent", answer);

      expect(await createStandaloneActions(host).draft("Hello")).toBe("unknown");
      expect(host.send).not.toHaveBeenCalled();
    },
  );

  it("rejects a non-asynchronous host acknowledgement", async () => {
    const host = {
      send: vi.fn(() => "sent"),
      draft: vi.fn(async () => "drafted"),
    };

    expect(await createStandaloneActions(host).send("Hello")).toBe("unknown");
    expect(host.draft).not.toHaveBeenCalled();
  });

  it("waits for the host before reporting success", async () => {
    const pending = deferred<unknown>();
    const host = fakeHost();
    host.send.mockReturnValueOnce(pending.promise);

    const result = createStandaloneActions(host).send("Hello");
    const settled = vi.fn();
    void result.then(settled);

    await Promise.resolve();
    expect(settled).not.toHaveBeenCalled();

    pending.resolve("sent");
    expect(await result).toBe("sent");
  });

  it("treats a rejection after dispatch as unknown", async () => {
    const host = fakeHost();
    host.send.mockRejectedValueOnce(new Error("connection lost"));

    expect(await createStandaloneActions(host).send("Hello")).toBe("unknown");

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.draft).not.toHaveBeenCalled();
  });

  it("treats a synchronous host exception as uncertain", async () => {
    const host = fakeHost();
    host.send.mockImplementationOnce(() => {
      throw new Error("host interrupted");
    });

    expect(await createStandaloneActions(host).send("Hello")).toBe("unknown");

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.draft).not.toHaveBeenCalled();
  });

  it("treats draft rejection as unknown without sending", async () => {
    const host = fakeHost();
    host.draft.mockRejectedValueOnce(new Error("connection lost"));

    expect(await createStandaloneActions(host).draft("Hello")).toBe("unknown");

    expect(host.draft).toHaveBeenCalledTimes(1);
    expect(host.send).not.toHaveBeenCalled();
  });
});

describe("bridge availability and lifecycle", () => {
  it.each([
    undefined, null, {}, { send: () => {} }, { draft: () => {} },
  ])("does not enable an incomplete bridge", async (bridge) => {
    const actions = createStandaloneActions(bridge);

    expect(actions.available).toBe(false);
    expect(await actions.send("Hello")).toBe("nowhere");
    expect(await actions.draft("Hello")).toBe("nowhere");
  });

  it("dispatches only text, without caller-selected routing", async () => {
    const host = fakeHost();
    const actions = createStandaloneActions(host);

    await actions.send("Hello", { force: true });
    await actions.draft("Draft");

    expect(host.send).toHaveBeenCalledExactlyOnceWith("Hello");
    expect(host.draft).toHaveBeenCalledExactlyOnceWith("Draft");
  });

  it("captures the host methods and preserves their receiver", async () => {
    const original = vi.fn(function (this: unknown) {
      expect(this).toBe(host);
      return Promise.resolve("sent");
    });

    const host = {
      send: original,
      draft: vi.fn(async () => "drafted"),
    };

    const actions = createStandaloneActions(host);
    host.send = vi.fn(async () => "failed");

    expect(await actions.send("Hello")).toBe("sent");
    expect(original).toHaveBeenCalledTimes(1);
    expect(host.send).not.toHaveBeenCalled();
  });

  it("times out to unknown and ignores a late success", async () => {
    vi.useFakeTimers();

    try {
      const host = fakeHost();
      const pending = deferred<unknown>();
      host.send.mockReturnValueOnce(pending.promise);

      const actions = createStandaloneActions(host);
      const result = actions.send("Hello");

      await vi.advanceTimersByTimeAsync(ACK_TIMEOUT_MS);

      expect(await result).toBe("unknown");

      pending.resolve("sent");
      await Promise.resolve();

      expect(await result).toBe("unknown");
      expect(host.send).toHaveBeenCalledTimes(1);
      expect(host.draft).not.toHaveBeenCalled();
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("clears the acknowledgement timer after success", async () => {
    vi.useFakeTimers();

    try {
      const actions = createStandaloneActions(fakeHost());

      expect(await actions.send("Hello")).toBe("sent");
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("revokes pending operations without reporting false failure", async () => {
    const host = fakeHost();
    const pending = deferred<unknown>();
    host.send.mockReturnValueOnce(pending.promise);

    const actions = createStandaloneActions(host);
    const result = actions.send("Hello");

    actions.dispose();

    expect(actions.available).toBe(false);
    expect(await result).toBe("unknown");

    pending.resolve("sent");

    expect(await result).toBe("unknown");
    expect(await actions.send("Later")).toBe("closed");
    expect(await actions.draft("Later")).toBe("closed");

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.draft).not.toHaveBeenCalled();

    actions.dispose();
  });

  it("never dispatches through an already disposed adapter", async () => {
    const host = fakeHost();
    const actions = createStandaloneActions(host);

    actions.dispose();

    expect(await actions.send("Hello")).toBe("closed");
    expect(await actions.draft("Hello")).toBe("closed");

    expect(host.send).not.toHaveBeenCalled();
    expect(host.draft).not.toHaveBeenCalled();
  });
});
