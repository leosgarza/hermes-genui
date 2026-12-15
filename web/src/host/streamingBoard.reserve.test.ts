// The preview is drawn before Desktop's own "show_blocks" tool row exists. The moment the tool finishes, Desktop puts
// that row (one caption line high) ABOVE the preview, which used to push the preview down by one line. The preview now
// reserves that line while it is the first thing in the reply, and the reservation disappears in the same render the
// tool row appears, so nothing moves.
import { afterEach, describe, expect, it } from "vitest";

import streamingBoard from "./streamingBoard.css?raw";

const CONTENT = "aui_assistant-message-content";
const SLOT = "tool-argument-preview";

function mount(children: string): HTMLElement {
  document.head.innerHTML = `<style>${streamingBoard}</style>`;
  document.body.innerHTML = `<div data-slot="${CONTENT}">${children}</div>`;
  return document.body.querySelector(`[data-slot="${SLOT}"]`) as HTMLElement;
}

function reserveRule(): CSSStyleRule | undefined {
  const sheet = document.styleSheets[0];
  return [...sheet.cssRules].find((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule && rule.selectorText.includes(SLOT));
}

afterEach(() => {
  document.head.innerHTML = "";
  document.body.innerHTML = "";
});

describe("preview reserves the line Desktop's tool row will take", () => {
  it("has a rule that gives the first-in-reply preview slot a top margin of one caption line", () => {
    mount(`<div data-slot="${SLOT}"></div>`);
    const rule = reserveRule();
    expect(rule).toBeDefined();
    expect(rule!.style.getPropertyValue("margin-top")).toContain("--conversation-caption-line-height");
  });

  it("applies while the slot is the first thing in the reply", () => {
    const slot = mount(`<div data-slot="${SLOT}"></div>`);
    expect(slot.matches(reserveRule()!.selectorText)).toBe(true);
  });

  it("stops applying in the same render the tool row appears above it", () => {
    const slot = mount(`<div data-slot="${SLOT}"></div>`);
    const row = document.createElement("div");
    row.setAttribute("data-slot", "tool-block");
    slot.parentElement!.insertBefore(row, slot);
    expect(slot.matches(reserveRule()!.selectorText)).toBe(false);
  });

  it("does not apply to the still copy, which sits after the tool row and carries no slot attribute", () => {
    mount(`<div data-slot="tool-block"></div><div data-slot="${SLOT}"></div>`);
    const copy = document.createElement("div");
    copy.setAttribute("data-hb-settling", "abcd1234");
    document.querySelector(`[data-slot="${CONTENT}"]`)!.appendChild(copy);
    expect(copy.matches(reserveRule()!.selectorText)).toBe(false);
  });
});
