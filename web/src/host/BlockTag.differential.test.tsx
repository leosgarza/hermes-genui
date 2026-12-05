// Real-component differential: the installed-baseline BlockTag (BlockTag.baseline.tsx, commit 6776445) and the
// candidate BlockTag, each with the REAL boardRoster, the same fake door and the same stream flag sequence.
// Final (post-stream) observable DOM must be identical; the only allowed difference is that the candidate draws
// the board EARLIER while the message still streams.
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { forgetBoards } from "../blocks/checklist/savedState";
import { BlockActions, type Rest } from "./actions";
import { BlockTag as Candidate } from "./BlockTag";
import { BlockTag as Baseline } from "./BlockTag.baseline";

afterEach(() => { cleanup(); forgetBoards(); });

const HEADING = { type: "heading", text: "Differential board" };
const CHECK = { type: "checklist", items: ["a", "b"], ticked: [], path: "0" };
type Impl = typeof Candidate;
const impls: [string, Impl][] = [["baseline", Baseline], ["candidate", Candidate]];

function mkDoor() {
  const boards = new Map<string, unknown>();
  const answer = (b: unknown) => (Array.isArray(b) ? { blocks: b } : (b as object));
  const rest: Rest = async (path: string) => {
    const [head] = path.split("?");
    const parts = head.split("/");
    const b = boards.get(parts[2]);
    if (b === undefined) return { error: "not found" };
    if (parts[3] === "state") return { state: {} };
    if (parts[3] === "versions") return { versions: [] };
    if (parts[3] === "markdown") return { markdown: "md" };
    return answer(b);
  };
  const load = async (id: string) => {
    const b = boards.get(id);
    return b === undefined ? { error: "not found" } : answer(b);
  };
  return { boards, rest, load };
}

type Door = ReturnType<typeof mkDoor>;
/** Observable state of one occurrence: what its message shows for the address. */
function look(root: HTMLElement): string {
  if (root.querySelector(".hb-live-pointer")) return "pointer";
  if (root.querySelector(".hb-blocks")) {
    const t = root.textContent ?? "";
    return "board:" + (t.includes("v2") ? "v2" : "v1") + (t.includes("UPDATED") ? "+UPDATED" : "");
  }
  return root.textContent?.includes("drawing") ? "drawing" : "none";
}

function tag(Impl: Impl, id: string, d: Door, streaming: boolean) {
  return (
    <BlockActions.Provider value={{ send: async () => "nowhere", fill: () => {}, rest: d.rest, sessionScope: "s" }}>
      <Impl id={id} streaming={streaming} load={d.load} />
    </BlockActions.Provider>
  );
}
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 60)); });

async function run(Impl: Impl, id: string, laterStreaming: boolean) {
  const d = mkDoor();
  d.boards.set(id, [HEADING, CHECK]);
  const trace: Record<string, string> = {};
  // Board A: an earlier message, complete.
  const a = render(tag(Impl, id, d, false));
  await waitFor(() => expect(a.container.querySelector(".hb-blocks")).toBeTruthy());
  // A later message quotes the same id: mid-stream (scenario 1) or only after completion (scenario 2).
  const b = render(tag(Impl, id, d, laterStreaming));
  await settle();
  trace.mid = `${look(a.container)}|${look(b.container)}`;
  if (laterStreaming) b.rerender(tag(Impl, id, d, false));
  await settle();
  trace.final = `${look(a.container)}|${look(b.container)}`;
  // Scenario 3: in-place update of A afterwards, announced by a further later tag.
  d.boards.set(id, { blocks: [HEADING, { type: "text", text: "UPDATED" }, CHECK], version: 2, updated_at: "2026-11-20T09:00:00+00:00" });
  const c = render(tag(Impl, id, d, false));
  await waitFor(() => expect(a.container.textContent).toContain("v2"));
  await settle();
  trace.updated = `${look(a.container)}|${look(b.container)}|${look(c.container)}`;
  trace.boards = String(document.querySelectorAll(".hb-blocks").length);
  return trace;
}

describe("BlockTag baseline vs candidate (real components, real roster)", () => {
  for (const [scenario, later] of [["1: later tag mid-stream, stream finishes", true], ["2: later tag arrives after completion", false]] as const) {
    it(`scenario ${scenario}: same final state and update behaviour`, async () => {
      const base = await run(Baseline, `d1ff0${later ? 1 : 2}a1`, later);
      cleanup(); forgetBoards();
      const cand = await run(Candidate, `d1ff0${later ? 1 : 2}b2`, later);
      expect(cand.final).toBe(base.final);
      expect(cand.updated).toBe(base.updated);
      expect(cand.boards).toBe(base.boards);
      expect(base.final).toMatch(/^board:v1\|pointer$/);   // sanity: the earlier board keeps ownership
      if (later) {
        // Allowed difference only: baseline holds a "drawing…" note mid-stream; candidate already shows the pointer.
        expect(base.mid).toBe("board:v1|drawing");
        expect(cand.mid).toBe("board:v1|pointer");
      } else {
        expect(cand.mid).toBe(base.mid);
      }
    });
  }

  it("scenario 1b: the first occurrence itself streaming — candidate draws early, ends equal to baseline", async () => {
    const out: Record<string, string[]> = {};
    for (const [name, Impl] of impls) {
      const d = mkDoor();
      const id = name === "baseline" ? "d1ff03a1" : "d1ff03b2";
      d.boards.set(id, [HEADING, CHECK]);
      const r = render(tag(Impl, id, d, true));
      await settle();
      const mid = look(r.container);
      r.rerender(tag(Impl, id, d, false));
      await settle();
      out[name] = [mid, look(r.container)];
      cleanup(); forgetBoards();
    }
    expect(out.baseline).toEqual(["drawing", "board:v1"]);
    expect(out.candidate).toEqual(["board:v1", "board:v1"]);
  });
});
