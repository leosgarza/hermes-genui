import { describe, expect, it } from "vitest";
import { isTableScroller, usesArrowKeys } from "./keys";

const make = (html: string) => {
  const host = document.createElement("div");
  host.innerHTML = html;
  return host.firstElementChild as Element;
};

describe("usesArrowKeys", () => {
  it("is true for a field, a slider, a list and a video", () => {
    for (const tag of ["input", "textarea", "select", "video"]) expect(usesArrowKeys(document.createElement(tag), "ArrowRight")).toBe(true);
  });

  it("is false for a button, a link and a plain box", () => {
    for (const tag of ["button", "a", "div"]) expect(usesArrowKeys(document.createElement(tag), "ArrowRight")).toBe(false);
  });

  it("is true for a field, whatever the key", () => {
    for (const key of ["PageDown", "Home", " ", "Enter"]) expect(usesArrowKeys(document.createElement("input"), key)).toBe(true);
  });

  it("is true for a wide table's scroller on Left and Right, which Tab reaches only while it scrolls sideways", () => {
    const scroller = make('<div class="hb-table-x" role="region" tabindex="0"></div>');
    for (const key of ["ArrowLeft", "ArrowRight"]) expect(usesArrowKeys(scroller, key)).toBe(true);
  });

  it("is false for every other key on a wide table's scroller", () => {
    const scroller = make('<div class="hb-table-x" role="region" tabindex="0"></div>');
    for (const key of ["ArrowUp", "ArrowDown", "PageDown", "PageUp", " ", "Enter", "Home", "End"]) expect(usesArrowKeys(scroller, key)).toBe(false);
  });

  it("is false for a table's scroller that fits (no stop), and for what lies inside a wide one", () => {
    expect(usesArrowKeys(make('<div class="hb-table-x"></div>'), "ArrowRight")).toBe(false);
    const wide = make('<div class="hb-table-x" role="region" tabindex="0"><button>i</button></div>');
    expect(usesArrowKeys(wide.querySelector("button")!, "ArrowRight")).toBe(false);
  });
});

describe("isTableScroller", () => {
  it("is true for a wide table's scroller, and for nothing else", () => {
    expect(isTableScroller(make('<div class="hb-table-x" role="region" tabindex="0"></div>'))).toBe(true);
    expect(isTableScroller(make('<div class="hb-table-x"></div>'))).toBe(false);
    expect(isTableScroller(make('<div role="region"></div>'))).toBe(false);
  });
});
