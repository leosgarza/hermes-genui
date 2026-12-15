import type { Block } from "../registry";

export type PreviewStatus = "open" | "finished" | "aborted" | "invalid" | "oversized";

export type CallPreview = {
  sessionId: string;
  turnId: string;
  callKey: string;
  callId: string | null;
  status: PreviewStatus;
  blocks: Block[];
};

export type ProvisionalBoard = {
  sessionId: string;
  boardId: string;
  turnId: string;
  blocks: Block[];
};

type StoredProvisionalBoard = ProvisionalBoard & { expiresAt: number; adopted: boolean };

const MAX_CALL_PREVIEWS = 32;
const MAX_PROVISIONAL_BOARDS = 24;
const PROVISIONAL_TTL_MS = 120_000;
const previews = new Map<string, CallPreview>();
const subscribers = new Map<string, Set<() => void>>();
const provisionalBoards = new Map<string, StoredProvisionalBoard>();

export function streamedCallKey(sessionId: string, turnId: string, callKey: string): string {
  return JSON.stringify([sessionId, turnId, callKey]);
}

function boardKey(sessionId: string, boardId: string): string {
  return JSON.stringify([sessionId, boardId]);
}

function notify(key: string): void {
  for (const subscriber of subscribers.get(key) ?? []) subscriber();
}

export function getCallPreview(key: string): CallPreview | null {
  return previews.get(key) ?? null;
}

export function subscribeCallPreview(key: string, subscriber: () => void): () => void {
  const current = subscribers.get(key) ?? new Set<() => void>();
  current.add(subscriber);
  subscribers.set(key, current);
  return () => {
    current.delete(subscriber);
    if (current.size === 0) subscribers.delete(key);
  };
}

export function setCallPreview(key: string, state: CallPreview): void {
  const previous = previews.get(key);
  if (previous === state) return;
  previews.delete(key);
  previews.set(key, state);
  while (previews.size > MAX_CALL_PREVIEWS) {
    const oldest = previews.keys().next().value;
    if (oldest === undefined) break;
    previews.delete(oldest);
    notify(oldest);
  }
  notify(key);
}

export function clearCallPreview(key: string): void {
  if (!previews.delete(key)) return;
  notify(key);
}

function pruneExpiredBoards(now = Date.now()): void {
  for (const [key, board] of provisionalBoards) {
    if (board.expiresAt <= now) provisionalBoards.delete(key);
  }
}

export function retainProvisionalBoard(
  sessionId: string,
  boardId: string,
  turnId: string,
  blocks: Block[],
): void {
  if (!sessionId || !/^[0-9a-f]{8}$/.test(boardId) || blocks.length === 0) return;
  pruneExpiredBoards();
  const key = boardKey(sessionId, boardId);
  provisionalBoards.delete(key);
  provisionalBoards.set(key, { sessionId, boardId, turnId, blocks, expiresAt: Date.now() + PROVISIONAL_TTL_MS, adopted: false });
  while (provisionalBoards.size > MAX_PROVISIONAL_BOARDS) {
    const oldest = provisionalBoards.keys().next().value;
    if (oldest === undefined) break;
    provisionalBoards.delete(oldest);
  }
}

export function peekProvisionalBoard(sessionId: string, boardId: string): ProvisionalBoard | null {
  pruneExpiredBoards();
  const board = provisionalBoards.get(boardKey(sessionId, boardId));
  if (!board) return null;
  const { expiresAt: _expiresAt, adopted: _adopted, ...visible } = board;
  return visible;
}

const takenListeners = new Set<(sessionId: string, boardId: string) => void>();

/** Told when a real board tag adopts a streamed board, so anything still holding its picture can let go. */
export function subscribeBoardTaken(listener: (sessionId: string, boardId: string) => void): () => void {
  takenListeners.add(listener);
  return () => { takenListeners.delete(listener); };
}

/**
 * The first real tag to adopt a streamed board gets it exactly once. The board is kept (until it expires or the
 * next turn starts) so that when Hermes redraws the finished message, the tag that remounts can still peek at it
 * instead of falling back to a blank "drawing…" note while it fetches the stored board again.
 */
