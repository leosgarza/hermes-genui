// A board that is still being written (the stored envelope says building: true) re-reads itself twice a second, so the
// pieces the model has finished draw as they arrive; the first real write drops the flag and the board settles with
// the very same picture. A reserved board nobody fills stops drawing. A board that is not building behaves as before.
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { forgetBoards } from "../blocks/checklist/savedState";
import { BlockActions, type Rest } from "./actions";
import { BlockTag, resetHandovers } from "./BlockTag";

const ID = "7f3a09bc";
const PLACEHOLDER = { type: "callout", tone: "info", title: "Building your board…" };
const HEAD = { type: "heading", text: "Quarterly" };
const NOTE = { type: "text", text: "Revenue grew." };
const NOTE2 = { type: "text", text: "Costs held flat." };

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { cleanup(); forgetBoards(); resetHandovers(); vi.useRealTimers(); });

type Door = { stored: unknown; loads: number; versionAsks: number };

function fakeDoor(stored: unknown): { door: Door; rest: Rest; load: (id: string) => Promise<unknown> } {
  const door: Door = { stored, loads: 0, versionAsks: 0 };
  const answer = () => {
    const s = door.stored as { blocks?: unknown[] };
    return { blocks: s.blocks ?? [], stored: door.stored };
  };
  const rest: Rest = async (path) => {
    if (path.endsWith("/versions")) { door.versionAsks += 1; return { versions: [] }; }
    if (path.endsWith("/state")) return {};
    door.loads += 1;
    return answer();
  };
  const load = async () => { door.loads += 1; return answer(); };
  return { door, rest, load };
}

function mount(stored: unknown) {
  const f = fakeDoor(stored);
  const view = render(
    <BlockActions.Provider value={{ send: async () => "nowhere", fill: () => {}, rest: f.rest, sessionScope: "s1" }}>
      <BlockTag id={ID} streaming={false} load={f.load} />
    </BlockActions.Provider>,
  );
  return { ...f, view };
}

async function advance(ms: number) { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); }

const building = (blocks: unknown[]) => ({ building: true, reserved_at: "2026-12-11T13:00:00+00:00", blocks });
const text = (view: { container: HTMLElement }) => view.container.textContent ?? "";

describe("a building board", () => {
  it("shows the placeholder, then each finished piece within about half a second of it being written", async () => {
    const t = mount(building([PLACEHOLDER]));
    await advance(50);
    expect(text(t.view)).toContain("Building your board");

    t.door.stored = building([HEAD]);
    await advance(600);
    expect(text(t.view)).toContain("Quarterly");
    expect(text(t.view)).not.toContain("Building your board");

    t.door.stored = building([HEAD, NOTE]);
    await advance(600);
    expect(text(t.view)).toContain("Revenue grew.");
  });

  it("re-reads about twice a second, and never asks for versions while building", async () => {
    const t = mount(building([PLACEHOLDER]));
    await advance(50);
    const before = t.door.loads;
    for (let i = 0; i < 10; i += 1) await advance(500); // a beat at a time: each re-read arms the next
    expect(t.door.loads - before).toBeGreaterThanOrEqual(8);
    expect(t.door.versionAsks).toBe(0);
  });

  it("keeps an unchanged piece on its own element while new ones arrive", async () => {
    const t = mount(building([HEAD]));
    await advance(600);
    const first = t.view.container.querySelector(".hb-blocks")?.firstElementChild;
    expect(first).toBeTruthy();
    t.door.stored = building([HEAD, NOTE]);
    await advance(600);
    expect(t.view.container.querySelector(".hb-blocks")?.firstElementChild).toBe(first);
  });

  it("settles on the same picture the last live frame had, and goes back to the slow beat", async () => {
    const t = mount(building([HEAD, NOTE, NOTE2]));
    await advance(600);
    const liveFrame = t.view.container.innerHTML;
    t.door.stored = { blocks: [HEAD, NOTE, NOTE2] }; // the first draft: flag gone, no version
    await advance(600);
    expect(t.view.container.innerHTML).toBe(liveFrame);
    const settled = t.door.loads;
    for (let i = 0; i < 20; i += 1) await advance(500);
    expect(t.door.loads).toBe(settled); // the 60 s beat now
  });

  it("gives up on a board nobody fills, and draws nothing instead of a broken box", async () => {
    const t = mount(building([PLACEHOLDER]));
    await advance(50);
    expect(text(t.view)).toContain("Building your board");
    for (let i = 0; i < 620; i += 1) await advance(500); // five minutes of beats
    expect(t.view.container.innerHTML).toBe("");
  });

  it("goes quiet the moment the store says the reservation was abandoned", async () => {
    const t = mount(building([PLACEHOLDER]));
    await advance(50);
    t.door.stored = { abandoned: true, blocks: [] };
    await advance(600);
    expect(t.view.container.innerHTML).toBe("");
  });

  it("an abandoned board opened later draws nothing", async () => {
    const t = mount({ abandoned: true, blocks: [] });
    await advance(100);
    expect(t.view.container.innerHTML).toBe("");
  });
});

describe("a board that is not building", () => {
  it("keeps the 60 second beat exactly as before", async () => {
    const t = mount({ version: 2, blocks: [HEAD] });
    await advance(100);
    const loads = t.door.loads;
    await advance(30_000);
    expect(t.door.loads).toBe(loads);
    expect(text(t.view)).toContain("Quarterly");
  });
});
