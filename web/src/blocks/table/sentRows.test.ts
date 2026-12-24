import { describe, expect, it } from "vitest";
import { rowKey } from "./pick";
import type { StructuredTable } from "./read";
import {
  makeSentRows,
  readSentRows,
  sha256Text,
  tableFingerprint,
} from "./sentRows";

function fixture(): StructuredTable {
  return {
    type: "table",
    structured: true,
    caption: "Destinations",

    columns: [
      {
        id: "name",
        label: "Destination",
        kind: "text",
      },
      {
        id: "acres",
        label: "Acres",
        kind: "number",
      },
    ],

    rows: [
      {
        cells: {
          name: { text: "Alpha" },
          acres: { text: "10", value: 10 },
        },
        sources: [],
      },
      {
        cells: {
          name: { text: "Beta" },
          acres: { text: "8", value: 8 },
        },
        sources: [],
      },
      {
        cells: {
          name: { text: "Gamma" },
          acres: { text: "12", value: 12 },
        },
        sources: [],
      },
    ],

    interactive: true,
    filterable: false,
    page: 1,
    aggregates: [],
  };
}

function pick(
  table: StructuredTable,
  index: number,
): string {
  return rowKey(
    table.rows[index],
    table.columns,
  );
}

describe("table content digest", () => {
  // Reference values independently generated with
  // Python hashlib.sha256 over UTF-8 input.
  it.each([
    [
      "",
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    ],
    [
      "abc",
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    ],
    [
      "界🙂",
      "a05ac2fb5a021ff671db73a10f15e163a0c88541e03c1750ee83974097e31085",
    ],
    [
      "a".repeat(56),
      "b35439a4ac6f0948b6d6f9e3c6af0f5f590ce20f1bde7090ef7970686ec6738a",
    ],
    [
      "a".repeat(1000),
      "41edece42d63e8d9bf515a9ba6932e1c20cbc9f5a5d134645adb5db1b9737ea3",
    ],
  ])("matches a reference SHA-256 vector", (input, expected) => {
    expect(sha256Text(input)).toBe(expected);
  });
});

describe("submitted table row records", () => {
  it("is independent of object property insertion order", () => {
    const first = fixture();
    const second = fixture();

    second.rows[0].cells = {
      acres: { value: 10, text: "10" },
      name: { text: "Alpha" },
    };

    expect(tableFingerprint(first)).toMatch(
      /^sha256:[0-9a-f]{64}$/,
    );

    expect(tableFingerprint(first)).toBe(
      tableFingerprint(second),
    );
  });

  it("captures selected rows in board order and returns independent copies", () => {
    const table = fixture();

    const record = makeSentRows(table, [
      pick(table, 2),
      pick(table, 0),
    ]);

    expect(record).toEqual({
      kind: "sentRows",
      version: 1,
      table: tableFingerprint(table),
      rows: [0, 2],
    });

    const restored = readSentRows(record, table);

    expect(restored).toEqual(record);

    restored!.rows.push(1);

    expect(record!.rows).toEqual([0, 2]);
  });

  it("rejects a record when normalized table content changes", () => {
    const table = fixture();

    const record = makeSentRows(table, [
      pick(table, 0),
    ]);

    const changedRow = fixture();
    changedRow.rows[0].cells.name.text = "Replacement";

    const changedColumn = fixture();
    changedColumn.columns[0].label = "Location";

    const reordered = fixture();
    reordered.rows.reverse();

    const changedSource = fixture();
    changedSource.rows[0].sources.push({
      label: "New source",
      url: "https://example.com/source",
    });

    const changedCaption = fixture();
    changedCaption.caption = "Different table";

    for (const changed of [
      changedRow,
      changedColumn,
      reordered,
      changedSource,
      changedCaption,
    ]) {
      expect(readSentRows(record, changed)).toBeNull();
    }

    expect(readSentRows(record, table)).toEqual(record);
  });

  it("rejects malformed, unsupported or impossible records", () => {
    const table = fixture();

    const record = makeSentRows(table, [
      pick(table, 0),
    ])!;

    for (const invalid of [
      undefined,
      null,
      [],
      {},
      { ...record, version: 2 },
      { ...record, kind: "other" },
      { ...record, table: "invalid" },
      { ...record, extra: true },
      { ...record, rows: [] },
      { ...record, rows: [0, 0] },
      { ...record, rows: [2, 0] },
      { ...record, rows: [-1] },
      { ...record, rows: [3] },
      { ...record, rows: [1.5] },
      { ...record, rows: ["0"] },
      { ...record, rows: [NaN] },
      { ...record, rows: new Array(1) },
    ]) {
      expect(readSentRows(invalid, table)).toBeNull();
    }
  });

  it("includes every matching duplicate row and rejects partial duplicate selections", () => {
    const table = fixture();

    table.rows.push({
      cells: {
        name: { text: "Alpha" },
        acres: { text: "10", value: 10 },
      },
      sources: [],
    });

    const record = makeSentRows(table, [
      pick(table, 0),
    ])!;

    expect(record.rows).toEqual([0, 3]);

    expect(readSentRows(record, table)).toEqual(record);

    expect(readSentRows(
      { ...record, rows: [0] },
      table,
    )).toBeNull();

    expect(readSentRows(
      { ...record, rows: [3] },
      table,
    )).toBeNull();
  });

  it("remains compact for the maximum supported table and rejects empty selections", () => {
    const table = fixture();

    table.rows = Array.from(
      { length: 30 },
      (_, index) => ({
        cells: {
          name: {
            text: `${index} ${"x".repeat(110)}`,
          },
          acres: {
            text: String(index),
            value: index,
          },
        },
        sources: [
          {
            label: "Reference",
            url: `https://example.com/${"a".repeat(400)}`,
          },
        ],
      }),
    );

    const keys = table.rows.map((row) =>
      rowKey(row, table.columns),
    );

    const record = makeSentRows(table, keys)!;

    expect(record.rows).toHaveLength(30);

    expect(
      new TextEncoder().encode(
        JSON.stringify(record),
      ).length,
    ).toBeLessThan(256);

    expect(readSentRows(record, table)).toEqual(record);

    expect(makeSentRows(table, [])).toBeNull();
    expect(makeSentRows(table, ["missing"])).toBeNull();

    const noninteractive = {
      ...table,
      interactive: false,
    };

    expect(makeSentRows(noninteractive, keys)).toBeNull();
    expect(readSentRows(record, noninteractive)).toBeNull();
  });
});
