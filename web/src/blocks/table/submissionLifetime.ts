// Document-local confirmed table selections.
//
// This tracks acknowledgement ownership, not host authorization.
// Pending table actions remain governed by the existing document
// action coordinator; this class does not dispatch chat messages.

import { createContext } from "react";
import type { SendResult } from "../../host/actions";
import type { SentRowsRecord } from "./sentRows";

type PendingSubmission = {
  path: string;
  record: SentRowsRecord;
};

type Confirmation = (
  path: string,
  record: SentRowsRecord,
) => void;

export class TableSubmissionLifetime {
  private active = false;

  private pending =
    new Map<object, PendingSubmission>();

  private records =
    new Map<string, SentRowsRecord>();

  private listeners =
    new Set<() => void>();

  constructor(
    private readonly ownerAvailable: () => boolean,
  ) {}

  /** Whether this lifetime and its enclosing owner remain live. */
  available(): boolean {
    return this.active && this.ownerAvailable();
  }

  activate(): void {
    this.active = true;
  }

  dispose(): void {
    this.active = false;
    this.pending.clear();
    this.records.clear();
  }

  getRecord(path: string): SentRowsRecord | null {
    return this.records.get(path) ?? null;
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  };

  begin(
    path: string,
    submitted: SentRowsRecord,
  ): object | null {
    if (
      !this.active ||
      !this.ownerAvailable() ||
      path.length === 0
    ) return null;

    const token = {};

    // Keep the dispatch snapshot independent of later edits.
    const record: SentRowsRecord = {
      ...submitted,
      rows: [...submitted.rows],
    };

    this.pending.set(token, { path, record });

    return token;
  }

  finish(
    token: object,
    outcome: SendResult,
    onConfirmed?: Confirmation,
  ): void {
    const pending = this.pending.get(token);

    // Consume every acknowledgement, including failed or
    // refused overlap attempts, exactly once.
    this.pending.delete(token);

    if (
      !pending ||
      !this.active ||
      !this.ownerAvailable() ||
      outcome !== "sent"
    ) return;

    const { path, record } = pending;

    this.records.set(path, record);

    for (const listener of [...this.listeners]) {
      if (!this.listeners.has(listener)) continue;

      try {
        listener();
      } catch {
        // View notification is separate from delivery truth.
      }
    }

    // A synchronous observer may revoke the owner while
    // confirmation is being published.
    if (
      this.active &&
      this.ownerAvailable() &&
      this.records.get(path) === record
    ) {
      onConfirmed?.(path, record);
    }
  }
}

export const TableSubmissions =
  createContext<TableSubmissionLifetime | null>(null);

export const subscribeNoTableSubmissions =
  () => () => {};
