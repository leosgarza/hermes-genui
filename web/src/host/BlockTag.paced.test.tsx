import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it } from "vitest";

import { BlockActions } from "./actions";
import { BlockTag } from "./BlockTag";

const setting = "hermes.genui.pacedReveal.v1";
const blocks = Array.from({ length: 5 }, (_, index) => ({ type: "heading", text: `Live block ${index + 1}` }));

afterEach(() => {
  cleanup();
  localStorage.removeItem(setting);
});

beforeEach(() => localStorage.removeItem(setting));

it("reveals the first block of a live board and reserves the rest until paced", async () => {
  const { container } = render(
    <BlockActions.Provider value={{ send: async () => "nowhere", fill: () => {}, sessionScope: "paced-session" }}>
      <BlockTag id="7f3a09bf" streaming={true} load={async () => ({ blocks })} />
    </BlockActions.Provider>,
  );

  expect(await screen.findByText("Live block 1")).toBeTruthy();
  const slots = [...container.querySelectorAll<HTMLElement>(".hb-blocks > .hb-slot")];
  expect(slots).toHaveLength(5);
  expect(slots.map((slot) => slot.hasAttribute("data-hb-hide"))).toEqual([false, true, true, true, true]);
  expect(container.querySelector(".hb-tag")?.getAttribute("data-hb-pr")).toMatch(/^p\d+$/);
});

it("reveals reserved blocks when the reader clicks the visible part of the board", async () => {
  const { container } = render(
    <BlockActions.Provider value={{ send: async () => "nowhere", fill: () => {}, sessionScope: "paced-click-session" }}>
      <BlockTag id="7f3a09c2" streaming={true} load={async () => ({ blocks })} />
    </BlockActions.Provider>,
  );

  expect(await screen.findByText("Live block 1")).toBeTruthy();
  const slots = [...container.querySelectorAll<HTMLElement>(".hb-blocks > .hb-slot")];
  slots.slice(1).forEach((slot) => slot.setAttribute("data-hb-hide", "1"));
  fireEvent.click(slots[0]);
  expect(slots.map((slot) => slot.hasAttribute("data-hb-hide"))).toEqual([false, false, false, false, false]);
});
