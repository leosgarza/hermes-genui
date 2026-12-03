import { useContext, useState, type ReactNode } from "react";
import { BlockActions, type DraftResult } from "../../host/actions";
import { TabSelection } from "../layout/tabSelection";
import type { Draft } from "./explicit";

const NOTES: Record<DraftResult, string> = {
  drafted: "",
  failed: "Could not prepare that draft — nothing was sent.",
  nowhere: "No chat here.",
};

export function ExplicitButton({ draft, tab, className, children }: {
  draft?: Draft; tab?: string; className: string; children: ReactNode;
}) {
  const actions = useContext(BlockActions);
  const selectTab = useContext(TabSelection);
  const [note, setNote] = useState("");
  const tap = () => {
    if (tab !== undefined) return selectTab?.(tab);
    if (!draft) return;
    setNote("");
    if (!actions.draft) return void setNote(NOTES.nowhere);
    actions.draft(draft).then((result) => setNote(NOTES[result]), () => setNote(NOTES.failed));
  };
  return <>
    <button type="button" className={className} title={draft?.text} onClick={tap}>{children}</button>
    {note ? <span className="hb-note" role="status">{note}</span> : null}
  </>;
}
