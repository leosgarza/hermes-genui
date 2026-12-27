import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BlockActions, type SendResult } from "../../host/actions";
import { Blocks } from "../../core/Blocks";
import { readBlocks } from "../../core/readBlocks";
import { pinLocale } from "../../lib/locale.testing";
import { withStyles } from "../../core/testing";
import tableCss from "./table.css?raw";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

type Row = Record<string, unknown>;

const table = (rows: Row[], extra: Record<string, unknown> = {}) => [{
  type: "table", caption: "Spend", interactive: true, columns: [
    { id: "shop", label: "Shop" },
    { id: "spend", label: "Spend", kind: "currency", unit: "$" },
  ], rows, ...extra,
}];

const THREE: Row[] = [{ shop: "A", spend: 1200 }, { shop: "B", spend: 1800 }, { shop: "C", spend: 900 }];

/** Draws blocks with the app's actions stubbed, and can redraw them the way a live board refresh does: the same
 *  tree shape, so the table keeps its own state across the new data. */
function draw(blocks: unknown[], send = vi.fn(async () => "sent" as SendResult)) {
  const tree = (next: unknown[]) => (
    <BlockActions.Provider value={{ send, fill: () => {} }}>
      <Blocks blocks={readBlocks(next)} />
    </BlockActions.Provider>
  );
  const view = render(tree(blocks));
  return { ...view, send, redraw: (next: unknown[]) => view.rerender(tree(next)) };
}

const tick = (name: string) => fireEvent.click(screen.getByRole("checkbox", { name }));
const sendButton = () => screen.getByRole("button", { name: /to the chat/ });
const status = (container: HTMLElement) => container.querySelector(".hb-table-status")!;

