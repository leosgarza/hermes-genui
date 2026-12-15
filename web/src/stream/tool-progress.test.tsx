import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { StreamedBoardPreview, registerShowBlocksStreaming } from "./hermes-adapter";
import { clearAllStreamingState, resetToolProgress, setCallPreview, setStreamingMaster, streamedCallKey, streamingMasterEnabled } from "./streamed-board-store";
import { CallFeed, TOOL_PROGRESS_EVENT, readProgressEvent, registerToolProgressFill } from "./tool-progress";

afterEach(() => { cleanup(); clearAllStreamingState(); resetToolProgress(); });

const BLOCKS = [
  { type: "heading", text: "A } tricky { \"title\"" },
  { type: "kpis", items: [{ label: "A", value: 1 }] }, // the reader would add defaults; the board must keep the model's words
  { type: "callout", tone: "info", title: "T", text: "x" },
];
const ADDRESS = "7f3a09bc";

let seq = 0;
const base = (callId: string) => ({ v: 2, call_id: callId, tool: "show_blocks", seq: seq++ });
const piece = (index: number, block: unknown, callId = "call-1") => ({ payload: { ...base(callId), kind: "piece", index, piece: block } });
const scalar = (name: string, value: unknown, callId = "call-1") => ({ payload: { ...base(callId), kind: "scalar", name, value } });
const done = (callId = "call-1") => ({ payload: { ...base(callId), kind: "done" } });
const aborted = (callId = "call-1") => ({ payload: { ...base(callId), kind: "aborted" } });
const flush = async () => { for (let i = 0; i < 8; i += 1) await Promise.resolve(); };

function door() {
  const posts: Array<{ id: string; blocks: unknown[] }> = [];
  const clears: string[] = [];
  return {
    posts, clears,
    door: {
      post: async (id: string, blocks: unknown[]) => { posts.push({ id, blocks: structuredClone(blocks) }); },
      clear: async (id: string) => { clears.push(id); },
    },
  };
}

function feedWith(d: ReturnType<typeof door>) {
  const feed = new CallFeed(d.door);
  const give = (event: unknown) => { const read = readProgressEvent(event); if (read) feed.handle(read); };
  return { feed, give };
}

describe("reading the v2 contract", () => {
  it("accepts exactly the four kinds", () => {
    expect(readProgressEvent(piece(0, BLOCKS[0]))).toMatchObject({ kind: "piece", index: 0, callId: "call-1" });
    expect(readProgressEvent(scalar("target", ADDRESS))).toMatchObject({ kind: "scalar", name: "target", value: ADDRESS });
    expect(readProgressEvent(done())).toMatchObject({ kind: "done" });
    expect(readProgressEvent(aborted())).toMatchObject({ kind: "aborted" });
  });

  it("ignores anything else: old raw-text events, wrong tool, bad shapes", () => {
    const ok = piece(0, BLOCKS[0]).payload;
    expect(readProgressEvent({ payload: { v: 1, call_id: "x", tool: "show_blocks", seq: 0, offset: 0, text: "{", done: false } })).toBeNull();
    expect(readProgressEvent({ payload: { ...ok, tool: "write_file" } })).toBeNull();
    expect(readProgressEvent({ payload: { ...ok, call_id: "" } })).toBeNull();
    expect(readProgressEvent({ payload: { ...ok, kind: "text" } })).toBeNull();
    expect(readProgressEvent({ payload: { ...ok, index: -1 } })).toBeNull();
    expect(readProgressEvent({ payload: { ...ok, index: 1.5 } })).toBeNull();
    expect(readProgressEvent({ payload: { ...ok, index: 40 } })).toBeNull();
    expect(readProgressEvent({ payload: { ...ok, piece: [1] } })).toBeNull();
    expect(readProgressEvent({ payload: { ...ok, piece: { text: "no type" } } })).toBeNull();
    expect(readProgressEvent({ payload: { ...ok, piece: { type: 5 } } })).toBeNull();
    expect(readProgressEvent(scalar("target", { nested: 1 }))).toBeNull();
    expect(readProgressEvent({ payload: { ...scalar("t", "x").payload, name: 7 } })).toBeNull();
    expect(readProgressEvent(null)).toBeNull();
    expect(readProgressEvent({})).toBeNull();
  });

  it("names the event in exactly one place", () => {
    expect(TOOL_PROGRESS_EVENT).toBe("plugin.tool-progress.args");
  });
});

