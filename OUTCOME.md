# OUTCOME — open boards refresh themselves (t_69f43199, round 2)

Branch `feat/open-board-refresh` on the fork (`origin`), base `feat/storyboard-live` @ `6ec32e0`.
Rigor: STANDARD (one independent review; this is the round-2 correction freeze).
Builder routing: `qwen3.8-flash/alibaba`.

## In plain words (for Leo)

Your Mission Control front-door board now keeps itself current **while you are looking at it**.
The scheduled builder rewrites the board every ten minutes; before this change, a board that was
already open on your screen never noticed. Now, an open board quietly re-checks its own version
about every minute — and the instant you click back into the window or switch to its tab — and if
the store holds a newer version, the board redraws **in place**: the same window, the same cards,
your picked rail pane, your slider settings and your checklist ticks all ride through untouched.
A small quiet line — "updated just now" — appears under the board for three seconds, and this
round it can only appear when new content **actually reached your screen** — never when an update
merely seemed likely. Nothing else changes:

- If the version hasn't moved, the screen does nothing at all (no flicker, no re-render).
- If the page is hidden in another tab, it asks **nothing** — and if an answer was already on its
  way when you switched away, the board waits for you: nothing is fetched or redrawn in the dark,
  and the held update lands the moment the tab is visible again.
- If a close-and-reopen or a switch to another board happens mid-answer, the late answer is
  thrown away: it can no longer keep asking in the background or paste an old board's news onto
  whatever you opened next.
- If the machine is offline — whether the version-check fails or the new board itself fails to
  load — your board simply stays as it is, silently; after three such failed refreshes the
  checking backs off to every five minutes and resumes the one-minute beat the moment a refresh
  genuinely succeeds.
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
Round 1 shipped the mechanism; round 2 closed the four review findings (comment 2348) inside it:

- **Trigger set (unchanged):** a 60 s `setTimeout` chain while `document.visibilityState !==
  "hidden"`, plus an immediate check on `window` `focus` and on `visibilitychange`→visible.
- **The ask (unchanged):** `GET /blocks/{id}/versions` — the cheapest version word the store
  already answers; `storedVersion()` mirrors the door (current row, else first row, empty list =
  version 1 by the store's own rule).
- **Finding 1 — cancellation:** the sentinel closure owns a `cancelled` flag; cleanup sets it, and
  every path after an await (`schedule`, the state updates, the swap) checks it before touching
  anything. An answer that lands after unmount, after the tag re-addresses, or after the reader
  steps back into an archived version can no longer ask, swap, announce, or re-arm the chain.
- **Finding 2 — hidden over the wire:** the visibility check moved AFTER the `/versions` await.
  A newer answer learned while hidden is HELD (`deferred`); no `setRefresh`, hence no board fetch
  and no state-door traffic, until the page is visible again — where the held swap is applied
  immediately without even re-asking (the answer is already known).
- **Finding 3 — whole-refresh accounting:** a swap is armed (`swapArmed`) and is only resolved by
  the COMMIT path: `commitDraw` in the load effect, the exact instant a drawing names the armed
  version, resets the failure count, says the quiet word (`setHintAt`), and hurries a resting beat
  back onto the 60 s cadence (`pollBeat.hurry()`). A door that says nothing counts at once; a
  board fetch that dies counts when the next beat finds the armed cycle uncommitted (never
  double-asked while on the wire). Three failed whole refreshes → 300 s rest; recovery is owed to
  the success, not to the clock. The hint can no longer announce a swap that did not land.
- **Finding 4 + parent ruling (A) — removal semantics:** no state-door or identity changes (the
  ruling). The behavior is pinned with real assertions: a removed block leaves the active board
  and its DOM; every answer the board filed remains in the door (retention, never deletion); a
  DIFFERENT block (different identity) at the SAME position draws with NO inheritance of the
  removed block's answer; a same-identity reintroduction restores its own old answer — intended,
  per the ruling.
- **Swap path (unchanged):** bumping the same `refresh` counter the roster's poke uses; the load
  effect refetches and `commitDraw` runs `carryBlocks` + `promoteOnUpdate` + `markLiving` — the
  accepted update-in-place machinery; rail/tab/slider/tick state preserved on the SAME elements.
- **Word:** `role="status"` line "updated just now" (existing `.hb-state` token, no animation →
  reduced-motion by construction), now emitted ONLY by the commit path, leaves the DOM after 3 s.
- **Gates (unchanged):** arms only for `role === "home"`, `viewing === null`, `state.kind ===
  "drawn"`, a valid id, and a provider that HAS the REST door. One-shot/preview surfaces never arm.

Accepted behavior changes, disclosed: (1) round 1's — a REFETCH failure on an already-drawn board
keeps the board (first-load failure still renders nothing); (2) round 2's — the "updated just now"
word and the backoff/recovery clock now answer to the COMMIT rather than the ask (exactly what
finding 3 requires), and the round-1 door-miss unit test's expectation was updated to match
(recovery beat rides the commit; see the test's in-file note). One test-fake fidelity fix (not
product): `bumpAt` now mirrors `store.update`'s archival exactly (the superseded version —
including the original v1 — is kept whole), which the reach-back race test needs.

