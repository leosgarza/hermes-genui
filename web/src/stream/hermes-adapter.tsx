import { useCallback, useSyncExternalStore, type ReactNode } from "react";

import { Blocks } from "../core/Blocks";
import { readBlocksNoted } from "../core/readBlocks";
import type { Block } from "../registry";
import { ShowBlocksReader, type ReaderState } from "./show-blocks-reader";
import {
  clearAllStreamingState,
  clearCallPreview,
  clearStreamingSession,
  getCallPreview,
  markHostShown,
  retainProvisionalBoard,
  setCallPreview,
  streamedCallKey,
  streamingMasterEnabled,
  subscribeBoardTaken,
  subscribeCallPreview,
  toolProgressCovers,
  toolProgressExpected,
} from "./streamed-board-store";

const MAX_ACTIVE_CALLS = 8;
const HOLD_LIMIT_MS = 10_000;
const HELPER_GRACE_MS = 400;
const PREVIEW_SLOT = '[data-slot="tool-argument-preview"]';
const MAX_RESULT_SCAN_DEPTH = 4;
const BOARD_ID = /::blocks\{id="([0-9a-f]{8})"\}/;

type ArgumentRendererProps = {
  final: boolean;
  aborted: boolean;
  argumentsText: string;
  callKey: string;
  callId: string | null;
  callIndex: number | null;
  offset: number;
  sessionId: string;
  toolName: string;
  turnId: string;
  running: boolean;
};

type AdapterEvent = {
  type?: string;
  session_id?: string;
  payload?: Record<string, unknown> | null;
};

type AdapterContext = {
  register: (contribution: {
    id: string;
    area: string;
    data: { tools: string[]; render: (props: ArgumentRendererProps) => ReactNode };
  }) => (() => void) | void;
  onEvent: (type: string, listener: (event: AdapterEvent) => void) => (() => void) | void;
  onDispose?: (dispose: () => void) => void;
};

type ActiveCall = {
  key: string;
  sessionId: string;
  turnId: string;
  callKey: string;
  callId: string | null;
  callIndex: number | null;
  reader: ShowBlocksReader<Block>;
  startedAt: number;
  graceTimer?: ReturnType<typeof setTimeout>;
  publishedStatus?: ReaderState;
  publishedBlocks?: string;
};

/**
 * The server refuses a whole board if any block fails its own checks, so a piece the server would reject must never
 * be drawn early. The renderer reads loosely, so this mirrors the one rule models break often: a list needs at
 * least one row with some text (blocks/list.py: check_list). Rows may sit under `items` or `rows`.
 */
function listHasAReadableRow(value: Record<string, unknown>): boolean {
  const rows = Array.isArray(value.items) ? value.items : Array.isArray(value.rows) ? value.rows : [];
  return rows.some((row) => {
    if (typeof row === "string") return row.trim().length > 0;
    if (!row || typeof row !== "object") return false;
    const fields = row as Record<string, unknown>;
    return ["title", "name", "label", "text"].some((key) => typeof fields[key] === "string" && (fields[key] as string).trim().length > 0);
  });
}

function validateBlock(value: unknown): Block | null {
  if (value && typeof value === "object" && (value as Record<string, unknown>).type === "list" &&
      !listHasAReadableRow(value as Record<string, unknown>)) return null;
  const { blocks } = readBlocksNoted([value]);
  return blocks.length === 1 ? blocks[0] : null;
}

/** Keep the raw accepted word for the server draft path; the reader is used only to validate it. */
export function validateRaw(value: unknown): Record<string, unknown> | null {
  return validateBlock(value) ? value as Record<string, unknown> : null;
}

/** Pieces in order, stopping at the first one that was refused: nothing after a bad block is drawn early. */
function contiguousBlocks(entry: ActiveCall): Block[] {
  const ordered = [...entry.reader.snapshot()].sort((left, right) => left.index - right.index);
  const blocks: Block[] = [];
  for (const piece of ordered) {
    if (piece.index !== blocks.length) break;
    blocks.push(piece.block);
  }
  return blocks;
}

function textOf(value: unknown, depth = 0): string[] {
  if (depth > MAX_RESULT_SCAN_DEPTH) return [];
  if (typeof value === "string") return value.length <= 64_000 ? [value] : [];
  if (Array.isArray(value)) return value.slice(0, 16).flatMap((item) => textOf(item, depth + 1));
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).slice(0, 16).flatMap((item) => textOf(item, depth + 1));
  }
  return [];
}

function boardIdFromResult(value: unknown): string | null {
  for (const text of textOf(value)) {
    const match = BOARD_ID.exec(text);
    if (match) return match[1];
  }
  return null;
}

function sessionIdOf(event: AdapterEvent): string {
  if (typeof event.session_id === "string") return event.session_id;
  return typeof event.payload?.session_id === "string" ? event.payload.session_id : "";
}