describe("one call's pieces", () => {
  it("posts every piece so far once the address is known, exactly as the model wrote it", async () => {
    const d = door();
    const { give } = feedWith(d);
    give(scalar("target", ADDRESS));
    give(piece(0, BLOCKS[0]));
    await flush();
    give(piece(1, BLOCKS[1]));
    await flush();
    give(piece(2, BLOCKS[2]));
    give(done());
    await flush();
    expect(d.posts.at(-1)).toEqual({ id: ADDRESS, blocks: BLOCKS });
    for (const post of d.posts) expect(BLOCKS.slice(0, post.blocks.length)).toEqual(post.blocks);
  });

  it("waits for the address when the model says it after the pieces, then draws them all at once", async () => {
    const d = door();
    const { give } = feedWith(d);
    BLOCKS.forEach((b, i) => give(piece(i, b)));
    await flush();
    expect(d.posts).toEqual([]);
    give(scalar("target", ADDRESS));
    await flush();
    expect(d.posts).toEqual([{ id: ADDRESS, blocks: BLOCKS }]);
  });

  it("never posts when no address was ever said, and ignores a target that is not 8 hex", async () => {
    const d = door();
    const { give } = feedWith(d);
    give(scalar("target", "../etc/passwd"));
    give(scalar("target", "ABCDEF12"));
    BLOCKS.forEach((b, i) => give(piece(i, b)));
    give(done());
    await flush();
    expect(d.posts).toEqual([]);
  });

  it("draws pieces in order and holds a piece back until the one before it has arrived", async () => {
    const d = door();
    const { give } = feedWith(d);
    give(scalar("target", ADDRESS));
    give(piece(2, BLOCKS[2]));
    give(piece(1, BLOCKS[1]));
    await flush();
    expect(d.posts).toEqual([]);
    give(piece(0, BLOCKS[0]));
    await flush();
    expect(d.posts.at(-1)?.blocks).toEqual(BLOCKS);
  });

  it("stops at a piece the renderer would refuse; nothing after it is drawn early", async () => {
    const d = door();
    const { give } = feedWith(d);
    give(scalar("target", ADDRESS));
    give(piece(0, BLOCKS[0]));
    give(piece(1, { type: "sundial" }));
    give(piece(2, BLOCKS[2]));
    await flush();
    expect(d.posts.at(-1)?.blocks).toEqual([BLOCKS[0]]);
  });

  it("takes a piece's first arrival; a replay of the same index changes nothing", async () => {
    const d = door();
    const { give } = feedWith(d);
    give(scalar("target", ADDRESS));
    give(piece(0, BLOCKS[0]));
    give(piece(0, { type: "heading", text: "Another" }));
    await flush();
    expect(d.posts).toEqual([{ id: ADDRESS, blocks: [BLOCKS[0]] }]);
  });

  it("an aborted call takes back what it drew and draws nothing more", async () => {
    const d = door();
    const { give } = feedWith(d);
    give(scalar("target", ADDRESS));
    give(piece(0, BLOCKS[0]));
    await flush();
    give(aborted());
    await flush();
    expect(d.clears).toEqual([ADDRESS]);
    give(piece(1, BLOCKS[1]));
    give(done());
    await flush();
    expect(d.posts.length).toBe(1);
    expect(d.clears).toEqual([ADDRESS]);
  });

  it("an abort before anything was drawn has nothing to take back", async () => {
    const d = door();
    const { give } = feedWith(d);
    give(piece(0, BLOCKS[0]));
    give(aborted());
    give(scalar("target", ADDRESS));
    await flush();
    expect(d.posts).toEqual([]);
    expect(d.clears).toEqual([]);
  });

  it("gives up after three failed posts in a row", async () => {
    let calls = 0;
    const feed = new CallFeed({ post: async () => { calls += 1; throw new Error("409"); }, clear: async () => {} });
    const give = (event: unknown) => { const read = readProgressEvent(event); if (read) feed.handle(read); };
    give(scalar("target", ADDRESS));
    for (let i = 0; i < 6; i += 1) { give(piece(i, { type: "text", text: `t${i}` })); await flush(); }
    expect(calls).toBe(3);
  });

  it("posts the newest pieces after a slow post lands, never two at once", async () => {
    let inFlight = 0;
    let most = 0;
    const seen: number[] = [];
    let release: () => void = () => {};
    const feed = new CallFeed({
      post: (_id, blocks) => {
        inFlight += 1; most = Math.max(most, inFlight); seen.push(blocks.length);
        return new Promise<void>((resolve) => { release = () => { inFlight -= 1; resolve(); }; });
      },
      clear: async () => {},
    });
    const give = (event: unknown) => { const read = readProgressEvent(event); if (read) feed.handle(read); };
    give(scalar("target", ADDRESS));
    BLOCKS.forEach((b, i) => give(piece(i, b)));
    await flush();
    release();
    await flush();
    release();
    await flush();
    expect(most).toBe(1);
    expect(seen.at(-1)).toBe(3);
  });
});

