# OUTCOME — open boards refresh themselves (t_69f43199, round 4)

Branch `feat/open-board-refresh` on the fork (`origin`), base `feat/storyboard-live` @ `6ec32e0`.
Rigor: STANDARD (one independent review; this is the round-4 correction freeze).
Builder routing: `qwen3.8-flash/alibaba`.

## In plain words (for Leo)

Your Mission Control front-door board now keeps itself current **while you are looking at it**.
The scheduled builder rewrites the board every ten minutes; before this change, a board that was
already open on your screen never noticed. Now, an open board quietly re-checks its own version
about every minute — and the instant you click back into the window or switch to its tab — and if
the store holds a newer version, the board redraws **in place**: the same window, the same cards,
your picked rail pane, your slider settings and your checklist ticks all ride through untouched.
A small quiet line — "updated just now" — appears under the board for three seconds, and it can
only appear when new content **actually reached your screen** — never when an update merely seemed
likely. Nothing else changes:

- If the version hasn't moved, the screen does nothing at all (no flicker, no re-render).
- If the page is hidden in another tab, it asks **nothing**. And this round closes the last gap in
  that promise: when a refresh legitimately started while you were watching — the new board's
  bytes were still traveling to your screen when you switched away — those bytes now **wait for
  you**. Nothing redraws, and no follow-up question to the store fires, while the tab is hidden;
  the update lands the moment you come back, without asking the door again.
- If a close-and-reopen or a switch to another board happens mid-answer, the late answer is
  thrown away: it can no longer keep asking in the background or paste an old board's news onto
  whatever you opened next. The same now holds for an update that had already arrived but was
  waiting in the dark: closing the view or switching boards before you return drops it — your
  next look at that board still finds the newer version at the door, so the refresh is late,
  never lost.
- If the machine is offline — whether the version-check fails or the new board itself fails to
  load — your board simply stays as it is, silently; after three such failed refreshes the
  checking goes **completely quiet for five minutes** — no fourth attempt in the middle of the
  outage, and no request at all during the rest — then makes one honest try, and resumes the
  one-minute beat the moment a refresh genuinely succeeds. An update that is merely waiting for
  you to come back is **not** counted as a failure.
