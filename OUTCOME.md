# OUTCOME — open boards refresh themselves (t_69f43199, round 5 — final round)

Branch `feat/open-board-refresh` on the fork (`origin`), base `feat/storyboard-live` @ `6ec32e0`.
Rigor: STANDARD (one independent review; this is the round-5 correction freeze — the parent's
final authorized round, design prescribed in comment 2396).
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
- If the page is hidden in another tab, it asks **nothing**. A refresh that legitimately started
  while you were watching but whose bytes came home after you switched away **waits for you**:
  nothing redraws and no follow-up question fires in the dark; the update lands the moment you
  come back, without asking the door again.
- If a close-and-reopen or a switch to another board happens mid-answer, the late answer is
  thrown away: it can no longer keep asking in the background or paste an old board's news onto
  whatever you opened next. The refresh is late, never lost.
- If the machine is offline — whether the version-check fails or the new board itself fails to
  load — your board simply stays as it is, silently. After three such failed refreshes the
  checking goes **completely quiet for five full minutes measured from the third failure
  itself** (round 5): not one request leaves the page during that rest — **not even when you
  click into the window or switch to the tab**, which is what this round fixes — and exactly one
  honest retry fires the instant the five minutes are up. When a refresh genuinely succeeds, the
  one-minute beat and the click-in immediacy come back at once. A second outage earns a fresh
  five-minute rest from its own third failure. An update that is merely waiting for you to come
  back is **not** counted as a failure.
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
Round 1 shipped the mechanism; round 2 closed comment 2348's four findings; round 3 closed comment
2355's board-fetch race; round 4 closed comment 2373's backoff off-by-one; round 5 closes comment
2393's two timing defects exactly per the parent's prescribed design of comment 2396:

- **Trigger set (unchanged):** a 60 s `setTimeout` chain while `document.visibilityState !==
  "hidden"`, plus an immediate check on `window` `focus` and on `visibilitychange`→visible.
