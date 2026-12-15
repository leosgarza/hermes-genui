import { boardRosterAddress, poke } from "../core/boardRoster";
import { validateRaw } from "./hermes-adapter";
import { markToolProgressCall, setStreamingMaster, setToolProgressExpected } from "./streamed-board-store";

type RestInit = { method?: string; body?: unknown; sessionId?: string };
type Rest = (path: string, init?: RestInit) => Promise<unknown>;
type ToolProgressContext = {
  onEvent?: (type: string, listener: (event: unknown) => void) => (() => void) | void;
  onDispose?: (dispose: () => void) => void;
};

export type ProgressEvent =
  | { kind: "piece"; callId: string; sessionId: string; index: number; piece: Record<string, unknown> }
  | { kind: "scalar"; callId: string; sessionId: string; name: string; value: string | number | boolean }
  | { kind: "item"; callId: string; sessionId: string; name: string; index: number; value: string | Record<string, unknown> }
  | { kind: "done" | "aborted"; callId: string; sessionId: string };

export type DraftDoor = {
  post: (boardId: string, blocks: Record<string, unknown>[], settings: Record<string, unknown>, callId: string, sessionId: string) => Promise<unknown>;
  clear: (boardId: string, callId: string, sessionId: string) => Promise<unknown>;
};

export const TOOL_PROGRESS_EVENT = "plugin.tool-progress.args";
const TOOL = "show_blocks";
const MAX_CALLS = 8;
const MAX_PIECES = 40;
const MAX_ITEMS = 8;
const FAILURES_BEFORE_GIVING_UP = 3;
const BOARD_ADDRESS = /^[0-9a-f]{8}$/;
const SETTING_WORDS = new Set(["align", "text_align"]);

function isBoardInclude(piece: Record<string, unknown>): boolean {
  return piece.type === "include" && typeof piece.id === "string" && BOARD_ADDRESS.test(piece.id);
}

export function readProgressEvent(event: unknown): ProgressEvent | null {
  if (!event || typeof event !== "object") return null;
  const rawEvent = event as Record<string, unknown>;
  const payload = rawEvent.payload;
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
  const p = payload as Record<string, unknown>;
  if (p.v !== 2 || p.tool !== TOOL || typeof p.call_id !== "string" || !p.call_id) return null;
  const sessionId = typeof rawEvent.session_id === "string" ? rawEvent.session_id
    : typeof p.session_id === "string" ? p.session_id : "";
  const callId = p.call_id;
  switch (p.kind) {
    case "piece": {
      const piece = p.piece;
      if (typeof p.index !== "number" || !Number.isSafeInteger(p.index) || p.index < 0 || p.index >= MAX_PIECES) return null;
      if (!piece || typeof piece !== "object" || Array.isArray(piece)) return null;
      const value = piece as Record<string, unknown>;
      if (typeof value.type !== "string") return null;
      return { kind: "piece", callId, sessionId, index: p.index, piece: value };
    }
    case "scalar":
      if (typeof p.name !== "string" || (typeof p.value !== "string" && typeof p.value !== "number" && typeof p.value !== "boolean")) return null;
      return { kind: "scalar", callId, sessionId, name: p.name, value: p.value };
    case "item": {
      if (typeof p.name !== "string" || typeof p.index !== "number" || !Number.isSafeInteger(p.index) || p.index < 0 || p.index >= MAX_ITEMS) return null;
      const value = p.value;
      if (typeof value !== "string" && (!value || typeof value !== "object" || Array.isArray(value))) return null;
      return { kind: "item", callId, sessionId, name: p.name, index: p.index, value: value as string | Record<string, unknown> };
    }
    case "done":
    case "aborted":
      return { kind: p.kind, callId, sessionId };
    default:
      return null;
  }
}

export class CallFeed {
  private readonly pieces = new Map<number, Record<string, unknown>>();
  private readonly settings: Record<string, unknown> = {};
  private readonly items: Record<"links" | "follow_ups", Map<number, unknown>> = {
    links: new Map<number, unknown>(),
    follow_ups: new Map<number, unknown>(),
  };
  private target: string | null = null;
  private posted = "";
  private shown = false;
  private draining = false;
  private failures = 0;
  private stopped = false;
  private aborted = false;
  private chain: Promise<void> = Promise.resolve();

  constructor(private readonly door: DraftDoor, private readonly callId: string = "", private readonly sessionId: string = "") {}

  handle(event: ProgressEvent): void {
    if (this.stopped) return;
    switch (event.kind) {
      case "piece":
        if (!this.pieces.has(event.index) && (validateRaw(event.piece) || isBoardInclude(event.piece))) {
          this.pieces.set(event.index, event.piece);
        }
        break;
      case "scalar":
        if (event.name === "target" && typeof event.value === "string" && BOARD_ADDRESS.test(event.value)) {
          this.target ??= event.value;
        } else if (SETTING_WORDS.has(event.name) && typeof event.value === "string") {
          this.settings[event.name] = event.value;
        }
        break;
      case "item":
        if (event.name === "links") this.items.links.set(event.index, event.value);
        else if (event.name === "follow_ups") this.items.follow_ups.set(event.index, event.value);
        break;
      case "done":
        break;
      case "aborted":
        this.abort();
        return;
    }
    this.send();
  }

