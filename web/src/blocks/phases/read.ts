import { clean, firstList, keepFirst, str, type Trail } from "../../core/fields";

export type PhaseState = "done" | "doing" | "next" | "waiting" | "blocked";
export type PhaseStep = { label: string; state: PhaseState; note?: string; date?: string };
export type PhasesBlock = { type: "phases"; title?: string; steps: PhaseStep[]; here?: number };

const STATES: readonly PhaseState[] = ["done", "doing", "next", "waiting", "blocked"];
const MIN_STEPS = 2;
const MAX_STEPS = 16;
const LABEL = 40, NOTE = 140, DATE = 20;

/**
 * phases: a project's steps as a path with a "you are here". A step needs a label (≤40) and one of the five
 * state words exactly; a note (≤140) and a date (≤20) are its own. 2-16 steps survive; a shorter or longer
 * list is cut to what can be drawn, and what's left under two drops the block. `here` — a step's label or
 * its 0-based number — picks the marked step; when it is absent or names nothing, the first "doing" step is
 * marked; with neither, there is no marker. The block carries `here` as the resolved index.
 *   {type: "phases", steps: [{label: "Plan", state: "done"}, {label: "Cut", state: "doing"}]}
 *     → {type: "phases", here: 1, steps: [...]}
 *   {type: "phases", steps: [{label: "Only", state: "done"}]} → dropped (too few steps)
 */
export function readPhases(raw: any, here: Trail): PhasesBlock | null {
  const list = firstList([raw.steps]);
  if (!list) return here.drop("phases needs steps");
  const steps: PhaseStep[] = [];
  list.forEach((it: any, i: number) => {
    const step = readStep(it);
    if (!step) here.at("steps").at(i).drop("step needs a label and a state");
    else steps.push(step);
  });
  const kept = keepFirst(steps, MAX_STEPS, here, "steps");
  if (kept.length < MIN_STEPS) return here.drop("phases needs 2-16 steps");
  return clean({
    type: "phases" as const,
    title: str(raw.title, 80),
    steps: kept,
    here: markerAt(raw.here, kept, here),
  });
}

/** One step, or null: the label must be text and the state one of the five words exactly. */
function readStep(it: any): PhaseStep | null {
  if (!it || typeof it !== "object") return null;
  const label = str(it.label, LABEL);
  const state = STATES.find((s) => s === it.state);
  if (!label || !state) return null;
  return clean({ label, state, note: str(it.note, NOTE), date: str(it.date, DATE) });
}

/**
 * Which step the marker sits on: what `here` names (label or whole-number index, against the steps that
 * survived), else the first doing step, else none. An ask that names nothing notes itself and falls back.
 */
function markerAt(here: unknown, steps: PhaseStep[], trail: Trail): number | undefined {
  if (typeof here === "number" && Number.isInteger(here) && here >= 0 && here < steps.length) return here;
  if (typeof here === "string") {
    const wanted = here.trim();
    const found = steps.findIndex((s) => s.label === wanted);
    if (found >= 0) return found;
    trail.at("here").drop("here names no step");
  }
  return steps.findIndex((s) => s.state === "doing") >= 0
    ? steps.findIndex((s) => s.state === "doing")
    : undefined;
}
