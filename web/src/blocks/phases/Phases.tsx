// A project's steps as a path: nodes joined by connectors, each with its state's mark and word, its label,
// date and note below; the marked step wears "You are here" above its node. Wide: a row; under 560px the
// path folds into a list (phases.css's container query — measured in real Chrome by tests/test_phases_chrome.py).
import type { PhaseState, PhasesBlock } from "./read";

const MARKS: Record<PhaseState, string> = { done: "✓", doing: "●", next: "→", waiting: "⏸", blocked: "⛔" };

export function Phases({ title, steps, here }: PhasesBlock) {
  return (
    <div className="hb-card hb-phases" data-steps={steps.length}>
      {title && <div className="hb-card-title">{title}</div>}
      <ol className="hb-phase-path" data-here={here}>
        {steps.map((s, i) => (
          <li key={i} className={`hb-phase hb-phase-${s.state}`} data-role={`i:${i}`} data-state={s.state}>
            {here === i && <span className="hb-phase-here" data-role="here">You are here</span>}
            {i > 0 && <span className="hb-phase-line hb-phase-line-before" data-role={`i:${i}|in`} aria-hidden="true" />}
            {i < steps.length - 1 && (
              <span className="hb-phase-line hb-phase-line-after" data-role={`i:${i}|out`} aria-hidden="true" />
            )}
            <span className="hb-phase-node" aria-hidden="true">{MARKS[s.state]}</span>
            <div className="hb-phase-body">
              <div className="hb-phase-word">{s.state}</div>
              <div className="hb-phase-label">{s.label}</div>
              {s.date && <div className="hb-phase-date">{s.date}</div>}
              {s.note && <div className="hb-phase-note">{s.note}</div>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
