/// <reference types="vite/client" />
// Sagar's review of the cards (#88): the id is noise, the ring words were tiny, the status must out-rank the tags, a
// green "clear" on every card says nothing, and a short card must not stretch to its row's tallest neighbour.
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { forgetBoards } from "../checklist/savedState";
import { drawWithActions as draw, withStyles } from "../../core/testing";
import cardsCss from "./cards.css?raw";
import { ABBREVIATIONS, captionFor } from "./Cards";

afterEach(cleanup);
beforeEach(() => forgetBoards());

const ring = (extra: object = {}) => ({ stages: ["PLAN", "BUILD", "SHIP", "RUN"], at: 1, label: "BUILD", ...extra });
const wall = (items: object[], extra: object = {}) => [{ type: "cards", ...extra, items }];
const rule = (selector: string): string => {
  const hit = [...cardsCss.matchAll(/([^{}]+)\{([^}]*)\}/g)].find((m) => m[1].split(",").map((s) => s.trim()).includes(selector));
  if (!hit) throw new Error(`no rule for ${selector}`);
  return hit[2];
};
// How wide a word draws in a ring, in px, at the size given: capitals are wider than lower case.
const widthOf = (word: string, size: number) => [...word].reduce((w, ch) => w + (/[A-Z0-9]/.test(ch) ? 0.72 : 0.56) * size, 0);
const px = (body: string, prop: string) => Number(new RegExp(`${prop}:\\s*([\\d.]+)px`).exec(body)?.[1]);

describe("cards: the id stays out of sight", () => {
  it("does not draw the id under the title", () => {
    const { container } = draw(wall([{ title: "Mission Control", id: "PJ-20261023-001", status: "active" }]));
    expect(container.querySelector(".hb-card-id")).toBeNull();
    expect(container.textContent).not.toContain("PJ-20261023-001");
  });
});

describe("cards: the ring's word is readable and inside the ring", () => {
  for (const size of ["sm", "md"] as const) {
    it(`draws the ${size} ring's word at 9px or more and within the ring`, () => {
      const { container } = draw(wall([{ title: "A", ring: ring({ size }) }]));
      const svg = container.querySelector(".hb-card-ring")!;
      const box = Number(svg.getAttribute("width"));
      const text = svg.querySelector("text")!;
      const real = (parseFloat(text.getAttribute("font-size") ?? "") * box) / 40;
      expect(real).toBeGreaterThanOrEqual(9);
      const word = text.textContent ?? "";
      expect(word).toBe("BUILD");
      const inner = 0.95 * 2 * (16 - 2.3) * (box / 40);
      expect(widthOf(word, real)).toBeLessThanOrEqual(inner);
    });
  }

  // A stage word is never cut: it is whole inside the ring, or (when it cannot be at 9px) whole just under the ring.
  for (const size of ["sm", "md"] as const) {
    for (const label of ["BUILD", "IMPLEMENT", "VERIFY", "MAINTAIN"]) {
      it(`never cuts ${label} in the ${size} ring, and keeps the whole word available`, () => {
        const { container } = draw(wall([{ title: "A", ring: ring({ size, label }) }]));
        const svg = container.querySelector(".hb-card-ring")!;
        const box = Number(svg.getAttribute("width"));
        const text = svg.querySelector("text")!;
        const inside = text.textContent ?? "";
        const caption = container.querySelector(".hb-card-ring-caption")?.textContent ?? "";
        if (inside) {
          expect(inside).toBe(label);
          const real = (parseFloat(text.getAttribute("font-size") ?? "") * box) / 40;
          expect(real).toBeGreaterThanOrEqual(9);
          expect(widthOf(inside, real)).toBeLessThanOrEqual(0.95 * 2 * (16 - 2.3) * (box / 40));
          expect(caption).toBe("");
        } else {
          expect(caption).toBe(label);
        }
        if (label === "BUILD") expect(inside).toBe("BUILD");  // the small ring keeps BUILD inside
        expect(svg.querySelector("title")?.textContent).toContain(label);
        expect(svg.getAttribute("aria-label")).toContain(label);
      });
    }
  }
});