describe("a wide table's sideways scroller is keyboard-reachable", () => {
  // jsdom has no layout, so widths are faked per element and a ResizeObserver stub fires the measure. The
  // keyboard proof (Tab reaches the scroller, arrows move it) lives in real Chrome.
  const WIDE_TABLE = [{ type: "table", caption: "Spend", columns: [
    { id: "shop", label: "Shop" }, { id: "city", label: "City" }, { id: "spend", label: "Spend", kind: "currency", unit: "$" },
  ], rows: [{ shop: "A very long shop name", city: "Somewhere", spend: 1200 }] }];

  function fakeWidths(initialWide: boolean) {
    // Fire every watcher the board drew, as Panel.test.tsx does: the last one alone may not be the table's.
    const callbacks: Array<() => void> = [];
    vi.stubGlobal("ResizeObserver", class {
      constructor(cb: () => void) { callbacks.push(cb); }
      observe() {}
      disconnect() {}
    });
    let isWide = initialWide;
    const boxes = () => document.querySelectorAll(".hb-table-x");
    const apply = () => boxes().forEach((el) => {
      Object.defineProperty(el, "clientWidth", { configurable: true, get: () => 100 });
      Object.defineProperty(el, "scrollWidth", { configurable: true, get: () => (isWide ? 260 : 100) });
    });
    return {
      // `fakeNow` lets a re-measuring render see the widths with no observer; `fire` is for a box change.
      fakeNow: apply,
      setWide: (wide: boolean) => { isWide = wide; },
      fire: () => { apply(); act(() => { callbacks.forEach((cb) => cb()); }); },
    };
  }

  it("is a named, focusable region only while the table is wider than its box", () => {
    const { fire } = fakeWidths(true); // stubbed before the table mounts, so its watcher is caught
    const { container } = draw(WIDE_TABLE);
    const scroller = container.querySelector(".hb-table-x")!;
    // The measure at mount sees 0 wide in jsdom, so there is no tab stop yet.
    expect(scroller.getAttribute("role")).toBeNull();
    expect(scroller.getAttribute("tabindex")).toBeNull();
    fire();
    expect(scroller.getAttribute("role")).toBe("region");
    expect(scroller.getAttribute("tabindex")).toBe("0");
    expect(scroller.getAttribute("aria-label")).toBe("Spend, scrolls sideways");
    expect(screen.getByRole("region", { name: "Spend, scrolls sideways" })).toBe(scroller);
  });

  it("names a captionless table “Table” and drops the stop when the table comes to fit", () => {
    const { fire, setWide } = fakeWidths(true);
    const { container } = draw([{ type: "table", columns: [
      { id: "a", label: "A" }, { id: "b", label: "B" },
    ], rows: [{ a: "x", b: "y" }] }]);
    const scroller = container.querySelector(".hb-table-x")!;
    fire();
    expect(scroller.getAttribute("aria-label")).toBe("Table, scrolls sideways");
    // The box grows past the table: the region, label and tab stop all go away.
    setWide(false);
    fire();
    expect(scroller.getAttribute("role")).toBeNull();
    expect(scroller.getAttribute("tabindex")).toBeNull();
    expect(scroller.getAttribute("aria-label")).toBeNull();
  });

  it("still draws correctly with no ResizeObserver at all", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    const { container } = draw(WIDE_TABLE);
    const scroller = container.querySelector(".hb-table-x")!;
    expect(scroller.querySelector("table.hb-table-grid")).not.toBeNull();
    expect(screen.getByRole("table")).toBeTruthy();
  });

  it("shows an edge shadow only toward more table, on a strip above the table", () => {
    const unstyle = withStyles(tableCss);
    try {
      const { fire } = fakeWidths(true);
      const { container } = draw(WIDE_TABLE);
      const scroller = container.querySelector(".hb-table-x")! as HTMLElement;
      fire();
      // The strip is a sibling over the scroller's box: not its background (heading cells paint over that), and
      // not its child (it would scroll away).
      const strip = container.querySelector(".hb-table-x-shade")!.parentElement === scroller.parentElement
        ? container.querySelector<HTMLElement>(".hb-table-x-shade")!
        : null;
      expect(strip).not.toBeNull();
      expect(strip!.contains(scroller)).toBe(false);
      expect(scroller.contains(strip)).toBe(false);
      expect(getComputedStyle(strip!).pointerEvents).toBe("none");
      // jsdom cannot compute a gradient with a var() colour, so the paint is pinned by the sheet's rules and the sizes.
      const edges = () => ({
        left: strip!.classList.contains("hb-table-x-left"),
        right: strip!.classList.contains("hb-table-x-right"),
        scrollerLeft: scroller.classList.contains("hb-table-x-left"),
        scrollerRight: scroller.classList.contains("hb-table-x-right"),
        size: getComputedStyle(strip!).backgroundSize,
      });
      const scrollAt = (left: number) => {
        Object.defineProperty(scroller, "scrollLeft", { configurable: true, get: () => left });
        scroller.dispatchEvent(new Event("scroll"));
      };
      // At the start: shadow at the right only, two layers.
      scrollAt(0);
      let got = edges();
      expect(got.left).toBe(false);
      expect(got.right).toBe(true);
      expect(got.scrollerLeft).toBe(false);
      expect(got.scrollerRight).toBe(false);
      expect(got.size.split(",").length).toBeGreaterThanOrEqual(2);
      // No layer is wider than 12px, so the pinned column stays readable.
      for (const part of got.size.split(",")) expect(part.trim().startsWith("12px")).toBe(true);
      // The strip's rules, straight from the sheet.
      const stripRule = (selector: RegExp) => [...tableCss.matchAll(/([^{}]+)\{([^}]*)\}/g)]
        .filter(([, sel]) => selector.test(sel)).map(([, , body]) => body).join("\n");
      expect(stripRule(/\.hb-table-x-shade\.hb-table-x-right\s*$/)).toContain("linear-gradient(to left, color-mix(in srgb, var(--hb-ink) 14%, transparent), transparent) right center");
      expect(stripRule(/\.hb-table-x-shade\.hb-table-x-right\s*$/)).toContain("linear-gradient(to left, color-mix(in srgb, var(--hb-card) 55%, transparent), transparent) right center");
      expect(tableCss).toMatch(/\.hb-table-x-shade\.hb-table-x-left\s*\{[^}]*background:[^}]*linear-gradient\(to right, color-mix\(in srgb, var\(--hb-ink\) 14%/);
      expect(tableCss).toMatch(/\.hb-table-x-shade\.hb-table-x-left\.hb-table-x-right\s*\{[^}]*background:[^}]*linear-gradient\(to right, color-mix\(in srgb, var\(--hb-ink\) 14%/);
      expect(tableCss).toMatch(/\.hb-table-x-shade\.hb-table-x-left\.hb-table-x-right\s*\{[^}]*linear-gradient\(to left, color-mix\(in srgb, var\(--hb-ink\) 14%/);
      expect(tableCss).toMatch(/\.hb-table-x-shade\.hb-table-x-left\.hb-table-x-right\s*\{[^}]*(?:linear-gradient\([^)]*\)[^}]*linear-gradient\([^)]*\)[^}]*linear-gradient\([^)]*\)[^}]*linear-gradient\()/);
      // In the middle: both edges, four layers.
      scrollAt(80);
      got = edges();
      expect(got.left).toBe(true);
      expect(got.right).toBe(true);
      expect(got.size.split(",").length).toBeGreaterThanOrEqual(4);
      for (const part of got.size.split(",")) expect(part.trim().startsWith("12px")).toBe(true);
      expect(tableCss).toMatch(/\.hb-table-x-shade\.hb-table-x-right\s*\{[^}]*background:[^}]*linear-gradient\(to left, color-mix\(in srgb, var\(--hb-card\) 55%/);
      expect(stripRule(/hb-table-x-left\.hb-table-x-right/)).toContain("linear-gradient(to right, color-mix(in srgb, var(--hb-ink) 14%, transparent), transparent) left center");
      expect(stripRule(/hb-table-x-left\.hb-table-x-right/)).toContain("linear-gradient(to left, color-mix(in srgb, var(--hb-ink) 14%, transparent), transparent) right center");
      expect(stripRule(/hb-table-x-left\.hb-table-x-right/)).toContain("linear-gradient(to right, color-mix(in srgb, var(--hb-card) 55%, transparent), transparent) left center");
      expect(stripRule(/hb-table-x-left\.hb-table-x-right/)).toContain("linear-gradient(to left, color-mix(in srgb, var(--hb-card) 55%, transparent), transparent) right center");
      // At the end: shadow at the left only, two layers.
      scrollAt(160);
      got = edges();
      expect(got.left).toBe(true);
      expect(got.right).toBe(false);
      expect(got.size.split(",").length).toBeGreaterThanOrEqual(2);
      for (const part of got.size.split(",")) expect(part.trim().startsWith("12px")).toBe(true);
      expect(tableCss).toMatch(/\.hb-table-x-shade\.hb-table-x-left\s*\{[^}]*background:[^}]*linear-gradient\(to right, color-mix\(in srgb, var\(--hb-card\) 55%/);
      expect(stripRule(/\.hb-table-x-shade\.hb-table-x-left\s*$/)).toContain("linear-gradient(to right, color-mix(in srgb, var(--hb-ink) 14%, transparent), transparent) left center");
      expect(stripRule(/\.hb-table-x-shade\.hb-table-x-left\s*$/)).toContain("linear-gradient(to right, color-mix(in srgb, var(--hb-card) 55%, transparent), transparent) left center");
      expect(tableCss).not.toMatch(/#374151|#d5dae1/);
      // The scroller itself paints no background layers.
      expect(getComputedStyle(scroller).backgroundImage).toBe("none");
      expect(tableCss).not.toMatch(/\.hb-table-x\.hb-table-x-(left|right)[^{]*\{[^}]*background/);
    } finally {
      unstyle();
    }
  });

  // Paging or filtering can change the table's width while the box keeps its size, so no observer fires; the
  // stop, role and label must still follow.
  it("follows paging in both directions at the same box size, with no observer firing", () => {
    const { setWide, fakeNow } = fakeWidths(false); // page 1 fits
    const rows = [
      ...Array.from({ length: 10 }, (_, i) => ({ shop: `S${i}`, city: "Somewhere", due: "2026-12-14" })),
      ...Array.from({ length: 10 }, () => ({ shop: "Waiting-for-the-supplier-long", city: "Somewhere", due: "2026-12-14" })),
    ];
    const { container } = draw([{ type: "table", caption: "Spend", columns: [
      { id: "shop", label: "Shop" }, { id: "city", label: "City" }, { id: "due", label: "Due" },
    ], rows }]);
    fakeNow(); // the observer never fires in this test
    const scroller = container.querySelector(".hb-table-x")!;
    expect(scroller.getAttribute("tabindex")).toBeNull();
    expect(scroller.getAttribute("role")).toBeNull();
    expect(scroller.getAttribute("aria-label")).toBeNull();
    // Page 2 is wider while the box keeps its size: the stop, role and label appear.
    setWide(true);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getAllByText("Waiting-for-the-supplier-long").length).toBeGreaterThan(0); // page 2's rows are on screen
    expect(scroller.getAttribute("tabindex")).toBe("0");
    expect(scroller.getAttribute("role")).toBe("region");
    expect(scroller.getAttribute("aria-label")).toBe("Spend, scrolls sideways");
    // Back on page 1 it fits again: all three go away.
    setWide(false);
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(scroller.getAttribute("tabindex")).toBeNull();
    expect(scroller.getAttribute("role")).toBeNull();
    expect(scroller.getAttribute("aria-label")).toBeNull();
  });

  // The same through the filter.
  it("follows the filter in both directions at the same box size, with no observer firing", () => {
    const { setWide, fakeNow } = fakeWidths(false);
    const rows = [
      { shop: "Short", city: "Somewhere", due: "2026-12-14" },
      { shop: "Waiting-for-the-supplier-long", city: "Somewhere", due: "2026-12-14" },
    ];
    const { container } = draw([{ type: "table", caption: "Spend", filterable: true, columns: [
      { id: "shop", label: "Shop" }, { id: "city", label: "City" }, { id: "due", label: "Due" },
    ], rows }]);
    fakeNow(); // the observer never fires in this test
    const scroller = container.querySelector(".hb-table-x")!;
    expect(scroller.getAttribute("tabindex")).toBeNull();
    setWide(true);
    fireEvent.change(screen.getByRole("searchbox", { name: "Filter rows" }), { target: { value: "Waiting" } });
    expect(screen.getByText("Waiting-for-the-supplier-long")).toBeTruthy();
    expect(scroller.getAttribute("tabindex")).toBe("0");
    expect(scroller.getAttribute("role")).toBe("region");
    expect(scroller.getAttribute("aria-label")).toBe("Spend, scrolls sideways");
    setWide(false);
    fireEvent.change(screen.getByRole("searchbox", { name: "Filter rows" }), { target: { value: "" } });
    expect(scroller.getAttribute("tabindex")).toBeNull();
    expect(scroller.getAttribute("role")).toBeNull();
    expect(scroller.getAttribute("aria-label")).toBeNull();
  });

  // Text that gets wider (a bigger browser text size) widens the table with no render, in a box that keeps its size.
  // Only the table's own box changes, so the table needs its own watcher.
  it("measures again when only the table's own box changes size", () => {
    const watchers: Array<{ cb: () => void; seen: Element[] }> = [];
    vi.stubGlobal("ResizeObserver", class {
      entry: { cb: () => void; seen: Element[] };
      constructor(cb: () => void) { this.entry = { cb, seen: [] }; watchers.push(this.entry); }
      observe(el: Element) { this.entry.seen.push(el); }
      disconnect() {}
    });
    const resized = (el: Element) => act(() => { watchers.filter((w) => w.seen.includes(el)).forEach((w) => w.cb()); });
    const { container } = draw(WIDE_TABLE);
    const scroller = container.querySelector(".hb-table-x")! as HTMLElement;
    const grid = scroller.querySelector("table")!;
    let content = 100;   // the box stays 100 wide; the table inside grows and shrinks
    Object.defineProperty(scroller, "clientWidth", { configurable: true, get: () => 100 });
    Object.defineProperty(scroller, "scrollWidth", { configurable: true, get: () => content });
    resized(grid);
    expect(scroller.getAttribute("tabindex")).toBeNull();
    content = 260;
    resized(scroller.parentElement!);   // nothing watches this one: no measure
    expect(scroller.getAttribute("tabindex")).toBeNull();
    resized(grid);
    expect(scroller.getAttribute("tabindex")).toBe("0");
    expect(scroller.getAttribute("role")).toBe("region");
    expect(scroller.getAttribute("aria-label")).toBe("Spend, scrolls sideways");
    content = 100;
    resized(grid);
    expect(scroller.getAttribute("tabindex")).toBeNull();
    expect(scroller.getAttribute("role")).toBeNull();
  });

  // One rule for both: a whole pixel or more of table out of view.
  function sizedBox(scrollWidth: number, clientWidth: number) {
    const watchers: Array<() => void> = [];
    vi.stubGlobal("ResizeObserver", class {
      constructor(cb: () => void) { watchers.push(cb); }
      observe() {}
      disconnect() {}
    });
    const { container } = draw(WIDE_TABLE);
    const scroller = container.querySelector(".hb-table-x")! as HTMLElement;
    const strip = container.querySelector(".hb-table-x-shade")!;
    Object.defineProperty(scroller, "clientWidth", { configurable: true, get: () => clientWidth });
    Object.defineProperty(scroller, "scrollWidth", { configurable: true, get: () => scrollWidth });
    act(() => { watchers.forEach((cb) => cb()); });
    const scrollAt = (left: number) => {
      Object.defineProperty(scroller, "scrollLeft", { configurable: true, get: () => left });
      scroller.dispatchEvent(new Event("scroll"));
    };
    return { scroller, strip, scrollAt, right: () => strip.classList.contains("hb-table-x-right") };
  }

  it("shows the right shadow at the start of every table that has the tab stop, down to one pixel wider", () => {
    const wider = sizedBox(101, 100);
    wider.scrollAt(0);
    expect(wider.scroller.getAttribute("tabindex")).toBe("0");
    expect(wider.right()).toBe(true);
    cleanup();
    const same = sizedBox(100, 100);
    same.scrollAt(0);
    expect(same.scroller.getAttribute("tabindex")).toBeNull();
    expect(same.right()).toBe(false);
  });

  it("drops the right shadow at the far end, also when the scroll position is a fraction of a pixel short", () => {
    const { scrollAt, right } = sizedBox(260, 100);   // the far end is 160
    scrollAt(100);
    expect(right()).toBe(true);
    scrollAt(159);   // a whole pixel still out of view
    expect(right()).toBe(true);
    scrollAt(159.5);
    expect(right()).toBe(false);
    scrollAt(160);
    expect(right()).toBe(false);
  });

  it("moves the table by Left and Right itself, and keeps the key at either end, so nothing behind the table moves", () => {
    const { scroller, scrollAt } = sizedBox(260, 100);   // the far end is 160
    const scrollBy = vi.fn();
    Object.defineProperty(scroller, "scrollBy", { configurable: true, value: scrollBy });
    // false: the key was used, so the browser does not carry it on to what lies behind the table
    expect(fireEvent.keyDown(scroller, { key: "ArrowRight" })).toBe(false);
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 40, behavior: "smooth" });
    expect(fireEvent.keyDown(scroller, { key: "ArrowLeft" })).toBe(false);
    expect(scrollBy).toHaveBeenLastCalledWith({ left: -40, behavior: "smooth" });
    // a held key goes step by step
    expect(fireEvent.keyDown(scroller, { key: "ArrowRight", repeat: true })).toBe(false);
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 40, behavior: "auto" });
    scrollAt(160);
    expect(fireEvent.keyDown(scroller, { key: "ArrowRight", repeat: true })).toBe(false);
    scrollAt(0);
    expect(fireEvent.keyDown(scroller, { key: "ArrowLeft", repeat: true })).toBe(false);
  });

  it("moves at once when the reader asks for less motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const { scroller } = sizedBox(260, 100);
    const scrollBy = vi.fn();
    Object.defineProperty(scroller, "scrollBy", { configurable: true, value: scrollBy });
    fireEvent.keyDown(scroller, { key: "ArrowRight" });
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 40, behavior: "auto" });
    vi.unstubAllGlobals();
  });

  it("takes no other key, and leaves a combination with Alt, Ctrl, Cmd or Shift to the browser", () => {
    const { scroller, scrollAt } = sizedBox(260, 100);
    scrollAt(160);
    for (const key of ["PageDown", "PageUp", " ", "Enter", "Home", "End", "ArrowUp", "ArrowDown"]) {
      expect(fireEvent.keyDown(scroller, { key })).toBe(true);
    }
    for (const mod of ["altKey", "ctrlKey", "metaKey", "shiftKey"]) expect(fireEvent.keyDown(scroller, { key: "ArrowRight", [mod]: true })).toBe(true);
    scrollAt(0);
    expect(fireEvent.keyDown(scroller, { key: "ArrowLeft", altKey: true })).toBe(true);   // the browser's Back
  });

  it("leaves a key pressed on something inside the table alone", () => {
    const { scroller, scrollAt } = sizedBox(260, 100);
    scrollAt(160);
    expect(fireEvent.keyDown(scroller.querySelector("td")!, { key: "ArrowRight" })).toBe(true);
  });

  it("draws the focus ring inside the card, above the heading cells, the pinned column and the shadow", () => {
    // The card clips what lies outside it, and the sticky cells and the shadow strip paint over the scroller, so the
    // ring is the strip's own outline, drawn inward; the scroller keeps none of its own.
    const ring = [...tableCss.matchAll(/([^{}]+)\{([^}]*)\}/g)]
      .find(([, sel]) => /\.hb-table-x:focus-visible\s*~\s*\.hb-table-x-shade\s*$/.test(sel.trim()));
    expect(ring).toBeTruthy();
    expect(ring![2]).toMatch(/outline:\s*2px solid var\(--hb-accent\)/);
    expect(ring![2]).toMatch(/outline-offset:\s*-2px/);
    expect(ring![2]).toMatch(/border-radius:\s*16px/);
    expect(tableCss).toMatch(/\.hb-table-x:focus-visible\s*\{[^}]*outline:\s*none/);
    expect(tableCss).not.toMatch(/\.hb-table-x:focus-visible\s*\{[^}]*outline-offset:\s*[0-9]/);
  });

  it("keeps the strip out of the table's own words, and a tap under it still opens a row's details", () => {
    const { fire } = fakeWidths(true);
    const { container } = draw([{ type: "table", caption: "Repairs", columns: [
      { id: "shop", label: "Shop" }, { id: "city", label: "City" }, { id: "due", label: "Due" },
    ], rows: [{ shop: "Harbour Tools", city: "Leeds", due: "2026-12-14",
      info: [{ type: "text", text: "Shutter motor replaced; till recabled." }] }] }]);
    fire();
    const strip = container.querySelector(".hb-table-x-shade")!;
    expect(strip.getAttribute("aria-hidden")).toBe("true");
    expect(strip.textContent).toBe("");
    // The strip takes no tap, so the row still gets it.
    fireEvent.click(screen.getByText("Harbour Tools"));
    expect(screen.getByText(/Shutter motor replaced/)).toBeTruthy();
  });

  it("loses the shadow when the table comes to fit, and keeps it when rows change without scrolling", () => {
    const { fire, setWide } = fakeWidths(true);
    const rows = Array.from({ length: 12 }, (_, i) => ({ shop: `S${i}`, city: "Somewhere", due: "2026-12-14" }));
    const { container } = draw([{ type: "table", caption: "Spend", filterable: true, columns: [
      { id: "shop", label: "Shop" }, { id: "city", label: "City" }, { id: "due", label: "Due" },
    ], rows }]);
    fire();
    const scroller = container.querySelector(".hb-table-x")! as HTMLElement;
    const strip = container.querySelector<HTMLElement>(".hb-table-x-shade")!;
    Object.defineProperty(scroller, "scrollLeft", { configurable: true, get: () => 0 });
    scroller.dispatchEvent(new Event("scroll"));
    expect(strip.classList.contains("hb-table-x-right")).toBe(true);
    // Paging and filtering change the rows with no scrolling: the strip follows the box.
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("S10")).toBeTruthy();
    expect(strip.classList.contains("hb-table-x-right")).toBe(true);
    expect(strip.classList.contains("hb-table-x-left")).toBe(false);
    fireEvent.change(screen.getByRole("searchbox", { name: "Filter rows" }), { target: { value: "S1" } });
    expect(strip.classList.contains("hb-table-x-right")).toBe(true);
    // The box grows past the table: no shadow is owed on either edge.
    setWide(false);
    fire();
    expect(strip.classList.contains("hb-table-x-left")).toBe(false);
    expect(strip.classList.contains("hb-table-x-right")).toBe(false);
  });
});