  stop(): void {
    this.stopped = true;
  }

  abort(): void {
    this.aborted = true;
    this.stopped = true;
    this.pieces.clear();
    if (this.shown && this.target) {
      const target = this.target;
      this.chain = this.chain.then(() => this.door.clear(target, this.callId, this.sessionId)).then(() => {}, () => {});
    }
  }

  private draftSettings(): Record<string, unknown> {
    const settings = { ...this.settings };
    for (const name of ["links", "follow_ups"] as const) {
      const found = this.items[name];
      if (found.size > 0) settings[name] = [...found.entries()].sort((a, b) => a[0] - b[0]).map(([, value]) => value);
    }
    return settings;
  }

  private contiguous(): Record<string, unknown>[] {
    const blocks: Record<string, unknown>[] = [];
    for (let index = 0; this.pieces.has(index); index += 1) blocks.push(this.pieces.get(index)!);
    return blocks;
  }

  private send(): void {
    if (!this.target || this.draining || this.aborted) return;
    this.draining = true;
    this.chain = this.chain.then(() => this.drain()).then(() => {}, () => {});
  }

  private async drain(): Promise<void> {
    try {
      while (!this.stopped && !this.aborted && this.target) {
        const blocks = this.contiguous();
        if (blocks.length === 0) return;
        const settings = this.draftSettings();
        const signature = JSON.stringify([blocks, settings]);
        if (signature === this.posted) return;
        this.posted = signature;
        this.shown = true;
        try {
          await this.door.post(this.target, blocks, settings, this.callId, this.sessionId);
          this.failures = 0;
        } catch {
          if (this.aborted) return;
          this.failures += 1;
          this.posted = "";
          if (this.failures >= FAILURES_BEFORE_GIVING_UP) {
            this.stopped = true;
            return;
          }
        }
      }
    } finally {
      this.draining = false;
    }
  }
}

/**
 * Ask the Python half whether live boards are on, before listening for any piece. The status route is the
 * one place that knows every switch; it answers with two words: `streaming` (the master switch) and
 * `active` (the master switch, the helper's presence, and the helper's own on/off state, all together).
 * Only an explicit `active: true` lets this fill listen, and only an explicit `streaming: true` turns
 * the shared master on (see `streamed-board-store.ts`, which starts off). A slow answer, a failed read
 * or a shape with missing words all count as off, and the master switch drops anything already kept, so
 * live drawing can never start ahead of an affirmative answer — an unreadable status stays silent
 * instead of drawing a board the user switched off.
 */
function statusAnswer(answer: unknown): { active: boolean; streaming: boolean } {
  const a = answer as { active?: unknown; streaming?: unknown } | null;
  return {
    active: a?.active === true,
    streaming: a?.streaming === true,
  };
}

export function registerToolProgressFill(ctx: ToolProgressContext, rest: Rest): void {
  if (typeof ctx.onEvent !== "function") return;
  const calls = new Map<string, CallFeed>();
  let allowed = false;
  void Promise.resolve().then(() => rest("/tool-progress/status")).then((answer) => {
    const status = statusAnswer(answer);
    setStreamingMaster(status.streaming && status.active);
    if (!status.active) return;
    allowed = true;
    setToolProgressExpected(true);
  }).catch(() => {});

  const door: DraftDoor = {
    post: async (boardId, blocks, settings, callId, sessionId) => {
      if (!allowed) return null;
      const init: RestInit = { method: "POST", body: { blocks, settings, call_id: callId } };
      if (sessionId) init.sessionId = sessionId;
      const answer = await rest(`/blocks/${boardId}/draft`, init);
      // show_blocks runs in a chat; use the exact session/place address the renderer claims.
      poke(boardRosterAddress(sessionId, "chat", boardId));
      return answer;
    },
    clear: (boardId, callId, sessionId) => {
      if (!allowed) return Promise.resolve(null);
      const init: RestInit = { method: "DELETE" };
      if (sessionId) init.sessionId = sessionId;
      return rest(`/blocks/${boardId}/draft?call_id=${encodeURIComponent(callId)}`, init);
    },
  };

  const off = ctx.onEvent(TOOL_PROGRESS_EVENT, (raw) => {
    if (!allowed) return;
    const event = readProgressEvent(raw);
    if (!event || !markToolProgressCall(event.callId)) return;
    let feed = calls.get(event.callId);
    if (!feed) {
      feed = new CallFeed(door, event.callId, event.sessionId);
      calls.set(event.callId, feed);
      while (calls.size > MAX_CALLS) {
        const oldest = calls.keys().next().value;
        if (oldest === undefined) break;
        calls.get(oldest)?.stop();
        calls.delete(oldest);
      }
    }
    feed.handle(event);
  });

  ctx.onDispose?.(() => {
    if (typeof off === "function") off();
    for (const feed of calls.values()) feed.stop();
    calls.clear();
  });
}
