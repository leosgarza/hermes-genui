// Document-owned whole-state save coordination.
// This module neither discovers nor authorizes host capabilities.
// The caller classifies durable edits and supplies a restricted
// transport. Hermes remains authoritative for storage limits.

export type BoardState = Record<string, unknown>;

export type SaveResult = "saved" | "failed" | "unknown";

export type SaveStatus =
  | "unavailable"
  | "idle"
  | "saving"
  | SaveResult;

export type SaveTransport = (
  state: BoardState,
) => Promise<SaveResult>;

const STATE_LIMIT = 20 * 1024;
const REQUEST_LIMIT = 32 * 1024;

export const STATE_SAVE_TIMEOUT_MS = 30_000;

// Defensive local nesting bound, not a new server protocol limit.
const MAX_DEPTH = 128;

const encoder = new TextEncoder();

// With the Unicode flag, valid surrogate pairs are not matched.
const unpairedSurrogate = /[\uD800-\uDFFF]/u;

function checkedString(value: string): string {
  if (unpairedSurrogate.test(value)) {
    throw new Error("Invalid Unicode string");
  }

  return value;
}

/**
 * Copy plain JSON data without invoking getters, toJSON methods,
 * or silently converting unsupported values to null.
 * Null-prototype objects preserve arbitrary historical keys
 * without interpreting __proto__ as an assignment operation.
 */
function cloneJson(
  value: unknown,
  ancestors = new Set<object>(),
  depth = 0,
): unknown {
  if (depth > MAX_DEPTH) {
    throw new Error("JSON nesting exceeds local bound");
  }

  if (value === null || typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    return checkedString(value);
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value !== "object" || value === null) {
    throw new Error("Not a JSON value");
  }

  if (ancestors.has(value)) {
    throw new Error("Circular JSON value");
  }

  ancestors.add(value);

  try {
    if (Array.isArray(value)) {
      if (
        Object.getPrototypeOf(value) !== Array.prototype ||
        value.length > STATE_LIMIT ||
        Reflect.ownKeys(value).length !== value.length + 1
      ) {
        throw new Error("Invalid JSON array");
      }

      const copy: unknown[] = [];

      for (let index = 0; index < value.length; index++) {
        const descriptor = Object.getOwnPropertyDescriptor(
          value,
          String(index),
        );

        if (
          !descriptor ||
          !descriptor.enumerable ||
          !("value" in descriptor)
        ) {
          throw new Error("Invalid JSON array entry");
        }

        copy.push(
          cloneJson(
            descriptor.value,
            ancestors,
            depth + 1,
          ),
        );
      }

      return copy;
    }

    const proto = Object.getPrototypeOf(value);

    if (proto !== Object.prototype && proto !== null) {
      throw new Error("Not a plain JSON object");
    }

    const copy: BoardState = Object.create(null);

    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== "string") {
        throw new Error("Invalid JSON object key");
      }

      checkedString(key);

      const descriptor = Object.getOwnPropertyDescriptor(
        value,
        key,
      );

      if (
        !descriptor ||
        !descriptor.enumerable ||
        !("value" in descriptor)
      ) {
        throw new Error("Invalid JSON object entry");
      }

      copy[key] = cloneJson(
        descriptor.value,
        ancestors,
        depth + 1,
      );
    }

    return copy;
  } finally {
    ancestors.delete(value);
  }
}

function fitsLimits(state: BoardState): boolean {
  const compact = JSON.stringify(state);

  // Python's json.dumps uses a space after structural colons
  // and commas. Exclude separators inside JSON string literals.
  const tokens =
    compact.match(/"(?:\\.|[^"\\])*"|[:,]/gs) ?? [];

  const separators = tokens.reduce(
    (count, token) =>
      count + (token === ":" || token === "," ? 1 : 0),
    0,
  );

  const estimatedStoredBytes =
    encoder.encode(compact).length + separators;

  const requestBytes =
    encoder.encode(JSON.stringify({ state })).length;

  return (
    estimatedStoredBytes <= STATE_LIMIT &&
    requestBytes <= REQUEST_LIMIT
  );
}

function copyState(value: unknown): BoardState | null {
  if (
    value === null ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return null;
  }

  try {
    const copy = cloneJson(value) as BoardState;

    return fitsLimits(copy) ? copy : null;
  } catch {
    return null;
  }
}

export class StateSaveCoordinator {
  private state: BoardState | null;
  private status: SaveStatus;
  private dirty = false;
  private disposed = false;

  // A coordinator may be claimed by only one renderer owner.
  // Unclaimed coordinators also support the existing direct
  // module tests and explicit document-mount lifecycle.
  private ownerToken: object | null = null;
  private ownerActive = false;
  private inFlight: object | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private listeners = new Set<() => void>();

  constructor(
    initial: unknown,
    private readonly transport?: SaveTransport,
  ) {
    this.state = copyState(initial);

    this.status =
      this.state !== null &&
      typeof transport === "function"
        ? "idle"
        : "unavailable";
  }

  getStatus = (): SaveStatus => this.status;

  private ownerSuspended(): boolean {
    return this.ownerToken !== null && !this.ownerActive;
  }

