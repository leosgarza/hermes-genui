// One document-local coordination layer around the restricted adapter.
// The host still owns authentication, routing, activation and replay checks.
import type { SendOptions, SendResult } from "../host/actions";
import { createStandaloneActions } from "./actions";

export type ActionFeedbackStatus =
  | "idle"
  | "pending"
  | SendResult;

export type ActionFeedbackSnapshot = Readonly<{
  available: boolean;
  status: ActionFeedbackStatus;
}>;

export interface ActionCoordinator {
  getSnapshot(): ActionFeedbackSnapshot;
  subscribe(listener: () => void): () => void;
  send(text: string, opts?: SendOptions): Promise<SendResult>;
  fill(text: string): Promise<SendResult>;
  dispose(): void;
}

/**
 * Own one adapter for one standalone document lifetime.
 *
 * Pending actions are never queued. An overlapping invocation is
 * refused without dispatch and cannot overwrite the active feedback.
 *
 * This is document-local coordination, not host authorization or
 * exactly-once delivery across documents.
 */
export function createActionCoordinator(
  candidate: unknown,
): ActionCoordinator {
  const adapter = createStandaloneActions(candidate);
  const listeners = new Set<() => void>();

  let disposed = false;
  let busy = false;

  let snapshot: ActionFeedbackSnapshot = Object.freeze({
    available: adapter.available,
    status: "idle",
  });

  function publish(status: ActionFeedbackStatus) {
    const available = !disposed && adapter.available;

    if (
      snapshot.status === status &&
      snapshot.available === available
    ) return;

    snapshot = Object.freeze({ available, status });

    for (const listener of [...listeners]) {
      if (!listeners.has(listener)) continue;

      try {
        listener();
      } catch {
        // View notification is not part of transport delivery.
        // A listener exception must not change an acknowledgement.
      }
    }
  }

  async function run(
    invoke: () => Promise<SendResult>,
  ): Promise<SendResult> {
    if (disposed) return "closed";
    if (!adapter.available) return "nowhere";

    // The immediate lock covers reentrant and same-batch calls,
    // independently of a future React disabled state.
    if (busy) return "failed";

    busy = true;
    publish("pending");

    if (disposed) {
      busy = false;
      return "closed";
    }

    let result: SendResult = "unknown";

    try {
      // No asynchronous scheduling before the host invocation.
      result = await invoke();
    } catch {
      // Never infer non-delivery from an interrupted invocation.
    }

    busy = false;

    if (disposed) return "unknown";

    publish(result);
    return result;
  }

  return {
    getSnapshot: () => snapshot,

    subscribe(listener) {
      if (disposed) return () => {};

      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },

    send(text, opts) {
      return run(() => adapter.send(text, opts));
    },

    fill(text) {
      return run(() => adapter.draft(text));
    },

    dispose() {
      if (disposed) return;

      disposed = true;
      adapter.dispose();

      publish(busy ? "unknown" : snapshot.status);

      listeners.clear();
    },
  };
}
