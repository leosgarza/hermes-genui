// The Hermes Desktop half: claims the `::blocks{id="..."}` tag and draws the stored blocks inside the reply. Buttons,
// tiles and forms in them act through the app's composer; checklists save their ticks through the plugin's REST routes.
// It also stands a Library entry in the host's chat.empty slot — the same area the app itself registers its own
// new-chat content into — so a BRAND-NEW chat, with no board drawn anywhere, can still open the shelf and reattach a
// saved board into the composer the user is typing in (the installed half, review round 2: reattach-to-a-new-chat
// has to be possible there).
import { host, CHAT_EMPTY_AREA, TRANSCRIPT_DIRECTIVE_AREA } from "@hermes/plugin-sdk";
import { BlockActions, composerActions, newChatActions, type OpenTarget, type Rest, type SendOptions } from "./host/actions";
import { projectHomeActions } from "./host/projectHomeActions";
import { BlockTag } from "./host/BlockTag";
import { LibraryEntry } from "./host/LibraryChrome";
import { registerLive } from "./live/register";
import { openAndFill } from "./live/open";
import css from "./styles";

const ID = "hermes-genui";
const STYLE_ID = "hermes-genui-css";

/** Adds the plugin's stylesheet once; on a hot reload the same element gets the new rules. */
function injectStyles(): void {
  let el = document.getElementById(STYLE_ID);
  if (!el) {
    el = document.createElement("style");
    el.id = STYLE_ID;
    document.head.appendChild(el);
  }
  el.textContent = css;
}

export default {
  id: ID,
  name: "Hermes GenUI",
  register(ctx: any) {
    injectStyles();
    const load = (blockId: string) => ctx.rest(`/blocks/${blockId}`);
    const rest: Rest = (path, init) => ctx.rest(path, init);
    const projectHomes = projectHomeActions(host, rest);
    // host.composer is looked up on each tap, not once here, so a composer the app sets up later is still found.
    // opts rides along: a block that forces its own message (a follow-up tapped from a board's strip, a ticked
    // table selection) must not lose that at this seam. Each tag's taps go to the chat that shows it (#98).
    const sendIn = (sessionId?: string) => (text: string, opts?: SendOptions) =>
      composerActions(host?.composer, sessionId).send(text, opts);
    const fillIn = (sessionId?: string) => (text: string) => composerActions(host?.composer, sessionId).fill(text);
    // A board NOT inside a chat transcript (a page such as Mission Control) has no composer of its own: its tap opens a
    // new chat and drafts it there. BlockTag picks this route per tap by where the board is drawn (routeByPlace) — not
    // by sessionId, which the host passes on plugin pages too. Looked up on each tap, as the composer above is.
    const sendOutside = (text: string, opts?: SendOptions) =>
      opts?.projectId ? projectHomes.send(text, opts) : newChatActions(host).send(text);
    const fillOutside = (text: string) => newChatActions(host).fill(text);
    // Opening a chat is the host's wherever the board is drawn, so it is not routed by place.
    const openChat = (target: OpenTarget) => projectHomes.open(target);
    ctx.register({
      id: "hermes-genui-tag",
      area: TRANSCRIPT_DIRECTIVE_AREA,
      data: {
        name: "blocks",
        render: ({ attrs, sessionId, streaming }:
          { attrs: Record<string, string>; sessionId?: string; streaming: boolean }) => (
          <BlockActions.Provider value={{ send: sendIn(sessionId), fill: fillIn(sessionId), open: openChat,
            outside: { send: sendOutside, fill: fillOutside }, rest, blockId: attrs?.id, sessionScope: sessionId }}>
            <BlockTag id={attrs?.id} streaming={Boolean(streaming)} load={load} />
          </BlockActions.Provider>
        ),
      },
    });
    // The new-chat shelf (installed parity): the host renders every chat.empty registration with {sessionId};
    // the send the rows fire is the same seam every block uses — the composer the user is typing in (null
    // targets this chat, which on this slot is the new one). No board id here: the entry stands with its rows
    // and its dialog only — there is nothing drawn to pin.
    ctx.register({
      id: "hermes-genui-shelf",
      area: CHAT_EMPTY_AREA,
      data: {
        render: () => (
          <BlockActions.Provider value={{ send: sendIn(), fill: fillIn(), rest }}>
            <LibraryEntry />
          </BlockActions.Provider>
        ),
      },
    });
    // The plugin's pages: Today, an assembled dashboard, and each kept dashboard.
    // A tap on a page opens a chat first: a page has no message box.
    // The promise goes to the page, so a block's send can answer with what the fill acknowledged.
    const open = (text: string) => openAndFill(text, host ?? {});
    registerLive(ctx, open);
  },
};
