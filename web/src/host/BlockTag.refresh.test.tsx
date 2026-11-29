// Open boards refresh themselves (t_69f43199): an addressed, mounted, VISIBLE living board re-checks its own
// stored version through the EXISTING door — GET /blocks/{id}/versions, the cheapest version word the store
// already answers (an empty list means version 1, the store's own rule) — on a 60 s beat while the document is
// visible, and immediately on window focus and on visibilitychange→visible. A newer answer swaps the envelope
// in place: the same mounted subtree, the same carried-id state door (core/living-identity.ts, the accepted
// update-in-place path); an unchanged answer sets nothing and re-renders nothing; a door that does not answer
// keeps the current board silently, backs off to 5 minutes after three misses, and recovers on the next
// success. A hidden page makes ZERO requests. A surface without the REST door (one-shot boards, previews)
// never arms the sentinel at all — its fetches and DOM stay exactly what they always were.
//
// The door fake speaks the REAL route shapes (dashboard/plugin_api.py get_versions: newest first, the current
// row flagged); the version bump mirrors core/store.py update(): the same address, version +1, updated_at
// stamped, the superseded version archived beside it.
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { forgetBoards } from "../blocks/checklist/savedState";
import { BlockActions, type Rest } from "./actions";
import { BlockTag } from "./BlockTag";

// The render ledger for the "unchanged → no re-render" assertion: every time the board subtree renders,
// the props it rendered with are recorded. A poll that finds nothing new must add nothing to this list.
const blocksRenders: unknown[][] = [];
vi.mock("../core/Blocks", async (importOriginal) => {
  const orig = await importOriginal<typeof import("../core/Blocks")>();
  const origBlocks = orig.Blocks;
  return {
    ...orig,
    Blocks: (props: Parameters<typeof origBlocks>[0]) => {
      blocksRenders.push(props.blocks);
      return origBlocks(props);
    },
  };
});

type Door = { boards: Map<string, unknown>; state: Map<string, Record<string, unknown>>; puts: unknown[][];
  calls: string[]; loads: string[];
  // The failure levers: N more version checks answered with nothing, and the board fetch itself can die.
  failVersions: number; failLoad: "reject" | "answerless" | null };

function door(): Door {
  return { boards: new Map(), state: new Map(), puts: [], calls: [], loads: [], failVersions: 0, failLoad: null };
}

afterEach(() => {
  vi.useRealTimers();
  cleanup();
  forgetBoards();
  setVisibility("visible");
});

beforeEach(() => {
  vi.useFakeTimers();
  blocksRenders.length = 0;
});

/** The store's own rule (core/store.py version_of + _resolve_board's "or 1"): a board that never carried an
 *  update's word IS version 1. */
function versionWord(board: unknown): number {
  const v = (board as { version?: unknown } | undefined)?.version;
  return typeof v === "number" && Number.isInteger(v) && v >= 1 ? v : 1;
}

function restFor(d: Door): Rest {
  return async (path: string, init?: { method?: string; body?: unknown }) => {
    d.calls.push(path);
    if (init?.method === "PUT") {
      const id = path.split("/")[2];
      const state = (init.body as { state: Record<string, unknown> }).state;
      d.state.set(id, state);
      d.puts.push([id, structuredClone(state)]);
      return { ok: true };
    }
    const [head, query] = path.split("?");
    const parts = head.split("/");
    const id = parts[2];
    const board = d.boards.get(id);
    if (board === undefined) return { error: "not found" };
    if (parts[3] === "state") return { state: d.state.get(id) ?? {} };
    if (parts[3] === "versions") {
      // The living-refresh sentinel's door: GET /blocks/{id}/versions. The fixture rows already speak the
      // door's answer shape (current first, flagged); the door answers nothing while the lever is down.
      if (d.failVersions > 0) { d.failVersions -= 1; return { error: "not found" }; }
      return { versions: (d.boards.get(`${id}.versions`) as unknown[] | undefined) ?? [] };
    }
    const want = query?.startsWith("version=") ? Number(query.split("=")[1]) : null;
    if (want !== null && parts[3] === undefined) {
      const archive = (d.boards.get(`${id}.versions`) as { version: number; board: unknown }[] | undefined) ?? [];
      const hit = archive.find((e) => e.version === want);
      return hit ? answerOf(hit.board) : { error: "no such version" };
    }
    return answerOf(board);
  };
}

