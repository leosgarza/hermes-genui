# OUTCOME — open boards refresh themselves (t_69f43199)

Branch `feat/open-board-refresh` on the fork (`origin`), base `feat/storyboard-live` @ `6ec32e0`.
Rigor: STANDARD (one independent review). Builder routing: `qwen3.8-flash/alibaba`.

## In plain words (for Leo)

Your Mission Control front-door board now keeps itself current **while you are looking at it**.
The scheduled builder rewrites the board every ten minutes; before this change, a board that was
already open on your screen never noticed. Now, an open board quietly re-checks its own version
about every minute — and the instant you click back into the window or switch to its tab — and if
the store holds a newer version, the board redraws **in place**: the same window, the same cards,
your picked rail pane, your slider settings and your checklist ticks all ride through untouched.
A small quiet line — "updated just now" — appears under the board for three seconds and fades out
of the DOM. Nothing else changes:

- If the version hasn't moved, the screen does nothing at all (no flicker, no re-render).
- If the page is hidden in another tab, it asks **nothing** — zero network traffic until it's back.
- If the machine is offline or the door doesn't answer, your board simply stays as it is, silently;
  after three misses the checking backs off to every five minutes and resumes the one-minute beat
  the moment the door answers again.
- Boards that aren't "addressed" (one-shot surfaces, previews — anything without the store door)
  behave byte-identically to before. They never learn this machinery exists.
- Nobody had to teach the model any new words: no new `show_blocks` fields, no catalog or prompt
  growth. This is renderer-only, on our fork, exactly per the decided shape. When we offer it
  upstream, the whole change is this file's technical section plus the patch.

## What was built (technical)

One seam: `web/src/host/BlockTag.tsx` — the live view of an addressed board gains a **sentinel**:

- **Trigger set:** a 60 s `setTimeout` chain while `document.visibilityState !== "hidden"`, plus an
  immediate check on `window` `focus` and on `visibilitychange`→visible. Hidden beats make no
  request at all; becoming visible asks once, immediately.
- **The ask:** `GET /blocks/{id}/versions` — the cheapest version word the store already answers
  (no new endpoint). The reader's `storedVersion()` rule mirrors the door exactly: the row flagged
  `current` (failing that, the first row — the door answers newest-first), and an **empty list
  means version 1** — the store's own rule that a never-updated board IS version 1.
