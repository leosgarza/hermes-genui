// Form submission state belongs to one standalone board lifetime.
// This is local acknowledgement memory, not host authorization,
// persistent storage or cross-document delivery deduplication.
import { createContext } from "react";
import type { SendResult } from "../../host/actions";
import type { SentRecord } from "./sentForm";

export type SubmissionStatus = SendResult | "pending" | null;

export type SubmissionSnapshot = Readonly<{
  status: SubmissionStatus;
  record: SentRecord | null;
}>;

export const EMPTY_SUBMISSION: SubmissionSnapshot = Object.freeze({
  status: null,
  record: null,
});

export const subscribeNone = () => () => {};

type Entry = {
  snapshot: SubmissionSnapshot;
  token: object | null;
};

function locked(status: SubmissionStatus): boolean {
  return status === "pending" ||
    status === "sent" ||
    status === "unknown";
}

export class SubmissionLifetime {
  private active = false;
  private entries = new Map<string, Entry>();
  private listeners = new Set<() => void>();

  activate() {
    this.active = true;
  }

  dispose() {
    this.active = false;
    this.entries.clear();
  }

  getSnapshot(key: string): SubmissionSnapshot {
    return this.entries.get(key)?.snapshot ?? EMPTY_SUBMISSION;
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private publish(key: string, entry: Entry) {
    this.entries.set(key, entry);

    for (const listener of [...this.listeners]) {
      if (!this.listeners.has(listener)) continue;
      try {
        listener();
      } catch {
        // View notification cannot change delivery truth.
      }
    }
  }

  begin(key: string): object | null {
    const current = this.getSnapshot(key);

    if (
      !this.active ||
      current.record !== null ||
      locked(current.status) ||
      current.status === "drafted" ||
      current.status === "blocked"
    ) return null;

    const token = {};

    this.publish(key, {
      snapshot: Object.freeze({
        status: "pending",
        record: null,
      }),
      token,
    });

    return token;
  }

  finish(
    key: string,
    token: object,
    result: SendResult,
    submitted: SentRecord,
    onConfirmed?: (record: SentRecord) => void,
  ) {
    if (
      !this.active ||
      this.entries.get(key)?.token !== token
    ) return;

    const completed: Entry = {
      snapshot: Object.freeze({
        status: result,
        record: result === "sent" ? submitted : null,
      }),
      token: null,
    };

    // Consume the token and publish delivery truth before any
    // independent persistence operation. A failed save cannot
    // turn a confirmed delivery back into an editable form.
    this.publish(key, completed);

    // A synchronous observer may have revoked the board owner
    // while the completed submission was being published.
    if (
      result === "sent" &&
      this.active &&
      this.entries.get(key) === completed
    ) {
      onConfirmed?.(submitted);
    }
  }

  edit(key: string): boolean {
    const current = this.getSnapshot(key);

    if (
      !this.active ||
      current.record !== null ||
      locked(current.status)
    ) return false;

    if (current.status !== null) {
      this.publish(key, {
        snapshot: EMPTY_SUBMISSION,
        token: null,
      });
    }

    return true;
  }
}

export const FormSubmissionLifetime =
  createContext<SubmissionLifetime | null>(null);
