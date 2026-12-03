// actions: a short row of buttons, each sending a message as the user; button: one on its own.
import { actsBeforeTheModel, clean, firstList, firstText, https, keepFirst, NO_SEND, type Trail } from "../../core/fields";

import { readExplicitAction, type Draft } from "./explicit";

/** `open` makes a tap open a chat instead of sending `run` (which then only labels it: the hover title and the
 *  text-only surfaces). "home" and "new" need the project the item belongs to; "session" names a saved chat. */
export type ActionItem = { label: string; run?: string; draft?: Draft; tab?: string; projectId?: string; open?: "home" | "new" | "session"; session?: string };
export type ActionsBlock = { type: "actions"; items: ActionItem[] };
export type ButtonBlock = { type: "button"; label: string; run?: string; url?: string; draft?: Draft; tab?: string };

const MAX_BUTTONS = 3;

/**
 * actions: up to 3 buttons that send a message. Items (also `buttons`): {label (also `text`), run (also `ask`,
 * `message`)}; a button without both a label and a message is dropped.
 *   {type: "actions", buttons: [{text: "Weather", ask: "Goa weather this week"}, {label: "Empty"}]}
 *   → {type: "actions", items: [{label: "Weather", run: "Goa weather this week"}]}
 * Dropped: no list, or no usable button. A button whose message is a command or an @-reference
 * ({label: "Go", run: "/reset"}) is dropped with the note NO_SEND.
 */
export function readActions(raw: any, here: Trail): ActionsBlock | null {
  const list = firstList([raw.items, raw.buttons]);
  if (!list) return here.drop("actions needs items");
  const items: ActionItem[] = [];
  list.forEach((item: any, i) => {
    const label = firstText([item?.label, item?.text], 40);
    const action = label ? readExplicitAction(item, here.at("items").at(i)) : undefined;
    if (action === null) return;
    if (label && action) {
      items.push({ label, ...action });
      return;
    }
    const run = firstText([item?.run, item?.ask, item?.message], 300);
    if (!label || !run) {
      here.at("items").at(i).drop("button needs a label and a run message");
      return;
    }
    if (actsBeforeTheModel(run)) {
      here.at("items").at(i).drop(NO_SEND);
      return;
    }
    const open = item?.open === "home" || item?.open === "new" || item?.open === "session" ? item.open : undefined;
    const session = open === "session" && typeof item?.session === "string" && item.session.trim() ? item.session.trim().slice(0, 200) : undefined;
    if (open === "session" && !session) {
      here.at("items").at(i).drop("an open-a-chat button needs a session");
      return;
    }
    items.push({ label, run, ...(open ? { open } : {}), ...(session ? { session } : {}) });
  });
  if (!items.length) return here.drop("actions has no usable button");
  return { type: "actions", items: keepFirst(items, MAX_BUTTONS, here, "buttons") };
}

/**
 * button: one button. Label (also `text`); run sends a message (also `ask`, `message`), else url opens an https page.
 *   {type: "button", text: "Book", url: "https://x.example/book"} → {type: "button", label: "Book", url: "https://x.example/book"}
 * Dropped: no label, neither run nor an https url, or a run that is a command or an @-reference
 * ({label: "Go", run: "@file:notes.md"} → dropped, noted NO_SEND).
 */
export function readButton(raw: any, here: Trail): ButtonBlock | null {
  const label = firstText([raw.label, raw.text], 40);
  if (!label) return here.drop("button needs a label");
  const action = readExplicitAction(raw, here);
  if (action !== undefined) return action && { type: "button", label, ...action };
  const run = firstText([raw.run, raw.ask, raw.message], 300);
  const url = https(raw.url);
  if (!run && !url) return here.drop("button needs run or an https url");
  if (actsBeforeTheModel(run)) return here.drop(NO_SEND);
  return clean({ type: "button" as const, label, run, url });
}
