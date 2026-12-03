// Buttons that act for the user: a row of up to three (actions) or one on its own (button). A tap sends the button's
// message as the user's (hovering shows it exactly, as the title); a button with a url instead opens that page.
import { useContext, useState } from "react";
import { BlockActions, OPEN_WORDS, SENT_WORDS, type OpenTarget } from "../../host/actions";
import { ExplicitButton } from "./ExplicitButton";
import type { ActionItem, ButtonBlock } from "./read";
import { Icon } from "../../lib/Icon";

function targetOf(a: ActionItem): OpenTarget | undefined {
  if (a.open === "session" && a.session) return { kind: "session", session: a.session };
  if ((a.open === "home" || a.open === "new") && a.projectId) return { kind: a.open, projectId: a.projectId };
  return undefined;
}

export function Actions({ items }: { items: ActionItem[] }) {
  const { send, open } = useContext(BlockActions);
  const [note, setNote] = useState("");
  const tap = (a: ActionItem) => {
    const target = a.open ? targetOf(a) : undefined;
    if (!a.open && a.run) {
      // A send that failed says so (a project button that could not reach its home chat); the other answers show in the chat itself.
      const sent = a.projectId ? send(a.run, { projectId: a.projectId }) : send(a.run);
      return void Promise.resolve(sent).then((result) => setNote(result === "failed" ? SENT_WORDS.failed : ""), () => {});
    }
    if (!target || !open) return void setNote(OPEN_WORDS.nowhere);
    setNote("");
    open(target).then((result) => setNote(OPEN_WORDS[result]), () => setNote(OPEN_WORDS.failed));
  };
  return (
    <div className="hb-actions">
      {items.map((a, i) => a.draft || a.tab ? (
        <ExplicitButton key={i} className="hb-pill" draft={a.draft} tab={a.tab}>
          <Icon name="spark" size={14} stroke={2.2} />{a.label}
        </ExplicitButton>
      ) : (
        <button key={i} type="button" className="hb-pill" title={a.run} onClick={() => tap(a)}>
          <Icon name="spark" size={14} stroke={2.2} />{a.label}
        </button>
      ))}
      {note ? <span className="hb-note" role="status">{note}</span> : null}
    </div>
  );
}

export function Button({ label, run, url, draft, tab }: ButtonBlock) {
  const { send } = useContext(BlockActions);
  if (draft || tab) return (
    <div className="hb-actions">
      <ExplicitButton className="hb-pill" draft={draft} tab={tab}><Icon name="spark" size={14} stroke={2.2} />{label}</ExplicitButton>
    </div>
  );
  if (run) {
    return (
      <div className="hb-actions">
        <button type="button" className="hb-pill" title={run} onClick={() => send(run)}><Icon name="spark" size={14} stroke={2.2} />{label}</button>
      </div>
    );
  }
  return (
    <div className="hb-actions">
      <a className="hb-pill" href={url} target="_blank" rel="noreferrer"><Icon name="globe" size={14} stroke={2.2} />{label}</a>
    </div>
  );
}