describe("an include piece (a saved board such as a photo strip)", () => {
  const INCLUDE = { type: "include", id: "3741b44e" };

  it("does not end the contiguous run: pieces after it are posted, in order, with the include in its slot", async () => {
    const d = door();
    const { give } = feedWith(d);
    give(scalar("target", ADDRESS));
    give(piece(0, BLOCKS[0]));
    give(piece(1, INCLUDE));
    await flush();
    give(piece(2, BLOCKS[1]));
    give(piece(3, BLOCKS[2]));
    give(done());
    await flush();
    expect(d.posts.at(-1)).toEqual({ id: ADDRESS, blocks: [BLOCKS[0], INCLUDE, BLOCKS[1], BLOCKS[2]] });
    const full = [BLOCKS[0], INCLUDE, BLOCKS[1], BLOCKS[2]];
    expect(d.posts.some((p) => p.blocks.length === 2)).toBe(true); // the include's own step is posted, not skipped
    for (const post of d.posts) expect(full.slice(0, post.blocks.length)).toEqual(post.blocks);
  });

  it("still fills its slot when it arrives before the pieces ahead of it", async () => {
    const d = door();
    const { give } = feedWith(d);
    give(scalar("target", ADDRESS));
    give(piece(1, INCLUDE));
    give(piece(2, BLOCKS[1]));
    await flush();
    expect(d.posts).toEqual([]);
    give(piece(0, BLOCKS[0]));
    await flush();
    expect(d.posts.at(-1)).toEqual({ id: ADDRESS, blocks: [BLOCKS[0], INCLUDE, BLOCKS[1]] });
  });

  it("is still refused when the id is not an 8-hex board address (the run stops there, as before)", async () => {
    for (const bad of [{ type: "include", id: "../etc/passwd" }, { type: "include", id: "ABCDEF12" }, { type: "include", id: "7f3a09b" },
      { type: "include", id: 12345678 }, { type: "include" }, { type: "include", id: "7f3a09bc0" }]) {
      const d = door();
      const { give } = feedWith(d);
      give(scalar("target", ADDRESS));
      give(piece(0, BLOCKS[0]));
      give(piece(1, bad));
      give(piece(2, BLOCKS[1]));
      await flush();
      expect(d.posts.at(-1)).toEqual({ id: ADDRESS, blocks: [BLOCKS[0]] });
    }
  });

  it("changes nothing for a board without one: an unknown type is still refused", async () => {
    const d = door();
    const { give } = feedWith(d);
    give(scalar("target", ADDRESS));
    give(piece(0, BLOCKS[0]));
    give(piece(1, { type: "not-a-block", id: "3741b44e" }));
    give(piece(2, BLOCKS[1]));
    await flush();
    expect(d.posts.at(-1)).toEqual({ id: ADDRESS, blocks: [BLOCKS[0]] });
  });
});