export function takeProvisionalBoard(sessionId: string, boardId: string): ProvisionalBoard | null {
  const board = peekProvisionalBoard(sessionId, boardId);
  if (!board) return null;
  const stored = provisionalBoards.get(boardKey(sessionId, boardId));
  if (!stored || stored.adopted) return null;
  stored.adopted = true;
  for (const listener of [...takenListeners]) listener(sessionId, boardId);
  return board;
}

export function clearProvisionalBoard(sessionId: string, boardId: string): void {
  provisionalBoards.delete(boardKey(sessionId, boardId));
}

export function clearStreamingSession(sessionId: string, keepPendingBoards = false): void {
  for (const [key, preview] of previews) {
    if (preview.sessionId === sessionId) clearCallPreview(key);
  }
  if (!keepPendingBoards) {
    for (const [key, board] of provisionalBoards) {
      if (board.sessionId === sessionId) provisionalBoards.delete(key);
    }
  }
}

export function clearAllStreamingState(): void {
  for (const key of previews.keys()) notify(key);
  previews.clear();
  provisionalBoards.clear();
}

const MAX_HELPER_CALLS = 64;
const helperCalls = new Set<string>();
const hostCalls = new Set<string>();
const ignoredHelperCalls = new Set<string>();
let helperExpected = false;
/**
 * The master switch, as the Python half states it (the status route's `streaming` answer, asked once at
 * load). False means no live board at all: both doors stay quiet and the finishing tag draws the board
 * exactly as without streaming. It starts OFF and only an affirmative answer turns it on: a slow, failed
 * or missing answer counts as off, so nothing can draw live before the Python half has said yes, and an
 * explicit off silences both doors. Processes that never ask are simply silent, which is the same
 * no-op they promise a user with the switch off.
 */
let streamingMasterOn = false;

function remember(set: Set<string>, id: string): void {
  set.add(id);
  while (set.size > MAX_HELPER_CALLS) {
    const oldest = set.values().next().value;
    if (oldest === undefined) break;
    set.delete(oldest);
  }
}

function sameCall(helperId: string, hostId: string): boolean {
  return helperId === hostId || helperId.startsWith(`${hostId}#`);
}

export function markHostShown(hostCallId: string | null): void {
  if (!hostCallId || hostCalls.has(hostCallId)) return;
  for (const helperId of helperCalls) if (sameCall(helperId, hostCallId)) return;
  remember(hostCalls, hostCallId);
}

export function markToolProgressCall(callId: string): boolean {
  if (!callId) return false;
  if (helperCalls.has(callId)) return true;
  if (ignoredHelperCalls.has(callId)) return false;
  for (const hostId of hostCalls) {
    if (sameCall(callId, hostId)) {
      remember(ignoredHelperCalls, callId);
      return false;
    }
  }
  remember(helperCalls, callId);
  return true;
}

export function toolProgressCovers(hostCallId: string | null): boolean {
  if (!hostCallId) return false;
  for (const helperId of helperCalls) if (sameCall(helperId, hostCallId)) return true;
  return false;
}

export function setToolProgressExpected(expected: boolean): void {
  helperExpected = expected;
}

export function toolProgressExpected(): boolean {
  return helperExpected || helperCalls.size > 0;
}

export function resetToolProgress(): void {
  helperCalls.clear();
  hostCalls.clear();
  ignoredHelperCalls.clear();
  helperExpected = false;
  streamingMasterOn = false;
}

export function setStreamingMaster(on: boolean): void {
  streamingMasterOn = on;
  if (!on) {
    // Anything drawn live before an off answer (or while none had arrived) goes: previews cleared and
    // kept boards dropped, so an early arrival can never peek through after the switch is known off.
    for (const key of previews.keys()) notify(key);
    previews.clear();
    provisionalBoards.clear();
  }
}

export function streamingMasterEnabled(): boolean {
  return streamingMasterOn;
}