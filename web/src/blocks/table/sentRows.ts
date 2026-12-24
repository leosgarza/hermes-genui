// Compact content-bound records of successfully submitted table rows.
//
// The fingerprint prevents stale positional records from being applied
// to different normalized table contents. It is NOT an authentication,
// authorization, backend identity or replay-protection mechanism.
//
// No browser crypto capability, network access or dependency required.

import { rowKey } from "./pick";
import type { StructuredTable } from "./read";

export type SentRowsRecord = {
  kind: "sentRows";
  version: 1;
  table: string;
  rows: number[];
};

// SHA-256 round constants.
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5,
  0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc,
  0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7,
  0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3,
  0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5,
  0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotate(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

/** Synchronous content digest for bounded normalized table data. */
export function sha256Text(text: string): string {
  const input = new TextEncoder().encode(text);

  const padded = new Uint8Array(
    Math.ceil((input.length + 9) / 64) * 64,
  );

  padded.set(input);
  padded[input.length] = 0x80;

  const view = new DataView(padded.buffer);
  const bits = input.length * 8;

  view.setUint32(
    padded.length - 8,
    Math.floor(bits / 0x100000000),
  );

  view.setUint32(padded.length - 4, bits >>> 0);

  const hash = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);

  const words = new Uint32Array(64);

  for (
    let offset = 0;
    offset < padded.length;
    offset += 64
  ) {
    for (let i = 0; i < 16; i++) {
      words[i] = view.getUint32(offset + i * 4);
    }

    for (let i = 16; i < 64; i++) {
      const x = words[i - 15];
      const y = words[i - 2];

      const s0 =
        rotate(x, 7) ^
        rotate(x, 18) ^
        (x >>> 3);

      const s1 =
        rotate(y, 17) ^
        rotate(y, 19) ^
        (y >>> 10);

      words[i] = (
        words[i - 16] +
        s0 +
        words[i - 7] +
        s1
      ) >>> 0;
    }

    let a = hash[0];
    let b = hash[1];
    let c = hash[2];
    let d = hash[3];
    let e = hash[4];
    let f = hash[5];
    let g = hash[6];
    let h = hash[7];

    for (let i = 0; i < 64; i++) {
      const s1 =
        rotate(e, 6) ^
        rotate(e, 11) ^
        rotate(e, 25);

      const choice = (e & f) ^ (~e & g);

      const t1 = (
        h + s1 + choice + K[i] + words[i]
      ) >>> 0;

      const s0 =
        rotate(a, 2) ^
        rotate(a, 13) ^
        rotate(a, 22);

      const majority =
        (a & b) ^ (a & c) ^ (b & c);

      const t2 = (s0 + majority) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }

    hash[0] = (hash[0] + a) >>> 0;
    hash[1] = (hash[1] + b) >>> 0;
    hash[2] = (hash[2] + c) >>> 0;
    hash[3] = (hash[3] + d) >>> 0;
    hash[4] = (hash[4] + e) >>> 0;
    hash[5] = (hash[5] + f) >>> 0;
    hash[6] = (hash[6] + g) >>> 0;
    hash[7] = (hash[7] + h) >>> 0;
  }

  return Array.from(
    hash,
    (word) => word.toString(16).padStart(8, "0"),
  ).join("");
}

/**
 * Explicit canonical projection of normalized table data.
 *
 * Object insertion order cannot change the fingerprint.
 * Row and column order, content, sources and normalized
 * presentation fields are deliberately included.
 *
 * Board path and runtime selection/filter state are excluded.
 */
export function tableFingerprint(
  table: StructuredTable,
): string {
  const canonical = [
    "genui-sent-rows-v1",
    table.caption ?? null,

    table.columns.map((column) => [
      column.id,
      column.label,
      column.kind,
      column.align ?? null,
      column.tone ?? null,
      column.max ?? null,
      column.unit ?? null,
    ]),

    table.rows.map((row) => [
      table.columns.map((column) => {
        const cell = row.cells[column.id];

        return cell
          ? [
              cell.text,
              cell.value ?? null,
              cell.url ?? null,
              cell.tone ?? null,
            ]
          : null;
      }),

      row.sources.map((source) => [
        source.label,
        source.url ?? null,
      ]),
    ]),

    table.filterable,
    table.interactive,
    table.page,

    table.aggregates.map((aggregate) => [
      aggregate.column,
      aggregate.op,
      aggregate.label,
    ]),
  ];

  return `sha256:${sha256Text(
    JSON.stringify(canonical),
  )}`;
}

/**
 * Construct the exact selection that the existing message
 * builder will dispatch. Equal row data shares one pick,
 * so every matching row index must be included.
 *
 * The caller must capture this BEFORE dispatch and save it
 * only after a confirmed "sent" acknowledgement.
 */
export function makeSentRows(
  table: StructuredTable,
  picked: readonly string[],
): SentRowsRecord | null {
  if (
    !table.interactive ||
    table.rows.length > 30 ||
    picked.length === 0
  ) return null;

  const wanted = new Set(picked);
  const indices: number[] = [];

  table.rows.forEach((row, index) => {
    if (wanted.has(rowKey(row, table.columns))) {
      indices.push(index);
    }
  });

  if (indices.length === 0) return null;

  return {
    kind: "sentRows",
    version: 1,
    table: tableFingerprint(table),
    rows: indices,
  };
}

/**
 * Validate a saved record against the exact current
 * normalized table. Invalid or incompatible records never
 * restore previous-submission indicators.
 *
 * The returned object has independent row storage.
 */
export function readSentRows(
  value: unknown,
  table: StructuredTable,
): SentRowsRecord | null {
  if (
    !table.interactive ||
    table.rows.length > 30 ||
    value === null ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) return null;

  const record = value as Record<string, unknown>;

  if (
    Object.keys(record).length !== 4 ||
    !Object.hasOwn(record, "kind") ||
    !Object.hasOwn(record, "version") ||
    !Object.hasOwn(record, "table") ||
    !Object.hasOwn(record, "rows") ||
    record.kind !== "sentRows" ||
    record.version !== 1 ||
    typeof record.table !== "string" ||
    !/^sha256:[0-9a-f]{64}$/.test(record.table) ||
    record.table !== tableFingerprint(table) ||
    !Array.isArray(record.rows) ||
    record.rows.length === 0 ||
    record.rows.length > table.rows.length
  ) return null;

  const indices: number[] = [];
  let previous = -1;

  for (const index of record.rows) {
    if (
      typeof index !== "number" ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= table.rows.length ||
      index <= previous
    ) return null;

    indices.push(index);
    previous = index;
  }

  // Existing interactive table semantics select every
  // occurrence of identical row data, not just one copy.
  const selectedKeys = new Set(
    indices.map((index) =>
      rowKey(table.rows[index], table.columns),
    ),
  );

  const selectedIndices = new Set(indices);

  for (let index = 0; index < table.rows.length; index++) {
    if (
      selectedKeys.has(
        rowKey(table.rows[index], table.columns),
      ) !== selectedIndices.has(index)
    ) return null;
  }

  return {
    kind: "sentRows",
    version: 1,
    table: record.table,
    rows: indices,
  };
}