/** A status answer from the Python half, as the route gives it when live boards are on. */
const STATUS_ON = { active: true, streaming: true };

describe("wiring", () => {
  function ctxWith() {
    const listeners = new Map<string, (event: unknown) => void>();
    const disposers: Array<() => void> = [];
    return {
      listeners, disposers,
      ctx: {
        onEvent: (type: string, listener: (event: unknown) => void) => { listeners.set(type, listener); return () => listeners.delete(type); },
        onDispose: (fn: () => void) => { disposers.push(fn); },
      },
    };
  }

  it("without the plugin's events nothing happens; a host with no event door is inert", () => {
    const rest = vi.fn();
    const { ctx, listeners } = ctxWith();
    registerToolProgressFill(ctx, rest);
    expect(listeners.has(TOOL_PROGRESS_EVENT)).toBe(true);
    expect(rest).not.toHaveBeenCalled();
    registerToolProgressFill({}, rest);
  });

  it("posts the pieces to the board's draft door and takes them back on abort (DELETE)", async () => {
    const rest = vi.fn(async (path: string) => (path === "/tool-progress/status" ? STATUS_ON : { ok: true }));
    const { ctx, listeners } = ctxWith();
    registerToolProgressFill(ctx, rest);
    await flush();
    const on = listeners.get(TOOL_PROGRESS_EVENT)!;
    on(scalar("target", ADDRESS, "x#0"));
    BLOCKS.forEach((b, i) => on(piece(i, b, "x#0")));
    await flush();
    expect(rest).toHaveBeenLastCalledWith(`/blocks/${ADDRESS}/draft`, { method: "POST", body: { blocks: BLOCKS, settings: {}, call_id: "x#0" } });
    on(aborted("x#0"));
    await flush();
    expect(rest).toHaveBeenLastCalledWith(`/blocks/${ADDRESS}/draft?call_id=x%230`, { method: "DELETE" });
  });

  it("keeps several show_blocks streams of one turn apart, each with its own done", async () => {
    const rest = vi.fn(async (path: string) => (path === "/tool-progress/status" ? STATUS_ON : { ok: true }));
    const { ctx, listeners } = ctxWith();
    registerToolProgressFill(ctx, rest);
    await flush();
    const on = listeners.get(TOOL_PROGRESS_EVENT)!;
    const other = [{ type: "text", text: "second board" }];
    on(scalar("target", "aaaa1111", "outer#0"));
    on(scalar("target", "bbbb2222", "outer#1"));
    BLOCKS.forEach((b, i) => { on(piece(i, b, "outer#0")); if (i === 0) on(piece(0, other[0], "outer#1")); });
    on(done("outer#1"));
    on(done("outer#0"));
    await flush();
    const last = (id: string) => rest.mock.calls.filter((c) => (c as unknown[])[0] === `/blocks/${id}/draft`).at(-1) as unknown[];
    expect((last("aaaa1111")[1] as { body: unknown }).body).toEqual({ blocks: BLOCKS, settings: {}, call_id: "outer#0" });
    expect((last("bbbb2222")[1] as { body: unknown }).body).toEqual({ blocks: other, settings: {}, call_id: "outer#1" });
  });

  it("an abort of one stream leaves the other stream's board alone", async () => {
    const rest = vi.fn(async (path: string) => (path === "/tool-progress/status" ? STATUS_ON : { ok: true }));
    const { ctx, listeners } = ctxWith();
    registerToolProgressFill(ctx, rest);
    await flush();
    const on = listeners.get(TOOL_PROGRESS_EVENT)!;
    on(scalar("target", "aaaa1111", "o#0"));
    on(scalar("target", "bbbb2222", "o#1"));
    on(piece(0, BLOCKS[0], "o#0"));
    on(piece(0, BLOCKS[0], "o#1"));
    await flush();
    on(aborted("o#0"));
    await flush();
    const deletes = rest.mock.calls.filter((c) => (c as unknown[])[1] && ((c as unknown[])[1] as { method?: string }).method === "DELETE");
    expect(deletes.map((c) => (c as unknown[])[0])).toEqual(["/blocks/aaaa1111/draft?call_id=o%230"]);
  });

  it("lets go of everything when the plugin is disposed", () => {
    const { ctx, listeners, disposers } = ctxWith();
    registerToolProgressFill(ctx, vi.fn());
    disposers.forEach((d) => d());
    expect(listeners.has(TOOL_PROGRESS_EVENT)).toBe(false);
  });

  it("with streaming_boards off, a real helper event for an addressed board posts no draft", async () => {
    const rest = vi.fn(async (path: string) => (path === "/tool-progress/status" ? { active: false, streaming: false } : { ok: true }));
    const { ctx, listeners } = ctxWith();
    registerToolProgressFill(ctx, rest);
    await flush(); // let the off answer land before any event arrives
    expect(streamingMasterEnabled()).toBe(false);
    const on = listeners.get(TOOL_PROGRESS_EVENT)!;
    on(scalar("target", ADDRESS, "off#0"));
    BLOCKS.forEach((b, i) => on(piece(i, b, "off#0")));
    on(done("off#0"));
    on(aborted("off#0"));
    await flush();
    const drafts = rest.mock.calls.filter((c) => String((c as unknown[])[0]).includes("/draft"));
    expect(drafts).toEqual([]);
  });

  it("with the helper off (but the master switch on), a real helper event for an addressed board posts no draft", async () => {
    const rest = vi.fn(async (path: string) => (path === "/tool-progress/status" ? { active: false, streaming: true } : { ok: true }));
    const { ctx, listeners } = ctxWith();
    registerToolProgressFill(ctx, rest);
    await flush();
    expect(streamingMasterEnabled()).toBe(false);
    const on = listeners.get(TOOL_PROGRESS_EVENT)!;
    on(scalar("target", ADDRESS, "helperoff#0"));
    BLOCKS.forEach((b, i) => on(piece(i, b, "helperoff#0")));
    await flush();
    const drafts = rest.mock.calls.filter((c) => String((c as unknown[])[0]).includes("/draft"));
    expect(drafts).toEqual([]);
  });

  it("with the status answer still pending, a real helper event for an addressed board posts no draft", async () => {
    let answerStatus!: (answer: unknown) => void;
    const statusPending = new Promise<unknown>((resolve) => { answerStatus = resolve; });
    const rest = vi.fn(async (path: string) => (path === "/tool-progress/status" ? statusPending : { ok: true }));
    const { ctx, listeners } = ctxWith();
    registerToolProgressFill(ctx, rest);
    const on = listeners.get(TOOL_PROGRESS_EVENT)!;
    on(scalar("target", ADDRESS, "pending#0"));
    BLOCKS.forEach((b, i) => on(piece(i, b, "pending#0")));
    on(done("pending#0"));
    await flush();
    expect(streamingMasterEnabled()).toBe(false);
    expect(rest.mock.calls.filter((c) => String((c as unknown[])[0]).includes("/draft"))).toEqual([]);

    // A late off answer changes nothing: still no draft, and the switch stays off.
    answerStatus({ active: false, streaming: false });
    await flush();
    expect(streamingMasterEnabled()).toBe(false);
    expect(rest.mock.calls.filter((c) => String((c as unknown[])[0]).includes("/draft"))).toEqual([]);
  });

  it("with a failed status read, a real helper event for an addressed board posts no draft", async () => {
    const rest = vi.fn(async (path: string) => {
      if (path === "/tool-progress/status") throw new Error("503");
      return { ok: true };
    });
    const { ctx, listeners } = ctxWith();
    registerToolProgressFill(ctx, rest);
    await flush();
    expect(streamingMasterEnabled()).toBe(false);
    const on = listeners.get(TOOL_PROGRESS_EVENT)!;
    on(scalar("target", ADDRESS, "failed#0"));
    BLOCKS.forEach((b, i) => on(piece(i, b, "failed#0")));
    await flush();
    expect(rest.mock.calls.filter((c) => String((c as unknown[])[0]).includes("/draft"))).toEqual([]);
  });
});

