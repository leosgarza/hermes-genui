// A board opens at its newest version without asking for old versions one by one.
//
// A board that has been updated many times, opened fresh with a saved answer that no current block claims (a
// tab's choice from an older layout, say), sends the archive walk looking for the version that filed it. The
// board is not drawn until the walk ends, so every version it asks for, one request at a time, is a moment of
// blank page. The store keeps only its newest archived versions (core/store.py HISTORY_MAX), and the door's
// /versions answer lists exactly the versions ?version=N can serve. These tests pin three rules:
//   1. the walk asks only versions the door lists: a long-gone version is "cannot be read" without a request
//      (that is what its 404 always meant), so the board draws after a handful of requests, not after N of them;
//   2. what the walk can PROVE from the kept versions still migrates exactly as before;
//   3. a door whose /versions answer is unavailable falls back to asking every version (the old behaviour).
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { forgetBoards } from "../blocks/checklist/savedState";
import { BlockActions, type Rest } from "./actions";
import { BlockTag } from "./BlockTag";

afterEach(() => {
  cleanup();
  forgetBoards();
});

type Archived = { version: number; saved_at: string | null; board: unknown };
type Door = { live: { blocks: unknown[]; version: number; updated_at: string }; archive: Archived[];
  state: Record<string, unknown>; calls: string[]; puts: Record<string, unknown>[]; versionsDown?: boolean };

/** The real door's shapes (dashboard/plugin_api.py): GET /blocks/{id}[?version=N] answers the current version
 *  or an archived one (a version with no archive behind it is a 404, which the host bridge raises); GET
 *  /versions lists the current row plus every archived row; GET/PUT /state. */
function restFor(d: Door, id: string): Rest {
  return async (path: string, init?: { method?: string; body?: unknown }) => {
    d.calls.push(path);
    if (init?.method === "PUT") {
      d.state = (init.body as { state: Record<string, unknown> }).state;
      d.puts.push(structuredClone(d.state));
      return { ok: true };
    }
    if (path === `/blocks/${id}/state`) return { state: d.state };
    if (path === `/blocks/${id}/versions`) {
      if (d.versionsDown) throw new Error('500: {"error":"versions unavailable"}');
      return { versions: [{ version: d.live.version, current: true },
        ...[...d.archive].reverse().map((e) => ({ version: e.version, saved_at: e.saved_at, current: false }))] };
    }
    const m = /\?version=(\d+)$/.exec(path);
    if (m) {
      const want = Number(m[1]);
      const hit = d.archive.find((e) => e.version === want);
      if (!hit) throw new Error(`404: {"error":"no version ${want} of this board"}`);
      return { blocks: Array.isArray(hit.board) ? hit.board : (hit.board as { blocks: unknown[] }).blocks, version: want };
    }
    return d.live;
  };
}

function mount(id: string, d: Door) {
  const rest = restFor(d, id);
  return render(
    <BlockActions.Provider value={{ send: async () => "nowhere", fill: () => {}, rest, sessionScope: "walk" }}>
      <BlockTag id={id} streaming={false} load={(blockId) => rest(`/blocks/${blockId}`)} />
    </BlockActions.Provider>,
  );
}

const asks = (d: Door) => d.calls.filter((c) => c.includes("?version="));
const HEAD = { type: "heading", text: "Front door" };
const LIST = { type: "checklist", items: ["Approve", "Ship"], ticked: [] };
const N = 1817;

function highVersionDoor(): Door {
  // Only the newest two archived versions are still on disk; v1..v1814 were removed long ago.
  return {
    live: { blocks: [HEAD, LIST], version: N, updated_at: "2026-12-14T07:28:39+00:00" },
    archive: [
      { version: N - 2, saved_at: "2026-12-14T07:24:20+00:00", board: { blocks: [HEAD, LIST], version: N - 2 } },
      { version: N - 1, saved_at: "2026-12-14T07:26:28+00:00", board: { blocks: [HEAD, LIST], version: N - 1 } },
    ],
    // A saved answer filed under a slot no current block claims (a tab's choice from an older layout).
    state: { "k:617773da:0": 2 },
    calls: [], puts: [],
  };
}

