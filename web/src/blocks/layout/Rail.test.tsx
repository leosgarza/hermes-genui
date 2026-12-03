// The project rail: a tabs block with style "rail" draws a vertical, scrollable pane list beside the
// selected pane. The pick files under the SAME board state door as a plain tab, so it survives an
// in-place update and a reopen exactly like a tab does. Plain tabs must not change one byte.
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { forgetBoards } from "../checklist/savedState";
import { Blocks } from "../../core/Blocks";
import { readBlocks } from "../../core/readBlocks";
import { drawWithActions as draw } from "../../core/testing";
import { eachSlot, kkey } from "../../core/living-identity";

afterEach(cleanup);
beforeEach(() => forgetBoards());

const pane = (i: number) => ({ label: `P${i}`, children: [{ type: "text", text: `body ${i}` }] });
const rail = (n: number) => ({ type: "tabs", style: "rail", tabs: Array.from({ length: n }, (_, i) => pane(i)) });
const plain = (n: number) => ({ type: "tabs", tabs: Array.from({ length: n }, (_, i) => pane(i)) });
const body = (i: number) => screen.queryByText(`body ${i}`);

describe("a rail draws beside its panes", () => {
  it("puts the list left of the panel, vertically, with roving focus", () => {
    render(<Blocks blocks={readBlocks([rail(3)])} />);
    // The exact container shape the real-Chrome fixture mirrors byte for byte: .hb-rail (the query host)
    // > .hb-tabs.hb-tabs-rail > .hb-tab-bar + .hb-tab-panel.
    expect(document.querySelector(".hb-rail > .hb-tabs-rail > .hb-tab-bar + .hb-tab-panel")).toBeTruthy();
    expect(document.querySelector(".hb-tabs")!.className).toContain("hb-tabs-rail");
    const bar = screen.getByRole("tablist");
    expect(bar.getAttribute("aria-orientation")).toBe("vertical");
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((t) => t.textContent)).toEqual(["P0", "P1", "P2"]);
    expect(tabs.map((t) => t.tabIndex)).toEqual([0, -1, -1]);
    expect(body(0)).toBeTruthy();
    expect(body(1)).toBeNull();
  });
  it("moves with the arrow keys on both axes, wrapping, and focuses the moved-to pane", () => {
    render(<Blocks blocks={readBlocks([rail(3)])} />);
    fireEvent.keyDown(screen.getByRole("tab", { name: "P0" }), { key: "ArrowDown" });
    expect(body(1)).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "P1" }));
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(body(2)).toBeTruthy();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });  // next from the last wraps to the first
    expect(body(0)).toBeTruthy();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" });    // previous from the first wraps to the last
    expect(body(2)).toBeTruthy();
  });
  it("switches on click and shows a pane badge like tabs do", () => {
    render(<Blocks blocks={readBlocks([{ ...rail(2), tabs: [{ ...pane(0), badge: 7 }, pane(1)] }])} />);
    const badged = screen.getByRole("tab", { name: "P0, 7 open" });
    expect(badged.querySelector(".hb-tab-badge")?.textContent).toBe("7");
    fireEvent.click(screen.getByRole("tab", { name: "P1" }));
    expect(body(1)).toBeTruthy();
    expect(body(0)).toBeNull();
  });
});

describe("plain tabs are untouched", () => {
  it("keeps its exact DOM: no rail class, no aria-orientation, no extra attributes", () => {
    render(<Blocks blocks={readBlocks([plain(2)])} />);
    expect(document.querySelector(".hb-tabs")!.className).toBe("hb-tabs");
    expect(document.querySelector(".hb-rail")).toBeNull();     // a plain bar grows no query host
    const bar = screen.getByRole("tablist");
    expect(bar.hasAttribute("aria-orientation")).toBe(false);
    expect(bar.className).toBe("hb-tab-bar");
    const first = screen.getAllByRole("tab")[0];
    expect(first.className).toBe("hb-tab hb-tab-on");
    expect(first.tabIndex).toBe(0);
    expect(screen.getAllByRole("tab")[1].tabIndex).toBe(-1);
    // Plain keeps its horizontal-only keys: Down does not move the bar, Right does.
    fireEvent.keyDown(first, { key: "ArrowDown" });
    expect(screen.getByRole("tab", { name: "P0" }).getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "P1" }).getAttribute("aria-selected")).toBe("true");
  });
});