describe("structured table wrapping", () => {
  it("wraps long text and links inside the scroller, keeping short cells on one line", () => {
    const unstyle = withStyles(tableCss);
    try {
      const { container } = draw([{ type: "table", columns: [
        { id: "note", label: "Note", align: "left" }, { id: "doc", label: "Document", kind: "link" },
      ], rows: [
        { note: "A full sentence that would push the last column out of view.", doc: { text: "x".repeat(29), url: "https://example.org" } },
        { note: "x".repeat(28), doc: "Short" },
      ] }]);
      const cells = [...container.querySelectorAll("tbody td")];
      expect(cells.map((cell) => getComputedStyle(cell).whiteSpace)).toEqual(["normal", "normal", "nowrap", "nowrap"]);
      expect(cells[0].classList.contains("hb-align-left")).toBe(true);
      expect(getComputedStyle(cells[1]).overflowWrap).toBe("anywhere");
      expect(getComputedStyle(screen.getByRole("table").parentElement!).overflowX).toBe("auto");
    } finally {
      unstyle();
    }
  });

  it("keeps typed values together even when their labels are long", () => {
    const kinds = ["number", "currency", "percent", "date", "badge", "bar", "sources"];
    const columns = kinds.map((kind) => ({ id: kind, label: kind, kind }));
    const row = Object.fromEntries(kinds.map((kind) => [kind, { text: "A long label for a compact typed value" }]));
    const { container } = draw([{ type: "table", columns, rows: [row] }]);
    expect(container.querySelectorAll("tbody td")).toHaveLength(kinds.length);
    expect(container.querySelector("td.hb-wrap")).toBeNull();
  });
});