/** Plain counters for test harnesses; they hold no board content. */
type StreamDiagnostics = {
  callbacks: number;
  showBlocksCallbacks: number;
  completes: number;
  completesWithoutFinishedCall: number;
  holdsMade: number;
  holdsSkipped: number;
};

function newDiagnostics(): StreamDiagnostics {
  return { callbacks: 0, showBlocksCallbacks: 0, completes: 0, completesWithoutFinishedCall: 0, holdsMade: 0, holdsSkipped: 0 };
}

function diagnostics(): StreamDiagnostics {
  const holder = globalThis as typeof globalThis & { __hermesGenuiStreamDiagnostics?: StreamDiagnostics };
  return (holder.__hermesGenuiStreamDiagnostics ??= newDiagnostics());
}

/** Put a still copy exactly where the live preview sat (before the row that followed it), else at the end. */
function placeAtSpot(spot: PreviewSpot, element: HTMLElement): void {
  if (spot.before && spot.before.parentNode === spot.parent) spot.parent.insertBefore(element, spot.before);
  else spot.parent.appendChild(element);
}

/** Where a live preview sits, so a still picture of it can be kept in the same place after Hermes removes it. */
type PreviewSpot = { node: HTMLElement; parent: HTMLElement; before: Node | null; wrapperClass: string; innerClass: string };
const previewSpots = new Map<string, PreviewSpot>();

function rememberSpot(key: string, node: HTMLElement | null): void {
  if (!node) return; // keep the last known spot: Hermes unmounts the slot on the same event that settles the call
  const wrapper = node.closest(PREVIEW_SLOT);
  const parent = wrapper?.parentElement;
  if (!wrapper || !parent) return;
  previewSpots.set(key, {
    node,
    parent,
    before: wrapper.nextSibling, // the row after the live preview: the still copy goes back in this very place
    wrapperClass: wrapper.className,
    innerClass: wrapper.firstElementChild?.className ?? "",
  });
}

export function StreamedBoardPreview(props: ArgumentRendererProps) {
  const key = streamedCallKey(props.sessionId, props.turnId, props.callKey);
  const subscribe = useCallback((notify: () => void) => subscribeCallPreview(key, notify), [key]);
  const getSnapshot = useCallback(() => getCallPreview(key), [key]);
  const call = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  if (props.toolName !== "show_blocks" || props.aborted || !call || call.blocks.length === 0 ||
      (call.status !== "open" && call.status !== "finished")) return null;
  if (!streamingMasterEnabled()) return null;
  if (toolProgressCovers(props.callId)) return null;

  return (
    <section className="hb-stream-preview" aria-label="Board being built" data-call-key={props.callKey}
      ref={(node) => rememberSpot(key, node)}>
      <div className="hb-stream-preview-label" aria-live="polite">
        {call.status === "finished" ? "Board ready" : "Building board"}
      </div>
      <Blocks blocks={call.blocks} />
    </section>
  );
}