/** The state door, per address, over the real route shapes — the same door a plain tab pick files under. */
function door() {
  const saved: Record<string, Record<string, unknown>> = {};
  const puts: unknown[] = [];
  const rest = vi.fn(async (path: string, init?: { method?: string; body?: unknown }) => {
    if (init?.method === "PUT") {
      const id = path.split("/")[2];
      saved[id] = { ...(saved[id] ?? {}), ...(init.body as { state: Record<string, unknown> }).state };
      puts.push(init.body);
      return { ok: true };
    }
    return { state: saved[path.split("/")[2]] ?? {} };
  });
  return { rest, puts, saved };
}

const keyOf = (d: ReturnType<typeof door>, id: string) =>
  Object.keys(d.saved[id] ?? {}).find((k) => k.startsWith("k:"));

describe("the rail's pick is the board's answer", () => {
  it("files under the identity door at edit time", async () => {
    const d = door();
    draw([rail(4)], { rest: d.rest, blockId: "r1" });
    fireEvent.click(screen.getByRole("tab", { name: "P2" }));
    expect(body(2)).toBeTruthy();
    await waitFor(() => expect(d.puts.length).toBeGreaterThan(0));
    expect(keyOf(d, "r1")).toBeTruthy();                     // an identity key, not a position
    expect(d.saved["r1"][keyOf(d, "r1")!]).toEqual(expect.stringContaining("P2"));
  });

  it("restores from the door after a reopen on a fresh mount", async () => {
    const d = door();
    draw([rail(4)], { rest: d.rest, blockId: "r2" });
    fireEvent.click(screen.getByRole("tab", { name: "P3" }));
    await waitFor(() => expect(Object.keys(d.saved["r2"] ?? {}).length).toBeGreaterThan(0));
    cleanup();
    forgetBoards();                                          // page memory gone; the door remembers
    draw([rail(4)], { rest: d.rest, blockId: "r2" });
    await waitFor(() => expect(body(3)).toBeTruthy());
  });

  it("keeps the pick across an in-place update that reorders siblings and changes the rail's panes", async () => {
    const d = door();
    draw([rail(4)], { rest: d.rest, blockId: "r3" });
    fireEvent.click(screen.getByRole("tab", { name: "P2" }));
    await waitFor(() => expect(Object.keys(d.saved["r3"] ?? {}).length).toBeGreaterThan(0));
    cleanup();
    forgetBoards();
    // The updated board: a text block is inserted BEFORE the rail, and a pane's content moves to a
    // different block type — the rail's OWN words are unchanged, so the pick must follow it, not the slot.
    const movedPane = { label: "P2", children: [{ type: "stat", label: "S", value: 3 }] };
    const updated = [
      { type: "text", text: "a block above" },
      { type: "tabs", style: "rail", tabs: [pane(0), pane(1), movedPane, pane(3)] },
    ];
    draw(updated, { rest: d.rest, blockId: "r3" });
    // The rail is still selected on P2, as restored from the door.
    await waitFor(() => expect(screen.getByRole("tab", { name: "P2" }).getAttribute("aria-selected")).toBe("true"));
  });

  it("a plain tab pick files under the same kind of identity door (the rail shares the door)", async () => {
    const d = door();
    draw([plain(3)], { rest: d.rest, blockId: "p1" });
    fireEvent.click(screen.getByRole("tab", { name: "P1" }));
    await waitFor(() => expect(keyOf(d, "p1")).toBeTruthy());
    expect(d.saved["p1"][keyOf(d, "p1")!]).toEqual(expect.stringContaining("P1"));
  });

  it.each([["plain", plain], ["rail", rail]] as const)("migrates a legacy index on the first open of a %s board", async (style, makeTabs) => {
    const d = door();
    const id = `legacy-${style}`;
    const tabs = makeTabs(3);
    eachSlot(readBlocks([tabs]), (block, chain) => {
      if ((block as { type: string }).type === "tabs") d.saved[id] = { [kkey(chain)]: 2 };
    });
    const key = keyOf(d, id)!;
    expect(d.saved[id][key]).toBe(2);
    draw([tabs], { rest: d.rest, blockId: id });
    await waitFor(() => expect(body(2)).toBeTruthy());
    await waitFor(() => expect(d.saved[id][key]).toEqual(expect.stringContaining("P2")));
    expect(d.puts).toHaveLength(1);
    cleanup();
    forgetBoards();
    // Use a different page-mirror address, seeded with only the door bytes, to prove durable revival.
    const reopened = `${id}-reopened`;
    d.saved[reopened] = { ...d.saved[id] };
    draw([{ ...tabs, tabs: [pane(0), pane(2), pane(1)] }], { rest: d.rest, blockId: reopened });
    await waitFor(() => expect(body(2)).toBeTruthy());
    expect(body(1)).toBeNull();
    expect(d.puts).toHaveLength(1);
  });
});