describe("with the patched host's preview also present", () => {
  const props = {
    final: false, aborted: false, argumentsText: "", callKey: "index:0", callId: "call-1", callIndex: 0, offset: 0,
    sessionId: "s1", toolName: "show_blocks", turnId: "t1", running: true,
  };
  const seed = () => setCallPreview(streamedCallKey("s1", "t1", "index:0"), {
    sessionId: "s1", turnId: "t1", callKey: "index:0", callId: "call-1", status: "open",
    blocks: [{ type: "heading", text: "Preview copy" } as never],
  });

  it("draws its own preview as today when no tool-progress event has arrived", () => {
    setStreamingMaster(true); // the affirmed-on path this case describes; the store now starts off
    seed();
    expect(render(<StreamedBoardPreview {...props} />).container.textContent).toContain("Preview copy");
  });

  it("stays quiet once tool-progress is drawing THIS call's board in its own tag (no second copy)", async () => {
    const listeners = new Map<string, (event: unknown) => void>();
    const rest = vi.fn(async (path: string) => (path === "/tool-progress/status" ? STATUS_ON : { ok: true }));
    registerToolProgressFill({ onEvent: (t, l) => { listeners.set(t, l); } }, rest);
    await flush();
    listeners.get(TOOL_PROGRESS_EVENT)!(scalar("target", ADDRESS, "call-1"));
    seed();
    expect(render(<StreamedBoardPreview {...props} />).container.textContent).not.toContain("Preview copy");
  });

  it("the patched-host path still registers all its own events", () => {
    const seen: string[] = [];
    registerShowBlocksStreaming({ register: () => {}, onEvent: (t: string) => { seen.push(t); } });
    expect(seen).toContain("tool.arguments.delta");
  });
});