/** Wire the host-only event and transcript seam; the reader itself has no Hermes/Desktop dependency. */
export function registerShowBlocksStreaming(ctx: AdapterContext): void {
  const calls = new Map<string, ActiveCall>();
  if (typeof ctx.onEvent !== "function") return;

  // Hermes removes its preview slot when the tool finishes, but the real board only arrives with the reply text,
  // a second or two later. A still copy of the finished preview fills that gap and goes when the real tag draws.
  const holders = new Map<string, { element: HTMLElement; sessionId: string; timer: ReturnType<typeof setTimeout> }>();
  const retryHolders = new Map<string, { element: HTMLElement; timer: ReturnType<typeof setTimeout> }>();

  const releaseHolder = (holderKey: string): void => {
    const held = holders.get(holderKey);
    if (!held) return;
    holders.delete(holderKey);
    clearTimeout(held.timer);
    held.element.remove();
  };

  const releaseSession = (sessionId: string): void => {
    for (const [holderKey, held] of [...holders]) if (held.sessionId === sessionId) releaseHolder(holderKey);
    releaseRetry(sessionId);
  };

  const releaseRetry = (sessionId: string): void => {
    const held = retryHolders.get(sessionId);
    if (!held) return;
    retryHolders.delete(sessionId);
    clearTimeout(held.timer);
    held.element.remove();
  };

  const holdRetry = (entry: ActiveCall): void => {
    const spot = previewSpots.get(entry.key);
    if (!spot || !spot.parent.isConnected) return;
    releaseRetry(entry.sessionId);
    const outer = document.createElement("div");
    outer.className = spot.wrapperClass;
    outer.setAttribute("data-hb-retrying", "true");
    outer.setAttribute("aria-label", "Retrying board");
    const inner = document.createElement("div");
    inner.className = spot.innerClass;
    const preview = spot.node.cloneNode(true) as HTMLElement;
    preview.setAttribute("aria-label", "Retrying board");
    const label = preview.querySelector(".hb-stream-preview-label");
    if (label) label.textContent = "Retrying board";
    inner.appendChild(preview);
    outer.appendChild(inner);
    placeAtSpot(spot, outer);
    retryHolders.set(entry.sessionId, {
      element: outer,
      timer: setTimeout(() => releaseRetry(entry.sessionId), HOLD_LIMIT_MS),
    });
  };

  const hold = (entry: ActiveCall, boardId: string): void => {
    const spot = previewSpots.get(entry.key);
    if (!spot || !spot.parent.isConnected) {
      diagnostics().holdsSkipped += 1;
      return;
    }
    diagnostics().holdsMade += 1;
    const holderKey = JSON.stringify([entry.sessionId, boardId]);
    releaseHolder(holderKey);
    const outer = document.createElement("div");
    outer.className = spot.wrapperClass;
    outer.setAttribute("data-hb-settling", boardId);
    outer.setAttribute("aria-hidden", "true");
    const inner = document.createElement("div");
    inner.className = spot.innerClass;
    inner.appendChild(spot.node.cloneNode(true));
    outer.appendChild(inner);
    placeAtSpot(spot, outer);
    holders.set(holderKey, {
      element: outer,
      sessionId: entry.sessionId,
      timer: setTimeout(() => releaseHolder(holderKey), HOLD_LIMIT_MS),
    });
  };

  const unsubscribeTaken = subscribeBoardTaken((sessionId, boardId) => {
    const holderKey = JSON.stringify([sessionId, boardId]);
    const taken = holders.get(holderKey);
    if (!taken) return;
    // The real board is already in the transcript (the tag adopts it before it paints). Take the copy out of
    // the layout in the same frame so the two never stack, and nothing below the board moves a second time.
    taken.element.style.display = "none";
    // Two frames: the real board must be painted before the copy goes, so the screen never shows neither. A hidden
    // window pauses frames, so a timer lets go anyway; it is long enough that a merely busy window paints first.
    let released = false;
    const letGo = () => {
      if (released) return;
      released = true;
      releaseHolder(holderKey);
    };
    requestAnimationFrame(() => requestAnimationFrame(letGo));
    setTimeout(letGo, 1500);
  });

  const dropCall = (entry: ActiveCall): void => {
    if (entry.graceTimer) clearTimeout(entry.graceTimer);
    calls.delete(entry.key);
    previewSpots.delete(entry.key);
    clearCallPreview(entry.key);
  };

  const publish = (entry: ActiveCall): void => {
    if (!streamingMasterEnabled()) return;
    const status = entry.reader.state;
    const covered = toolProgressCovers(entry.callId);
    const waiting = !covered && toolProgressExpected() && Date.now() - entry.startedAt < HELPER_GRACE_MS;
    if (waiting && !entry.graceTimer && calls.get(entry.key) === entry) {
      entry.graceTimer = setTimeout(() => {
        entry.graceTimer = undefined;
        if (calls.get(entry.key) === entry) publish(entry);
      }, HELPER_GRACE_MS - (Date.now() - entry.startedAt) + 5);
    }
    const blocks = !covered && !waiting && (status === "open" || status === "finished") ? contiguousBlocks(entry) : [];
    if (blocks.length > 0) markHostShown(entry.callId);
    const signature = JSON.stringify(blocks);
    if (entry.publishedStatus === status && entry.publishedBlocks === signature) return;
    entry.publishedStatus = status;
    entry.publishedBlocks = signature;
    setCallPreview(entry.key, {
      sessionId: entry.sessionId,
      turnId: entry.turnId,
      callKey: entry.callKey,
      callId: entry.callId,
      status,
      blocks,
    });
  };

  const makeCall = (sessionId: string, payload: Record<string, unknown>): ActiveCall => {
    const turnId = typeof payload.turn_id === "string" ? payload.turn_id : "";
    const callKey = typeof payload.call_key === "string" ? payload.call_key : "";
    const key = streamedCallKey(sessionId, turnId, callKey);
    const entry: ActiveCall = {
      key,
      sessionId,
      turnId,
      callKey,
      callId: typeof payload.call_id === "string" ? payload.call_id : null,
      callIndex: typeof payload.call_index === "number" ? payload.call_index : null,
      reader: new ShowBlocksReader<Block>(validateBlock),
      startedAt: Date.now(),
    };
    calls.set(key, entry);
    while (calls.size > MAX_ACTIVE_CALLS) {
      const oldest = calls.values().next().value as ActiveCall | undefined;
      if (!oldest) break;
      dropCall(oldest);
    }
    return entry;
  };

  const onDelta = (event: AdapterEvent): void => {
    if (!streamingMasterEnabled()) return;
    const payload = event.payload;
    const diagnostic = globalThis as typeof globalThis & {
      __hermesGenuiStreamDiagnostics?: StreamDiagnostics;
    };
    const counts = diagnostic.__hermesGenuiStreamDiagnostics ??= newDiagnostics();
    counts.callbacks += 1;
    if (payload?.tool_name === "show_blocks") counts.showBlocksCallbacks += 1;
    if (!payload || payload.tool_name !== "show_blocks") return;
    const sessionId = typeof event.session_id === "string" ? event.session_id
      : typeof payload.session_id === "string" ? payload.session_id : "";
    const turnId = typeof payload.turn_id === "string" ? payload.turn_id : "";
    const callKey = typeof payload.call_key === "string" ? payload.call_key : "";
    if (!sessionId || !turnId || !callKey) return;

    const key = streamedCallKey(sessionId, turnId, callKey);
    let entry = calls.get(key);
    const offset = typeof payload.offset === "number" ? payload.offset : 0;
    if (!entry || (entry.reader.state !== "open" && offset === 0)) entry = makeCall(sessionId, payload);
    if (typeof payload.call_id === "string") entry.callId = payload.call_id;
    if (typeof payload.call_index === "number") entry.callIndex = payload.call_index;

    entry.reader.pushFragment(typeof payload.fragment === "string" ? payload.fragment : "", offset);
    if (payload.aborted === true) entry.reader.finish({ aborted: true });
    else if (payload.final === true) entry.reader.finish();
    publish(entry);
    if (entry.reader.snapshot().length > 0 && retryHolders.has(sessionId)) {
      requestAnimationFrame(() => requestAnimationFrame(() => releaseRetry(sessionId)));
    }
  };

  const onComplete = (event: AdapterEvent): void => {
    if (!streamingMasterEnabled()) return;
    const payload = event.payload;
    if (!payload || payload.name !== "show_blocks") return;
    const sessionId = typeof event.session_id === "string" ? event.session_id
      : typeof payload.session_id === "string" ? payload.session_id : "";
    if (!sessionId) return;
    const toolId = typeof payload.tool_id === "string" ? payload.tool_id : "";
    const candidates = [...calls.values()].filter((entry) =>
      entry.sessionId === sessionId && entry.reader.state === "finished" &&
      (!toolId || entry.callId === toolId));
    const entry = candidates.length === 1 ? candidates[0] : undefined;
    diagnostics().completes += 1;
    if (!entry) {
      diagnostics().completesWithoutFinishedCall += 1;
      for (const candidate of [...calls.values()]) {
        if (candidate.sessionId === sessionId && (toolId ? candidate.callId === toolId : true)) dropCall(candidate);
      }
      return;
    }

    const boardId = payload.error ? null : boardIdFromResult(payload.result);
    const blocks = contiguousBlocks(entry);
    if (boardId && blocks.length > 0) {
      retainProvisionalBoard(sessionId, boardId, entry.turnId, blocks);
      hold(entry, boardId);
    } else if (payload.error && blocks.length > 0) {
      holdRetry(entry);
    }
    dropCall(entry);
  };

  const onTurnStart = (event: AdapterEvent): void => {
    const sessionId = sessionIdOf(event);
    if (!sessionId) return;
    for (const entry of [...calls.values()]) if (entry.sessionId === sessionId) dropCall(entry);
    releaseSession(sessionId);
    clearStreamingSession(sessionId);
  };

  const onTurnEnd = (event: AdapterEvent): void => {
    const sessionId = sessionIdOf(event);
    if (!sessionId) return;
    for (const entry of [...calls.values()]) if (entry.sessionId === sessionId) dropCall(entry);
    releaseSession(sessionId);
    clearStreamingSession(sessionId, true);
  };

  ctx.register({
    id: "hermes-genui-streaming-board",
    area: "transcript.toolArguments",
    data: {
      tools: ["show_blocks"],
      render: (props) => <StreamedBoardPreview {...props} />,
    },
  });
  ctx.onEvent("tool.arguments.delta", onDelta);
  ctx.onEvent("tool.complete", onComplete);
  ctx.onEvent("message.start", onTurnStart);
  ctx.onEvent("message.complete", onTurnEnd);
  ctx.onEvent("error", onTurnEnd);
  ctx.onDispose?.(() => {
    unsubscribeTaken();
    for (const holderKey of [...holders.keys()]) releaseHolder(holderKey);
    for (const sessionId of [...retryHolders.keys()]) releaseRetry(sessionId);
    for (const entry of [...calls.values()]) dropCall(entry);
    calls.clear();
    clearAllStreamingState();
  });
}
