// The phases reader: steps in order, the five states exactly, the marker resolved to a step index.
// One good input, the sloppy ways models write it, and what gets dropped (with a note saying why).
import { describe, expect, it } from "vitest";
import { readBlocksNoted } from "../../core/readBlocks";

const one = (block: unknown) => readBlocksNoted([block]);

describe("readPhases", () => {
  it("reads a clean path unchanged and resolves nothing else", () => {
    const r = one({ type: "phases", title: "Website rebuild", steps: [
      { label: "Audit", state: "done", date: "2026-11-03" },
      { label: "Build", state: "doing", note: "Forms ported" },
      { label: "Launch", state: "waiting" },
    ], here: "Build" });
    expect(r.blocks).toEqual([{ type: "phases", title: "Website rebuild", here: 1, steps: [
      { label: "Audit", state: "done", date: "2026-11-03" },
      { label: "Build", state: "doing", note: "Forms ported" },
      { label: "Launch", state: "waiting" },
    ] }]);
    expect(r.dropped).toEqual([]);
  });

  it("resolves a number ask as an index", () => {
    const r = one({ type: "phases", steps: [
      { label: "A", state: "done" }, { label: "B", state: "done" }, { label: "C", state: "next" },
    ], here: 2 });
    expect((r.blocks[0] as any).here).toBe(2);
  });

  it("falls back to the first doing step when the ask is absent", () => {
    const r = one({ type: "phases", steps: [
      { label: "A", state: "done" }, { label: "B", state: "doing" }, { label: "C", state: "doing" },
    ] });
    expect((r.blocks[0] as any).here).toBe(1);
  });

  it("draws no marker when nothing is doing and nothing was asked", () => {
    const r = one({ type: "phases", steps: [
      { label: "A", state: "done" }, { label: "B", state: "blocked" },
    ] });
    expect((r.blocks[0] as any).here).toBeUndefined();
  });

  it("notes an ask that names no step and falls back to the first doing", () => {
    const r = one({ type: "phases", steps: [
      { label: "A", state: "doing" }, { label: "B", state: "next" },
    ], here: "Ghost" });
    expect((r.blocks[0] as any).here).toBe(0);
    expect(r.dropped).toEqual([{ path: "0.here", why: "here names no step" }]);
  });

  it("trims labels, caps the lengths and ignores fields that are not text", () => {
    const r = one({ type: "phases", title: 42, steps: [
      { label: "  Build  ", state: "doing", note: "n".repeat(200), date: 2026 },
      { label: "Launch", state: "waiting", note: null, date: "Nov 28" },
    ] });
    const block = r.blocks[0] as any;
    expect(block.title).toBeUndefined();
    expect(block.steps[0]).toEqual({ label: "Build", state: "doing", note: "n".repeat(140) });
    expect(block.steps[1]).toEqual({ label: "Launch", state: "waiting", date: "Nov 28" });
  });

  it("drops steps without a label or a known state, with a note each", () => {
    const r = one({ type: "phases", steps: [
      { label: "A", state: "done" }, { state: "done" }, { label: "C" },
      { label: "D", state: "shipped" }, { label: "E", state: "next" }, "junk",
    ] });
    expect((r.blocks[0] as any).steps.map((s: any) => s.label)).toEqual(["A", "E"]);
    expect(r.dropped).toEqual([
      { path: "0.steps.1", why: "step needs a label and a state" },
      { path: "0.steps.2", why: "step needs a label and a state" },
      { path: "0.steps.3", why: "step needs a label and a state" },
      { path: "0.steps.5", why: "step needs a label and a state" },
    ]);
  });

  it("is exact about the state word (Done and DONE are not the stored five)", () => {
    const r = one({ type: "phases", steps: [
      { label: "A", state: "Done" }, { label: "B", state: "done" }, { label: "C", state: "next" },
    ] });
    expect((r.blocks[0] as any).steps.map((s: any) => s.label)).toEqual(["B", "C"]);
  });

  it("keeps at most 16 steps and drops a path left with fewer than two", () => {
    const many = Array.from({ length: 20 }, (_, i) => ({ label: `S${i}`, state: "next" }));
    const kept = one({ type: "phases", steps: many });
    expect((kept.blocks[0] as any).steps.length).toBe(16);
    expect(kept.dropped).toEqual([{ path: "0", why: "kept the first 16 steps of 20" }]);
    expect(one({ type: "phases", steps: [{ label: "Alone", state: "done" }] }).blocks).toEqual([]);
    expect(one({ type: "phases" }).blocks).toEqual([]);
    expect(one({ type: "phases", steps: "Plan, Build" }).blocks).toEqual([]);
  });

  it("resolves the ask against the steps that survived", () => {
    const r = one({ type: "phases", steps: [
      { label: "A", state: "shipped" }, { label: "B", state: "doing" }, { label: "A", state: "done" },
    ], here: "A" });
    expect((r.blocks[0] as any).here).toBe(1);   // the surviving "A" is the third raw step, index 1 as read
  });

  it("ignores an ask that is not a label or a whole number", () => {
    const r = one({ type: "phases", steps: [
      { label: "A", state: "doing" }, { label: "B", state: "next" },
    ], here: true });
    expect((r.blocks[0] as any).here).toBe(0);
    expect(r.dropped).toEqual([]);
    const n = one({ type: "phases", steps: [
      { label: "A", state: "next" }, { label: "B", state: "next" },
    ], here: 1.5 });
    expect((n.blocks[0] as any).here).toBeUndefined();
  });
});
