// Tabs: a bar of tab buttons above one panel. Only the picked tab's blocks are drawn. The pick is the BOARD's
// answer from the click itself (core/blockState.ts): a never-updated board, a living update, a move, or a reopen
// lands on the tab the reader left open — the door holds it from the edit onward, mounted or headless alike.
// With rail=true (style "rail") the same answers draw beside a vertical, scrollable pane list instead; below
// ~560px of container width the list degrades to a horizontal strip (layout.css). Plain tabs are byte-identical.
import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { useStoredValue } from "../../core/blockState";
import { InlineText } from "../../lib/InlineText";
import { slotList } from "../../core/drawSlot";
import { TabSelection } from "./tabSelection";
import type { Tab } from "./readTabs";

/**
 * Which tab an arrow key moves to: Right is the next one, Left the one before, wrapping at the ends; any other key
 * stays put. A rail moves on both axes: Down and Right are the next pane, Up and Left the one before.
 * (0 of 3, "ArrowRight") → 1;  (2 of 3, "ArrowRight") → 0;  (0 of 3, "ArrowLeft") → 2;  (1, "Enter") → 1
 * (0 of 3, "ArrowDown", rail) → 1;  (0 of 3, "ArrowUp", rail) → 2
 */
export function tabAfterKey(current: number, count: number, key: string, rail = false): number {
  if (key === "ArrowRight" || (rail && key === "ArrowDown")) return (current + 1) % count;
  if (key === "ArrowLeft" || (rail && key === "ArrowUp")) return (current - 1 + count) % count;
  return current;
}

/** Mission Control's attention dots are decoration, not part of the project name. */
function tabKeys(tabs: Tab[]): string[] {
  const seen = new Map<string, number>();
  return tabs.map(({ label, fullLabel = label, key }) => {
    const name = fullLabel.replace(/^(?:[🔴🟡🟢⚪][\uFE0E\uFE0F]?\s*)+/u, "") || fullLabel;
    const identity = [key === undefined ? "label" : "key", key ?? name];
    const group = JSON.stringify(identity);
    const occurrence = seen.get(group) ?? 0;
    seen.set(group, occurrence + 1);  // existing boards may have duplicate names; each must still be clickable
    return JSON.stringify([...identity, occurrence]);
  });
}

/** `panel(i)` draws tab i's blocks, called only for the selected tab. `rail` puts the list beside the panel. */
export function Tabs({ tabs, rail = false, panel }: {
  tabs: Tab[]; rail?: boolean; panel: (i: number) => ReactNode;
}) {
  const keys = tabKeys(tabs);
  // If the door replies after a refresh, the old index still denotes the first rendered order.
  const { current: initialKeys } = useRef(keys);
  const [answer, pick] = useStoredValue<string>({
    door: "identity",
    initial: () => keys[0],
    revive: (saved) => typeof saved === "string" ? saved : null,
    migrate: (saved) => typeof saved === "number" && Number.isInteger(saved) && saved >= 0
      ? initialKeys[saved] ?? initialKeys[0]
      : null,
    stored: (value) => value,
  });
  const found = keys.indexOf(answer);
  const picked = found < 0 ? 0 : found;  // a removed tab falls back to the first tab, not its former neighbor
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId().replace(/[^a-zA-Z0-9]/g, "");
  const onKey = (e: KeyboardEvent) => {
    const next = tabAfterKey(picked, tabs.length, e.key, rail);
    if (next === picked) return;
    e.preventDefault();
    pick(keys[next]);
    buttons.current[next]?.focus();
  };
  const selectTab = (key: string) => {
    const next = tabs.findIndex((tab) => tab.key === key);
    if (next === -1 || next === picked || tabs.some((tab, i) => i !== next && tab.key === key)) return;
    pick(keys[next]);
    buttons.current[next]?.focus();
  };
  const bar = rail ? { "aria-orientation": "vertical" as const } : {};
  const tree = (
    <div className={rail ? "hb-tabs hb-tabs-rail" : "hb-tabs"}>
      <div className="hb-tab-bar" role="tablist" onKeyDown={onKey} {...bar}>
        {tabs.map(({ label, badge }, i) => (
          <button key={keys[i]} type="button" role="tab" id={`${base}-tab-${i}`} aria-controls={`${base}-panel`}
            aria-selected={i === picked} tabIndex={i === picked ? 0 : -1}
            className={i === picked ? "hb-tab hb-tab-on" : "hb-tab"}
            ref={(el) => { buttons.current[i] = el; }} onClick={() => pick(keys[i])}
            aria-label={badge ? `${label}, ${badge} open` : undefined}>
            <InlineText text={label} />
            {badge ? <span className="hb-tab-badge" aria-hidden="true">{badge}</span> : null}
          </button>
        ))}
      </div>
      <div className="hb-tab-panel hb-appear" role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${picked}`} key={keys[picked]}>
        <TabSelection.Provider value={selectTab}>{slotList(panel(picked))}</TabSelection.Provider>
      </div>
    </div>
  );
  // The container query needs a box to measure that is not the grid it restyles: the rail host is inert,
  // and a plain bar never grows one.
  return rail ? <div className="hb-rail">{tree}</div> : tree;
}
