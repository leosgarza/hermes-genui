import type { ReactNode } from "react";
import { actsBeforeTheModel, NO_SEND, str, type Trail } from "./fields";

/** A reusable, simple item that may carry a description and a host-routed prompt. */
export type DetailItem = string | { label: string; note?: string; run?: string };
export type DetailBudget = { used: number; reported?: boolean };

/** Read one item's optional details list with the same item shape and caps used by chart datum details. */
export function readDetailItems(value: unknown, here: Trail, budget?: DetailBudget): DetailItem[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) {
    here.drop("details needs a list");
    return undefined;
  }
  if (value.length > 20) here.drop(`kept the first 20 detail items of ${value.length}`);
  const items: DetailItem[] = [];
  value.slice(0, 20).forEach((raw, index) => {
    if (budget && budget.used >= 200) {
      if (!budget.reported) here.drop("details takes at most 200 items");
      if (budget) budget.reported = true;
      return;
    }
    if (budget) budget.used++;
    if (typeof raw === "string") {
      const label = str(raw, 80);
      if (label) items.push(label);
      else here.at(index).drop("item needs a label of at most 80 characters");
      return;
    }
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      here.at(index).drop("item needs text or an object with a label");
      return;
    }
    const label = str((raw as any).label, 80);
    if (!label) {
      here.at(index).at("label").drop("item needs a label of at most 80 characters");
      return;
    }
    const note = str((raw as any).note, 120);
    let run = str((raw as any).run, 300);
    if (run && actsBeforeTheModel(run)) {
      here.at(index).at("run").drop(NO_SEND);
      run = undefined;
    }
    items.push({ label, ...(note ? { note } : {}), ...(run ? { run } : {}) });
  });
  return items.length ? items : undefined;
}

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
