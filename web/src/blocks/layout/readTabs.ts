// tabs: a bar of labelled tabs, each holding its own blocks; the reader switches views by clicking. Top level only.
// A tabs block with style "rail" is a vertical pane list beside one panel, and may hold up to 20 panes; any other
// style value is read as plain tabs. Plain tabs are untouched, byte for byte.
import { firstList, firstText, keepFirst, str, type Trail } from "../../core/fields";
import type { ReadChild } from "../../core/types";
import type { Block } from "../../registry";

export type Tab = { label: string; children: Block[]; badge?: number; key?: string; fullLabel?: string };
export type TabsBlock = { type: "tabs"; tabs: Tab[]; style?: "rail" };

const MAX_TABS = 6;
const MAX_RAIL_TABS = 20;
const MAX_LABEL = 30;
const MAX_BADGE = 999;

/**
 * tabs → the tabs block, or one tab's children in its place, or nothing.
 * - tabs (also `items`): [{label (also `title`; cut to 30), children (also `items`, `blocks`, `content`), badge}]. A
 *   tab's children are read as if at the top level, so columns and sections work inside one. `badge` is an optional
 *   count shown beside the label: a whole number from 1 to 999, else left off.
 *   A nonblank `key` optionally names the tab across reorder and rename; use a unique, stable value per tab.
 * - `style` "rail": the bar draws as a vertical pane list and up to 20 tabs are kept; any other style value is
 *   read as plain tabs (max 6). Only a rail block carries `style` on.
 * - A tab without a label, or with no child that can be drawn, is dropped (noted). One usable tab left: its
 *   children are drawn in place. None: the tabs are dropped.
 * - Not at the top level (inside a container, or inside another tab): flattened, drawing the first usable tab's
 *   children in place.
 * Example at the top level:
 *   {type: "tabs", tabs: [{label: "Rent", children: [table]}, {label: "", children: [x]}, {label: "Buy", children: [chart]}]}
 *   → [{type: "tabs", tabs: [{label: "Rent", children: [table]}, {label: "Buy", children: [chart]}]}], noting tabs.1
 *   The same inside a section → [table], noted "tabs go at the top level only; first tab drawn in place".
 */
export function readTabs(raw: any, here: Trail, depth: number, readChild: ReadChild, inTab = false): Block[] {
  const rail = raw.style === "rail";
  const list = firstList([raw.tabs, raw.items]) ?? [];
  const flatten = depth > 0 || inTab;
  const tabs: Tab[] = [];
  for (let i = 0; i < list.length; i++) {
    const tab = readTab(list[i], here.at("tabs").at(i), depth, readChild);
    if (!tab) continue;
    tabs.push(tab);
    if (flatten) break;  // only the first is drawn, so the rest aren't read
  }
  if (!tabs.length) {
    here.drop("tabs has no tab it can draw");
    return [];
  }
  if (flatten) {
    here.drop("tabs go at the top level only; first tab drawn in place");
    return tabs[0].children;
  }
  if (tabs.length === 1) {
    here.drop("tabs has only one tab; drawn in place");
    return tabs[0].children;
  }
  const kept = keepFirst(tabs, rail ? MAX_RAIL_TABS : MAX_TABS, here, "tabs");
  return [rail ? { type: "tabs", tabs: kept, style: "rail" } : { type: "tabs", tabs: kept }];
}

/** One tab; null (noted) when it has no label or nothing to draw.
 *  {label: "Rent", children: [{type: "text", text: "x"}]} → {label: "Rent", children: [text]};  {label: "Rent", children: []} → null */
function readTab(item: any, here: Trail, depth: number, readChild: ReadChild): Tab | null {
  if (!item || typeof item !== "object" || Array.isArray(item)) return here.drop("tab is not an object");
  const fullLabel = firstText([item.label, item.title], Infinity);
  if (!fullLabel) return here.drop("tab needs a label");
  const label = fullLabel.slice(0, MAX_LABEL);
  const children = readTabChildren(firstList([item.children, item.items, item.blocks, item.content]) ?? [], here, depth, readChild);
  if (!children.length) return here.drop("tab has no children it can draw");
  const badge = item.badge;
  const tab: Tab = { label, children };
  if (Number.isInteger(badge) && badge >= 1 && badge <= MAX_BADGE) tab.badge = badge;
  const key = str(item.key, Infinity);
  if (key !== undefined) tab.key = key;
  // The dot can change the display cut, but must not change the underlying project name.
  if (fullLabel !== label) tab.fullLabel = fullLabel;
  return tab;
}

/** A tab's children, read at the tab's depth (0 at the top level, so columns and sections are drawn). A tabs block
 *  sitting directly in a top-level tab is flattened like any nested tabs, its own children still read at depth 0.
 *  [text, {type: "tabs", tabs: [{label: "A", children: [columns]}, …]}] at depth 0 → [text, columns] */
function readTabChildren(list: unknown[], here: Trail, depth: number, readChild: ReadChild): Block[] {
  const out: Block[] = [];
  list.forEach((child, i) => {
    const at = here.at("children").at(i);
    if (depth === 0 && (child as any)?.type === "tabs") out.push(...readTabs(child, at, 0, readChild, true));
    else out.push(...readChild(child, at, depth));
  });
  return out;
}