- When a rewrite drops a block you had answered (a checklist you ticked), the block leaves the
  live board honestly, but **your answer is never deleted**: it stays filed with the board, as
  the accepted store has always kept it. A *different* block placed at the same spot can never
  wear your old answer; if the same block ever comes back, getting your answer restored is the
  intended behavior (the parent's ruling, comment 2352).
- Boards that aren't "addressed" (one-shot surfaces, previews — anything without the store door)
  behave byte-identically to before. They never learn this machinery exists.
- Nobody had to teach the model any new words: no new `show_blocks` fields, no catalog or prompt
  growth. This is renderer-only, on our fork, exactly per the decided shape.

## What was built (technical)

One seam: `web/src/host/BlockTag.tsx` — the live view of an addressed board carries a **sentinel**.
Round 1 shipped the mechanism; round 2 closed the four findings of comment 2348 inside it; round 3
closed the single finding of comment 2355; round 4 closes the single finding of comment 2373 —
the backoff off-by-one for failed board refetches:

- **Trigger set (unchanged):** a 60 s `setTimeout` chain while `document.visibilityState !==
  "hidden"`, plus an immediate check on `window` `focus` and on `visibilitychange`→visible.
- **The ask (unchanged):** `GET /blocks/{id}/versions` — the cheapest version word the store
  already answers; `storedVersion()` mirrors the door (current row, else first row, empty list =
  version 1 by the store's own rule).
- **Round 2 (still intact):** cancellation generation (a late answer dies with its view); the
  visibility guard AFTER the `/versions` await (an answer learned while hidden is HELD and its
  swap applied on show without re-ask); whole-refresh accounting resolved by the COMMIT; the
  ruling-(A) retention pins.
- **Round 3 — the board fetch's own race (comment 2355):** the round-2 guard covered the FIRST
  request only. A poll-armed swap then starts the board refetch (in the light, as owed); its
  answer used to be able to come home into a page that had since hidden, where `commitDraw` would
  run `promoteOnUpdate`'s state-door work and mount new interactive blocks that read their state
  — all in the dark. The load effect now owns a **per-round-trip hold registry**:
  - an armed landing whose bytes arrive while hidden is HELD: the commit — and every request it
    would start — waits for the next `visibilitychange`→visible and is applied from the bytes
    already in hand (no re-ask, no refetch, no lost refresh, no flicker under the reader's eyes);
  - cancellation wins: an unmount, a re-address, or a reach-back that changes the round trip
    first drops the hold with the run (the store still says the newer version; the sentinel
    re-arms and asks again once visible — late, never lost);
  - a held commit is neither on the wire nor missed: the sentinel's stale-swap accounting
    (`heldDraw`) treats it as still-arriving, so a long hide earns zero retry asks and zero
    false failures, and the 3→5-minute backoff stays honest;
  - the promote's **async continuation across a hide** (the review's "also consider" item): every
    poll-armed landing walks `promoteOnUpdate` through `holdHiddenDoor`, a renderer-local wrapper
    in which a call BEGUN while hidden waits for the light instead of asking the dark; a
    cancelled round trip abandons its held call with a rejection — the same word these callers
    already speak for dead round trips (the state read falls back to `{}`; the filing write is
    swallowed and re-filed by the next promote, which is an idempotent walk). Core `savedState.ts`
    and the identity contract are untouched.
- **Scope discipline:** poke, first-draw and reach-back commits never see the gate or the wrapper
  (`swapArmed.current === null` on those paths) — the accepted behavior stays byte-for-byte.
- **Round 4 — backoff at the third known failure (comment 2373):** a board fetch that dies (or
  answers with nothing) after the door said "newer" IS the complete failed refresh — and it is
  counted at the sentinel's next beat, which is when it BECOMES known. The round-3 code counted
  the third miss and then fell through on the same tick: a fourth `/versions` ask and a fourth
  board fetch went onto the wire in the middle of the outage, and the five-minute rest started
  only after them. The counting tick now RETURNS as soon as the increment reaches the limit;
  `schedule()` runs the moment it returns and reads the fresh count, so the next beat waits the
  full five minutes and the ledger holds **exactly three attempts throughout the rest**. A
  still-armed-but-not-yet-known case (a fetch that hangs past its beat) counts on the same
  guard and rests the same way; a later success still resets the count and hurries the beat
  back to 60 s at its commit, unchanged. One line of behavior; nothing else moved.
- **Swap path (unchanged):** bumping the same `refresh` counter the roster's poke uses; the load
  effect refetches and `commitDraw` runs `carryBlocks` + `promoteOnUpdate` + `markLiving` — the
  accepted update-in-place machinery; rail/tab/slider/tick state preserved on the SAME elements.
- **Word:** `role="status"` line "updated just now" (existing `.hb-state` token, no animation →
  reduced-motion by construction), emitted ONLY by the commit path, leaves the DOM after 3 s.
- **Gates (unchanged):** arms only for `role === "home"`, `viewing === null`, `state.kind ===
  "drawn"`, a valid id, and a provider that HAS the REST door. One-shot/preview surfaces never arm.

Accepted behavior changes, disclosed: (1) round 1's — a REFETCH failure on an already-drawn board
keeps the board (first-load failure still renders nothing); (2) round 2's — the "updated just now"
word and the backoff/recovery clock now answer to the COMMIT rather than the ask (exactly what
finding 3 requires), and the round-1 door-miss unit test's expectation was updated to match;
(3) round 3's — a poll-armed swap's commit (and the promote tail it chains) may now LAND up to
one hide-cycle later than the bytes arrived, instead of committing unseen: that is the requested
fix itself, and it touches only sentinel-armed landings; (4) round 4's — none visible: the fix
only REMOVES traffic during an outage (the rest begins at the third known failure instead of
after a fourth try); what the reader sees is unchanged. The round-2 backoff unit test codified
the old off-by-one timing and was rewritten to the correct contract — a disclosed expectation
change on that test, exactly per comment 2373. No store, state-door, or identity
semantics changed anywhere; no Python product code, no model-facing word. `desktop/plugin.js`
rebuilt from source.

## How it was verified (all green on this frozen tree)

1. **Unit (RED first):** `web/src/host/BlockTag.refresh.test.tsx` — 22 tests: the 11 round-1 pins,
   the 6 round-2 cases (one rewritten, below), and the 5 round-3 cases. The round-4 fix is pinned
   by REWRITING the round-2 backoff test to the reviewer's exact contract (fake-timer timing
   ledger): three failed attempts (three asks, three board fetches), the tick that learns the
   THIRD failure asks nothing — the old test had codified a fourth ask there and the rewritten
   one reddened on the round-3 tree at `expected 4 to be 3` — total silence through the rest
   (asserted again deep inside it), one honest try at 300 s, the swap lands with the hint, and
   the healthy 60 s cadence returns (asks #5 and #6 at 60 s spacing, exactly one new board fetch
   since the rest). Disclosed: that rewritten test is the one expectation change, mandated by
   comment 2373. New levers: none — the existing door fakes already stage it.
2. **Full web suite:** vitest **1192/1192** (110 files; total unchanged — one test rewritten,
   none added), `tsc --noEmit` clean. Disclosure: the FIRST full run after the fix showed one
   failure whose NAME the truncated log did not capture; it never reproduced in the 21 subsequent
   full runs (including three under deliberate CPU load) and the refresh file passed all 7 of
   its isolated GREEN runs; the suite is reported as green with that one-off honestly flagged.
3. **Real Chrome** (`tests/test_open_board_refresh_chrome.py`, **3/3 pass** in 136.00 s on this
   tree, log `logs/chrome-refresh-r4.txt`): the REAL `dashboard/plugin_api.py` over a tmp store,
   the REAL renderer bundled from source, scripted `store.update()` mid-session with the page
   open; focus redraws in place (same `__boot`, expando-stamped rail node survives, one
   `/versions` ask + one board refetch, loopback-only); the 60 s beat redraws unprompted; an
   unchanged beat fetches NO board; a no-door page never arms.
4. **Bundle:** `npm run build` three times → byte-identical, sha256
   `09d9e809edc9bbd07a66dce5dd03d387baf33bc347cbba9a3467eab24b6518cf`; `BUNDLE_SHA256` pin and its
   rebuild-chain comment updated in the same build commit; the tree stays clean after rebuild.
   (The bundle diff from the round-3 bytes is exactly the one sentinel line: esbuild strips the
   prose comments.)
5. **Full Python suite:** **1656 passed / 0 failed / 0 errors / 2 skipped** in 218.4 s, exit 0
   (`logs/final-py.txt` + `final-py-junit.xml`) — includes the 3-test real-Chrome file, the
   updated bundle-pin test, and every accepted baseline pin. The round-1 disclosed pre-existing
   `test_export_chrome` `.crdownload` prefix-race flake did not recur.
6. **Live-marker inventory:** `python3 audit/inventory.py` re-run — all missing-marker lists EMPTY
   (`missing_live_registry_names/classes/rest_paths/python_routes = 0`): zero live markers missing,
   same as the base tree. (The script's exit 1 reflects the same 42 pre-existing `OUTCOME-MISMATCH`
   disposition-drift lines the round-3 freeze log carries — identical count, untouched by this
   work; the marker lists are the contract the card pins.)
7. **Before/after captures (genui_capture):** the SAME driver as rounds 1–3 (`capture_pair.py`,
   unmodified) on the round-4 bundle: ONE mounted real page, v1 → `store.update()` → focus → v2,
   no reopen. Two full passes produced byte-identical PNGs. The `before-v1` row is byte-identical
   to the round-1/2/3 freeze rows. The `after-v2-inplace` row CHANGED versus rounds 1–3 by exactly
   one pixel region — the live row's date cell, `2026-11-29` → `2026-11-30`: the capture ran at
   00:02 UTC (19:02 EST) and `store.update()` stamps the REAL wall clock, so the board's stored
   date legitimately rolled over. Everything else in the frame is bit-identical to the round-3
   witness (verified by pixel diff: masking the date cell leaves zero residual difference) —
   round 4 removed requests during an outage and changes nothing visible, disclosed:
   `before-v1.png  a0875a88523fcbb03b28bedadbc2e8fbde859a2b6221fa884e0e4ff799ce34d1`
   `after-v2-inplace.png  a92f4e02832fda7e8fb94d11efd515a8c56069fa874dbd4ec44176c34f00836c`
   Both frames vision-checked again this round: before = v1 board, no live row, no word; after =
   builder note on top, KPIs 12/3 → 14/1, live row `↻ v2 · 2026-11-30 · #b10c0001 · v1 ↩`,
   "updated just now" line present inside its 3 s — the same mounted board, updated in place.
   (Harness note: the external volume suffered transient blips during this session; two early
   capture attempts died at page boot with the volume unavailable and left a stale debug Chrome
   behind — killed. The freeze rows come from two clean, byte-equal passes after that.)

## Commits (base → HEAD)

- `5d297dc` living refresh: sentinel + failure-path narrowing + hint (RED-first suite included)
- `f98a557` tests(chrome): real-browser living refresh over the real door
- `433f069` build: desktop/plugin.js ×2 byte-identical + BUNDLE_SHA256 pin
- `411d0fd` docs(live,r8): round-1 OUTCOME + capture evidence
- `be2dcf4` living refresh(r2): cancellation, hidden-hold, whole-refresh accounting, ruling-(A) pin
- `1e5f550` build: desktop/plugin.js round-2 ×3 byte-identical + BUNDLE_SHA256 pin
- `d1a5bd5` docs(live,r9): round-2 OUTCOME + evidence
- `69df3e0` living refresh(r3): a poll-armed board answer that lands in the dark commits in the
  light (hold registry + heldDraw accounting + holdHiddenDoor promote tail; 5 RED-first cases)
- `43371b6` build: desktop/plugin.js round-3 ×2 byte-identical + BUNDLE_SHA256 pin
- `211ecc7` docs(live,r10): round-3 OUTCOME + evidence
- `3e973c8` living refresh(r4): the third known board-refetch failure starts the five-minute rest
  AT ONCE (one-line sentinel return + the round-2 timing test rewritten to the correct ledger)
- `ae94696` build: desktop/plugin.js round-4 ×3 byte-identical + BUNDLE_SHA256 pin
- (docs) this OUTCOME.md + evidence-r11 logs

## Decisions, costs, risks

- **Cheapest existing ask:** `/versions` (no block bytes) per open address per minute; the full
  envelope is fetched only when a swap actually lands. One open board ≈ one small GET/minute.
- **Two-stage hold:** a version answer learned in the dark is held before any fetch starts
  (round 2); bytes that were already traveling land held at the commit edge (round 3). Both
  apply on show without re-asking; both die honestly with a cancelled round trip.
- **Per-tag sentinel:** each mounted live view checks its own address; pointers never double-ask.
- **Commit-driven honesty:** the hint, the failure count, and the recovery cadence all answer to
  the drawing that reaches the screen. The cost: a swap's outcome is resolved at the next beat at
  the latest (a cycle gets one beat of grace), and the five-minute rest is measured from that
  KNOWING tick — which is exactly the contract comment 2373 pins ("the third failure immediately
  causes the next attempt to wait 5 minutes"). During a sustained board-fetch failure the probe
  lands on alternating beats (one try per full rest, never a fourth try inside one).
- **Backoff is per-board** and silent; a permanently-dead door costs one small ask per rest beat;
  a held (waiting-for-you) commit never counts against it.
- **Retention, never deletion** (ruling A): removed blocks' answers stay in the door; identity is
  the only key that moves them; a stranger at the slot never reads them (pinned behaviorally).
- **Promote-tail boundary:** the visibility wrapper covers the armed swap's promote chain (its
  read and its filing write). A coalesced EDIT-save whose timer happens to fire while the page
  is hidden is base behavior shared with the poke path (it predates this feature and is not
  sentinel traffic); unchanged, deliberately.
- Upstream offer: deferred per the card (fork first; no new model-facing words).