/** A list on disk answers as the door answers: in its {blocks: [...]} wrapper. */
function answerOf(board: unknown): object {
  return Array.isArray(board) ? { blocks: board } : (board as object);
}

function loadFor(d: Door) {
  return async (id: string) => {
    d.loads.push(id);
    if (d.failLoad === "reject") throw new Error("network down");
    if (d.failLoad === "answerless") return { error: "not found" };
    const board = d.boards.get(id);
    return board === undefined ? { error: "not found" } : answerOf(board);
  };
}

function mountTag(id: string, d: Door, scope = "s1") {
  return render(
    <BlockActions.Provider value={{ send: async () => "nowhere", fill: () => {}, rest: restFor(d), sessionScope: scope }}>
      <BlockTag id={id} streaming={false} load={loadFor(d)} />
    </BlockActions.Provider>,
  );
}

/** An external write at the SAME address, exactly as store.update leaves it: version +1, stamped, and the
 *  superseded version archived beside it — told in the door's /versions shape (current row first, older
 *  rows kept for the reach-back routes the same fake serves). */
function bumpAt(d: Door, id: string, blocks: unknown[]) {
  const prev = d.boards.get(id);
  const archive = (d.boards.get(`${id}.versions`) as { version: number; board: unknown }[] | undefined) ?? [];
  const next = versionWord(prev) + 1;
  const stamp = `2026-11-29T10:0${next}:00+00:00`;
  d.boards.set(`${id}.versions`, [
    { version: next, updated_at: stamp, saved_at: null, current: true, board: blocks },
    ...archive.map((e) => ({ ...e, current: false })),
  ]);
  d.boards.set(id, { blocks, version: next, updated_at: stamp });
}

function setVisibility(v: "visible" | "hidden") {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => v });
}

/** Flush every pending timer beat and promise chain inside one act, so effects have landed. */
async function tick(ms = 1) {
  await act(async () => { await vi.advanceTimersByTimeAsync(ms); });
}

// vitest's waitFor auto-advances fake timers while it polls — the wait itself never burns a minute of
// virtual time, so it is the right primitive under vi.useFakeTimers.
async function drawn(container: Element, words: string) {
  await vi.waitFor(() => expect(container.textContent).toContain(words));
}

const checks = (d: Door, id: string) => d.calls.filter((c) => c === `/blocks/${id}/versions`).length;

const HEADING1 = { type: "heading", text: "front door v1" };
const HEADING2 = { type: "heading", text: "front door v2" };
const CHECKLIST = { type: "checklist", items: ["Passport", "Tickets"], ticked: [] };
const RAIL = { type: "tabs", style: "rail", tabs: [0, 1, 2].map((i) => ({
  label: `P${i}`, children: [{ type: "text", text: `body ${i}` }] })) };
const CALC = { type: "calculator", title: "Trip",
  inputs: [{ id: "n", label: "Nights", value: 2, min: 1, max: 10, step: 1 }], outputs: [] };

