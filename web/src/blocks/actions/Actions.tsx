// Buttons that act for the user: a row of up to three (actions) or one on its own (button). A tap sends the button's
// message as the user's (hovering shows it exactly, as the title); a button with a url instead opens that page.
import { useContext } from "react";
import { BlockActions } from "../../host/actions";
import { RenderCapabilities } from "../../core/renderCapabilities";
import type { ActionItem, ButtonBlock } from "./read";
import { Icon } from "../../lib/Icon";

export function Actions({ items }: { items: ActionItem[] }) {
  const { send } = useContext(BlockActions);
  const { chatActions } = useContext(RenderCapabilities);
  return (
    <div className="hb-actions">
      {items.map((a, i) => (
        <button key={i} type="button" className="hb-pill" title={chatActions ? a.run : "No chat here."} disabled={!chatActions} onClick={chatActions ? () => send(a.run) : undefined}>
          <Icon name="spark" size={14} stroke={2.2} />{a.label}
        </button>
      ))}
    </div>
  );
}

export function Button({ label, run, url }: ButtonBlock) {
  const { send } = useContext(BlockActions);
  const { externalResources, chatActions } = useContext(RenderCapabilities);
  if (run) {
    return (
      <div className="hb-actions">
        <button type="button" className="hb-pill" title={chatActions ? run : "No chat here."} disabled={!chatActions} onClick={chatActions ? () => send(run) : undefined}><Icon name="spark" size={14} stroke={2.2} />{label}</button>
      </div>
    );
  }
  return (
    <div className="hb-actions">
      {externalResources ? (
        <a className="hb-pill" href={url} target="_blank" rel="noreferrer"><Icon name="globe" size={14} stroke={2.2} />{label}</a>
      ) : (
        <span role="note">{label} (link unavailable)</span>
      )}
    </div>
  );
}
