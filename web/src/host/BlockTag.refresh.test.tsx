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
import { identityOf, kkey } from "../core/living-identity";
import { readBlocks } from "../core/readBlocks";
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
  // Round 5 (comment 2393): WHEN did each version ask actually leave the page? The backoff contract is a
  // DEADLINE (five full minutes from the third rejection itself), so the ledger needs timestamps, not just
  // counts — the test clock is virtual, so these are exact.
  askTimes: number[];
  // The failure levers: N more version checks answered with nothing, and the board fetch itself can die.
  failVersions: number; failLoad: "reject" | "answerless" | null;
  // The RACE lever (round 2): the next N version asks park unresolved until the test hands them an answer —
  // the window between an ask and its answer, in a test's hands (unmount, hide, or move while it is open).
  holdVersions: number; pendingVersions: ((answer: unknown) => void)[];
  // The round-3 RACE levers: the BOARD answer itself parked (a fetch that started in the light resolving
  // into a page that has since hidden), and the state-door READ parked (the promote's async continuation
  // crossing a hide). Same shape as holdVersions — the window is the test's to stage.
  holdLoads: number; pendingLoads: ((answer: unknown) => void)[];
  holdState: number; pendingState: ((answer: unknown) => void)[] };

function door(): Door {
  return { boards: new Map(), state: new Map(), puts: [], calls: [], loads: [], askTimes: [],
    failVersions: 0, failLoad: null, holdVersions: 0, pendingVersions: [],
    holdLoads: 0, pendingLoads: [], holdState: 0, pendingState: [] };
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
    if (parts[3] === "state") {
      // The state door: parked while the lever is up — the answer arrives whenever the test says, which
      // is how a promote continuation that crosses a hide gets staged.
      if (d.holdState > 0) {
        d.holdState -= 1;
        return new Promise((resolve) => { d.pendingState.push(resolve); });
      }
      return { state: d.state.get(id) ?? {} };
    }
    if (parts[3] === "versions") {
      d.askTimes.push(Date.now());           // the WHEN ledger of finding 1: when did this ask leave?
      // The living-refresh sentinel's door: GET /blocks/{id}/versions. The fixture rows already speak the
      // door's answer shape (current first, flagged); the door answers nothing while the lever is down,
      // and parks the next asks unresolved while the race lever is up (releaseVersions answers them).
      if (d.holdVersions > 0) {
        d.holdVersions -= 1;
        return new Promise((resolve) => { d.pendingVersions.push(resolve); });
      }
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
    // The round-3 lever: the next N board loads park unresolved — the fetch left in the light, and the
    // test decides whether it comes home into a page that has since hidden.
    if (d.holdLoads > 0) {
      d.holdLoads -= 1;
      return new Promise((resolve) => { d.pendingLoads.push(resolve); });
    }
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
 *  board that WAS current archived whole in the sidecar (core/store.py update(): every superseded version
 *  keeps its bytes — including the original v1). Told in the door's /versions shape (current row first,
 *  older rows kept for the reach-back routes the same fake serves). */
function bumpAt(d: Door, id: string, blocks: unknown[]) {
  const prev = d.boards.get(id);
  const archive = (d.boards.get(`${id}.versions`) as { version: number; board: unknown }[] | undefined) ?? [];
  const next = versionWord(prev) + 1;
  const stamp = `2026-11-29T10:0${next}:00+00:00`;
  const prevVersion = versionWord(prev);
  const prevBytes = prev === undefined
    ? null
    : (Array.isArray(prev) ? prev : (prev as { blocks?: unknown }).blocks ?? null);
  const superseded = prevBytes === null || archive.some((e) => e.version === prevVersion)
    ? []
    : [{ version: prevVersion, updated_at: null, saved_at: null, current: false, board: prevBytes }];
  d.boards.set(`${id}.versions`, [
    { version: next, updated_at: stamp, saved_at: null, current: true, board: blocks },
    ...superseded,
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

/** Hand the parked version asks their answers: the reply arrived AFTER the page moved on (unmounted,
 *  hidden, reached back, or re-addressed) — exactly the window the round-2 corrections must close. */
async function releaseVersions(d: Door, answer: unknown, times = 1) {
  const resolvers = d.pendingVersions.splice(0, times);
  await act(async () => { resolvers.forEach((r) => r(answer)); });
}

/** Round 3: hand the parked BOARD loads their answers — the door replies with whatever it holds NOW,
 *  exactly as an in-flight HTTP response carries the bytes that were current when it was served. */
async function releaseLoads(d: Door, id: string, times = 1) {
  const resolvers = d.pendingLoads.splice(0, times);
  const answer = answerOf(d.boards.get(id));
  await act(async () => { resolvers.forEach((r) => r(answer)); });
}

/** Round 3: hand the parked state-door reads their answers (the promote's continuation window). */
async function releaseState(d: Door, answer: unknown, times = 1) {
  const resolvers = d.pendingState.splice(0, times);
  await act(async () => { resolvers.forEach((r) => r(answer)); });
}

/** The provider+tag element for one address, so a test can RE-render the same mount to another board. */
function tagAt(id: string, d: Door, scope = "s1") {
  return (
    <BlockActions.Provider value={{ send: async () => "nowhere", fill: () => {}, rest: restFor(d), sessionScope: scope }}>
      <BlockTag id={id} streaming={false} load={loadFor(d)} />
    </BlockActions.Provider>
  );
}

const HEADING1 = { type: "heading", text: "front door v1" };
const HEADING2 = { type: "heading", text: "front door v2" };
const HEADING3 = { type: "heading", text: "front door v3" };
const OTHER = { type: "heading", text: "a different board" };
const NOTE = { type: "text", text: "an inserted note" };
const CHECKLIST = { type: "checklist", items: ["Passport", "Tickets"], ticked: [] };
const CHECKLIST_B = { type: "checklist", items: ["Umbrella", "Snacks"], ticked: [] };
const RAIL = { type: "tabs", style: "rail", tabs: [0, 1, 2].map((i) => ({
  label: `P${i}`, children: [{ type: "text", text: `body ${i}` }] })) };
const CALC = { type: "calculator", title: "Trip",
  inputs: [{ id: "n", label: "Nights", value: 2, min: 1, max: 10, step: 1 }], outputs: [] };

describe("open board living refresh", () => {
  it.each([undefined, "rail"])("keeps a named tab across refreshes (style: %s)", async (style) => {
    const d = door();
    const id = "b0a01001";
    const pane = (label: string, text = label) => ({ label, children: [{ type: "text", text }] });
    const portfolio = pane("Portfolio", "All projects");
    const genui = pane("🔴 GenUI", "GenUI project");
    const other = pane("Other", "Other project");
    const board = (...tabs: ReturnType<typeof pane>[]) => [{ type: "tabs", style, tabs }];
    d.boards.set(id, board(portfolio, genui, other));
    const { container } = mountTag(id, d);
    await drawn(container, "All projects");
    fireEvent.click(container.querySelectorAll('[role="tab"]')[1]);
    await drawn(container, "GenUI project");

    bumpAt(d, id, board(portfolio, other, genui));
    await tick(61_000);
    expect(container.querySelectorAll('[role="tab"]')[2].textContent).toBe("🔴 GenUI");
    const selected = () => container.querySelector('[role="tab"][aria-selected="true"]');
    const panel = () => container.querySelector('[role="tabpanel"]');
    expect(selected()?.textContent).toBe("🔴 GenUI");
    expect(panel()?.textContent).toContain("GenUI project");

    bumpAt(d, id, board(portfolio, other, pane("⚪️ GenUI", "GenUI refreshed")));
    await tick(61_000);
    expect(selected()?.textContent).toBe("⚪️ GenUI");
    expect(panel()?.textContent).toContain("GenUI refreshed");

    bumpAt(d, id, board(portfolio, other, pane("New", "New project")));
    await tick(61_000);
    expect(container.querySelectorAll('[role="tab"]')[2].textContent).toBe("New");
    expect(selected()?.textContent).toBe("Portfolio");
    expect(panel()?.textContent).toContain("All projects");
  });

  it("decodes a late legacy index against the first rendered order, not the refreshed order", async () => {
    const d = door();
    const id = "b0a01002";
    const key = kkey(`${identityOf(readBlocks([RAIL])[0])}:0`);
    d.boards.set(id, [RAIL]);
    d.holdState = 1;
    const { container } = mountTag(id, d);
    await drawn(container, "body 0");
    expect(d.pendingState).toHaveLength(1);

    bumpAt(d, id, [{ ...RAIL, tabs: [RAIL.tabs[0], RAIL.tabs[2], RAIL.tabs[1]] }]);
    await tick(61_000);
    expect(container.querySelectorAll('[role="tab"]')[1].textContent).toBe("P2");
    await releaseState(d, { state: { [key]: 2 } });
    await tick(200);
    expect(container.querySelector('[aria-selected="true"]')?.textContent).toBe("P2");
    expect(d.state.get(id)?.[key]).toEqual(expect.stringContaining("P2"));
  });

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
    await tick(300_000);                                             // the rest ends: ask #4 fires (t≈480)
    expect(checks(d, id)).toBe(4);
    // Round 2 (finding 3): recovery is owed to the WHOLE refresh — the ask that lands the new bytes on
    // screen — not to the ask alone. The commit flushes just after the ask's window (the harness renders
    // on a real task, the clock is virtual), the reset+hurry ride it, and the next beat comes ~60 s later.
    await drawn(container, "front door v2");                         // found v2, swapped in place — success
    expect(checks(d, id)).toBe(4);                                   // the ask that failed is not undone by luck
    await tick(61_000);                                              // the hurried beat returns to the cadence
    expect(checks(d, id)).toBe(5);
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

// Round 2 (review comment 2348 + the parent's ruling of comment 2352): the sentinel's clock must die with
// its view, a page that hides mid-answer must fetch nothing in the dark, a whole refresh only counts as
// done when new bytes are ON screen, and a removed block's answer stays filed (active-only removal —
// reader data is never deleted), so a different block taking its slot can never wear it.
describe("open board living refresh — round-2 corrections", () => {
  it("an answer that lands after the board unmounts does nothing — no leak, no swap, no further asks", async () => {
    const d = door();
    const id = "b0a0000c";
    d.boards.set(id, [HEADING1]);
    const view = mountTag(id, d);
    await drawn(view.container, "front door v1");
    bumpAt(d, id, [HEADING2]);
    d.holdVersions = 1;
    await tick(61_000);                                   // the beat asks; the answer is slow
    expect(checks(d, id)).toBe(1);

    view.unmount();                                       // the reader's view is gone mid-answer
    await releaseVersions(d, { versions: [{ version: 2, current: true }] });
    await tick(180_000);                                  // three minutes on the old clock
    expect(checks(d, id)).toBe(1);                        // the chain DIED with the view: no periodic leak
    expect(d.loads).toEqual([id]);                        // and no refetch was ever triggered by the answer
  });

  it("an answer that lands after the tag re-addresses cannot swap the new board or announce the old one", async () => {
    const d = door();
    const id1 = "b0a0000d";
    const id2 = "b0a0000e";
    d.boards.set(id1, [HEADING1]);
    d.boards.set(id2, [OTHER]);
    const view = render(tagAt(id1, d));
    await drawn(view.container, "front door v1");
    bumpAt(d, id1, [HEADING2]);
    d.holdVersions = 1;
    await tick(61_000);                                   // id1's beat asks; the answer parks
    view.rerender(tagAt(id2, d));                         // the SAME tag now speaks another address
    await drawn(view.container, "a different board");

    await releaseVersions(d, { versions: [{ version: 2, current: true }] });
    await tick(120_000);
    expect(view.container.querySelector("[data-live-hint]")).toBeNull();       // no word for an old answer
    expect(view.container.textContent).not.toContain("front door v2");         // nothing applied to the new view
    expect(d.loads.filter((l) => l === id2)).toEqual([id2]);                   // its one honest load, untouched
    expect(checks(d, id1)).toBe(1);                                            // id1's ask chain is dead
  });

  it("a page that hides while the answer is on the wire fetches NOTHING until it shows again — then swaps held", async () => {
    const d = door();
    const id = "b0a0000f";
    d.boards.set(id, [HEADING1]);
    const { container } = mountTag(id, d);
    await drawn(container, "front door v1");
    bumpAt(d, id, [HEADING2]);
    d.holdVersions = 1;
    await tick(61_000);                                   // the ask is on the wire…
    setVisibility("hidden");                              // …and the reader switches away
    await releaseVersions(d, { versions: [{ version: 2, current: true }] });
    await tick(120_000);                                  // two hidden minutes
    expect(d.loads).toEqual([id]);                        // ZERO board fetches left the page in the dark
    expect(checks(d, id)).toBe(1);                        // no further asks while hidden either…
    expect(container.querySelector("[data-live-hint]")).toBeNull();  // …and no word about a swap not shown
    expect(container.textContent).toContain("front door v1");        // the newer version is HELD, not lost

    setVisibility("visible");
    fireEvent(document, new Event("visibilitychange"));
    await tick();
    await drawn(container, "front door v2");              // visible again: the held swap lands at once
    expect(checks(d, id)).toBe(1);                        // it did not even need to re-ask — the answer was known
  });

  // Round 5 (review comment 2393 + the parent's final ruling of comment 2396): the five-minute rest is
  // owed to the THIRD rejection ITSELF, and NOTHING may wake the beat early. A rejected board fetch is a
  // complete failure KNOWN the moment it lands — the load callback reports it then, the third in a row sets
  // the deadline (now + 5 min), and every door into check() — the 60 s timer, window focus, visibility→
  // visible — passes the same single gate (the reviewer's repro dispatched focus inside the silence and
  // found a fourth ask; the ledger below pins that this can never happen again). When the deadline passes,
  // ONE honest recovery request fires at EXACTLY t₀+5 min (the wake-up aligns to the deadline, not to the
  // next coarse beat), and the success it lands restores the ordinary 60 s/focus behavior.
  // (Disclosed: this REPLACES the round-4 test, whose ledger codified the late-restart timing — asking at
  // t₀+360 s and letting focus wake the beat — which is exactly the defect comment 2393 reports.)
  it("failed board refetches rest five full minutes from the THIRD rejection — focus and shows cannot wake the beat early",
    async () => {
      const d = door();
      const id = "b0a00010";
      d.boards.set(id, [HEADING1]);
      const { container } = mountTag(id, d);
      await drawn(container, "front door v1");

      bumpAt(d, id, [HEADING2]);
      d.failLoad = "reject";                              // the door says v2; the board fetch keeps dying
      await tick(60_000);                                 // beat 1: ask ok, swap fetch DIES — failure 1 now
      expect(container.textContent).toContain("front door v1");
      expect(container.querySelector("[data-live-hint]")).toBeNull();  // nothing landed: board says nothing
      await tick(60_000);                                 // beat 2: failure 2 known at its rejection…
      await tick(60_000);                                 // beat 3: failure 3 known RIGHT THEN, not at beat 4
      const t0 = Date.now();                              // the instant the third rejection actually landed
      expect(checks(d, id)).toBe(3);
      expect(d.loads.filter((l) => l === id)).toHaveLength(4);   // first draw + exactly three failed swaps

      // The reviewer's repro (finding 2), staged twice over: a focus dispatched INSIDE the promised
      // silence — once while the third failure is still raw, once right after the tick that round 4
      // made its counting tick — must add NOTHING to the ledger. (On the frozen round-4 tree the
      // SECOND focus is the bypass: that counting tick had just cleared the armed swap, so the focus
      // asked a fourth time one minute into the five-minute rest.)
      fireEvent(window, new Event("focus"));
      await tick(1);
      expect(checks(d, id)).toBe(3);
      expect(d.loads.filter((l) => l === id)).toHaveLength(4);
      await tick(60_000);                                 // one minute into the rest…
      fireEvent(window, new Event("focus"));
      await tick(1);
      expect(checks(d, id)).toBe(3);                      // …and a focus still wakes NOTHING
      expect(d.loads.filter((l) => l === id)).toHaveLength(4);

      // Nor does a hide/show cycle inside the rest: the visibility handler is the same gated check().
      setVisibility("hidden");
      await tick(60_000);
      setVisibility("visible");
      fireEvent(document, new Event("visibilitychange"));
      await tick(1);
      expect(checks(d, id)).toBe(3);
      expect(d.loads.filter((l) => l === id)).toHaveLength(4);
      expect(container.textContent).toContain("front door v1");   // silent keep…
      expect(container.textContent).not.toContain("Couldn't");    // …no error box…
      expect(container.querySelector("[data-live-hint]")).toBeNull();  // …and still no word, ever, per ask

      await tick(179_996);                                // one second SHORT of t₀+5 min…
      expect(Date.now() - t0).toBe(299_999);              // (virtual clock, exact: t0 read at the flush)
      expect(checks(d, id)).toBe(3);                      // …and ZERO requests left the page until then…
      expect(d.loads.filter((l) => l === id)).toHaveLength(4);   // …three attempts, all of them, ever
      d.failLoad = null;                                  // back online: the deadline owes ONE honest try
      await tick(1_001);                                  // past t₀+300 s: the aligned wake-up fires…
      const recovery = d.askTimes.filter((t) => t > t0)[0];
      expect(recovery - t0).toBe(300_000);                        // EXACTLY the promise: never early, never late
      expect(checks(d, id)).toBe(4);
      await drawn(container, "front door v2");            // recovery: this swap LANDS…
      expect(container.querySelector("[data-live-hint]")?.textContent).toBe("updated just now");
      // …and the success restored NORMAL behavior: focus asks again at once…
      fireEvent(window, new Event("focus"));
      await tick(1);
      expect(checks(d, id)).toBe(5);
      await tick(60_000);                                 // …and the 60 s cadence holds, beat after beat
      expect(checks(d, id)).toBe(6);
      await tick(60_000);
      expect(checks(d, id)).toBe(7);
      expect(d.loads.filter((l) => l === id)).toHaveLength(5);   // one new board fetch since the rest, ever
    });

  it("an answer that lands while the reader looks at an archived version overwrites nothing and says nothing", async () => {
    const d = door();
    const id = "b0a00011";
    d.boards.set(id, [HEADING1]);
    bumpAt(d, id, [HEADING2]);                            // v2 stands; v1 is archived beside it
    const { container } = mountTag(id, d);
    await drawn(container, "front door v2");
    d.holdVersions = 1;
    await tick(61_000);                                   // the beat asks; the answer parks
    bumpAt(d, id, [HEADING3]);                            // the host advances while it is on the wire
    fireEvent.click(container.querySelector(".hb-live-history")!);  // the reader reaches back into v1
    await drawn(container, "front door v1");
    const reach = () => d.calls.filter((c) => c === `/blocks/${id}?version=1`).length;
    expect(reach()).toBe(1);                              // the reader's own reach-back fetch

    await releaseVersions(d, { versions: [
      { version: 3, current: true }, { version: 2 }, { version: 1 }] });
    await tick(120_000);                                  // two minutes of beats over an archived view
    expect(container.querySelector("[data-live-hint]")).toBeNull();          // no word over old bytes
    expect(container.textContent).not.toContain("front door v3");            // no overwrite under their eyes
    expect(reach()).toBe(1);                              // no stale answer triggered any refetch
    expect(checks(d, id)).toBe(1);                        // and the sentinel stays off while a reach-back shows

    fireEvent.click(container.querySelector(".hb-live-back")!);              // back to current
    await tick();
    await drawn(container, "front door v3");              // the re-armed sentinel finds the newer board
  });

  it("parent ruling (A): a removed block leaves the active board, its answers stay filed, and a"
    + " different block at its slot never wears them", async () => {
    const d = door();
    const id = "b0a00012";
    d.boards.set(id, [HEADING1, CHECKLIST]);              // the checklist sits at position "1"
    const { container } = mountTag(id, d);
    await drawn(container, "front door v1");
    fireEvent.click([...container.querySelectorAll('[role="checkbox"]')]
      .find((c) => c.textContent?.includes("Passport"))!);
    await tick(2_000);                                    // the tick reaches the door
    const filed = structuredClone(d.state.get(id) ?? {});
    expect(Object.values(filed)).toContainEqual({
      changes: { "index:0": { checked: true, changed_at: expect.any(String) } },
    });

    bumpAt(d, id, [HEADING2, CHECKLIST_B]);               // SAME slot, a DIFFERENT block
    await tick(61_000);
    await drawn(container, "front door v2");
    expect(container.textContent).not.toContain("Passport");              // removed: gone honestly, no phantom
    const boxes = [...container.querySelectorAll('[role="checkbox"]')];
    expect(boxes.map((b) => b.textContent?.trim())).toEqual(["Umbrella", "Snacks"]);
    // The behavioral proof the review asked for: the new block reads NOTHING of the old one's answer.
    expect(boxes.every((b) => b.getAttribute("aria-checked") === "false")).toBe(true);
    // Ruling (A): retention, not deletion — every answer the board filed is still in the door.
    const kept = d.state.get(id) ?? {};
    for (const [key, value] of Object.entries(filed)) {
      expect(JSON.stringify(kept[key])).toBe(JSON.stringify(value));
    }

    bumpAt(d, id, [HEADING2, NOTE, CHECKLIST]);           // the ORIGINAL identity returns, elsewhere in the list
    await tick(61_000);
    await drawn(container, "Passport");
    const back = [...container.querySelectorAll('[role="checkbox"]')]
      .find((c) => c.textContent?.includes("Passport"));
    expect(back?.getAttribute("aria-checked")).toBe("true");              // restored by identity — intended
  });
});

// Round 3 (review comment 2355): the visibility guard on the /versions answer only covered the FIRST
// request. A board fetch it then starts (in the light, as owed) can come home into a page that has since
// hidden — and commitDraw must NOT commit in the dark: its promote and the state reads of every newly
// mounted block would leave the page while the reader is away. The armed commit is HELD with its bytes
// and applied when the page shows — no re-ask, no lost refresh — and an unmount, re-address or reach-back
// that wins first drops the hold. The same hold covers the promote's ASYNC continuation: a filing write
// that comes due while the page is dark waits for the light; the round trip never issues in the hidden.
describe("open board living refresh — round-3: a board answer that lands in the dark commits in the light", () => {
  it("the reviewer's race: a poll-armed board answer arriving while hidden commits NOTHING in the dark"
    + " and lands on show without a re-ask", async () => {
      const d = door();
      const id = "b0a00013";
      d.boards.set(id, [HEADING1]);
      const { container } = mountTag(id, d);
      await drawn(container, "front door v1");
      bumpAt(d, id, [HEADING2, CHECKLIST]);          // the scheduled builder rewrites the board
      d.holdLoads = 1;                               // the board fetch will be on the wire a while
      fireEvent(window, new Event("focus"));         // visible: the ask answers and ARMS the swap…
      await tick();
      expect(d.loads).toEqual([id, id]);             // …the refetch left while the page was still visible
      expect(checks(d, id)).toBe(1);
      const mark = d.calls.length;                   // the ledger mark: NOTHING may leave the page past here
      setVisibility("hidden");                       // …and the reader switches away mid-fetch
      await releaseLoads(d, id);                     // the v2 bytes come home into the dark
      await tick();
      expect(d.calls.slice(mark)).toEqual([]);       // no state-door request in the dark (round-2 hole)
      expect(container.textContent).toContain("front door v1");   // the commit is HELD, not applied
      expect(container.querySelector(".hb-checklist")).toBeNull(); // no blocks mounted while nobody watches
      expect(container.querySelector("[data-live-hint]")).toBeNull();  // and no word about an unseen swap
      await tick(120_000);                           // two hidden minutes: held bytes are not a miss
      expect(d.calls.slice(mark)).toEqual([]);
      expect(checks(d, id)).toBe(1);                 // no second ask, no retry, no accounting churn

      setVisibility("visible");
      fireEvent(document, new Event("visibilitychange"));
      await tick();
      await drawn(container, "front door v2");       // the held commit lands the moment the page shows
      expect(container.querySelector(".hb-checklist")).toBeTruthy();
      expect(checks(d, id)).toBe(1);                 // applied WITHOUT re-asking: the bytes were held
      expect(d.loads).toEqual([id, id]);             // …and without one extra board fetch either
      expect(container.querySelector("[data-live-hint]")?.textContent).toBe("updated just now");
      expect(d.calls.slice(mark)).toEqual([`/blocks/${id}/state`]);  // the door reads ran IN THE LIGHT
    });

  it("an unmount that wins before the show drops the held commit: a dead view never asks the door", async () => {
    const d = door();
    const id = "b0a00014";
    d.boards.set(id, [HEADING1]);
    const view = mountTag(id, d);
    await drawn(view.container, "front door v1");
    bumpAt(d, id, [HEADING2, CHECKLIST]);
    d.holdLoads = 1;
    fireEvent(window, new Event("focus"));
    await tick();
    const mark = d.calls.length;
    setVisibility("hidden");
    await releaseLoads(d, id);
    await tick();
    expect(d.calls.slice(mark)).toEqual([]);
    view.unmount();                                  // the reader closes the chat with the swap still held
    setVisibility("visible");
    fireEvent(document, new Event("visibilitychange"));
    await tick(120_000);
    expect(d.calls.slice(mark)).toEqual([]);         // the held commit died with its view
    expect(d.loads).toEqual([id, id]);               // and no resurrection refetch was ever owed
    expect(checks(d, id)).toBe(1);                   // the sentinel died too — no periodic leak
  });

  it("a re-address while the commit is held: the old board's bytes never reach the new view", async () => {
    const d = door();
    const id1 = "b0a00015";
    const id2 = "b0a00016";
    d.boards.set(id1, [HEADING1]);
    d.boards.set(id2, [OTHER]);
    const view = render(tagAt(id1, d));
    await drawn(view.container, "front door v1");
    bumpAt(d, id1, [HEADING2, CHECKLIST]);
    d.holdLoads = 1;
    fireEvent(window, new Event("focus"));
    await tick();
    setVisibility("hidden");
    await releaseLoads(d, id1);                      // id1's v2 bytes land into the dark: held
    view.rerender(tagAt(id2, d));                    // the same tag turns to ANOTHER board while held
    await drawn(view.container, "a different board");
    setVisibility("visible");
    fireEvent(document, new Event("visibilitychange"));
    await tick(120_000);
    expect(view.container.textContent).not.toContain("front door v2");   // the held swap never lands here
    expect(view.container.querySelector("[data-live-hint]")).toBeNull(); // and never announces itself
    expect(d.calls.filter((c) => c === `/blocks/${id1}/state`)).toEqual([]);  // its door work died too
    expect(checks(d, id1)).toBe(1);                  // id1's ask chain is dead
    expect(d.loads.filter((l) => l === id2)).toEqual([id2]);             // the new view keeps its one load
  });

  it("a reach-back while the commit is held: the archived view stands and the parked bytes die with the run",
    async () => {
      const d = door();
      const id = "b0a00017";
      d.boards.set(id, [HEADING1]);
      const { container } = mountTag(id, d);
      await drawn(container, "front door v1");
      bumpAt(d, id, [HEADING2]);                       // a first swap lands in the light: history exists
      fireEvent(window, new Event("focus"));
      await tick();
      await drawn(container, "front door v2");
      bumpAt(d, id, [HEADING3, CHECKLIST]);            // the builder rewrites again…
      d.holdLoads = 1;
      fireEvent(window, new Event("focus"));           // …armed, refetch on the wire…
      await tick();
      setVisibility("hidden");
      await releaseLoads(d, id);                       // v3 bytes land into the dark: HELD
      await tick();
      expect(container.textContent).toContain("front door v2");   // still not applied
      fireEvent.click(container.querySelector(".hb-live-history")!);  // the reader reaches back into v1
      await tick();
      expect(d.calls.filter((c) => c === `/blocks/${id}?version=1`).length).toBe(1);  // the reader's own ask
      setVisibility("visible");
      fireEvent(document, new Event("visibilitychange"));
      await tick(120_000);
      expect(container.textContent).toContain("front door v1");   // the archived view stands
      expect(container.textContent).not.toContain("front door v3"); // the parked swap DIED with its run
      expect(container.querySelector(".hb-checklist")).toBeNull(); // never mounted over the reader's choice
      expect(container.querySelector("[data-live-hint]")).toBeNull();  // and said no word
      expect(checks(d, id)).toBe(2);                   // no ask after the armed one — even over long beats
      expect(d.loads).toEqual([id, id, id]);           // and no sneak refetch of the current version
      fireEvent.click(container.querySelector(".hb-live-back")!);      // back to current: the truth stands
      await tick();
      await drawn(container, "front door v3");         // never lost — the door still says v3
    });

  it("the promote's async continuation across a hide: a filing write due in the dark waits for the light",
    async () => {
      const d = door();
      const id = "b0a00018";
      d.boards.set(id, [HEADING1, CALC]);
      d.holdState = 1;                               // the mount's state read parks: the board cache is
      const { container } = mountTag(id, d);         // not ready — the promote's write chains behind it
      await drawn(container, "front door v1");
      fireEvent.change(container.querySelector("input[type=range]")!, { target: { value: "6" } });
      // (no timer advance: the coalesced save itself must not fire before the staged window closes)
      bumpAt(d, id, [HEADING2, CALC]);               // the SAME carried identity under a new heading
      fireEvent(window, new Event("focus"));
      await tick();                                  // visible: arm, refetch, COMMIT in the light;
      expect(d.loads).toEqual([id, id]);             // the promote's read is on the wire, parked
      const mark = d.calls.length;                   // its WRITE, however, comes due next… in the dark
      setVisibility("hidden");
      await releaseState(d, { state: {} });          // the read answers into a hidden page
      await tick(100);                               // still inside the coalesce window: only the promote
      expect(d.calls.slice(mark)).toEqual([]);       // — and its identity filing must NOT write in the dark
      expect(d.puts).toHaveLength(0);

      setVisibility("visible");
      fireEvent(document, new Event("visibilitychange"));
      await tick(200);                               // the held write lands when the page shows
      expect(d.puts.length).toBeGreaterThanOrEqual(1);
      const promoted = d.puts[0][1] as Record<string, unknown>;   // row shape: [boardId, stateRecord]
      // The door answered EMPTY, so the only k: filing there can be the promoted slider answer ({n: 6},
      // the calculator's stored shape) — the write the hidden continuation owed, delivered in the light.
      expect(Object.entries(promoted)
        .some(([k, v]) => k.startsWith("k:") && JSON.stringify(v) === JSON.stringify({ n: 6 }))).toBe(true);
      expect(d.loads).toEqual([id, id]);             // identity — never lost, never re-fetched
    });
});

// Round 5 (review comment 2393 + the parent's final design of comment 2396): the five-minute rest is a
// DEADLINE measured from the third failure ITSELF, shared by every entry into check() (timer, focus,
// visibility→visible — one gate, no separate path). Two clauses the headline test does not stage:
// an EMPTY board answer (not only a rejection) is a complete failure known the moment it lands, and a
// re-earned triple failure after a recovery sets ANOTHER five-minute rest from its own third rejection.
describe("open board living refresh — round-5: the rest is a deadline from the third failure itself", () => {
  it("three EMPTY board answers (not just rejections) rest the beat — zero requests until exactly t₀+5 min",
    async () => {
      const d = door();
      const id = "b0a0001b";
      d.boards.set(id, [HEADING1]);
      const { container } = mountTag(id, d);
      await drawn(container, "front door v1");

      bumpAt(d, id, [HEADING2]);
      d.failLoad = "answerless";                            // the fetch ANSWERS — with nothing drawable
      await tick(60_000);                                   // failure 1 known as it lands…
      await tick(60_000);                                   // …failure 2…
      await tick(60_000);                                   // …and the third: the rest is owed RIGHT THEN
      const t0 = Date.now();
      expect(checks(d, id)).toBe(3);
      expect(d.loads.filter((l) => l === id)).toHaveLength(4);
      expect(container.textContent).toContain("front door v1");   // the board keeps standing, silently
      expect(container.querySelector("[data-live-hint]")).toBeNull();

      await tick(299_999);                                  // one second short of the deadline…
      expect(Date.now() - t0).toBe(299_999);
      expect(checks(d, id)).toBe(3);                        // …and still nothing has left the page
      expect(d.loads.filter((l) => l === id)).toHaveLength(4);
      d.failLoad = null;
      await tick(1_001);                                    // past t₀+300 s: the aligned wake-up
      expect(checks(d, id)).toBe(4);
      expect(d.askTimes.filter((t) => t > t0)[0] - t0).toBe(300_000);  // EXACTLY the deadline, to the ms
      await drawn(container, "front door v2");
      expect(container.querySelector("[data-live-hint]")?.textContent).toBe("updated just now");
    });

  it("a second outage earns a FRESH five-minute rest from its own third rejection, then recovers",
    async () => {
      const d = door();
      const id = "b0a0001c";
      d.boards.set(id, [HEADING1]);
      const { container } = mountTag(id, d);
      await drawn(container, "front door v1");

      // First outage: three rejections → rest → the recovery ask lands v2 (the headline test's contract).
      bumpAt(d, id, [HEADING2]);
      d.failLoad = "reject";
      await tick(60_000);
      await tick(60_000);
      await tick(60_000);
      const t0 = Date.now();
      await tick(299_999);
      d.failLoad = null;
      await tick(1_001);                                    // past t₀+300 s: the aligned wake-up
      expect(checks(d, id)).toBe(4);
      expect(d.askTimes.filter((t) => t > t0)[0] - t0).toBe(300_000);  // the first deadline, EXACT
      await drawn(container, "front door v2");              // success: count AND deadline reset

      // Second outage: three FRESH rejections must rest five full minutes from the NEW third one.
      bumpAt(d, id, [HEADING3]);
      d.failLoad = "reject";
      await tick(60_000);                                   // ask #5: fails — failure 1 of the new streak
      await tick(60_000);                                   // ask #6: fails — failure 2
      await tick(60_000);                                   // ask #7: fails — failure 3: the rest begins NOW
      const t1 = Date.now();
      expect(checks(d, id)).toBe(7);
      expect(d.loads.filter((l) => l === id)).toHaveLength(8);   // 4 + recovery + three new deaths
      expect(container.textContent).toContain("front door v2");   // the last honest drawing stands kept

      await tick(299_999);                                  // t₁+4:59.999 — still total silence…
      expect(Date.now() - t1).toBe(299_999);
      expect(checks(d, id)).toBe(7);
      expect(d.loads.filter((l) => l === id)).toHaveLength(8);
      d.failLoad = null;
      await tick(1_001);                                    // past t₁+300 s: the aligned wake-up
      expect(checks(d, id)).toBe(8);
      expect(d.askTimes.filter((t) => t > t1)[0] - t1).toBe(300_000);  // the NEW deadline, EXACT
      await drawn(container, "front door v3");              // …and the healthy cadence is back
      fireEvent(window, new Event("focus"));
      await tick(1);
      expect(checks(d, id)).toBe(9);                        // focus is NORMAL again — no rest, no gate
    });
});