/** A fake board server: what the store would hold, with the same rules (tombstone by call, only the drawer's own
 *  pieces taken back) and every request held until the test lets it through, so interleavings are exact. */
function heldServer() {
  const board = { blocks: [] as unknown[], settings: {} as Record<string, unknown>, by: null as string | null };
  const cleared = new Set<string>();
  const log: string[] = [];
  const gates: Array<() => void> = [];
  const hold = () => new Promise<void>((resolve) => { gates.push(resolve); });
  const door = {
    post: async (_id: string, blocks: unknown[], settings: Record<string, unknown>, callId: string) => {
      log.push(`post:${callId}:${blocks.length}`);
      await hold();
      if (cleared.has(callId)) { log.push(`refused:${callId}`); return; }
      board.blocks = structuredClone(blocks); board.settings = { ...settings }; board.by = callId;
    },
    clear: async (_id: string, callId: string) => {
      log.push(`delete:${callId}`);
      await hold();
      cleared.add(callId);
      if (board.by === null || board.by === callId) { board.blocks = []; board.settings = {}; board.by = null; }
    },
  };
  return { board, log, door, release: async () => { const g = gates.shift(); g?.(); await flush(); await flush(); }, pending: () => gates.length };
}

describe("abort versus a post still on the wire", () => {
  it("the delete waits for the post in flight, so the stray piece never comes back", async () => {
    const s = heldServer();
    const { feed, give } = (() => { const f = new CallFeed(s.door, "c1"); return { feed: f, give: (e: unknown) => { const r = readProgressEvent(e); if (r) f.handle(r); } }; })();
    void feed;
    give(scalar("target", ADDRESS, "c1")); give(piece(0, { type: "text", text: "stray piece" }, "c1"));
    await flush();
    expect(s.log).toEqual(["post:c1:1"]); // on the wire, held
    give(aborted("c1"));
    await flush();
    expect(s.log).toEqual(["post:c1:1"]); // the delete has NOT been sent ahead of it
    await s.release(); // the post lands
    await flush();
    expect(s.log).toEqual(["post:c1:1", "delete:c1"]);
    await s.release(); // the delete lands
    expect(s.board.blocks).toEqual([]);
  });

  it("a post that was still queued when the abort came is never sent", async () => {
    const s = heldServer();
    const feed = new CallFeed(s.door, "c1");
    const give = (e: unknown) => { const r = readProgressEvent(e); if (r) feed.handle(r); };
    give(scalar("target", ADDRESS, "c1")); give(piece(0, { type: "text", text: "one" }, "c1"));
    await flush();
    give(piece(1, { type: "text", text: "two" }, "c1")); // waits behind the first
    give(aborted("c1"));
    await s.release(); await s.release();
    expect(s.log).toEqual(["post:c1:1", "delete:c1"]);
    expect(s.board.blocks).toEqual([]);
  });

  it("a failing post that lands after the abort changes nothing and does not retry", async () => {
    const calls: string[] = [];
    let fail!: (e: Error) => void;
    const feed = new CallFeed({
      post: () => { calls.push("post"); return new Promise((_r, rej) => { fail = rej; }); },
      clear: async () => { calls.push("delete"); },
    }, "c1");
    const give = (e: unknown) => { const r = readProgressEvent(e); if (r) feed.handle(r); };
    give(scalar("target", ADDRESS, "c1")); give(piece(0, BLOCKS[0], "c1"));
    await flush();
    give(aborted("c1"));
    fail(new Error("500"));
    await flush(); await flush();
    expect(calls).toEqual(["post", "delete"]);
  });

  it("a replacement call that starts right after keeps its own pieces", async () => {
    const s = heldServer();
    const a = new CallFeed(s.door, "c1");
    const b = new CallFeed(s.door, "c2");
    const give = (feed: CallFeed) => (e: unknown) => { const r = readProgressEvent(e); if (r) feed.handle(r); };
    const ga = give(a), gb = give(b);
    ga(scalar("target", ADDRESS, "c1")); ga(piece(0, { type: "text", text: "stray piece" }, "c1"));
    await flush();
    ga(aborted("c1"));
    gb(scalar("target", ADDRESS, "c2")); gb(piece(0, { type: "text", text: "real piece" }, "c2"));
    await flush();
    expect(s.pending()).toBe(2); // c1's post and c2's post, both held
    await s.release(); // c1's post lands
    await s.release(); // c2's post lands (its draft replaces the stray one)
    await s.release(); // c1's delete (queued after its post settled) lands: only c1's own pieces are taken back
    expect(s.log).toContain("delete:c1");
    expect(s.board.blocks).toEqual([{ type: "text", text: "real piece" }]);
  });
});

describe("board-level settings travel with the draft", () => {
  it("posts align / text_align words with the pieces, and re-posts when one arrives later", async () => {
    const d = door();
    const bodies: Array<Record<string, unknown>> = [];
    const feed = new CallFeed({ post: async (_i, _b, settings) => { bodies.push({ ...settings }); }, clear: async () => {} }, "c1");
    const give = (e: unknown) => { const r = readProgressEvent(e); if (r) feed.handle(r); };
    void d;
    give(scalar("target", ADDRESS, "c1"));
    give(scalar("align", "center", "c1")); give(scalar("text_align", "right", "c1"));
    give(piece(0, BLOCKS[0], "c1"));
    await flush();
    give(scalar("density", "compact", "c1")); give(scalar("bogus", "x", "c1"));
    await flush();
    expect(bodies[0]).toEqual({ align: "center", text_align: "right" });
    expect(bodies.at(-1)).toEqual({ align: "center", text_align: "right" });
  });
});