- **Compare:** against `versionRef` — the version THIS drawing committed (`committedVersion`),
  null while an archived version is being viewed (a reach-back is never overwritten under the
  reader's eyes) or when the answer named no version.
- **Swap:** when the stored version is newer, the sentinel bumps the SAME `refresh` counter the
  roster's poke uses. The existing load effect refetches the envelope and `commitDraw` runs
  `carryBlocks(drawn.current, blocks)` + `promoteOnUpdate` + `markLiving` — the accepted
  update-in-place machinery: same mounted subtree, carried-id state door, rail/tab/slider/tick
  state preserved for blocks that still exist; a removed block leaves honestly.
- **Quiet:** an unchanged answer sets no state → no re-render (pinned by a render-count ledger in
  the unit suite and by a zero-refetch ledger assertion in real Chrome).
- **Failure:** a door that rejects or answers no version counts a miss; three consecutive misses
  switch the beat to 300 s; the first success resets it to 60 s. A swap whose board refetch dies
  keeps showing the current board (a bounded stale-swap guard retries the ask on the next beat).
- **Word:** after a swap that actually moved bytes, a `role="status"` line "updated just now"
  (existing `.hb-state` token, no animation → reduced-motion by construction) leaves the DOM
  after 3 s. It never renders otherwise.
- **Gates:** the sentinel arms only for `role === "home"`, `viewing === null`, `state.kind ===
  "drawn"`, a valid id, and a provider that HAS the REST door. One-shot/preview surfaces
  (`actions.rest` absent — the documented shape in `host/actions.ts`) never arm.

One accepted-behavior change, disclosed: the load effect's failure path now distinguishes FIRST
load from REFETCH. A board that has never drawn still renders nothing on failure (byte-identical
old behavior, existing pins pass). A board ALREADY drawn whose refetch fails (poke or poll) keeps
showing the current board silently — the card's no-flicker rule; before this lane, a failed
re-fetch blanked it.

No Python, no store, no model-facing word changed. `desktop/plugin.js` rebuilt from source.

## How it was verified (all green on the frozen tree)

1. **Unit (RED first):** `web/src/host/BlockTag.refresh.test.tsx` — 11 new tests, each observed
   failing against the base before the sentinel existed, covering every card requirement: bump
   redraws within one interval; focus redraws immediately; hidden → zero requests then visible →
   immediate; unchanged → asks but adds NO board render; rail pane + slider + checklist tick
   survive the poll swap on the SAME elements (DOM-identity asserts); removed block dropped
   honestly; 3 misses → silent keep → 5-min rest → recovery to 60 s; dead refetch keeps the board;
   no-door surface = one load, zero asks; pointer adds no second check; hint shows ~3 s.
2. **Full web suite:** vitest **1181/1181** (109+1 files; baseline was 1170), `tsc --noEmit` clean.
3. **Real Chrome** (`tests/test_open_board_refresh_chrome.py`, 3 tests, all pass): the REAL
   `dashboard/plugin_api.py` served in-process over a tmp store; the REAL renderer bundled from
   source; a scripted **`store.update()` mid-session** with the page open. Focus → redraw, same
   `__boot` (no reload), reader's rail P2 still lit on the SAME DOM node (expando survives),
   live row says v2, ledger shows exactly one `/versions` ask + one board refetch, loopback-only.
   The 60 s beat redraws with NO prompting at all; a further unchanged beat asks `/versions` once
   and fetches NO board. A no-door page never asks anything even after a store update + focus.
4. **Bundle:** `npm run build` twice → byte-identical, sha256
   `2b0cf7707b677df784045021ae355787fa0c62d17f2dd4a9a808ddff6c346e6a`; `BUNDLE_SHA256` pin and its
   rebuild-chain comment updated in the same build commit; a third rebuild on the frozen tree
   leaves `git status` clean.
5. **Full Python suite:** 1656 tests, 0 failures, 0 errors, 2 skips, 229 s
   (`final-py-junit.xml`; exit 0 in a second plain run too) — includes the new 3-test real-Chrome
   file and the updated bundle-pin test. The pre-existing `test_export_chrome` `.crdownload`
   prefix-race flake (seen once on the UNTOUCHED baseline tree, green standalone ×2 and green in
   both full runs) is disclosed in `evidence-r8/capture-log.txt`, not fixed here.
6. **Live-marker inventory:** `python3 audit/inventory.py` re-run on the frozen tree — all five
   missing-marker lists EMPTY (registrations, registry names, `hb-*` classes, bundle REST
   literals, plugin_api doors): **zero live markers missing**, same as the base tree's run.
7. **Before/after captures (genui_capture):** `capture_pair.py` drives ONE mounted real page over
   the real door: frame 1 = the board at v1; then `store.update()` + focus, NO reopen; frame 2 =
   the same mounted page's DOM extracted byte-verbatim (new note line, KPIs 12/3 → 14/1, live row
   `↻ v2 · #b10c0001 · v1 ↩`, and the "updated just now" line). `genui_capture.render()` is
   imported UNMODIFIED from the skill tool; host CSS (`blockTag.css`, `checklist.css`) is spliced
   at shipped relative order because the tool's fixed CSS list predates host chrome; HB_CHROME
   points the tool at a `--force-prefers-reduced-motion` wrapper (harness, not product). Two full
   passes produced byte-identical PNGs:
   `before-v1.png  a0875a88523fcbb03b28bedadbc2e8fbde859a2b6221fa884e0e4ff799ce34d1`
   `after-v2-inplace.png  bc03392b4b83d1c7699b4987748fc97f77f323fc4758efc22848f2595715c2e4`
   Both frames vision-checked: readable, no blank/black artifacts.

## Commits (base → HEAD)

- `5d297dc` living refresh: sentinel + failure-path narrowing + hint (RED-first suite included)
- `f98a557` tests(chrome): real-browser living refresh over the real door
- `433f069` build: desktop/plugin.js ×2 byte-identical + BUNDLE_SHA256 pin
- (docs) OUTCOME.md + evidence-r8 capture log

## Decisions, costs, risks

- **Cheapest existing ask:** `/versions` (no block bytes) per open address per minute; the full
  envelope is fetched only when a swap actually lands. One open board ≈ one small GET/minute.
- **Per-tag sentinel:** each mounted live view checks its own address; pointers (later tags of the
  same address) never double-ask (pinned). A transcript with MANY open boards multiplies the
  one-per-minute asks per board — accepted cost of the decided shape; upstream can centralize.
- **Hint shipped** (the optional bullet): static `.hb-state` line, zero CSS delta, zero animation,
  renders only after a real swap — low risk, high legibility for "did it just move?".
- **Backoff is per-board** and silent; a permanently-dead door costs one small ask per beat.
- Upstream offer: deferred per the card (fork first; Sagar's convention respected — no new words).
