// What the phases block draws: every step on the path (icon + word per state), a marker above its node,
// and note/date under the label. (The horizontal-vs-vertical switch is real-CSS: tests/test_phases_chrome.py.)
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Blocks } from "../../core/Blocks";
import { readBlocks } from "../../core/readBlocks";

afterEach(cleanup);

const STEPS = [
  { label: "Audit", state: "done", date: "2026-11-03", note: "Old pages inventoried" },
  { label: "Design", state: "done", date: "2026-11-14" },
  { label: "Build", state: "doing", note: "Forms ported, CMS left" },
  { label: "Content", state: "next" },
  { label: "Launch", state: "waiting", note: "Awaiting DNS owner" },
  { label: "Retro", state: "blocked", note: "Needs vendor contract" },
];
const board = [
  { type: "phases", title: "Website rebuild", steps: STEPS.map((s) => ({ ...s })), here: "Build" },
];

const MARK: Record<string, string> = { done: "✓", doing: "●", next: "→", waiting: "⏸", blocked: "⛔" };
const draw = () => render(<Blocks blocks={readBlocks(board)} />);

describe("Phases", () => {
  it("draws one node per step, in order, tagged for its place and state", () => {
    const { container } = draw();
    const li = [...container.querySelectorAll(".hb-phase")];
    expect(li.length).toBe(STEPS.length);
    expect(li.map((el) => el.getAttribute("data-role"))).toEqual(STEPS.map((_, i) => `i:${i}`));
    expect(li.map((el) => el.getAttribute("data-state"))).toEqual(STEPS.map((s) => s.state));
    expect(container.querySelector(".hb-phases")!.getAttribute("data-steps")).toBe(String(STEPS.length));
  });

  it("shows every step's label, state word, date and note", () => {
    const { container } = draw();
    STEPS.forEach((s, i) => {
      const root = container.querySelector(`.hb-phase[data-role="i:${i}"]`)!;
      expect(root.querySelector(".hb-phase-label")!.textContent).toBe(s.label);
      expect(root.querySelector(".hb-phase-word")!.textContent).toBe(s.state);
      expect(root.querySelector(".hb-phase-node")!.textContent).toBe(MARK[s.state]);
      if (s.date) expect(root.querySelector(".hb-phase-date")!.textContent).toBe(s.date);
      else expect(root.querySelector(".hb-phase-date")).toBeNull();
      if (s.note) expect(root.querySelector(".hb-phase-note")!.textContent).toBe(s.note);
      else expect(root.querySelector(".hb-phase-note")).toBeNull();
    });
  });

  it("marks exactly the asked step, above its node", () => {
    const { container } = draw();
    const here = container.querySelectorAll(".hb-phase-here");
    expect(here.length).toBe(1);
    expect(here[0].textContent).toBe("You are here");
    expect(here[0].closest(".hb-phase")!.getAttribute("data-role")).toBe("i:2");
    expect(container.querySelector(".hb-phase-path")!.getAttribute("data-here")).toBe("2");
  });

  it("marks the first doing step when nothing is asked", () => {
    const { container } = render(<Blocks blocks={readBlocks([
      { type: "phases", steps: [{ label: "A", state: "done" }, { label: "B", state: "doing" }, { label: "C", state: "doing" }] },
    ])} />);
    const here = container.querySelector(".hb-phase-here")!;
    expect(here.closest(".hb-phase")!.getAttribute("data-role")).toBe("i:1");
  });

  it("draws no marker when nothing is doing and nothing was asked", () => {
    const { container } = render(<Blocks blocks={readBlocks([
      { type: "phases", steps: [{ label: "A", state: "blocked" }, { label: "B", state: "next" }] },
    ])} />);
    expect(container.querySelector(".hb-phase-here")).toBeNull();
    expect(container.querySelector(".hb-phase-path")!.hasAttribute("data-here")).toBe(false);
  });

  it("joins the nodes: each step carries its half of every connector, ends carry one", () => {
    const { container } = draw();
    const li = [...container.querySelectorAll(".hb-phase")];
    expect(li[0].querySelector(".hb-phase-line-before")).toBeNull();
    expect(li[0].querySelector(".hb-phase-line-after")).toBeTruthy();
    expect(li[5].querySelector(".hb-phase-line-before")).toBeTruthy();
    expect(li[5].querySelector(".hb-phase-line-after")).toBeNull();
    for (let i = 1; i < 5; i++) {
      expect(li[i].querySelector(".hb-phase-line-before")).toBeTruthy();
      expect(li[i].querySelector(".hb-phase-line-after")).toBeTruthy();
    }
    expect(li[0].querySelector(".hb-phase-line-after")!.getAttribute("data-role")).toBe("i:0|out");
    expect(li[1].querySelector(".hb-phase-line-before")!.getAttribute("data-role")).toBe("i:1|in");
  });

  it("keeps the title and reads the block inside a plain board", () => {
    const { container } = draw();
    expect(container.querySelector(".hb-card-title")!.textContent).toBe("Website rebuild");
    expect(container.querySelector(".hb-phases")).toBeTruthy();
  });
});