describe("a structured table without the word", () => {
  it("draws no ticks, no send button and no status region, exactly as before", () => {
    const { container } = draw([{ type: "table", filterable: true, columns: [
      { id: "shop", label: "Shop" }, { id: "spend", label: "Spend", kind: "currency", unit: "$" }],
    rows: [{ shop: "A", spend: 1200 }] }]);
    expect(container.querySelectorAll(".hb-pick").length).toBe(0);
    expect(container.querySelectorAll("input[type=checkbox]").length).toBe(0);
    expect(container.querySelector(".hb-table-send")).toBeNull();
    expect(container.querySelector(".hb-table-status")).toBeNull();
    expect(screen.getByRole("searchbox", { name: "Filter rows" })).toBeTruthy(); // its own filter still ships
  });

  it("is not made structured by the word alone: a legacy table keeps drawing as one, with no controls", () => {
    const { container } = draw([{ type: "table", interactive: true, columns: ["Shop", "Spend"], rows: [["A", "1200"]] }]);
    expect(container.querySelector(".hb-table-structured")).toBeNull();
    expect(container.querySelector("input[type=checkbox]")).toBeNull();
    expect(container.querySelector(".hb-table-send")).toBeNull();
  });

  it("reads the word strictly true, the way every other block word is read", () => {
    for (const word of [false, "true", 1, "yes", undefined]) {
      const { container } = draw(table(THREE, { interactive: word }));
      expect(container.querySelector("input[type=checkbox]")).toBeNull();
      cleanup();
    }
  });
});

