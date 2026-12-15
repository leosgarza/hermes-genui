export type ReaderState = "open" | "finished" | "aborted" | "invalid" | "oversized";
export type ReaderError = { reason: string; at: number };
export type CompletedBlock<T> = { key: string; index: number; block: T };

export type BlockValidator<T> = (value: unknown) => T | null | undefined | false;

export type ShowBlocksReaderOptions = {
  /** Maximum accumulated JSON length in UTF-16 code units. */
  maxInputChars?: number;
  /** Maximum number of top-level block values accepted by show_blocks. */
  maxBlocks?: number;
  /** Keep parser diagnostics bounded even when input is adversarial. */
  maxErrors?: number;
};

type Stage =
  | "root-start"
  | "root-key-or-end"
  | "root-key-string"
  | "root-colon"
  | "root-value"
  | "root-after-value"
  | "blocks-array"
  | "block-object"
  | "skip-value"
  | "done"
  | "failed";

type SkipAfter = "root" | "array";
type ValueScan = {
  kind: "string" | "compound" | "primitive";
  after: SkipAfter;
  escaped: boolean;
  inString: boolean;
  stack: Array<"}" | "]">;
};

const DEFAULT_MAX_INPUT_CHARS = 512 * 1024;
const DEFAULT_MAX_BLOCKS = 40;
const DEFAULT_MAX_ERRORS = 64;
const isWhitespace = (value: string) => value === " " || value === "\n" || value === "\r" || value === "\t";
const DEFERRED_TOOL_CALL_HEADER = /^\s*\{\s*"calls"\s*:\s*\[\s*\{\s*"name"\s*:\s*("(?:\\.|[^"\\])*")\s*,\s*"arguments"\s*:\s*/s;
const MAX_DEFERRED_NESTING = 128;

type RootKeyResult = { kind: "incomplete" } | { kind: "invalid" } | { kind: "key"; value: string };

function readRootFirstKey(text: string): RootKeyResult {
  let index = 0;
  while (index < text.length && isWhitespace(text[index])) index += 1;
  if (index === text.length) return { kind: "incomplete" };
  if (text[index] !== "{") return { kind: "invalid" };
  index += 1;
  while (index < text.length && isWhitespace(text[index])) index += 1;
  if (index === text.length) return { kind: "incomplete" };
  if (text[index] !== '"') return { kind: "invalid" };
  const start = index;
  let escaped = false;
  for (index += 1; index < text.length; index += 1) {
    const current = text[index];
    if (escaped) escaped = false;
    else if (current === "\\") escaped = true;
    else if (current === '"') {
      try {
        const value: unknown = JSON.parse(text.slice(start, index + 1));
        return typeof value === "string" ? { kind: "key", value } : { kind: "invalid" };
      } catch {
        return { kind: "invalid" };
      }
    }
  }
  return { kind: "incomplete" };
}

function deferredArgumentsSnapshot(text: string): string | null {
  const header = DEFERRED_TOOL_CALL_HEADER.exec(text);
  if (!header) return null;
  try {
    if (JSON.parse(header[1]) !== "show_blocks") return null;
  } catch {
    return null;
  }

  const start = header[0].length;
  if (text[start] !== "{") return null;
  const stack: Array<"}" | "]"> = [];
  let inString = false;
  let escaped = false;
  for (let index = start; index < text.length; index += 1) {
    const current = text[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (current === "\\") escaped = true;
      else if (current === '"') inString = false;
      continue;
    }
    if (current === '"') inString = true;
    else if (current === "{") stack.push("}");
    else if (current === "[") stack.push("]");
    else if (current === "}" || current === "]") {
      if (stack.at(-1) !== current) return text.slice(start, index + 1);
      stack.pop();
      if (stack.length === 0) return text.slice(start, index + 1);
    }
    if (stack.length > MAX_DEFERRED_NESTING) return null;
  }
  return text.slice(start);
}

/**
 * Incrementally finds closed objects in a growing `{ "blocks": [...] }` JSON argument.
 *
 * The module is host-neutral: callers supply the schema validator and may feed either ordered
 * fragments (`pushFragment`) or full growing snapshots (`pushSnapshot`). Offsets use UTF-16
 * code units, matching JavaScript strings and the Hermes gateway event contract.
 */
export class ShowBlocksReader<T = unknown> {
  private readonly validateBlock: BlockValidator<T>;
  private readonly maxInputChars: number;
  private readonly maxBlocks: number;
  private readonly maxErrors: number;
  private text = "";
  private inputMode: "unknown" | "direct" | "deferred" = "unknown";
  private deferredReader: ShowBlocksReader<T> | null = null;
  private cursor = 0;
  private stage: Stage = "root-start";
  private pendingKey: string | null = null;
  private keyStart = -1;
  private keyCursor = -1;
  private keyEscaped = false;
  private valueScan: ValueScan | null = null;
  private arrayExpect: "value-or-end" | "comma-or-end" = "value-or-end";
  private blocksPropertyCount = 0;
  private blocksArrayFound = false;
  private blockStart = -1;
  private blockDepth = 0;
  private blockInString = false;
  private blockEscaped = false;
  private nextBlockIndex = 0;
  private readonly completed = new Map<number, CompletedBlock<T>>();
  private readonly diagnostics: ReaderError[] = [];
  private _state: ReaderState = "open";

  constructor(validateBlock: BlockValidator<T>, options: ShowBlocksReaderOptions = {}) {
    if (typeof validateBlock !== "function") throw new TypeError("validateBlock must be a function");
    this.validateBlock = validateBlock;
    this.maxInputChars = Math.max(1, Math.floor(options.maxInputChars ?? DEFAULT_MAX_INPUT_CHARS));
    this.maxBlocks = Math.max(1, Math.floor(options.maxBlocks ?? DEFAULT_MAX_BLOCKS));
    this.maxErrors = Math.max(1, Math.floor(options.maxErrors ?? DEFAULT_MAX_ERRORS));
  }

  get state(): ReaderState {
    if (this._state === "open" && this.inputMode === "deferred") {
      return this.deferredReader?.state ?? "open";
    }
    return this._state;
  }

  get textLength(): number {
    return this.text.length;
  }

  get errors(): ReaderError[] {
    if (this.inputMode === "deferred" && this.deferredReader) return this.deferredReader.errors;
    return this.diagnostics.map((error) => ({ ...error }));
  }

  /** Append one provider fragment. A repeated or matching overlapping replay is ignored. */
  pushFragment(fragment: string, offset = this.text.length): CompletedBlock<T>[] {
    if (this._state !== "open") return [];
    if (typeof fragment !== "string" || !Number.isSafeInteger(offset) || offset < 0) {
      this.noteError("invalid-fragment", this.cursor);
      return [];
    }
    if (offset > this.text.length) {
      this.noteError("offset-gap", this.text.length);
      return [];
    }

    let suffix = fragment;
    if (offset < this.text.length) {
      const overlap = Math.min(fragment.length, this.text.length - offset);
      if (this.text.slice(offset, offset + overlap) !== fragment.slice(0, overlap)) {
        this.noteError("replay-conflict", offset);
        return [];
      }
      if (overlap === fragment.length) return [];
      suffix = fragment.slice(overlap);
    }
    if (!suffix) return [];

    const remaining = this.maxInputChars - this.text.length;
    if (suffix.length > remaining) {
      this.text += suffix.slice(0, Math.max(0, remaining));
      this._state = "oversized";
      this.noteError("input-too-large", this.maxInputChars);
      this.completed.clear();
      this.deferredReader?.reset();
      this.stage = "failed";
      return [];
    }

    this.text += suffix;
    if (this.inputMode === "unknown") {
      const rootKey = readRootFirstKey(this.text);
      if (rootKey.kind === "incomplete") return [];
      this.inputMode = rootKey.kind === "key" && rootKey.value === "calls" ? "deferred" : "direct";
    }
    if (this.inputMode === "deferred") return this.scanDeferred();
    return this.scan();
  }

  /** Accept an accumulated argument snapshot, ignoring identical/older replays. */
  pushSnapshot(
    snapshot: string,
    options: { final?: boolean; aborted?: boolean } = {},
  ): CompletedBlock<T>[] {
    if (this._state !== "open") return [];
    if (typeof snapshot !== "string") {
      this.fail("invalid-snapshot", this.cursor);
      return [];
    }

    const isOlderPrefix = snapshot.length < this.text.length && this.text.startsWith(snapshot);
    if (isOlderPrefix) return [];

    let updates: CompletedBlock<T>[];
    if (snapshot.startsWith(this.text)) {
      updates = this.pushFragment(snapshot.slice(this.text.length), this.text.length);
    } else {
      this.reset();
      updates = this.pushFragment(snapshot, 0);
    }

    if (this._state === "open") {
      if (options.aborted) this.finish({ aborted: true });
      else if (options.final) this.finish();
    }
    return updates;
  }

  /** Close the stream. Aborts and malformed final arguments remove all provisional blocks. */
  finish(options: { aborted?: boolean } = {}): void {
    if (this._state !== "open") return;
    if (this.inputMode === "unknown") {
      const rootKey = readRootFirstKey(this.text);
      this.inputMode = rootKey.kind === "key" && rootKey.value === "calls" ? "deferred" : "direct";
    }
    if (this.inputMode === "deferred") {
      if (options.aborted) {
        this.deferredReader?.finish({ aborted: true });
        this._state = "aborted";
        return;
      }
      this.scanDeferred();
      if (!this.deferredReader) {
        this.fail("invalid-deferred-tool-call", this.text.length);
        return;
      }
      this.deferredReader.finish();
      this._state = this.deferredReader.state;
      return;
    }
    if (options.aborted) {
      this.completed.clear();
      this._state = "aborted";
      this.stage = "failed";
      return;
    }

    let root: unknown;
    try {
      root = JSON.parse(this.text);
    } catch {
      this.fail("invalid-final-json", this.text.length);
      return;
    }
    if (
      root === null || typeof root !== "object" || Array.isArray(root) ||
      !Array.isArray((root as { blocks?: unknown }).blocks) ||
      !this.blocksArrayFound || this.blocksPropertyCount !== 1 || this.stage !== "done"
    ) {
      this.fail("invalid-final-arguments", this.text.length);
      return;
    }
    this._state = "finished";
  }

  /** Current completed blocks, in their original top-level array order. */
  snapshot(): CompletedBlock<T>[] {
    if (this.inputMode === "deferred") return this.deferredReader?.snapshot() ?? [];
    return [...this.completed.values()].sort((left, right) => left.index - right.index);
  }

  /** Start over after a genuinely different full-text snapshot. */
  reset(): void {
    this.text = "";
    this.inputMode = "unknown";
    this.deferredReader = null;
    this.cursor = 0;
    this.stage = "root-start";
    this.pendingKey = null;
    this.keyStart = -1;
    this.keyCursor = -1;
    this.keyEscaped = false;
    this.valueScan = null;
    this.arrayExpect = "value-or-end";
    this.blocksPropertyCount = 0;
    this.blocksArrayFound = false;
    this.blockStart = -1;
    this.blockDepth = 0;
    this.blockInString = false;
    this.blockEscaped = false;
    this.nextBlockIndex = 0;
    this.completed.clear();
    this.diagnostics.length = 0;
    this._state = "open";
  }

  private scanDeferred(): CompletedBlock<T>[] {
    const snapshot = deferredArgumentsSnapshot(this.text);
    if (snapshot === null) return [];
    if (!this.deferredReader) {
      this.deferredReader = new ShowBlocksReader(this.validateBlock, {
        maxInputChars: this.maxInputChars,
        maxBlocks: this.maxBlocks,
        maxErrors: this.maxErrors,
      });
    }
    return this.deferredReader.pushSnapshot(snapshot);
  }

  private scan(): CompletedBlock<T>[] {
    const updates: CompletedBlock<T>[] = [];
    while (this._state === "open") {
      if (this.stage === "root-start") {
        this.skipWhitespace();
        if (this.cursor >= this.text.length) break;
        if (this.text[this.cursor] !== "{") {
          this.fail("expected-root-object", this.cursor);
          break;
        }
        this.cursor += 1;
        this.stage = "root-key-or-end";
        continue;
      }

      if (this.stage === "root-key-or-end") {
        this.skipWhitespace();
        if (this.cursor >= this.text.length) break;
        const current = this.text[this.cursor];
        if (current === "}") {
          this.cursor += 1;
          this.stage = "done";
          this.skipWhitespace();
          if (this.cursor < this.text.length) this.fail("trailing-json-data", this.cursor);
          continue;
        }
        if (current !== '"') {
          this.fail("expected-root-key", this.cursor);
          break;
        }
        this.keyStart = this.cursor;
        this.keyCursor = this.cursor + 1;
        this.keyEscaped = false;
        this.stage = "root-key-string";
        continue;
      }

      if (this.stage === "root-key-string") {
        let closed = false;
        while (this.keyCursor < this.text.length) {
          const current = this.text[this.keyCursor];
          if (this.keyEscaped) {
            this.keyEscaped = false;
            this.keyCursor += 1;
          } else if (current === "\\") {
            this.keyEscaped = true;
            this.keyCursor += 1;
          } else if (current === '"') {
            let key: unknown;
            try {
              key = JSON.parse(this.text.slice(this.keyStart, this.keyCursor + 1));
            } catch {
              this.fail("invalid-root-key", this.keyStart);
              break;
            }
            if (typeof key !== "string") {
              this.fail("invalid-root-key", this.keyStart);
              break;
            }
            this.pendingKey = key;
            this.cursor = this.keyCursor + 1;
            this.keyCursor = -1;
            this.keyStart = -1;
            this.stage = "root-colon";
            closed = true;
            break;
          } else {
            this.keyCursor += 1;
          }
        }
        if (this._state !== "open") break;
        if (!closed) break;
        continue;
      }

      if (this.stage === "root-colon") {
        this.skipWhitespace();
        if (this.cursor >= this.text.length) break;
        if (this.text[this.cursor] !== ":") {
          this.fail("expected-root-colon", this.cursor);
          break;
        }
        this.cursor += 1;
        this.stage = "root-value";
        continue;
      }

      if (this.stage === "root-value") {
        this.skipWhitespace();
        if (this.cursor >= this.text.length) break;
        if (this.pendingKey === "blocks") {
          this.blocksPropertyCount += 1;
          if (this.blocksPropertyCount > 1) {
            this.fail("duplicate-blocks-property", this.cursor);
            break;
          }
          if (this.text[this.cursor] === "[") {
            this.blocksArrayFound = true;
            this.cursor += 1;
            this.arrayExpect = "value-or-end";
            this.stage = "blocks-array";
            this.pendingKey = null;
            continue;
          }
        }
        this.beginValueScan("root");
        continue;
      }

      if (this.stage === "root-after-value") {
        this.skipWhitespace();
        if (this.cursor >= this.text.length) break;
        const current = this.text[this.cursor];
        if (current === ",") {
          this.cursor += 1;
          this.stage = "root-key-or-end";
          continue;
        }
        if (current === "}") {
          this.cursor += 1;
          this.stage = "done";
          this.skipWhitespace();
          if (this.cursor < this.text.length) this.fail("trailing-json-data", this.cursor);
          continue;
        }
        this.fail("expected-root-separator", this.cursor);
        break;
      }

      if (this.stage === "blocks-array") {
        this.skipWhitespace();
        if (this.cursor >= this.text.length) break;
        const current = this.text[this.cursor];
        if (this.arrayExpect === "comma-or-end") {
          if (current === ",") {
            this.cursor += 1;
            this.arrayExpect = "value-or-end";
            continue;
          }
          if (current === "]") {
            this.cursor += 1;
            this.stage = "root-after-value";
            continue;
          }
          this.fail("expected-block-separator", this.cursor);
          break;
        }
        if (current === "]") {
          this.cursor += 1;
          this.stage = "root-after-value";
          continue;
        }
        if (current === ",") {
          this.fail("unexpected-block-separator", this.cursor);
          break;
        }
        if (this.nextBlockIndex >= this.maxBlocks) {
          this.fail("too-many-blocks", this.cursor);
          break;
        }
        if (current === "{") {
          this.blockStart = this.cursor;
          this.blockDepth = 0;
          this.blockInString = false;
          this.blockEscaped = false;
          this.stage = "block-object";
          continue;
        }
        this.beginValueScan("array");
        continue;
      }

      if (this.stage === "block-object") {
        let completed = false;
        while (this.cursor < this.text.length) {
          const current = this.text[this.cursor];
          if (this.blockInString) {
            if (this.blockEscaped) this.blockEscaped = false;
            else if (current === "\\") this.blockEscaped = true;
            else if (current === '"') this.blockInString = false;
            this.cursor += 1;
            continue;
          }
          if (current === '"') {
            this.blockInString = true;
            this.cursor += 1;
            continue;
          }
          if (current === "{") {
            this.blockDepth += 1;
            this.cursor += 1;
            continue;
          }
          if (current === "}") {
            this.blockDepth -= 1;
            this.cursor += 1;
            if (this.blockDepth < 0) {
              this.fail("malformed-block-object", this.cursor - 1);
              break;
            }
            if (this.blockDepth === 0) {
              this.completeBlock(this.text.slice(this.blockStart, this.cursor), updates);
              this.blockStart = -1;
              this.nextBlockIndex += 1;
              this.arrayExpect = "comma-or-end";
              this.stage = "blocks-array";
              completed = true;
              break;
            }
            continue;
          }
          this.cursor += 1;
        }
        if (this._state !== "open") break;
        if (!completed) break;
        continue;
      }

      if (this.stage === "skip-value") {
        const result = this.continueValueScan();
        if (result === "wait") break;
        if (result === "error") break;
        const after = this.valueScan?.after;
        this.valueScan = null;
        if (after === "array") {
          this.stage = "blocks-array";
          this.arrayExpect = "comma-or-end";
        } else {
          this.stage = "root-after-value";
          this.pendingKey = null;
        }
        continue;
      }

      if (this.stage === "done") {
        this.skipWhitespace();
        if (this.cursor < this.text.length) this.fail("trailing-json-data", this.cursor);
        break;
      }
      break;
    }
    return updates;
  }

  private beginValueScan(after: SkipAfter): void {
    const current = this.text[this.cursor];
    if (current === '"') {
      this.cursor += 1;
      this.valueScan = { kind: "string", after, escaped: false, inString: true, stack: [] };
    } else if (current === "{" || current === "[") {
      this.cursor += 1;
      this.valueScan = {
        kind: "compound",
        after,
        escaped: false,
        inString: false,
        stack: [current === "{" ? "}" : "]"],
      };
    } else {
      this.valueScan = { kind: "primitive", after, escaped: false, inString: false, stack: [] };
    }
    this.stage = "skip-value";
  }

  private continueValueScan(): "done" | "wait" | "error" {
    const scan = this.valueScan;
    if (!scan) {
      this.fail("missing-value-scan", this.cursor);
      return "error";
    }
    if (scan.kind === "primitive") {
      while (this.cursor < this.text.length) {
        const current = this.text[this.cursor];
        if (isWhitespace(current) || current === "," || current === "]" || current === "}" || current === ":") {
          return "done";
        }
        this.cursor += 1;
      }
      return "wait";
    }
    if (scan.kind === "string") {
      while (this.cursor < this.text.length) {
        const current = this.text[this.cursor];
        this.cursor += 1;
        if (scan.escaped) scan.escaped = false;
        else if (current === "\\") scan.escaped = true;
        else if (current === '"') {
          scan.inString = false;
          return "done";
        }
      }
      return "wait";
    }

    while (this.cursor < this.text.length) {
      const current = this.text[this.cursor];
      this.cursor += 1;
      if (scan.inString) {
        if (scan.escaped) scan.escaped = false;
        else if (current === "\\") scan.escaped = true;
        else if (current === '"') scan.inString = false;
        continue;
      }
      if (current === '"') {
        scan.inString = true;
        continue;
      }
      if (current === "{") {
        scan.stack.push("}");
        continue;
      }
      if (current === "[") {
        scan.stack.push("]");
        continue;
      }
      if (current === "}" || current === "]") {
        if (scan.stack.pop() !== current) {
          this.fail("malformed-json-value", this.cursor - 1);
          return "error";
        }
        if (scan.stack.length === 0) return "done";
      }
    }
    return "wait";
  }

  private completeBlock(raw: string, updates: CompletedBlock<T>[]): void {
    const index = this.nextBlockIndex;
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      this.noteError("invalid-block-json", this.blockStart);
      return;
    }
    let block: T | null | undefined | false;
    try {
      block = this.validateBlock(parsed);
    } catch {
      block = null;
    }
    if (block === null || block === undefined || block === false) {
      this.noteError("invalid-block-schema", this.blockStart);
      return;
    }
    const completed = { key: `show-block:${index}`, index, block };
    const prior = this.completed.get(index);
    if (prior && this.sameBlock(prior.block, completed.block)) return;
    this.completed.set(index, completed);
    updates.push(completed);
  }

  private sameBlock(left: T, right: T): boolean {
    try {
      return JSON.stringify(left) === JSON.stringify(right);
    } catch {
      return left === right;
    }
  }

  private skipWhitespace(): void {
    while (this.cursor < this.text.length && isWhitespace(this.text[this.cursor])) this.cursor += 1;
  }

  private noteError(reason: string, at: number): void {
    if (this.diagnostics.length >= this.maxErrors) return;
    this.diagnostics.push({ reason, at });
  }

  private fail(reason: string, at: number): void {
    this.noteError(reason, at);
    this.completed.clear();
    this._state = "invalid";
    this.stage = "failed";
  }
}
