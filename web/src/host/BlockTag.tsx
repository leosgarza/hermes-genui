// What `::blocks{id="..."}` turns into inside a reply: a placeholder while the reply streams in, then the stored
// blocks fetched by id and drawn, or nothing at all when that isn't possible. Never raw JSON.
//
// One address, one live view (Living Boards): the FIRST tag of an id claims the address in the roster
// (core/boardRoster.ts) and owns the live view; every later tag of the same id draws a pointer instead and
// pokes the owner, whose refetch updates the SAME mounted subtree in place — a layout/state change of the
// same elements, never a second renderer (a calculator's sliders, an unsent form, a lit tab all ride
// through). A board that speaks a living word (a version, links) says it in a quiet row under itself; a board
// that speaks nothing draws the DOM and the note it always drew. The stored answer may also carry the board's
// own placement words (align, text_align) beside its blocks; they ride through to the drawing, which resolves
// them for every block that didn't ask for itself.
//
// The reader gets exactly one view, not an ask: a quiet expand control on every drawn board, the images strip's
// full-size overlay pattern (blocks/images/Images.tsx) raised to the whole board — with one honest correction.
// A stateless photo may be re-drawn at full size; a board may not: its blocks carry live state (a calculator's
// sliders, an unsent form draft, a lit flow), so expanding MOVES the one drawn instance into the dialog instead
// of instantiating a second one. The host's .hb-board-host wrapper — a plain block container at rest, so an
// inline board keeps drawing its byte-identical .hb-blocks under it — becomes the fixed dialog itself: cards
// keep their caps and full-width blocks ride the wider column. Escape or the close control returns to the
// inline view and the element settles back into flow; state survives open, close and reopen in both directions
// because the blocks were never unmounted. Focus lands in the dialog on open, stays inside it while open, and
// lands back on the control on close; the trap wraps Tab on the eligible tabbable controls (see tabbableIn),
// never on disabled, negative-tabindex or hidden ones. A board that is not expanded draws exactly the markup
// it always drew: the control lives outside the board wrapper, and the wrapper takes no part in layout. The
// pointer a later tag draws has no board to move, so it grows no control; the living row stays beside the
// live view (the dialog is the board itself).
//
// Export chrome (#6, host/ExportChrome.tsx): the tag grows view-act controls OUTSIDE .hb-blocks — a board menu
// (JSON from the stored envelope this very load delivered; Markdown from the ONE host writer, asked at the
// exact version this drawing committed with) and a corner button per drawn chart and table. The board's own
// drawing stays exactly what it always was.
//
// Living refresh (t_69f43199): a board that STANDS in an open view keeps itself current — the live view of an
// addressed board re-asks its stored version through the existing door (GET /blocks/{id}/versions, the cheapest
// version word the store answers; no new endpoint, no new model-facing word) every 60 s while the document is
// visible, and at once on window focus or on visibility→visible. A newer answer takes the poke's own path: the
// envelope refetches and commits onto the SAME mounted subtree (carryBlocks + the state door), so the reader's
// tabs, sliders, ticks and scroll ride through; an unchanged answer re-renders nothing; a refresh that fails
// end to end — a door that says nothing or a board that never lands — keeps the view silent, and is
// counted the instant it is KNOWN: three in a row rest the beat for five full minutes FROM the third one's
// own instant until a commit returns it. A swap is DONE (and the quiet word said)
// only when the new bytes are actually on screen; a page that hides mid-answer fetches nothing in the dark and
// applies the held swap when it shows — and so does one whose BOARD answer arrives after the page hid: the
// armed commit, the state work it starts, and the promote's async filing all wait for the light (round 3),
// never re-asking and never losing the refresh, while an unmount, re-address or reach-back that wins first
// drops the hold with it. A hidden page asks nothing at all. A board the door never addresses (a
// one-shot surface, no REST) and a version the reader reached back into keep drawing exactly what they always
// drew.
import { useContext, useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { Blocks } from "../core/Blocks";
import * as boards from "../core/boardRoster";
import { carryBlocks } from "../core/living-identity";
import { forgetBlock, markLiving, migrateArchived, promoteOnUpdate } from "../blocks/checklist/savedState";
import { LivePointer, LiveRow } from "../core/LivingBoards";
import { readBlocksNoted, type BoardLink, type FollowUp } from "../core/readBlocks";
import { useLibraryChrome } from "./LibraryChrome";
import { dialogKeys } from "./tabbable";
import { popLayer, pushLayer } from "../core/overlays";
import type { Density, Motion, Palette } from "../core/fields";
import type { Align } from "../core/fields";
import type { Block } from "../registry";
import { BlockActions, routeByPlace, type Rest } from "./actions";
import { useExportChrome } from "./ExportChrome";

const ID_PATTERN = /^[0-9a-f]{8}$/;

// The living refresh's clock (below in this file): how long the live view waits between version checks, how
// long it rests after that many misses in a row, how many misses earn the rest, and how long the quiet word
// sits on the page after a poll actually swapped new bytes onto the mounted board.
const POLL_MS = 60_000;
const POLL_BACKOFF_MS = 300_000;
const POLL_FAIL_LIMIT = 3;
const HINT_MS = 3_000;

/** The version the door's /versions answer says about its CURRENT entry: the row the door flagged current,
 *  failing that its first row (get_versions answers newest first), failing that — an EMPTY list — 1, because
 *  a board that was never updated IS version 1 (the store's own rule). An answer that names no version
 *  (an error, junk, a door that said nothing) answers null, and the sentinel counts it as a miss. */
function storedVersion(answer: unknown): number | null {
  const rows = (answer as { versions?: unknown } | null | undefined)?.versions;
  if (!Array.isArray(rows)) return null;
  if (rows.length === 0) return 1;
  const cur = rows.find((r) => (r as { current?: unknown } | undefined)?.current === true) ?? rows[0];
  const v = (cur as { version?: unknown } | undefined)?.version;
  return typeof v === "number" && Number.isInteger(v) && v >= 1 ? v : null;
}

/** A get_block answer that carries the stored envelope beside its projection (the local door does). */
function isEnvelopeCarrying(data: unknown): data is { stored: unknown } {
  return typeof data === "object" && data !== null && !Array.isArray(data) && "stored" in data;
}

/** Wrap a door so that calls BEGUN while the page hides wait for its next showing; calls made in the
 *  light pass straight through (round 3, the promote's async continuation). A hold belongs to the round
 *  trip that made it: when that round trip is cancelled the held call is abandoned with a rejection —
 *  indistinguishable from a dead round trip to every caller here (the state read falls back to {}, the
 *  filing write is swallowed and re-filed by the next promote, an idempotent walk), and it NEVER asks
 *  from the dark. */
function holdHiddenDoor(rest: Rest, hold: (run: () => void, abandon: () => void) => void): Rest {
  return (path, init) => {
    if (document.visibilityState !== "hidden") return rest(path, init);
    return new Promise<unknown>((resolve, reject) => {
      hold(() => { rest(path, init).then(resolve, reject); }, () => reject(new Error("held-door")));
    });
  };
}

/** The version a DRAWING is, said by the answer that committed it:
 *  · the version word the answer speaks (the door says it for every version it serves);
 *  · the reached-back number when a reach-back answer says none (it answered THAT ask — what it drew IS
 *    that version, fetched by address, never redrawn);
 *  · 1 when the answer is the door's own envelope speaking no version word — the store's rule that a
 *    board never updated IS version 1, pinned at the door: ?version=1 answers exactly that board;
 *  · null when the answer identifies nothing — a bare block list is not the door's answer shape, and
 *    an export that cannot name the version on screen must REFUSE, not download "whatever is current".
 *  This is the export's pin: it rides the committed drawing, so a host advance the view has not seen,
 *  or a selection whose load has not landed, cannot move the file out from under the screen. */
function committedVersion(data: unknown, said: number | undefined, viewing: number | null): number | null {
  if (said !== undefined) return said;
  if (viewing !== null) return viewing;
  const envelope = typeof data === "object" && data !== null && !Array.isArray(data)
    && Array.isArray((data as { blocks?: unknown }).blocks)
    && typeof (data as { type?: unknown }).type !== "string";
  return envelope ? 1 : null;
}

// One stable empty list for the chrome's "nothing drawn yet" argument: a fresh [] every render would churn its
// deps and let its scan re-commit forever.
const NO_BLOCKS: Block[] = [];

type State = { kind: "loading" } | { kind: "drawn"; blocks: Block[]; stored: unknown;
  version: number | null; align?: Align; textAlign?: Align; followUps?: FollowUp[];
  asOf?: string; boardLive?: boolean; density?: Density; palette?: Palette; motion?: Motion }
  | { kind: "failed" };

/**
 * load fetches the stored JSON for an id (in the app: the plugin's REST route).
 *   streaming → "drawing…" (no fetch yet: the tag may still be arriving)
 *   id "zzz" → renders nothing (never fetched: a stray half-written tag must not leave a note in the reply)
 *   fetch fails, or nothing in it can be drawn → renders nothing
 * The blocks drawn get the app's actions (send, fill, rest) with this tag's id added, so a checklist saves its
 * ticks with this board.
 */
export function BlockTag({ id, streaming, load }: { id: string | undefined; streaming: boolean; load: (id: string) => Promise<unknown> }) {
  const validId = typeof id === "string" && ID_PATTERN.test(id);
  const actions = useContext(BlockActions);
  // Each tap routes by where THIS board is drawn (its own node, read when tapped): inside a chat transcript the
  // composer takes it; anywhere else (Mission Control) a new chat does. See routeByPlace.
  const routed = routeByPlace(actions, () => tagRef.current);
  // The roster's address key: the board id scoped to its conversation. An address is THE CHAT's visual
  // memory — two session panes open on one page never pointer each other.
  const address = validId ? `${actions.sessionScope ?? ""}|${id}` : "";
  const [state, setState] = useState<State>({ kind: "loading" });
  const [viewing, setViewing] = useState<number | null>(null);  // an archived version being viewed, or null
  const [expanded, setExpanded] = useState(false);              // the drawn board moved into the full-screen dialog
  const hostRef = useRef<HTMLDivElement | null>(null);
  const expandRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  // The tree this live view MOUNTED last: what the next replacement tree is carried against.
  const drawn = useRef<Block[] | null>(null);
  // The chrome's anchor: the tag wraps the board (never inside .hb-blocks) so corners and the menu pair with it.
  const tagRef = useRef<HTMLDivElement | null>(null);
  const previousId = useRef(id);

  // The roster claim (core/boardRoster.ts): the token belongs to this instance; the claim is taken in a
  // LAYOUT effect so no flash of the wrong role ever paints, and it is released on unmount whatever path
  // the tag arrived by (streaming tags never hold a claim they cannot give back). Role "unknown" is only
  // the pre-claim beat of the very first paint — it draws the same "drawing…" note the tag has always
  // shown before its first answer lands.
  const self = useRef<{ token: symbol } | null>(null);
  if (self.current === null) self.current = { token: Symbol("hb-tag") };
  const [role, setRole] = useState<"unknown" | "home" | "pointer">("unknown");
  const [refresh, setRefresh] = useState(0);  // the owner's answer to a poke: the address said something newer
  const [, force] = useReducer((x: number) => x + 1, 0);  // repaint on any roster word about this address
  const [live, setLive] = useState<{ version?: number; updatedAt?: string; links?: BoardLink[] }>({});
  const [hintAt, setHintAt] = useState(0);  // when a poll swapped new bytes onto this element; 0 = no word
  // What the sentinel compares the door against: the version THIS drawing committed (null until a drawing
  // names one, and null again while an archived version is being looked at — a reach-back is a choice, not
  // a miss). And the door as it stands on the CURRENT render: the effect below reads it at ask time, the
  // same reason the load effect leaves it out of its deps (one stable door behind per-render closures).
  const versionRef = useRef<number | null>(null);
  const restRef = useRef(actions.rest);
  // The sentinel's two pieces of word that must outlive its closures: the version an armed swap must see
  // COMMITTED before anything counts as done (and before the quiet word may be said), and how many whole
  // refreshes in a row never landed. Both are per-view, reset whenever the sentinel re-arms or the tag
  // re-addresses; the commit path in the load effect above settles them the instant a drawing lands.
  const swapArmed = useRef<number | null>(null);
  // Round 5: the armed version as the COMMIT remembers it. The beat may learn "the swap never landed"
  // and stop following it up (clearing swapArmed) while the fetch has actually ANSWERED and the commit
  // merely rides the next render; the streak/hint/reset answers must still belong to that landing, so
  // they read this longer-lived witness — cleared only by the commit itself or a fresh arm.
  const lastArmed = useRef<number | null>(null);
  const pollFails = useRef(0);
  // Round 5 (review comment 2393 + the parent's final design): the REST DEADLINE — the instant until
  // which the beat must stay silent (0 = not resting). It is set the moment the THIRD consecutive whole
  // refresh is KNOWN to have failed (the rejected/empty board fetch's own landing), not a beat later.
  const pollRest = useRef(0);
  // Round 3: true while a poll-armed commit is HELD because its bytes came home into a hidden page. The
  // swap is neither on the wire nor missed — it waits for the light with the reply already in hand — so
  // the sentinel's stale-swap accounting must treat it as still arriving, never as a miss to retry.
  const heldDraw = useRef(false);
  // The sentinel's own beat, reachable from the commit path: a commit that RESOLVES the backoff question
  // (a whole refresh actually succeeded) hurries a resting beat back onto the healthy cadence — recovery is
  // owed to the success, not to the timer that was set before it landed.
  const pollBeat = useRef<{ hurry: () => void } | null>(null);
  // Round 5: one failure of the WHOLE refresh, reported at the moment it is KNOWN. A rejected or empty
  // board fetch calls this from the load callback itself — not a beat later from the sentinel's timer —
  // and the third in a row sets the rest DEADLINE (now + five minutes). Every door into check() (the
  // 60 s beat, window focus, visibility→visible) passes the same gate on that deadline, so nothing can
  // wake the beat early; the next wake-up is aligned to the deadline itself. A complete refresh that
  // lands clears count AND deadline — recovery returns the ordinary 60 s/focus behavior.
  const notePollMiss = () => {
    pollFails.current += 1;
    if (pollFails.current >= POLL_FAIL_LIMIT) pollRest.current = Date.now() + POLL_BACKOFF_MS;
  };
  versionRef.current = viewing === null && state.kind === "drawn" ? state.version : null;
  restRef.current = actions.rest;
  if (previousId.current !== id) {
    previousId.current = id;
    setState({ kind: "loading" });
    setViewing(null);
    setExpanded(false);
    setRole("unknown");
    setRefresh(0);
    setLive({});
    setHintAt(0);
    drawn.current = null;
    swapArmed.current = null;
    lastArmed.current = null;
    pollFails.current = 0;
    pollRest.current = 0;
  }


  useLayoutEffect(() => {
    if (streaming || !validId) return;
    const token = self.current!.token;
    const claim = boards.claim(address, token);
    setRole(claim ? "home" : "pointer");
    if (!claim) boards.poke(address);  // an update turn quotes this address: the live view should show it
    const recompute = () => {
      const mine = boards.owns(address, token);
      setRole(mine ? "home" : boards.listed(address, token) ? "pointer" : "unknown");
      force();  // pointers speak the live view's word: a meta change repaints them even when the role is stable
    };
    const unsub = boards.subscribe(address, recompute);
    // The poke channel is the owner's refetch word — and it steps the view back to the current version: a
    // poke means a newer turn quoted this address, so an older one being looked at is no longer the ask.
    const offPoke = boards.onPoke(address, () => {
      setViewing(null);
      setRefresh((r) => r + 1);
    });
    return () => {
      unsub();
      offPoke();
      // When this was the page's LAST tag of the address, forgetBlock only PUSHES the queued door writes
      // out — the board's answers live on the board (door + page mirror), not on the elements, so a reopen
      // at the address finds everything, mounted updates or headless ones.
      if (boards.release(address, token)) forgetBlock(id);
    };
  }, [address, id, streaming, validId]);

  useEffect(() => {
    if (streaming || !validId || role !== "home") return;
    let alive = true;
    // Round 3: the holds belonging to THIS round trip — a poll-armed commit whose bytes landed while the
    // page hid, and any door call the armed promote's async continuation began in the dark. Each waits
    // for the next visibilitychange→visible; when this run is cancelled first (unmount, re-address,
    // reach-back, a newer refresh), its cleanup drops every hold: a held commit is simply gone (the
    // sentinel treats the still-armed version as unfinished business and asks again once visible — the
    // store holds the truth, so the refresh is late, never lost), and a held door call is abandoned with
    // a rejection, the same word a dead round trip already speaks to these callers.
    const holds = new Set<(abandon: boolean) => void>();
    const holdForShow = (run: () => void, abandon: () => void = () => {}): void => {
      let settled = false;
      const onShow = (): void => {
        if (document.visibilityState === "hidden" || settled) return;
        release(false);
        run();
      };
      const release = (abandoned: boolean): void => {
        settled = true;
        document.removeEventListener("visibilitychange", onShow);
        holds.delete(release);
        if (abandoned) abandon();
      };
      document.addEventListener("visibilitychange", onShow);
      holds.add(release);
    };
    // The live view answers load() (the tag's own door call); an archived version reached back into answers
    // the same door with its number — retrieval by address, never a redraw.
    const ask = viewing === null || !actions.rest
      ? load(id)
      : actions.rest(`/blocks/${id}?version=${viewing}`);
    Promise.resolve(ask)
      .then((data) => {
        const {
          blocks, version: boardVersion, updatedAt: boardUpdatedAt, links: boardLinks, followUps: boardFollowUps,
          align: boardAlign, textAlign: boardTextAlign, asOf: boardAsOf, live: boardLiveWord,
          density: boardDensity, palette: boardPalette, motion: boardMotion,
        } = readBlocksNoted(data);
        if (!alive) return;
        if (blocks.length) {
          // The export's JSON source: the stored envelope when the answer carries it (the local get_block
          // does, at every version); the answer itself where it does not (previews, old doors) — never a
          // fabrication. With ?version=N this is THAT version's envelope, the board being looked at.
          const envelope = isEnvelopeCarrying(data) ? data.stored : data;
          // Drawing the answer is a function of the board and the door; the ONE thing that may precede it
          // is an archive walk: a version ≥ 2 board arriving at a FRESH mount may carry updates that landed
          // with no view mounted anywhere — no promote ever ran, and the door may still hold answers under
          // the OLD position or a superseded chain. migrateArchived computes the old→new mapping from the
          // STORED specs alone and lands every answer it can PROVE before any block mounts. The walk may
          // not block the draw forever: it never rejects, and its round trips are the door's own.
          const headless = drawn.current === null && viewing === null && (boardVersion ?? 0) >= 2;
          const commitDraw = () => {
            if (!alive) return;
            // A replacement tree landing on this live view: carry every logically-retained block's identity
            // forward (core/living-identity.ts) BEFORE the swap, so React reconciles each surviving drawing
            // onto the very element already mounted — independent of content shape and of slot alike.
            // The first draw carries nothing: an unsaid board draws exactly the old keys, byte for byte.
            if (drawn.current) carryBlocks(drawn.current, blocks);
            // The update also makes the board LIVING: its interactive answers now file by identity and
            // follow their blocks across moves and reopens. The promote runs synchronously up to the door's
            // first answer, and marks before the swap renders, so every remount mounts from the board.
            // Round 3: on a POLL-ARMED landing the promote walks through a held door — its first round trip
            // leaves now (the commit itself only runs in the light, per the gate below) but its ASYNC
            // continuation, the identity filing, may come due after the reader switches away again; those
            // calls wait for the next showing instead of asking the dark. Poke and first-draw commits get
            // the accepted door unchanged, byte for byte.
            const promoteDoor = actions.rest !== undefined
              && swapArmed.current !== null && viewing === null
              ? holdHiddenDoor(actions.rest, holdForShow)
              : actions.rest;
            if (drawn.current && viewing === null) void promoteOnUpdate(promoteDoor, id, drawn.current, blocks);
            if (viewing === null && (boardVersion ?? 0) >= 2) markLiving(id);
            drawn.current = blocks;
            const done = committedVersion(data, boardVersion, viewing);
            setState({ kind: "drawn", blocks, stored: envelope,
              version: done,
              align: boardAlign, textAlign: boardTextAlign, followUps: boardFollowUps,
              asOf: boardAsOf, boardLive: boardLiveWord, density: boardDensity,
              palette: boardPalette, motion: boardMotion });
            // The living refresh's landing word (round 2): a commit that names the version the sentinel
            // armed IS the whole refresh succeeding — and ONLY now. At this instant, on this path, the
            // failure count resets, the quiet word is said over bytes that truly moved, and a resting
            // beat is hurried back to its cadence: recovery is owed to the success, not to the clock.
            // (Doing it in a passive effect would flush too late: the act window has already moved on.)
            if (viewing === null && lastArmed.current !== null && done !== null && done >= lastArmed.current) {
              lastArmed.current = null;
              swapArmed.current = null;
              pollFails.current = 0;
              pollRest.current = 0;   // round 5: a landed refresh ends the streak AND the rest it earned
              setHintAt(Date.now());
              pollBeat.current?.hurry();
            }
            // Only the LIVE answer says what this address IS now: the live row and the roster's word about
            // the address speak of the current version, whatever older one is being looked at.
            if (viewing === null) {
              setLive({ version: boardVersion, updatedAt: boardUpdatedAt, links: boardLinks });
              boards.setMeta(address, { version: boardVersion, updatedAt: boardUpdatedAt });
            }
          };
          const dispatchDraw = (): void => {
            if (headless && actions.rest !== undefined) {
              const rest = actions.rest;
              void migrateArchived(
                rest, id,
                async (v) => {
                  const answer = await rest(`/blocks/${id}?version=${v}`);
                  const read = readBlocksNoted(answer).blocks;
                  return read.length > 0 ? (read as unknown[]) : null;
                },
                blocks, boardVersion ?? 2,
              ).then(commitDraw, commitDraw);  // the walk swallows everything; either way the board draws
            } else {
              commitDraw();
            }
          };
          // Round 3 (review comment 2355): the guard on the /versions answer covered only the first ask.
          // When THIS answer is the board fetch of a poll-armed swap and it lands on a hidden page, the
          // commit — which starts the promote's door work and mounts blocks that read their state — waits
          // for the next showing, applied from the bytes already in hand: no re-ask, no flicker, and the
          // reader's screen changes only under their eyes. A round trip this gate cancels (cleanup below)
          // simply never lands — the sentinel asks the door again once visible, so the refresh is late,
          // never lost. A load the sentinel never armed — first draw, poke, reach-back — passes through
          // untouched: its behavior stays exactly the accepted one.
          if (swapArmed.current !== null && viewing === null && document.visibilityState === "hidden") {
            heldDraw.current = true;
            holdForShow(
              () => { heldDraw.current = false; dispatchDraw(); },
              () => { heldDraw.current = false; },
            );
          } else {
            dispatchDraw();
          }
        } else if (viewing !== null) {
          setViewing(null);  // the door had no such version: say nothing false, keep the live board drawn
        } else if (drawn.current === null) {
          setState({ kind: "failed" });
        } else if (swapArmed.current !== null) {
          // Round 5 (comment 2393 finding 1): an EMPTY answer to the armed swap's board fetch IS the
          // complete failure, known AT THIS INSTANT — counted here, not a beat later on the timer. The
          // third in a row starts the five-minute rest from the deadline this note sets right now.
          swapArmed.current = null;
          notePollMiss();
        }
        // else: a board ALREADY drawn answered with nothing drawn-able with no swap armed (a poke's
        // round trip, say): a miss the sentinel never chased — the reader's board stays exactly as it
        // stands, silently, and nothing is counted against the poll's backoff.
      })
      .catch(() => {
        if (!alive) return;
        if (viewing !== null) setViewing(null);
        else if (drawn.current === null) setState({ kind: "failed" });
        else if (swapArmed.current !== null) {
          // Round 5: a REJECTED board fetch for the armed swap is the same complete failure, known at
          // its landing: counted now, third one earns the rest from now. The reader's board keeps
          // standing silently — a live view does not blank itself because one round trip died.
          swapArmed.current = null;
          notePollMiss();
        }
        // A REFETCH that died for a round trip the sentinel never armed keeps the current board: only a
        // board that never drew renders nothing, exactly as always.
      });
    return () => {
      alive = false;
      // Round 3: a cancelled round trip drops its holds — the held commit is gone (a dead view or a
      // newer round trip owns the screen now), and a held door call is abandoned with a rejection.
      for (const release of [...holds]) release(true);
      holds.clear();
    };
    // actions.rest is left out of the deps on purpose: it is a per-render closure over the same door.
  }, [address, id, streaming, validId, role, refresh, viewing]);

  // Living refresh — an open board redraws itself. A mounted, VISIBLE living board re-checks its own stored
  // version through the EXISTING door (GET /blocks/{id}/versions — the cheapest version word the store already
  // answers; no new endpoint, no new model-facing word), on a 60 s beat while the document is visible, and at
  // once on window focus or on visibility→visible. A newer answer steps the PROVEN in-place path: it bumps the
  // same refresh counter a poke uses, and the load effect above refetches the envelope and commits it onto
  // this very subtree (carryBlocks + the state door — same elements, same answers). The swap is only DONE
  // when the committed drawing actually names the armed version: the quiet word and the failure count both
  // answer to the COMMIT, never to the ask (round 2). A refresh that never lands — a door that says nothing,
  // or a board fetch that DIES or answers with nothing — is a complete failure KNOWN the instant it lands:
  // the load callback counts it THEN (round 5), and the third in a row sets a five-minute rest DEADLINE from
  // its own instant. Every door into the check — the beat, focus, visibility→visible — passes the one gate
  // on that deadline, so no request from no event leaves the page inside the rest; the wake-up aligns to the
  // deadline itself, and the next tick asks exactly one honest recovery (a refresh whose fetch hangs is
  // caught by the same helper a beat later). A complete refresh that lands clears both the streak and the
  // deadline. While the page hides nothing is asked and
  // nothing is fetched: an answer that lands into a hidden page is HELD, and its swap is applied the moment
  // the page shows again. And the whole sentinel dies with its view: an answer that arrives after the board
  // unmounts, re-addresses, or steps back into an archived version changes nothing and schedules nothing.
  // A surface WITHOUT the door (a one-shot board, a preview) never arms, and a reader who reached back into
  // an older version is never overwritten under their eyes.
  useEffect(() => {
    if (streaming || !validId || role !== "home" || viewing !== null) return;
    if (state.kind !== "drawn" || !actions.rest) return;
    const boardId = id as string;
    const askPath = `/blocks/${boardId}/versions`;
    let timer = 0;
    let inFlight = false;
    let cancelled = false;                // after cleanup this closure owns NOTHING: no asks, no state, no timers
    let cycleAt = 0;                      // when the armed swap went onto the wire (its whole-refresh clock)
    let deferred: number | null = null;   // a newer version learned while hidden: swap when the page shows
    swapArmed.current = null;             // a fresh arm: this view has nothing on the wire and no history
    lastArmed.current = null;
    pollFails.current = 0;
    pollRest.current = 0;
    const visible = () => document.visibilityState !== "hidden";
    const hurry = () => {              // a complete refresh succeeded: the beat returns to its healthy cadence
      if (cancelled) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(tick, POLL_MS);
    };
    pollBeat.current = { hurry };
    const schedule = () => {
      if (cancelled) return;              // a resolved ask may NOT re-arm a dead effect
      window.clearTimeout(timer);
      // Round 5: a resting beat sleeps until the DEADLINE itself. The rest is a promise about the third
      // failure's instant (five full minutes from it), so the wake-up aligns to restUntil — the one
      // recovery request fires exactly there, never early (the gate below), never rounded a whole coarse
      // beat later. An awake beat keeps its ordinary 60 s cadence.
      const restMs = pollRest.current - Date.now();
      timer = window.setTimeout(tick, restMs > 0 ? restMs : POLL_MS);
    };
    const armSwap = (v: number) => {      // the poke's own path: the load effect refetches and commits in place
      swapArmed.current = v;
      lastArmed.current = v;
      cycleAt = Date.now();
      setRefresh((r) => r + 1);
    };
    async function check() {
      // Round 5 (comment 2393 finding 2): the ONE gate every door shares — the 60 s timer, window focus,
      // visibility→visible all arrive here. Inside the five-minute rest NOTHING leaves the page: not one
      // /versions ask, not one board fetch — no event, however eager, wakes the beat early.
      if (Date.now() < pollRest.current) return;
      const door = restRef.current;
      if (cancelled || !door || inFlight || !visible()) return;
      const asked = versionRef.current;
      if (asked === null) return;  // a drawing that names no version has nothing to compare against
      if (swapArmed.current !== null && asked >= swapArmed.current) swapArmed.current = null;  // landed
      if (deferred !== null) {            // the page hid over the answer and shows again: apply the held swap
        const v = deferred;
        deferred = null;
        if (v > asked) armSwap(v);        // no re-ask: the newer version is already known
        return;
      }
      if (swapArmed.current !== null) {
        // Still on the wire — or (round 3) already ANSWERED with its commit held for the next showing:
        // in both cases the swap is arriving, not missed, and asks here would only double it.
        if (heldDraw.current || Date.now() - cycleAt < POLL_MS) return;
        // A whole refresh that never committed because its load NEVER ANSWERED: a rejected or empty
        // board fetch was already counted by the load callback itself the moment it landed (round 5) —
        // this branch is the safety net for the fetch that hung. Same helper either way: the third
        // consecutive failure in a row sets the five-minute rest deadline FROM ITS OWN INSTANT, and the
        // gate above keeps every door silent through it.
        swapArmed.current = null;
        notePollMiss();
        if (pollFails.current >= POLL_FAIL_LIMIT) return;  // this tick asks nothing further
      }
      inFlight = true;
      let answer: unknown;
      try { answer = await door(askPath); } catch { answer = undefined; }
      if (cancelled) return;              // the answer belongs to a view that no longer exists
      inFlight = false;
      const stored = storedVersion(answer);
      if (stored === null) { notePollMiss(); return; }  // said nothing: keep the board, silently
      if (stored <= asked) { pollFails.current = 0; pollRest.current = 0; return; }  // complete quiet beat
      if (!visible()) { deferred = stored; return; }  // hidden over the wire: nothing fetches in the dark; hold the swap
      armSwap(stored);
    }
    function tick() { void check().then(schedule); }  // a hidden beat asks nothing; it just waits again
    const nowCheck = () => {
      if (!visible()) return;
      window.clearTimeout(timer);
      void check().then(schedule);
    };
    const onVisibility = () => { if (document.visibilityState === "visible") nowCheck(); };
    window.addEventListener("focus", nowCheck);
    document.addEventListener("visibilitychange", onVisibility);
    schedule();
    return () => {
      cancelled = true;
      pollBeat.current = null;
      window.clearTimeout(timer);
      window.removeEventListener("focus", nowCheck);
      document.removeEventListener("visibilitychange", onVisibility);
    };
    // state.kind is in the deps as a STRING (it arms once the first board lands and stays armed across
    // in-place swaps); actions.rest rides in through restRef, per the load effect's own convention.
  }, [address, id, streaming, validId, role, viewing, state.kind]);

  // The "updated just now" word is transient: it arrives with a swap that actually moved bytes onto the
  // mounted board and leaves three seconds later, quiet either way. The note draws no animation (a state
  // line, like every quiet word beside a board), so reduced motion has nothing to still — and it draws
  // ONLY after a swap: a board that never moved never says it.
  useEffect(() => {
    if (hintAt === 0) return;
    const t = window.setTimeout(() => setHintAt(0), HINT_MS);
    return () => window.clearTimeout(t);
  }, [hintAt]);

  const close = () => {
    setExpanded(false);
    expandRef.current?.focus();  // the dialog hands focus back to the control it opened from
  };

  useEffect(() => {
    if (expanded) closeRef.current?.focus();  // an open dialog owns the keyboard
  }, [expanded]);

  useEffect(() => {
    if (!expanded) return;
    const root = hostRef.current;
    if (!root) return;
    const layer = pushLayer();  // the board holds the keys until something opens over it
    // One Escape steps the reader down exactly one layer; the trap belongs to the topmost dialog alone.
    // The rules themselves are host/tabbable.ts, shared with the Library dialog word for word.
    const onKey = dialogKeys(root, layer, close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      popLayer(layer);
    };
  }, [expanded]);
  // The export affordance (host/ExportChrome.tsx): chrome around the board, never inside it. Its corner buttons
  // pair the one drawn instance's elements with the read blocks by walking both trees together; the board's
  // JSON file is the stored envelope this very load already delivered, and its Markdown asks the ONE host
  // writer (GET /blocks/<id>/markdown) at the EXACT version this drawing committed with — never "whatever the
  // address is on now", so a host advance the view has not seen, or a selection whose load has not landed,
  // cannot move the file out from under the screen; a drawing that names no version is refused, not guessed.
  // The tag's OWN id rides in too: an enclosing provider's blockId must never name this board.
  // Live parity: the pair follows the board into the dialog. The host anchor switches to the dialog box while
  // expanded (the layer is a child of that box, so its coordinates are the dialog's own), and the menu moves
  // to the dialog's corner beside the close control (host/ExportChrome.tsx `expanded`).
  const chrome = useExportChrome({
    blocks: state.kind === "drawn" ? state.blocks : NO_BLOCKS,
    stored: state.kind === "drawn" ? state.stored : null,
    boardId: id, drawnVersion: state.kind === "drawn" ? state.version : null,
    getBoard: () => tagRef.current?.querySelector<HTMLElement>(".hb-blocks") ?? null,
    getHost: () => (expanded ? hostRef.current : tagRef.current),
    expanded,
  });

  // The Library (host/LibraryChrome.tsx): a pin beside the board's other chrome and the shelf dialog the
  // pin feeds. The controls live OUTSIDE .hb-blocks, exactly like the expand and export pair, so an inline
  // board still draws the markup it always drew; the dialog is the one established window-covering
  // pattern, answering its own Escape/Tab on the shared layer stack.
  const library = useLibraryChrome({
    id,
    drawn: state.kind === "drawn",
    expanded,
  });

  if (!validId && !streaming) return null;
  if (streaming || role === "unknown") return <Note text="drawing…" pulse />;
  if (role === "pointer") return <LivePointer id={id as string} address={address} />;
  if (state.kind === "loading") return <Note text="drawing…" pulse />;
  if (state.kind === "failed") return null;
  return (
    <BlockActions.Provider value={{ ...routed, blockId: id }}>
      <div className="hb-tag" ref={tagRef} {...chrome.bind}>
        <button ref={expandRef} type="button" className="hb-expand" aria-label="Expand board" aria-haspopup="dialog"
          onClick={() => setExpanded(true)}>
          <IconExpand />
        </button>
        {chrome.menu}
        {library.controls}
        <div ref={hostRef} className={expanded ? "hb-board-host hb-board-overlay" : "hb-board-host"}
          {...(expanded ? { role: "dialog", "aria-modal": "true", "aria-label": "Expanded board" } : {})}
          onClick={expanded ? (e) => e.target === e.currentTarget && close() : undefined}>
          {expanded && (
            <button ref={closeRef} type="button" className="hb-overlay-close" aria-label="Close expanded board"
              onClick={close}>
              <IconClose />
            </button>
          )}
          {chrome.dialogMenu}
          <Blocks blocks={state.blocks} boardAlign={state.align} boardTextAlign={state.textAlign}
            boardFollowUps={state.followUps} boardAsOf={state.asOf} boardLive={state.boardLive}
            boardDensity={state.density} boardPalette={state.palette} boardMotion={state.motion} />
          {chrome.layer}
        </div>
        {library.dialog}
      </div>
      {(live.version != null || live.links) && (
        <LiveRow id={id as string} version={live.version} updatedAt={live.updatedAt} links={live.links}
          viewing={viewing} onShow={setViewing} canReach={Boolean(actions.rest)} />
      )}
      {hintAt !== 0 && (
        <div className="hb-state" role="status" data-live-hint="updated">updated just now</div>
      )}
    </BlockActions.Provider>
  );
}

function Note({ text, pulse = false }: { text: string; pulse?: boolean }) {
  return <div className={pulse ? "hb-state hb-pulse" : "hb-state"}>{text}</div>;
}

function IconExpand() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" aria-hidden="true">
      <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
    </svg>
  );
}

function IconClose() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