describe("the filter row an interactive table brings", () => {
  it("searches the rows even when `filterable` is not set", () => {
    pinLocale("en-US");
    draw(table(THREE));
    expect(screen.getByText("A")).toBeTruthy();
    fireEvent.change(screen.getByRole("searchbox", { name: "Filter rows" }), { target: { value: "b" } });
    expect(screen.getByText("B")).toBeTruthy();
    expect(screen.queryByText("A")).toBeNull();
    expect(screen.queryByText("$900")).toBeNull();
  });

  it("finds a number written only as a value, not only as cell text", () => {
    pinLocale("en-US");
    draw(table([{ shop: "A", spend: 44999 }, { shop: "B", spend: 39999 }]));
    fireEvent.change(screen.getByRole("searchbox", { name: "Filter rows" }), { target: { value: "44999" } });
    expect(screen.getByText("A")).toBeTruthy();
    expect(screen.queryByText("B")).toBeNull();
  });

  it("says when the query left nothing", () => {
    draw(table(THREE));
    fireEvent.change(screen.getByRole("searchbox", { name: "Filter rows" }), { target: { value: "zzz" } });
    expect(screen.getByText("Nothing matches “zzz”.")).toBeTruthy();
  });
});

describe("ticking rows", () => {
  it("puts one tick on each row, named after the row's first cell", () => {
    draw(table(THREE));
    expect(screen.getByRole("checkbox", { name: "Select row A" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Select row C" })).toBeTruthy();
  });

  it("says Select, disabled, until a row is ticked, then Send", () => {
    draw(table(THREE));
    expect(screen.getByRole("button", { name: "Select a row to send to the chat" }).textContent).toBe("Select");
    expect((screen.getByRole("button", { name: "Select a row to send to the chat" }) as HTMLButtonElement).disabled).toBe(true);
    tick("Select row B");
    const send = screen.getByRole("button", { name: "Send 1 selected row to the chat" });
    expect(send.textContent).toBe("Send");
    expect((send as HTMLButtonElement).disabled).toBe(false);
    tick("Select row B");
    expect(screen.getByRole("button", { name: "Select a row to send to the chat" }).textContent).toBe("Select");
  });

  it("keeps a tick through the filter, and through the pages, because it is the row's data", () => {
    pinLocale("en-US");
    const twelve: Row[] = Array.from({ length: 12 }, (_, i) => ({ shop: `S${i}`, spend: i + 1 }));
    const { send } = draw(table(twelve));
    tick("Select row S0");
    fireEvent.change(screen.getByRole("searchbox", { name: "Filter rows" }), { target: { value: "S1" } });
    expect(screen.queryByText("S0")).toBeNull(); // hidden by the reader's own query, not removed
    fireEvent.change(screen.getByRole("searchbox", { name: "Filter rows" }), { target: { value: "" } });
    expect((screen.getByRole("checkbox", { name: "Select row S0" }) as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("S10")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect((screen.getByRole("checkbox", { name: "Select row S0" }) as HTMLInputElement).checked).toBe(true);
    act(() => { fireEvent.click(sendButton()); });
    expect(send).toHaveBeenCalledWith("Spend:\nShop | Spend\nS0 | $1", { force: true });
  });

  it("keeps focus on a row's own tick when a refresh reorders the rows", () => {
    const { redraw } = draw(table(THREE));
    const ticked = screen.getByRole("checkbox", { name: "Select row A" });
    ticked.focus();
    expect(document.activeElement).toBe(ticked);
    redraw(table([THREE[2], THREE[1], THREE[0]])); // the same data, in another order
    // the row's DOM node travelled with its data, so Space still ticks the row the reader had focused
    expect(document.activeElement).toBe(screen.getByRole("checkbox", { name: "Select row A" }));
  });

  it("tells identical rows apart on screen while a tick still means the same data", () => {
    const { container } = draw(table([THREE[0], THREE[0]]));
    const boxes = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    expect(boxes.length).toBe(2);
    fireEvent.click(boxes[0]);
    expect(boxes[0].checked).toBe(true);
    expect(boxes[1].checked).toBe(true); // equal data is one selection
  });

  it("sends the ticked rows in board order, as the reader's own message", () => {
    pinLocale("en-US");
    const { send } = draw(table(THREE));
    tick("Select row C");
    tick("Select row A");
    act(() => { fireEvent.click(sendButton()); });
    expect(send).toHaveBeenCalledWith("Spend:\nShop | Spend\nA | $1,200\nC | $900", { force: true });
  });
});

describe("the word after a tap is the host's own", () => {
  const words: Array<[SendResult, string]> = [
    ["sent", "Sent to chat."],
    ["drafted", "In the composer — press Send."],
    ["blocked", "Blocked from sending — in the composer — press Send."],
    ["failed", "Send failed — nothing was sent or kept."],
    ["nowhere", "No chat here."],
  ];

  for (const [result, words_] of words) {
    it(`says "${words_}" when the host answered ${result}`, async () => {
      const { container } = draw(table(THREE), vi.fn(async () => result));
      tick("Select row A");
      await act(async () => { fireEvent.click(sendButton()); });
      expect(status(container).textContent).toBe(words_);
      expect(status(container).getAttribute("role")).toBe("status");
      expect(status(container).getAttribute("aria-live")).toBe("polite");
    });
  }

  it("keeps the ticks after a failed send, so the tap can be retried", async () => {
    const { container, send } = draw(table(THREE), vi.fn(async () => "failed" as SendResult));
    tick("Select row A");
    await act(async () => { fireEvent.click(sendButton()); });
    expect(status(container).textContent).toBe("Send failed — nothing was sent or kept.");
    expect((screen.getByRole("checkbox", { name: "Select row A" }) as HTMLInputElement).checked).toBe(true);
    await act(async () => { fireEvent.click(sendButton()); });
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("clears the word when the choice changes: a stale word never labels a new selection", async () => {
    const { container } = draw(table(THREE), vi.fn(async () => "sent" as SendResult));
    tick("Select row A");
    await act(async () => { fireEvent.click(sendButton()); });
    expect(status(container).textContent).toBe("Sent to chat.");
    tick("Select row B");
    expect(status(container).textContent).toBe("");
  });

  it("drops an answer that arrives after the choice changed, so a word never labels a different message", async () => {
    const answers: Array<(where: SendResult) => void> = [];
    const send = vi.fn(() => new Promise<SendResult>((resolve) => { answers.push(resolve); }));
    const { container } = draw(table(THREE), send);
    tick("Select row A");
    act(() => { fireEvent.click(sendButton()); });
    tick("Select row B"); // the selection changed while the host was still thinking
    await act(async () => { answers[0]("sent"); });
    expect(status(container).textContent).toBe(""); // A's word belongs to a message that is no longer the selection
    act(() => { fireEvent.click(sendButton()); });
    await act(async () => { answers[1]("sent"); }); // the message on screen gets its own word
    expect(status(container).textContent).toBe("Sent to chat.");
  });

  it("drops an answer from an older tap: only the last tap may put a word on the row", async () => {
    const answers: Array<(where: SendResult) => void> = [];
    const send = vi.fn(() => new Promise<SendResult>((resolve) => { answers.push(resolve); }));
    const { container } = draw(table(THREE), send);
    tick("Select row A");
    act(() => { fireEvent.click(sendButton()); });
    tick("Select row B");
    act(() => { fireEvent.click(sendButton()); });
    await act(async () => { answers[1]("drafted"); });
    expect(status(container).textContent).toBe("In the composer — press Send.");
    await act(async () => { answers[0]("sent"); }); // the old answer arrives late
    expect(status(container).textContent).toBe("In the composer — press Send.");
  });
});

describe("a live board refreshing underneath the ticks", () => {
  it("discards the tick of a row whose data went, and never resurrects it", () => {
    pinLocale("en-US");
    const { send, redraw } = draw(table(THREE));
    tick("Select row B");
    redraw(table([THREE[0], THREE[2]])); // B was removed upstream
    expect(screen.queryByRole("checkbox", { name: "Select row B" })).toBeNull();
    expect(screen.getByRole("button", { name: "Select a row to send to the chat" }).textContent).toBe("Select");
    redraw(table(THREE)); // B comes back: the same data is a NEW row and starts unselected
    expect((screen.getByRole("checkbox", { name: "Select row B" }) as HTMLInputElement).checked).toBe(false);
    expect(send).not.toHaveBeenCalled();
  });

  it("keeps the tick when the row only moved, and sends it from where it now sits", () => {
    pinLocale("en-US");
    const { redraw, send } = draw(table(THREE));
    tick("Select row A");
    redraw(table([THREE[2], THREE[1], THREE[0]]));
    act(() => { fireEvent.click(sendButton()); });
    expect(send).toHaveBeenCalledWith("Spend:\nShop | Spend\nA | $1,200", { force: true });
  });
});

describe("the drawing keeps its columns straight with a tick column added", () => {
  it("spans the tick column in the footer, so every total stays under its own column", () => {
    pinLocale("en-US");
    const { container } = draw(table(THREE, { aggregates: [{ column: "spend", op: "sum", label: "Total" }] }));
    const footer = container.querySelector("tfoot tr")!;
    expect(footer.querySelectorAll("td").length).toBe(3); // the tick cell plus the two columns
    expect(footer.querySelector("td")!.className).toBe("hb-pick");
    expect(footer.querySelectorAll("td")[2].textContent).toContain("3,900");
  });

  it("spans the tick column in the empty state, so the row fills the table", () => {
    const { container } = draw(table(THREE));
    fireEvent.change(screen.getByRole("searchbox", { name: "Filter rows" }), { target: { value: "zzz" } });
    expect(container.querySelector("td.hb-table-empty-cell")!.getAttribute("colspan")).toBe("3");
  });
});

describe("the first column stays solid while a wide table scrolls sideways", () => {
  // The card colour can be see-through (its fallback is a tint), and so is a picked row's tint; on a phone a tapped
  // row stays "hovered". Either alone on the pinned cell let the scrolled cells show through it.
  const rules = (selector: RegExp) => [...tableCss.matchAll(/([^{}]+)\{([^}]*)\}/g)]
    .filter(([, sel]) => selector.test(sel)).map(([, , body]) => body);
  const solid = /background:\s*linear-gradient\(var\(--hb-card\), var\(--hb-card\)\), var\(--hb-surface\)/;

  it("the pinned cell is painted on the page colour, like the sticky header", () => {
    expect(rules(/^\s*\.hb-table-structured \.hb-table-sticky-first\s*$/).join("")).toMatch(solid);
  });

  it("a picked row's tint goes over that paint on the pinned cell, never instead of it", () => {
    const picked = rules(/:hover > td\.hb-table-sticky-first/).join("");
    expect(picked).toMatch(/background:\s*linear-gradient\(var\(--hb-well\), var\(--hb-well\)\),\s*linear-gradient\(var\(--hb-card\), var\(--hb-card\)\), var\(--hb-surface\)/);
  });

  it("the pinned header sits over the headers that slide under it", () => {
    expect(rules(/th\.hb-table-sticky-first/).join("")).toMatch(/z-index:\s*2/);
  });
});

it("draws each bar as its share of a track that is as long in every row", () => {
  const rows = [{ bowler: "Meera", wickets: 24 }, { bowler: "Imran", wickets: 18 }, { bowler: "Joel", wickets: 12 }];
  const { container } = render(<Blocks blocks={readBlocks([{ type: "table", rows, columns: [
    { id: "bowler", label: "Bowler" }, { id: "wickets", label: "Wickets", kind: "bar", max: 24 }] }])} />);
  const fills = [...container.querySelectorAll<HTMLElement>(".hb-table-bar-track > .hb-table-bar-fill")];
  expect(fills.map((fill) => fill.style.width)).toEqual(["100%", "75%", "50%"]);
  // The fill is not stretched by the row it sits in: that made every bar full length.
  expect(tableCss).toMatch(/\.hb-table-bar-fill \{ display: block; height/);
  expect(tableCss).not.toMatch(/\.hb-table-bar-fill \{[^}]*flex:/);
});
