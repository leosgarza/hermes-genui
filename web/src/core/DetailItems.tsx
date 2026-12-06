import type { ReactNode } from "react";

/** A reusable, simple item that may carry a description and a host-routed prompt. */
export type DetailItem = string | { label: string; note?: string; run?: string };

/** Render shared detail content. The owner supplies the existing host action route for each optional prompt. */
export function DetailItems({ items, onRun }: { items: readonly DetailItem[]; onRun: (run: string) => void }) {
  if (!items.length) return null;
  return (
    <ul className="hb-detail-items" aria-label="Details">
      {items.map((item, index) => {
        const label = typeof item === "string" ? item : item.label;
        const note = typeof item === "string" ? undefined : item.note;
        const run = typeof item === "string" ? undefined : item.run;
        const contents: ReactNode = run
          ? <button type="button" className="hb-detail-item-action" onClick={() => onRun(run)}>{label}</button>
          : <span>{label}</span>;
        return (
          <li className="hb-detail-item" key={index}>
            <div className="hb-detail-item-copy">
              {contents}
              {note && <div className="hb-detail-item-note">{note}</div>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
