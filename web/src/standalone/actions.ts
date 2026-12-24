// The standalone page's narrow action adapter.
// Destination ownership and transport security remain host responsibilities.
import { actsBeforeTheModel } from "../core/fields";
import { MAX_SENT, type SendOptions } from "../host/actions";

export const MAX_DIRECT_SEND = 500;

// Provisional application-level limit, measured on the text rather than
// its transport envelope. The host independently enforces its own limits.
export const MAX_ACTION_BYTES = 256 * 1024;
export const ACK_TIMEOUT_MS = 30_000;

export type HostSendResult =
  | "sent"
  | "drafted"
  | "blocked"
  | "failed"
  | "closed"
  | "unknown";

export type HostDraftResult = Exclude<
  HostSendResult, "sent" | "blocked"
>;

export interface HermesBoardActions {
  send(text: string): Promise<HostSendResult>;
  draft(text: string): Promise<HostDraftResult>;
}

export type StandaloneSendResult = HostSendResult | "nowhere";
export type StandaloneDraftResult = HostDraftResult | "nowhere";

type Operation = "send" | "draft";
type HostMethod = (text: string) => unknown;

export interface StandaloneActions {
  readonly available: boolean;
  send(text: string, options?: SendOptions): Promise<StandaloneSendResult>;
  draft(text: string): Promise<StandaloneDraftResult>;
  dispose(): void;
}

function validPayload(text: unknown): text is string {
  return (
    typeof text === "string" &&
    text.length <= MAX_ACTION_BYTES &&
    text.trim().length > 0 &&
    new TextEncoder().encode(text).byteLength <= MAX_ACTION_BYTES
  );
}

function draftResult(value: unknown): HostDraftResult {
  switch (value) {
    case "drafted":
    case "failed":
    case "closed":
    case "unknown":
      return value;
    default:
      return "unknown";
  }
}

function sendResult(value: unknown): HostSendResult {
  if (value === "sent" || value === "blocked") return value;
  return draftResult(value);
}

/**
 * Capture one host-provided capability for one document lifetime.
 * No browser globals, REST routes, destination identifiers or storage
 * are consulted here. A real host must authorize each invocation.
 */
export function createStandaloneActions(
  candidate: unknown,
): StandaloneActions {
  let methods: Record<Operation, HostMethod> | undefined;

  try {
    if (candidate && typeof candidate === "object") {
      const host = candidate as Partial<HermesBoardActions>;
      const send = host.send;
      const draft = host.draft;

      if (typeof send === "function" && typeof draft === "function") {
        methods = {
          send: send.bind(host),
          draft: draft.bind(host),
        };
      }
    }
  } catch {
    // An incomplete or unreadable capability does not enable actions.
  }

  let disposed = false;
  const pending = new Set<() => void>();

  function invoke(
    operation: Operation,
    text: string,
  ): Promise<StandaloneSendResult> {
    if (disposed) return Promise.resolve("closed");
    if (!methods) return Promise.resolve("nowhere");
    if (!validPayload(text)) return Promise.resolve("failed");

    const call = methods[operation];

    return new Promise((resolve) => {
      let settled = false;
      let timer: ReturnType<typeof setTimeout>;

      const finish = (answer: StandaloneSendResult) => {
        if (settled) return;

        settled = true;
        clearTimeout(timer);
        pending.delete(invalidate);
        resolve(answer);
      };

      const invalidate = () => finish("unknown");

      pending.add(invalidate);
      timer = setTimeout(invalidate, ACK_TIMEOUT_MS);

      try {
        // Invoke synchronously from the originating action, without
        // introducing an extra asynchronous dispatch or fallback.
        const response = call(text);

        if (
          response === null ||
          (typeof response !== "object" &&
            typeof response !== "function") ||
          typeof (response as PromiseLike<unknown>).then !== "function"
        ) {
          finish("unknown");
          return;
        }

        void Promise.resolve(response).then(
          (answer) => finish(
            operation === "send"
              ? sendResult(answer)
              : draftResult(answer),
          ),
          invalidate,
        );
      } catch {
        // A thrown call may already have dispatched. Do not retry,
        // insert another draft or claim that nothing happened.
        invalidate();
      }
    });
  }

  return {
    get available() {
      return !disposed && methods !== undefined;
    },

    async send(text, options) {
      if (disposed) return "closed";
      if (!methods) return "nowhere";
      if (!validPayload(text)) return "failed";

      const guarded = actsBeforeTheModel(text);
      const shouldDraft =
        guarded ||
        text.length > MAX_DIRECT_SEND ||
        (options?.force !== true && text.length > MAX_SENT);

      const answer = await invoke(
        shouldDraft ? "draft" : "send",
        text,
      );

      // "blocked" implies the guarded message actually reached the
      // composer. A refusal or uncertain draft must retain its result.
      return guarded && answer === "drafted" ? "blocked" : answer;
    },

    async draft(text) {
      const answer = await invoke("draft", text);
      return answer === "nowhere" ? answer : draftResult(answer);
    },

    dispose() {
      if (disposed) return;
      disposed = true;

      for (const invalidate of [...pending]) {
        invalidate();
      }

      pending.clear();
      methods = undefined;
    },
  };
}