No Python product code, no store, no model-facing word changed. `desktop/plugin.js` rebuilt from source.

## How it was verified (all green on this frozen tree)

1. **Unit (RED first):** `web/src/host/BlockTag.refresh.test.tsx` — 17 tests: the 11 round-1 pins
   (with the one disclosed expectation update) + 6 round-2 cases, each observed failing against
   the round-1 tree for exactly its finding's reason (leaked asks after unmount; stale swap/word
   after re-address; board fetch fired while hidden; false hint + never-backing-off failed
   refetches; stale answer refetching over an archived reach-back) plus the ruling-(A) pin
   (removed block's answer retained in the door; different replacement block never inherits;
   same-identity return restores by identity).
2. **Full web suite:** vitest **1187/1187** (110 files; baseline 1170), `tsc --noEmit` clean.
3. **Real Chrome** (`tests/test_open_board_refresh_chrome.py`, **3/3 pass** on the round-2 tree,
   log `logs/chrome-refresh-r2.txt`): the REAL `dashboard/plugin_api.py` over a tmp store, the
   REAL renderer bundled from source, scripted `store.update()` mid-session with the page open;
   focus redraws in place (same `__boot`, expando-stamped rail node survives, one `/versions` ask
   + one board refetch, loopback-only); the 60 s beat redraws unprompted; an unchanged beat fetches
   NO board; a no-door page never arms.
4. **Bundle:** `npm run build` three times → byte-identical, sha256
   `09ffe48a9ec30915c838273c5e9d3634f19402ed687b18b8745b6b20f00a30f0`; `BUNDLE_SHA256` pin and its
   rebuild-chain comment updated in the same build commit; the tree stays clean after rebuild.
5. **Full Python suite:** **1656 passed / 0 failed / 0 errors / 2 skipped** in 230.7 s, exit 0
   (`logs/final-py.txt` + `final-py-junit.xml`) — includes the 3-test real-Chrome file, the
   updated bundle-pin test, and every accepted baseline pin. This run overlapped the capture
   passes on the same machine and still came through clean; the round-1 disclosed pre-existing
   `test_export_chrome` `.crdownload` prefix-race flake did not recur.
6. **Live-marker inventory:** `python3 audit/inventory.py` re-run — all missing-marker lists EMPTY
   (`missing_live_registry_names/classes/rest_paths/python_routes = 0`): zero live markers missing,
   same as the base tree (`evidence-r9/inventory-summary-r2.json`).
7. **Before/after captures (genui_capture):** the SAME driver as round 1 (`capture_pair.py`,
   unmodified) on the round-2 bundle: ONE mounted real page, v1 → `store.update()` → focus → v2,
   no reopen. Two full passes produced byte-identical PNGs, and the pair is byte-identical to the
   round-1 freeze — the visible product of round 2 is exactly "nothing moved that shouldn't":
   `before-v1.png  a0875a88523fcbb03b28bedadbc2e8fbde859a2b6221fa884e0e4ff799ce34d1`
   `after-v2-inplace.png  bc03392b4b83d1c7699b4987748fc97f77f323fc4758efc22848f2595715c2e4`
   Both frames vision-checked again on this round: before = v1 board, no live row, no word; after
   = builder note on top, KPIs 12/3 → 14/1, live row `↻ v2 · #b10c0001 · v1 ↩`, "updated just now"
   line present inside its 3 s — the same mounted board, updated in place.

## Commits (base → HEAD)

- `5d297dc` living refresh: sentinel + failure-path narrowing + hint (RED-first suite included)
- `f98a557` tests(chrome): real-browser living refresh over the real door
- `433f069` build: desktop/plugin.js ×2 byte-identical + BUNDLE_SHA256 pin
- `411d0fd` docs(live,r8): round-1 OUTCOME + capture evidence
- `be2dcf4` living refresh(r2): cancellation, hidden-hold, whole-refresh accounting, ruling-(A) pin
- `1e5f550` build: desktop/plugin.js round-2 ×3 byte-identical + BUNDLE_SHA256 pin
- (docs) this OUTCOME.md + evidence-r9 logs

## Decisions, costs, risks

- **Cheapest existing ask:** `/versions` (no block bytes) per open address per minute; the full
  envelope is fetched only when a swap actually lands. One open board ≈ one small GET/minute.
- **Per-tag sentinel:** each mounted live view checks its own address; pointers never double-ask.
- **Commit-driven honesty:** the hint, the failure count, and the recovery cadence all answer to
  the drawing that reaches the screen. The cost: a swap's outcome is resolved at the next beat at
  the latest (a cycle gets one beat of grace); in a live browser the commit resolves it in ms.
- **Backoff is per-board** and silent; a permanently-dead door costs one small ask per beat.
- **Retention, never deletion** (ruling A): removed blocks' answers stay in the door; identity is
  the only key that moves them; a stranger at the slot never reads them (pinned behaviorally).
- Upstream offer: deferred per the card (fork first; no new model-facing words).