describe("fresh mount of a high-version board with an orphan saved answer", () => {
  it("draws after asking only the versions the store still keeps, not every version back to 1", async () => {
    const id = "3d728216";
    const d = highVersionDoor();
    const { container } = mount(id, d);
    await waitFor(() => expect(container.querySelector(".hb-checklist")).toBeTruthy());
    const asked = asks(d).map((c) => Number(/version=(\d+)/.exec(c)![1]));
    const kept = new Set(d.archive.map((e) => e.version));
    expect(asked.filter((v) => !kept.has(v))).toEqual([]);   // no request for a version the door never had
    expect(asked.length).toBeLessThanOrEqual(kept.size);
    expect(d.calls.length).toBeLessThan(10);                 // was 1,819 round trips before the first paint
    expect(d.puts).toEqual([]);                              // an unprovable answer is left untouched, as before
    expect(d.state).toEqual({ "k:617773da:0": 2 });
  });

  it("a return after navigating away (unmount, then a fresh mount) is just as quick", async () => {
    const id = "3d728216";
    const d = highVersionDoor();
    const first = mount(id, d);
    await waitFor(() => expect(first.container.querySelector(".hb-checklist")).toBeTruthy());
    first.unmount();
    d.calls.length = 0;
    const back = mount(id, d);
    await waitFor(() => expect(back.container.querySelector(".hb-checklist")).toBeTruthy());
    expect(d.calls.length).toBeLessThan(10);
  });

  it("control: when the door cannot list its versions, the walk asks every version as it always did", async () => {
    const id = "3d728216";
    const d = { ...highVersionDoor(), versionsDown: true };
    const { container } = mount(id, d);
    await waitFor(() => expect(container.querySelector(".hb-checklist")).toBeTruthy(), { timeout: 20000 });
    expect(asks(d).length).toBe(N - 1);
  }, 30000);
});

describe("what the kept archive can prove still migrates", () => {
  it("a positional answer migrates from a kept v1 exactly as before", async () => {
    const id = "c0ffee61";
    const checklist = { type: "checklist", items: ["A", "B"], ticked: [] };
    const d: Door = {
      live: { blocks: [{ type: "heading", text: "zero" }, { type: "heading", text: "one" }, checklist], version: 3,
        updated_at: "2026-12-14T07:28:39+00:00" },
      archive: [
        { version: 1, saved_at: null, board: [{ type: "heading", text: "one" }, checklist] },
        { version: 2, saved_at: null, board: { blocks: [{ type: "heading", text: "one" }, checklist], version: 2 } },
      ],
      state: { "1": [1] },   // filed by POSITION at v1: slot 1 was the checklist
      calls: [], puts: [],
    };
    mount(id, d);
    await waitFor(() => expect(screen.getByRole("checkbox", { name: /B/ }).getAttribute("aria-checked")).toBe("true"));
    await waitFor(() => expect(Object.keys(d.state).some((k) => k.startsWith("k:"))).toBe(true));
    expect(d.state["1"]).toEqual([1]);   // the vacated position keeps its bytes: never erased
  });

  it("a positional answer whose v1 is gone stays put, and v1 is never asked for", async () => {
    const id = "c0ffee62";
    const checklist = { type: "checklist", items: ["A", "B"], ticked: [] };
    const d: Door = {
      live: { blocks: [{ type: "heading", text: "zero" }, checklist], version: 40, updated_at: "2026-12-14T07:28:39+00:00" },
      archive: [{ version: 39, saved_at: null, board: { blocks: [{ type: "heading", text: "zero" }, checklist], version: 39 } }],
      state: { "1": [1] },
      calls: [], puts: [],
    };
    const { container } = mount(id, d);
    await waitFor(() => expect(container.querySelector(".hb-checklist")).toBeTruthy());
    expect(asks(d).some((c) => c.endsWith("?version=1"))).toBe(false);
    expect(d.puts).toEqual([]);
    expect(d.state).toEqual({ "1": [1] });
  });
});