describe("open board living refresh", () => {
  it("a version bump at the address redraws the open board within one interval — no reopen", async () => {
    const d = door();
    const id = "b0a00001";
    d.boards.set(id, [HEADING1]);
    const { container } = mountTag(id, d);
    await drawn(container, "front door v1");
    expect(container.querySelector("[data-live-hint]")).toBeNull();  // quiet until something actually moves

    bumpAt(d, id, [HEADING2]);                                       // the scheduled builder rewrites the board
    await tick(61_000);                                              // one 60 s beat
    await drawn(container, "front door v2");
    expect(checks(d, id)).toBe(1);                                   // ONE cheap version ask did it
    expect(container.querySelector(".hb-live-version")?.textContent).toBe("v2");
    expect(container.textContent).not.toContain("front door v1");
  });

  it("window focus re-checks immediately — the reader does not wait for the beat", async () => {
    const d = door();
    const id = "b0a00002";
    d.boards.set(id, [HEADING1]);
    const { container } = mountTag(id, d);
    await drawn(container, "front door v1");
    bumpAt(d, id, [HEADING2]);
    await tick(5_000);
    expect(container.textContent).toContain("front door v1");        // no beat yet
    fireEvent(window, new Event("focus"));
    await tick();
    await drawn(container, "front door v2");                         // focus asked right away
  });

  it("a hidden page asks nothing; becoming visible re-checks at once", async () => {
    const d = door();
    const id = "b0a00003";
    d.boards.set(id, [HEADING1]);
    const { container } = mountTag(id, d);
    await drawn(container, "front door v1");
    bumpAt(d, id, [HEADING2]);

    setVisibility("hidden");
    fireEvent(document, new Event("visibilitychange"));
    await tick(600_000);                                             // ten silent minutes of beats
    fireEvent(window, new Event("focus"));                           // and even a stray focus while hidden
    expect(checks(d, id)).toBe(0);                                   // ZERO requests — not one
    expect(container.textContent).toContain("front door v1");        // and nothing changed on screen

    setVisibility("visible");
    fireEvent(document, new Event("visibilitychange"));
    await tick();
    await drawn(container, "front door v2");                         // visible again: asked at once
  });

  it("an unchanged version asks the door and re-renders nothing", async () => {
    const d = door();
    const id = "b0a00004";
    d.boards.set(id, [HEADING1]);
    const { container } = mountTag(id, d);
    await drawn(container, "front door v1");
    const renders = blocksRenders.length;
    await tick(61_000);
    expect(checks(d, id)).toBe(1);                                   // it DID ask…
    expect(d.loads).toEqual([id]);                                   // …no board refetch…
    expect(blocksRenders).toHaveLength(renders);                     // …and not one more render of the board
  });

  it("a poll refresh keeps the reader's rail pane, slider value and checklist tick on the same elements", async () => {
    const d = door();
    const id = "b0a00005";
    d.boards.set(id, [HEADING1, RAIL, CALC, CHECKLIST]);
    const { container } = mountTag(id, d);
    await drawn(container, "front door v1");

    const tabs = () => [...container.querySelectorAll('[role="tab"]')];
    fireEvent.click(tabs().find((t) => t.textContent === "P2")!);
    fireEvent.change(container.querySelector("input[type=range]")!, { target: { value: "6" } });
    fireEvent.click([...container.querySelectorAll('[role="checkbox"]')]
      .find((c) => c.textContent?.includes("Passport"))!);
    await tick(2_000);                                               // the debounced saves land

    const railNode = container.querySelector(".hb-tabs");
    const calcNode = container.querySelector(".hb-calc");
    const checkNode = container.querySelector(".hb-checklist");
    // The rewrite INSERTS a note at position 1: every later slot shifts. Positions would lose the answers;
    // the carried identity must not.
    bumpAt(d, id, [HEADING2, { type: "text", text: "update note" }, RAIL, CALC, CHECKLIST]);
    await tick(61_000);
    await drawn(container, "front door v2");

    expect(container.querySelector(".hb-tabs")).toBe(railNode);      // the SAME mounted elements
    expect(container.querySelector(".hb-calc")).toBe(calcNode);
    expect(container.querySelector(".hb-checklist")).toBe(checkNode);
    expect((container.querySelector("input[type=range]") as HTMLInputElement).value).toBe("6");
    const lit = tabs().find((t) => t.getAttribute("aria-selected") === "true");
    expect(lit?.textContent).toBe("P2");                             // the pane the reader picked is still picked
    const ticked = [...container.querySelectorAll('[role="checkbox"]')]
      .find((c) => c.getAttribute("aria-checked") === "true");
    expect(ticked?.textContent).toContain("Passport");               // still ticked
  });

  it("a block the update removed is dropped honestly — its block leaves the board, its answers stay filed", async () => {
    const d = door();
    const id = "b0a00006";
    d.boards.set(id, [HEADING1, CHECKLIST]);
    const { container } = mountTag(id, d);
    await drawn(container, "front door v1");
    fireEvent.click([...container.querySelectorAll('[role="checkbox"]')]
      .find((c) => c.textContent?.includes("Passport"))!);
    await tick(2_000);

    bumpAt(d, id, [HEADING2]);                                       // the rewrite dropped the checklist
    await tick(61_000);
    await drawn(container, "front door v2");
    expect(container.querySelector(".hb-checklist")).toBeNull();     // gone honestly — no phantom block
    expect(container.querySelectorAll('[role="checkbox"]').length).toBe(0);
    // Nothing the renderer wrote back erased the removed block's filed answers: every save this board made
    // belongs to this board, and the swap wrote none.
    expect(d.puts.every(([boardId]) => boardId === id)).toBe(true);
  });

  it("a door that does not answer keeps the board silently, backs off after three misses, recovers on a success", async () => {
    const d = door();
    const id = "b0a00007";
    d.boards.set(id, [HEADING1]);
    const { container } = mountTag(id, d);
    await drawn(container, "front door v1");

    bumpAt(d, id, [HEADING2]);
    d.failVersions = 3;                                              // offline: three beats answer nothing
    await tick(61_000);
    await tick(61_000);
    await tick(61_000);
    expect(checks(d, id)).toBe(3);
    expect(container.textContent).toContain("front door v1");        // kept, untouched, no flicker…
    expect(container.textContent).not.toContain("Couldn't");         // …and no error box anywhere

    await tick(61_000);
    expect(checks(d, id)).toBe(3);                                   // backed off: no fourth ask at one minute
    await tick(300_000);                                             // the fifth minute arrives (t≈484)
    await drawn(container, "front door v2");                         // it asked, found v2, swapped in place
    expect(checks(d, id)).toBe(5);                                   // 484→544: back on the 60 s beat

    await tick(61_000);
    expect(checks(d, id)).toBe(6);                                   // and steady
  });

  it("a refresh whose board fetch dies keeps showing the current board — silent, no flicker", async () => {
    const d = door();
    const id = "b0a00008";
    d.boards.set(id, [HEADING1]);
    const { container } = mountTag(id, d);
    await drawn(container, "front door v1");

    bumpAt(d, id, [HEADING2]);
    d.failLoad = "reject";                                           // the version says 2; the board fetch dies
    await tick(62_000);
    expect(container.textContent).toContain("front door v1");        // NOT blanked: the board stays on screen
    expect(container.querySelector(".hb-blocks")).toBeTruthy();

    d.failLoad = null;                                               // back online
    await tick(122_000);                                             // the stale-swap guard retries the ask
    await drawn(container, "front door v2");
  });

  it("a surface without the REST door is untouched: one load, no version asks, no swap", async () => {
    const d = door();
    const id = "b0a00009";
    d.boards.set(id, [HEADING1]);
    // one-shot/preview: a provider with NO rest key at all (passing undefined would arm the default door)
    const { container } = render(
      <BlockActions.Provider value={{ send: async () => "nowhere", fill: () => {}, sessionScope: "s1" }}>
        <BlockTag id={id} streaming={false} load={loadFor(d)} />
      </BlockActions.Provider>,
    );
    await drawn(container, "front door v1");
    bumpAt(d, id, [HEADING2]);
    await tick(600_000);
    fireEvent(window, new Event("focus"));
    fireEvent(document, new Event("visibilitychange"));
    await tick();
    expect(d.calls).toEqual([]);                                     // not one REST ask ever left the tag
    expect(d.loads).toEqual([id]);                                   // the one load it came with
    expect(container.textContent).toContain("front door v1");
  });

  it("the live view checks its address once per beat — pointers add nothing", async () => {
    const d = door();
    const id = "b0a0000a";
    d.boards.set(id, [HEADING1]);
    const { container } = mountTag(id, d);
    const pointer = mountTag(id, d);                                 // a later tag of the same address
    await drawn(container, "front door v1");
    await drawn(pointer.container, "same live board");
    bumpAt(d, id, [HEADING2]);
    await tick(61_000);
    await drawn(container, "front door v2");                         // the one live view updated in place
    expect(checks(d, id)).toBe(1);                                   // ONE check for the address, not two
    pointer.unmount();
  });

  it("the swap says \"updated just now\" for three seconds, quietly", async () => {
    const d = door();
    const id = "b0a0000b";
    d.boards.set(id, [HEADING1]);
    const { container } = mountTag(id, d);
    await drawn(container, "front door v1");
    const boardNode = container.querySelector(".hb-blocks");
    bumpAt(d, id, [HEADING2]);
    fireEvent(window, new Event("focus"));
    await tick();
    await drawn(container, "front door v2");
    expect(container.querySelector(".hb-blocks")).toBe(boardNode);   // in place: the same mounted subtree
    const hint = container.querySelector("[data-live-hint]");
    expect(hint?.textContent).toBe("updated just now");
    await tick(3_000);
    expect(container.querySelector("[data-live-hint]")).toBeNull();  // quiet again after ~3 s
  });
});
