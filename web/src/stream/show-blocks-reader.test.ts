import { describe, expect, it } from "vitest";

import { readBlocksNoted } from "../core/readBlocks";
import { ShowBlocksReader } from "./show-blocks-reader";

type NoteBlock = { type: "note"; text: string };
const validateNote = (value: unknown): NoteBlock | null => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const candidate = value as Record<string, unknown>;
  return candidate.type === "note" && typeof candidate.text === "string"
    ? { type: "note", text: candidate.text }
    : null;
};

const texts = (reader: ShowBlocksReader<NoteBlock>) => reader.snapshot().map(({ block }) => block.text);

describe("ShowBlocksReader", () => {
  it("shows a fully closed valid block before the enclosing call is complete", () => {
    const reader = new ShowBlocksReader(validateNote);
    const first = '{"blocks":[{"type":"note","text":"The label has } and \\\"quotes\\\""}';

    expect(reader.pushFragment(first, 0)).toEqual([
      { key: "show-block:0", index: 0, block: { type: "note", text: 'The label has } and "quotes"' } },
    ]);
    expect(texts(reader)).toEqual(['The label has } and "quotes"']);
    expect(reader.state).toBe("open");
  });

  it("accepts a plain fragment array with offsets, ignores replay, and keeps stable indexes", () => {
    const reader = new ShowBlocksReader(validateNote);
    const prefix = '{"blocks":[';
    const first = '{"type":"note","text":"one"}';
    const second = ',{"type":"note","text":"two"}';

    expect(reader.pushFragment(prefix, 0)).toEqual([]);
    expect(reader.pushFragment(prefix, 0)).toEqual([]);
    expect(reader.pushFragment(first, prefix.length)).toMatchObject([{ key: "show-block:0", index: 0 }]);
    expect(reader.pushFragment(first, prefix.length)).toEqual([]);
    expect(reader.pushFragment(second, prefix.length + first.length)).toMatchObject([
      { key: "show-block:1", index: 1 },
    ]);
    expect(texts(reader)).toEqual(["one", "two"]);
  });

  it("unwraps calls[].arguments while accepting one-character fragments", () => {
    const reader = new ShowBlocksReader(validateNote);
    const block = '{"type":"note","text":"deferred } { board"}';
    const payload = `{"calls":[{"name":"show_blocks","arguments":{"blocks":[${block}]}}]}`;
    const blockEnd = payload.indexOf(block) + block.length;

    for (let index = 0; index < blockEnd; index += 1) {
      reader.pushFragment(payload[index], index);
      if (index < blockEnd - 1) expect(texts(reader)).toEqual([]);
    }
    expect(texts(reader)).toEqual(["deferred } { board"]);
    expect(reader.state).toBe("open");

    for (let index = blockEnd; index < payload.length; index += 1) {
      reader.pushFragment(payload[index], index);
    }
    reader.finish();
    expect(reader.state).toBe("finished");
    expect(texts(reader)).toEqual(["deferred } { board"]);
  });

  it("recovers after a balanced malformed or schema-invalid block without exposing either", () => {
    const reader = new ShowBlocksReader(validateNote);
    const args = '{"blocks":[{"type":"note","text":bad},{"type":"other","text":"skip"},{"type":"note","text":"kept"}';

    reader.pushFragment(args, 0);
    expect(texts(reader)).toEqual(["kept"]);
    expect(reader.errors.map(({ reason }) => reason)).toContain("invalid-block-json");
    expect(reader.errors.map(({ reason }) => reason)).toContain("invalid-block-schema");
  });

  it("rejects offset gaps and conflicting replays without corrupting prior blocks", () => {
    const reader = new ShowBlocksReader(validateNote);
    const prefix = '{"blocks":[';
    reader.pushFragment(prefix, 0);

    expect(reader.pushFragment('{"type":"note","text":"x"}', prefix.length + 1)).toEqual([]);
    expect(reader.pushFragment('{"type":"note","text":"one"}', prefix.length)).toHaveLength(1);
    expect(reader.pushFragment('{"type":"note","text":"bad"}', prefix.length)).toEqual([]);
    expect(texts(reader)).toEqual(["one"]);
    expect(reader.errors.map(({ reason }) => reason)).toContain("offset-gap");
    expect(reader.errors.map(({ reason }) => reason)).toContain("replay-conflict");
  });

  it("bounds oversized input and never retains its unbounded tail", () => {
    const reader = new ShowBlocksReader(validateNote, { maxInputChars: 32 });

    reader.pushFragment('{"blocks":["' + "x".repeat(1000), 0);
    expect(reader.state).toBe("oversized");
    expect(reader.textLength).toBeLessThanOrEqual(32);
    expect(reader.snapshot()).toEqual([]);
    expect(reader.errors.map(({ reason }) => reason)).toContain("input-too-large");
  });

  it("clears provisional pieces on abort and malformed final JSON", () => {
    const aborted = new ShowBlocksReader(validateNote);
    const prefix = '{"blocks":[{"type":"note","text":"partial"}';
    aborted.pushFragment(prefix, 0);
    expect(texts(aborted)).toEqual(["partial"]);
    aborted.finish({ aborted: true });
    expect(aborted.state).toBe("aborted");
    expect(aborted.snapshot()).toEqual([]);

    const malformed = new ShowBlocksReader(validateNote);
    malformed.pushFragment(prefix, 0);
    malformed.finish();
    expect(malformed.state).toBe("invalid");
    expect(malformed.snapshot()).toEqual([]);
  });

  it("reads production-shaped show_blocks payloads at every UTF-8 byte split and one-byte fragments", () => {
    // These are valid plugin blocks used by the existing show_blocks and renderer fixtures.
    const payloads = [
      JSON.stringify({ blocks: [
        { type: "heading", text: "Quarterly returns" },
        { type: "text", text: 'Revenue rose 12%; note the {brace}, "quotes", and café.' },
      ] }),
      JSON.stringify({ blocks: [{ type: "timeline", groups: [{ label: "Day 1", items: [
        { time: "09:00", title: "Belém Tower 🧭" },
      ] }] }] }),
    ];
    const validate = (value: unknown) => readBlocksNoted([value]).blocks[0] ?? null;

    for (const payload of payloads) {
      const bytes = new TextEncoder().encode(payload);
      const expectedTypes = readBlocksNoted(JSON.parse(payload)).blocks.map(({ type }) => type);

      for (let split = 0; split <= bytes.length; split += 1) {
        const decoder = new TextDecoder();
        const first = decoder.decode(bytes.slice(0, split), { stream: true });
        const second = decoder.decode(bytes.slice(split));
        const reader = new ShowBlocksReader(validate);
        reader.pushFragment(first, 0);
        reader.pushFragment(second, first.length);
        reader.finish();
        expect(reader.state, `byte split ${split} in ${payload}`).toBe("finished");
        expect(reader.snapshot().map(({ block }) => block.type), `byte split ${split} in ${payload}`)
          .toEqual(expectedTypes);
      }

      const decoder = new TextDecoder();
      const reader = new ShowBlocksReader(validate);
      for (let byte = 0; byte < bytes.length; byte += 1) {
        const fragment = decoder.decode(bytes.slice(byte, byte + 1), { stream: true });
        reader.pushFragment(fragment, reader.textLength);
      }
      const finalFragment = decoder.decode();
      if (finalFragment) reader.pushFragment(finalFragment, reader.textLength);
      reader.finish();
      expect(reader.state).toBe("finished");
      expect(reader.snapshot().map(({ block }) => block.type)).toEqual(expectedTypes);
    }
  });

  it("reads a growing full-text snapshot once and settles only after complete JSON validates", () => {
    const reader = new ShowBlocksReader(validateNote);
    const partial = '{"blocks":[{"type":"note","text":"visible"}';

    expect(reader.pushSnapshot(partial)).toHaveLength(1);
    expect(reader.pushSnapshot(partial)).toEqual([]);
    expect(reader.pushSnapshot(partial.slice(0, -1))).toEqual([]); // replayed older snapshot
    expect(texts(reader)).toEqual(["visible"]);

    expect(reader.pushSnapshot(partial + "]}", { final: true })).toEqual([]);
    expect(reader.state).toBe("finished");
    expect(texts(reader)).toEqual(["visible"]);
  });
});
