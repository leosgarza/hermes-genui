import { describe, expect, it } from "vitest";
import tokensCss from "./tokens.css?raw";
import sharedCss from "./shared.css?raw";

// The board reads its colours from the host theme (#97). Where the host gives no tertiary text
// colour, tokens.css falls back to a mix of the ink colour; that fallback must stay dark enough
// to read on the page behind the text (WCAG 4.5:1 for normal small text), in light and dark.
// The host's own colours are the theme's business; only GenUI's own fallback is pinned here.
function hexRgb(hex: string): [number, number, number] {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function luminance([r, g, b]: [number, number, number]): number {
  const lin = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return lin[0] * 0.2126 + lin[1] * 0.7152 + lin[2] * 0.0722;
}
function contrast(a: [number, number, number], b: [number, number, number]): number {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
function mixOver(fg: [number, number, number], pct: number, bg: [number, number, number]): [number, number, number] {
  return fg.map((v, i) => Math.round((v * pct) / 100 + (bg[i] * (100 - pct)) / 100)) as [number, number, number];
}
function fallbackPct(sheet: string, token: string): number {
  const m = sheet.match(new RegExp(`${token}:[^;]*color-mix\\(in srgb, var\\(--hb-ink\\) (\\d+)%`));
  if (!m) throw new Error(`${token} has no ink-mix fallback to measure`);
  return Number(m[1]);
}
function mixPct(sheet: string, selector: string, from: string): number {
  const rule = sheet.slice(sheet.indexOf(selector + " {"));
  const m = rule.match(new RegExp(`color: color-mix\\(in srgb, var\\(${from}\\) (\\d+)%, var\\(--hb-ink\\)\\)`));
  if (!m) throw new Error(`${selector} has no ${from}-into-ink mix to measure`);
  return Number(m[1]);
}
function accentInkPct(sheet: string, token: string): number {
  const m = sheet.match(new RegExp(`${token}:[^;]*color-mix\\(in srgb, var\\(--hb-accent\\) (\\d+)%`));
  if (!m) throw new Error(`${token} has no accent-mix to measure`);
  return Number(m[1]);
}

describe("small text stays readable on GenUI's own fallback colours", () => {
  it("the muted fallback reads at 4.5:1 on the page and on a card, light and dark", () => {
    const pct = fallbackPct(tokensCss, "--hb-muted");
    const light = { ink: hexRgb("#1f2328"), bg: hexRgb("#ffffff") };
    const dark = { ink: hexRgb("#e6edf3"), bg: hexRgb("#0d1117") };
    for (const { ink, bg } of [light, dark]) {
      const card = mixOver(ink, 3, bg);
      expect(contrast(mixOver(ink, pct, bg), bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(mixOver(ink, pct, card), card)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("the warning text mix reads at 4.5:1 on its own chip tint, light and dark", () => {
    // .hb-chip-warn: the warn colour mixed toward the ink where it is drawn (not a token worked out once on the board,
    // which a story would inherit finished), on a 13% --hb-warn tint. Read the mix back from the sheet.
    const pct = mixPct(sharedCss, ".hb-chip-warn", "--hb-warn");
    const cases = [
      { warn: hexRgb("#c2410c"), ink: hexRgb("#1f2328"), bg: hexRgb("#ffffff") },
      { warn: hexRgb("#f0883e"), ink: hexRgb("#e6edf3"), bg: hexRgb("#0d1117") },
    ];
    for (const { warn, ink, bg } of cases) {
      const card = mixOver(ink, 3, bg);
      const text = mixOver(warn, pct, ink);
      expect(contrast(text, mixOver(warn, 13, bg))).toBeGreaterThanOrEqual(4.5);
      expect(contrast(text, mixOver(warn, 13, card))).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("text on the soft accent tint reads at 4.5:1, light and dark, under the default and host accents", () => {
    // .hb-chip-soft: the accent mixed toward the ink where it is drawn, on a 13% accent tint. --hb-accent-ink (85%
    // accent) reads only ~4.0-4.4:1 there. Cases are the accent/ink/page values the browser probe measured.
    const pct = mixPct(sharedCss, ".hb-chip-soft", "--hb-accent");
    const cases: Array<{ accent: [number, number, number]; ink: [number, number, number]; base: [number, number, number] }> = [
      { accent: hexRgb("#2f6fed"), ink: hexRgb("#1f2328"), base: [248, 248, 248] },
      { accent: hexRgb("#2f6fed"), ink: hexRgb("#e6edf3"), base: [18, 22, 30] },
      { accent: hexRgb("#2f6fed"), ink: hexRgb("#203040"), base: [248, 248, 248] },
      { accent: hexRgb("#2f6fed"), ink: hexRgb("#eeeeee"), base: [23, 22, 23] },
      { accent: hexRgb("#2f6fed"), ink: hexRgb("#10233b"), base: [237, 239, 245] },
      { accent: hexRgb("#2f6fed"), ink: hexRgb("#f3e9d2"), base: [30, 24, 22] },
    ];
    for (const { accent, ink, base } of cases) {
      expect(contrast(mixOver(accent, pct, ink), mixOver(accent, 13, base))).toBeGreaterThanOrEqual(4.5);
    }
    // --hb-accent-ink itself is unchanged: links and pills keep the 85% mix.
    expect(accentInkPct(tokensCss, "--hb-accent-ink")).toBe(85);
  });
  it("the tag and warning text are mixed where they are drawn, not worked out once on the board", () => {
    // A story sets its own accent, ink and warn; a colour finished on the outer board would be inherited as it was.
    expect(tokensCss).not.toMatch(/--hb-accent-soft-text|--hb-warn-text/);
    expect(sharedCss).not.toMatch(/--hb-accent-soft-text|--hb-warn-text/);
  });
});