- **The ask (unchanged):** `GET /blocks/{id}/versions` — the cheapest version word the store
  already answers; `storedVersion()` mirrors the door (current row, else first row, empty list =
  version 1 by the store's own rule).
- **Round 2 (still intact):** cancellation generation (a late answer dies with its view); the
  visibility guard AFTER the `/versions` await (an answer learned while hidden is HELD and its
  swap applied on show without re-ask); whole-refresh accounting resolved by the COMMIT; the
  ruling-(A) retention pins.
- **Round 3 (still intact):** the per-round-trip hold registry — a poll-armed board answer that
  lands while the page hides is HELD at the commit edge (its promote's door work and every newly
  mounted block's state read cannot start in the dark) and applied from the bytes in hand on the
  next showing; `heldDraw` keeps a held commit out of the failure accounting; the promote's async
  tail walks the renderer-local `holdHiddenDoor`. Poke, first-draw and reach-back commits never
  see the gate — accepted behavior byte-for-byte.
- **Round 5 — the rest is a DEADLINE from the third failure's own instant (comment 2393):**
  - *Event-time counting.* A poll-armed board fetch that **rejects** (the load's `.catch`) or
    **answers with nothing drawable** (the empty-`blocks` branch of the load's `.then`) is the
    complete failed refresh, KNOWN the moment it lands: the load callback itself clears the armed
    swap and calls the new `notePollMiss()` helper — the failure count moves to the event, not to
    a later beat. The sentinel's stale-swap branch keeps the same helper as the safety net for a
    fetch that HANGS past its beat (nothing else changed on that path), and the door-says-nothing
    ask counts through it too.
  - *One gate, no separate path.* The third consecutive miss sets `pollRest = Date.now() + 5 min`
    (a per-board ref, 0 = none). `check()` returns immediately — before any ask, any swap, any
    held-apply — while `Date.now() < pollRest`. The 60 s timer, `focus`, and `visibilitychange`→
    visible all flow through that same `check()`, so no event, however eager, can wake the beat
    early. This closes the reviewer's reproduced focus-bypass (a fourth ask one minute into the
    promised silence).
  - *The wake-up aligns to the deadline.* `schedule()` no longer picks a coarse 5-minute interval
    from the failure count; while resting it sleeps exactly `pollRest − Date.now()`, so the first
    tick at/after the deadline makes ONE honest recovery request — at t₀+300 s, never a minute
    late (round 4's restart rode the next coarse beat at ≈ t₀+360 s). An awake beat keeps its
    ordinary 60 s cadence.
  - *The commit owns the word.* A landed refresh clears the streak AND the deadline and hurries
    the cadence back — recovery is owed to the success, not to the clock. A new witness `lastArmed`
    (set at every arm, cleared only by a landing commit or a fresh arm/re-address) keeps a swap
    whose bytes arrive while the beat is mid-timeout-count from losing its credit: the commit that
    names the armed version still resets, still says "updated just now", still restores the beat.
    A second outage after a recovery earns a fresh deadline from its own third rejection.
- **Swap path (unchanged):** bumping the same `refresh` counter the roster's poke uses; the load
  effect refetches and `commitDraw` runs `carryBlocks` + `promoteOnUpdate` + `markLiving` — the
  accepted update-in-place machinery; rail/tab/slider/tick state preserved on the SAME elements.
- **Word:** `role="status"` line "updated just now" (existing `.hb-state` token, no animation →
  reduced-motion by construction), emitted ONLY by the commit path, leaves the DOM after 3 s.
- **Gates (unchanged):** arms only for `role === "home"`, `viewing === null`, `state.kind ===
  "drawn"`, a valid id, and a provider that HAS the REST door. One-shot/preview surfaces never arm.

Accepted behavior changes, disclosed: (1) round 1's — a REFETCH failure on an already-drawn board
keeps the board (first-load failure still renders nothing); (2) round 2's — the "updated just now"
word and the backoff/recovery clock answer to the COMMIT rather than the ask, and the round-1
door-miss unit test's expectation was updated to match; (3) round 3's — a poll-armed swap's commit
(and the promote tail it chains) may LAND up to one hide-cycle later than the bytes arrived,
instead of committing unseen; (4) round 4's — none visible (traffic removed during an outage);
(5) round 5's — the five-minute rest now begins at the third rejection's OWN instant and the
recovery ask fires exactly at t₀+300 s instead of riding the next coarse beat, and focus/show
events no longer pierce the rest: what the reader SEES during an outage is unchanged (a silent,
kept board), and the only ledger difference is fewer late retries. The round-4 backoff unit test
codified the counting-tick timing (the defect comment 2393 reports) and was REWRITTEN to the
prescribed deadline contract — the mandated expectation change, disclosed — plus two new round-5
tests (the empty-answer variant and the second-outage case). No store, state-door, or identity
semantics changed anywhere; no Python product code, no model-facing word. `desktop/plugin.js`
rebuilt from source.

## How it was verified (all green on this frozen tree)

1. **Unit (RED first):** `web/src/host/BlockTag.refresh.test.tsx` — 24 tests: the 11 round-1 pins,
   the 6 round-2 cases (the backoff one rewritten, below), the 5 round-3 cases, and 2 NEW round-5
   cases. Against `7b6a0d8` (the round-4 freeze) the rewritten headline test reddened at exactly
   `expected 4 to be 3` — a focus dispatched inside the promised silence asked a fourth time, the
   reviewer's reproduced symptom — and both new tests reddened at `expected 3 to be 4` — no
   recovery ask by t₀+300 s (finding 1: the restart rode ≈ t₀+360 s). GREEN, the fake-timer
   ledgers pin: three failed attempts, then ZERO requests — focus and hide/show dispatched inside
   the rest add nothing — silence re-asserted at exactly t₀+299.999 s, ONE honest recovery ask at
   EXACTLY t₀+300 s (an ask-time ledger `askTimes` on the door fake measures the deadline to the
   virtual millisecond), the swap lands with the hint, focus asks immediately again after (normal
   behavior restored), the 60 s cadence holds beat after beat; the empty-board-answer variant
   rests identically (counted at its landing, not at a beat); and a SECOND outage earns a fresh
   five-minute rest measured from its own third rejection. Disclosed: the rewritten r4 test is the
   one mandated expectation change; the new `askTimes` field is test-side fixture only.
2. **Full web suite:** vitest **1194/1194** (110 files; round-4 baseline 1192 + the 2 new cases),
   `tsc --noEmit` clean.
3. **Real Chrome** (`tests/test_open_board_refresh_chrome.py`, **3/3 pass** in 136.48 s on this
   tree, log `logs/chrome-refresh-r5.txt`): the REAL `dashboard/plugin_api.py` over a tmp store,
   the REAL renderer bundled from source, scripted `store.update()` mid-session with the page
   open; focus redraws in place (same `__boot`, expando-stamped rail node survives, one
   `/versions` ask + one board refetch, loopback-only); the 60 s beat redraws unprompted; an
   unchanged beat fetches NO board; a no-door page never arms.
4. **Bundle:** `npm run build` three times → byte-identical, sha256
   `3f772b6fbbe020dd57e88d162815af6ece037170f0643b20e7a4159745955bc0`; a fourth rebuild leaves the
   committed tree clean; `BUNDLE_SHA256` pin and its rebuild-chain comment updated in the same
   build commit. (esbuild strips the prose comments: the bundle moves only with the sentinel's
   actual lines.)
5. **Full Python suite:** **1656 passed / 0 failed / 0 errors / 2 skipped** in 228.1 s, exit 0
   (`logs/final-py.txt` + `final-py-junit.xml`) — includes the 3-test real-Chrome file, the
   updated bundle-pin test, and every accepted baseline pin. The round-1 disclosed pre-existing
   `test_export_chrome` `.crdownload` prefix-race flake did not recur in any run this round.
6. **Live-marker inventory:** `python3 audit/inventory.py` re-run — all missing-marker lists EMPTY
   (`missing_live_registry_names/classes/rest_paths/python_routes = 0`): zero live markers missing,
   same as the base tree. The unclassified/disposition-drift line SET is byte-identical to round
   4's (56 pre-existing rows, set-equality verified against the r4 summary.json) — untouched by
   this work; the marker lists are the contract the card pins.
7. **Before/after captures (genui_capture):** the SAME driver as rounds 1–4 (`capture_pair.py`,
   unmodified) on the round-5 bundle: ONE mounted real page, v1 → `store.update()` → focus → v2,
   no reopen. Two full passes produced byte-identical PNGs, and both rows are byte-identical to
   the ROUND-4 freeze rows — `before-v1` also equals rounds 1–4 and `after-v2-inplace` equals
   round 4 (rounds 1–3 differ from it only by the live row's UTC date cell, the rollover disclosed
   in round 4: both captures fall on 2026-11-30 UTC). Disclosed as the intended WHEN-not-WHAT
   witness: round 5 changes request TIMING during outages and nothing visible:
   `before-v1.png  a0875a88523fcbb03b28bedadbc2e8fbde859a2b6221fa884e0e4ff799ce34d1`
   `after-v2-inplace.png  a92f4e02832fda7e8fb94d11efd515a8c56069fa874dbd4ec44176c34f00836c`
   Both frames vision-checked again this round: before = v1 board, no live row, no word; after =
   builder note on top, KPIs 12/3 → 14/1, live row `↻ v2 · 2026-11-30 · #b10c0001 · v1 ↩`,
   "updated just now" line present inside its 3 s — the same mounted board, updated in place.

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
- `7b6a0d8` docs(live,r11): round-4 OUTCOME + evidence
- `939af0f` living refresh(r5): the rest is a DEADLINE from the third rejection itself —
  event-time counting in the load callback, one gate shared by every door into check(), the
  aligned wake-up, the lastArmed commit witness (headline test rewritten + 2 new RED-first cases)
- `4db0109` build: desktop/plugin.js round-5 ×3 byte-identical + BUNDLE_SHA256 pin
- (docs) this OUTCOME.md + evidence-r12 logs

## Decisions, costs, risks

- **Cheapest existing ask:** `/versions` (no block bytes) per open address per minute; the full
  envelope is fetched only when a swap actually lands. One open board ≈ one small GET/minute.
- **Two-stage hold:** a version answer learned in the dark is held before any fetch starts
  (round 2); bytes that were already traveling land held at the commit edge (round 3). Both
  apply on show without re-asking; both die honestly with a cancelled round trip.
- **Per-tag sentinel:** each mounted live view checks its own address; pointers never double-ask.
- **Commit-driven honesty, event-known failures:** the hint and the reset answer to the drawing
  that reaches the screen; a failed whole refresh is counted the instant its fetch dies or says
  nothing (round 5) — the two moments are different by nature and each is now measured where it
  is known. The cost of the late-landing case: a beat may count a swap as missed while its bytes
  are mid-render (the accepted POLL-window timeout), and the landing commit then CLEARS that count
  and says the word anyway — the streak never over-counts past one beat of grace, and a success
  is never silently swallowed (the `lastArmed` witness).
- **Backoff is per-board** and silent; a permanently-dead door costs one small ask per rest;
  a held (waiting-for-you) commit never counts against it; focus/show events cannot pierce the
  rest, and the wake-up is the deadline itself — no drift, no coarse-beat rounding.
- **Retention, never deletion** (ruling A): removed blocks' answers stay in the door; identity is
  the only key that moves them; a stranger at the slot never reads them (pinned behaviorally).
- **Promote-tail boundary:** the visibility wrapper covers the armed swap's promote chain (its
  read and its filing write). A coalesced EDIT-save whose timer happens to fire while the page
  is hidden is base behavior shared with the poke path (it predates this feature and is not
  sentinel traffic); unchanged, deliberately.
- Upstream offer: deferred per the card (fork first; no new model-facing words).