  /**
   * Claim this coordinator for one committed renderer owner.
   *
   * A different owner cannot inherit the snapshot or writer.
   * The returned reader owns a separate defensive snapshot
   * and remains useful after explicit write revocation.
   *
   * A null result means the binding was refused, whereas
   * a reader returning undefined means no valid saved answer.
   */
  claimOwner(owner: object): ((key: string) => unknown) | null {
    if (
      this.disposed ||
      (
        this.ownerToken !== null &&
        this.ownerToken !== owner
      )
    ) return null;

    this.ownerToken = owner;
    this.ownerActive = true;

    const snapshot =
      this.state === null
        ? null
        : copyState(this.state);

    return (key: string): unknown => {
      if (
        snapshot === null ||
        !Object.hasOwn(snapshot, key)
      ) return undefined;

      return cloneJson(snapshot[key]);
    };
  }

  /**
   * Suspend authority immediately. Only the same owner may
   * synchronously reacquire during React's development-mode
   * effect replay. A genuine exit permanently retires it.
   */
  releaseOwner(owner: object): void {
    if (
      this.disposed ||
      this.ownerToken !== owner ||
      !this.ownerActive
    ) return;

    this.ownerActive = false;

    queueMicrotask(() => {
      if (
        !this.disposed &&
        this.ownerToken === owner &&
        !this.ownerActive
      ) {
        this.dispose();
      }
    });
  }

  /** A defensive copy of the locally held value. Reading does
   *  not require a writer and cannot initiate persistence. */
  read(key: string): unknown {
    if (
      this.disposed ||
      this.state === null ||
      !Object.hasOwn(this.state, key)
    ) return undefined;

    return cloneJson(this.state[key]);
  }

  subscribe = (listener: () => void): (() => void) => {
    if (this.disposed) return () => {};

    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  };

  private setStatus(status: SaveStatus): void {
    if (this.status === status) return;

    this.status = status;

    for (const listener of [...this.listeners]) {
      if (!this.listeners.has(listener)) continue;

      try {
        listener();
      } catch {
        // Observer failure cannot alter persistence truth.
      }
    }
  }

  private clearTimer(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  /**
   * True means accepted into the coordinator, not saved.
   * False means this edit was not accepted for persistence.
   * The renderer must separately report rejected edits.
   */
  edit(key: string, value: unknown): boolean {
    if (
      this.disposed ||
      this.ownerSuspended() ||
      this.state === null ||
      this.status === "unavailable" ||
      this.status === "failed" ||
      this.status === "unknown" ||
      typeof key !== "string" ||
      key.length === 0
    ) {
      return false;
    }

    const candidate: BoardState = Object.assign(
      Object.create(null),
      this.state,
    );

    candidate[key] = value;

    const validated = copyState(candidate);

    if (validated === null) {
      return false;
    }

    this.state = validated;
    this.dirty = true;

    if (this.status !== "saving") {
      this.dispatch();
    }

    return true;
  }

  private dispatch(): void {
    if (
      this.disposed ||
      this.ownerSuspended() ||
      !this.dirty ||
      this.state === null ||
      !this.transport ||
      this.inFlight !== null ||
      this.status === "failed" ||
      this.status === "unknown" ||
      this.status === "unavailable"
    ) {
      return;
    }

    // Keep the transport's snapshot separate from mutable inputs
    // and from the coordinator's latest desired state.
    const snapshot = copyState(this.state);

    if (snapshot === null) {
      this.setStatus("failed");
      return;
    }

    const token = {};

    this.dirty = false;
    this.inFlight = token;
    this.setStatus("saving");

    // A synchronous observer may revoke this owner.
    if (
      this.disposed ||
      this.ownerSuspended() ||
      this.inFlight !== token
    ) return;

    this.timer = setTimeout(
      () => this.finish(token, "unknown"),
      STATE_SAVE_TIMEOUT_MS,
    );

    void this.complete(token, snapshot, this.transport);
  }

  private async complete(
    token: object,
    snapshot: BoardState,
    transport: SaveTransport,
  ): Promise<void> {
    let result: unknown = "unknown";

    try {
      result = await transport(snapshot);
    } catch {
      // Dispatch may have succeeded before the exception.
      result = "unknown";
    }

    this.finish(token, result);
  }

  private finish(token: object, result: unknown): void {
    if (
      this.disposed ||
      this.ownerSuspended() ||
      this.inFlight !== token
    ) return;

    this.inFlight = null;
    this.clearTimer();

    const outcome: SaveResult =
      result === "saved" || result === "failed"
        ? result
        : "unknown";

    // Keep the observable status at "saving" until every
    // accepted edit in the queue has been acknowledged.
    if (outcome === "saved" && this.dirty) {
      this.dispatch();
      return;
    }

    // Failure and uncertainty never dispatch queued work.
    this.setStatus(outcome);
  }

  dispose(): void {
    if (this.disposed) return;

    this.disposed = true;
    this.ownerActive = false;
    this.inFlight = null;
    this.clearTimer();
    this.state = null;
    this.dirty = false;
    this.setStatus("unavailable");
    this.listeners.clear();
  }
}