describe("cards: a long ring word is whole or its defined short form, on one line", () => {
  const LONG = ["INTERNATIONALIZATION", "SUPERCALIFRAGILISTICEXPIALIDOCIOUS-AND-MORE"];  // 20 and 44 characters
  const ABBR: Record<string, string> = { IMPLEMENT: "IMPLEMENT", MAINTAIN: "MAINTAIN", VERIFY: "VERIFY", INTERNATIONALIZATION: "I18N", [LONG[1]]: "SUPER." };
  for (const size of ["sm", "md"] as const) {
    for (const label of ["IMPLEMENT", "VERIFY", "MAINTAIN", ...LONG]) {
      it(`${label.length}-character ${label.slice(0, 8)}… in the ${size} ring: shown whole or as its short form, full word kept`, () => {
        const { container } = draw(wall([{ title: "A", ring: ring({ size, label, stages: ["PLAN", label, "SHIP", "RUN"], at: 1 }) }]));
        const svg = container.querySelector(".hb-card-ring")!;
        const cap = container.querySelector(".hb-card-ring-caption");
        const inside = svg.querySelector("text")?.textContent ?? "";
        if (cap) {
          expect(cap.textContent).toBe(ABBR[label]);                     // whole word, or exactly its defined short form
          expect(cap.getAttribute("title")).toBe(label);                 // the full word stays on hover
          expect(inside).toBe("");
        } else {
          expect(inside).toBe(label);                                    // whole inside the ring (VERIFY in the md ring)
        }
        expect(svg.querySelector("title")?.textContent).toContain(label);
        expect(svg.getAttribute("aria-label")).toContain(`PLAN to ${label} to SHIP`);
        expect(captionFor(label)).toBe(ABBR[label]);
      });
    }
  }

  it("never changes a word that fits, and gives a listed long word its table short form", () => {
    for (const w of ["BUILD", "VERIFY", "IMPLEMENT", "MAINTAIN"]) expect(captionFor(w)).toBe(w);
    expect(ABBREVIATIONS.IMPLEMENT).toBe("IMPL");
    expect(ABBREVIATIONS.MAINTAIN).toBe("MAINT");
    expect(ABBREVIATIONS.VERIFY).toBe("VERIF");
  });

  it("sets the caption on one line at 11px: no break inside a word, no hyphen, no ellipsis", () => {
    const caption = rule(".hb-card-ring-caption");
    expect(caption).toMatch(/white-space:\s*nowrap/);
    expect(caption).toMatch(/word-break:\s*keep-all/);
    expect(caption).toMatch(/overflow-wrap:\s*normal/);
    expect(caption).toMatch(/hyphens:\s*none/);
    expect(caption).not.toMatch(/text-overflow|overflow-wrap:\s*anywhere/);
    expect(px(caption, "font-size")).toBeGreaterThanOrEqual(11);
    expect(px(rule(".hb-card-ring-wrap"), "min-width")).toBe(64);
    expect(px(rule(".hb-card-ring-wrap"), "max-width")).toBe(120);
    expect(px(rule(".hb-card-ring-wrap-sm"), "min-width")).toBe(52);
  });
});

describe("cards: the status chip leads the tags", () => {
  it("draws the status chip larger and heavier than a tag, and ahead of the tags", () => {
    const chip = rule(".hb-card-chip");
    const tag = rule(".hb-card-tag");
    expect(px(chip, "font-size")).toBeGreaterThanOrEqual(12);
    expect(px(tag, "font-size")).toBeLessThanOrEqual(10);
    expect(px(chip, "font-size")).toBeGreaterThan(px(tag, "font-size"));
    expect(Number(/font-weight:\s*(\d+)/.exec(chip)?.[1])).toBeGreaterThanOrEqual(Number(/font-weight:\s*(\d+)/.exec(tag)?.[1]));
    expect(px(chip, "line-height")).toBeGreaterThanOrEqual(px(tag, "line-height"));
    const { container } = draw(wall([{ title: "A", status: "active", tags: ["alpha", "beta"] }]));
    const head = container.querySelector(".hb-card-head")!;
    const order = [...head.querySelectorAll(".hb-card-chip, .hb-card-tags")].map((e) => e.className);
    expect(order[0]).toContain("hb-card-chip");
  });
});

describe("cards: needs only when something needs attention", () => {
  it("draws no needs line, and no green clear, on a card with nothing pending", () => {
    const { container } = draw(wall([{ title: "Quiet", status: "active", metrics: [{ label: "velocity", value: "0.75/wk" }] }]));
    expect(container.querySelector(".hb-card-needs")).toBeNull();
    expect(container.textContent).not.toMatch(/clear/i);
  });

  it("still draws what needs the owner, and an unknown", () => {
    const asked = draw(wall([{ title: "A", needs: { text: "2 plans await your yes", tone: "warn" } }])).container;
    expect(asked.querySelector(".hb-card-needs")?.textContent).toContain("2 plans await your yes");
    const unknown = draw(wall([{ title: "B", metrics: [{ label: "velocity", value: "unknown" }] }])).container;
    expect(unknown.querySelector(".hb-card-needs.hb-tone-neutral")?.textContent).toContain("unknown");
  });
});

describe("cards: a short card keeps its natural height", () => {
  it("lets each card be as tall as its own content, not as its row's tallest", () => {
    const { container } = draw(wall([{ title: "Short" }, { title: "Tall", needs: { text: "x" } }]));
    const unstyle = withStyles(cardsCss);
    try {
      expect(getComputedStyle(container.querySelector(".hb-cards")!).alignItems).toBe("start");
      expect(getComputedStyle(container.querySelector(".hb-card")!).height).not.toBe("100%");
    } finally {
      unstyle();
    }
  });
});
