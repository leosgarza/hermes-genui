# FORK-LEDGER — every hermes-genui piece we built

**As of 2026-11-29 16:15 EST** (re-checked after Leo's 16:05 GenUI install and gateway restart). Companion machine-readable file: `fork-ledger.json` (read by the Mission Control board).
Built by card `t_d0df6b76`; all claims verified against: kanban.db cards + reviewer verdicts, GitHub (`gh`), the live install on Leo's Mac (read-only), `LIVE-INVENTORY.md` on branch `feat/storyboard-live`, and the Dory record `Dory/Projects/hermes-genui/Documentation/`. Nothing was guessed — where something could not be read, it says **unknown**.

## The three numbers

| number | what it means |
|---|---|
| **21 / 23 on our fork** | the piece's code is on `leosgarza/hermes-genui` (main or a branch). Only the Dory docs gallery and the still-running open-board-refresh task are not. |
| **12 given to Sagar** | 9 merged into his `main` + 3 sitting open for his review (PR 81, 87, 88). |
| **9 not given yet** | local images, scatter/histogram, adaptive look, Library, tab badges, project rail, phases, docs, open-board refresh. |

Two previously offered pieces are in neither bucket: the **interactive table** offer (PR 73) was closed and a similar capability landed via contributor PR 77; the **full visual-judgment skill** offer (PR 53) was closed unmerged and remains unmerged. Narrower excerpts landed separately via PR 57 and PR 58. The full skill still needs a decision; the closed status does not mean it was accepted.

## Why "on our fork" was murky — and is now fixed

Several working features were installed straight into Leo's Hermes and lived only in the live folder. On 2026-11-27 the fork merged `local-full-stack` into `main` (commit 236db48): that branch is the committed mirror of the installed plugin, so **all 14 live-era enhancements are now on fork main**, marker-verified one by one. Five pieces that Leo's live bundle carries are *not* on main — the **portfolio pack**, **display pack**, **project rail**, **phase track** and **tab badges** exist on the feature branches (portfolio/display also sit upstream as open PRs 87/88); they entered the live build directly. That gap is listed under "what to do next".

## Ledger — every piece

| piece | plain words | works | reviewed | live on Leo | on our fork | given to Sagar | decision |
|---|---|---|---|---|---|---|---|
| Tiles readability | tile reasons on the card face, no hover | yes | passed | yes | main | **merged #12** | keep |
| BlockTag graceful-hide | broken board tags show nothing, no error box | yes | passed | yes | main | **merged #16** | keep |
| Local images | boards can show pictures Hermes made on this machine, provenance-gated | yes | passed | yes | main | not offered (their issues 11/50 closed via their own route) | keep |
| Provenance footer | every board says where its data came from and how fresh | yes | passed | yes | main | **merged #71** | keep |
| Expand / full-screen | one click, whole board fills the screen | yes | passed | yes | main | **merged #72** | keep |
| Interactive table | search a table, tick rows, send them to chat | yes | passed | yes | main | offered **#73 closed** → upstream shipped it via their #77 | keep |
| Chart drill-down | tap a drawn point → one detail dialog | yes | passed | yes | main | **open #81** (tap only) | keep |
| Scatter and histogram chart kinds | two additional ways to show relationships and distributions | yes | passed | yes | main | **not offered** in PR 81 | keep |
| Follow-up strip | suggested next questions under the board, one tap sends | yes | passed | yes | main | **merged #74** | keep |
| Export PNG/CSV/MD | save what you see, honestly versioned | yes | passed | yes | main | **merged #75** | keep |
| AI-adaptive look | the model sets density / palette / motion to fit the content | yes | passed | yes | main | not offered | keep |
| Library / pin shelf | pinned boards go to a real library, not chat soup | yes | passed | yes | main | offer prepared 11-25, **never posted** | keep |
| Living Boards | boards get addresses, update in place, keep history | yes | passed | yes | main | **merged #55** (the capstone) | keep |
| Placement lever | a block can be centered/left/right on purpose | yes | passed | yes | main | **merged #54** | keep |
| Full visual-judgment skill | answer first, decorate with a reason | yes | passed | yes | main | **#53 closed unmerged**; full skill not accepted | keep |
| Visual-judgment excerpts | verdict-first dashboard and block-guide advice | yes | passed | yes | main | **merged #57 + #58**; narrower than the skill | keep |
| Portfolio pack (10 chart kinds + cards/tasks/result/suggestions) | a whole portfolio in one block, 10 business chart kinds | yes | passed | yes | branches only | **open #87** | keep |
| Cards display pack | spans, shelves, stale marks, trend arrows, 3 columns | yes | passed | yes | branches only | **open #88** | keep |
| Tab badges | tabs show small counters without opening | yes | candidate-level only | yes (16:05) | branches only | not offered | keep |
| Project rail | up to 20 project views in a slim side rail — Mission Control's storyboard door | yes | passed | yes (16:05) | branches only | not offered | keep |
| Phase track | project steps as a path with "you are here" | yes | passed | yes (16:05) | branches only | not offered | keep |
| Consolidated docs gallery | 56 live-verified pictures of all 14 enhancements + 11 skills | yes | passed | yes (Dory) | **not on fork** | n/a (internal) | keep |
| Open-board live refresh | an already-open board redraws itself when its data changes | untested | none | no | **not yet (branch local, unpushed)** | not offered (also on Sagar's own roadmap) | waiting |

Card trail per piece is in `fork-ledger.json` (the `cards` field).

## What changed at 16:05: rail / phases / badges went live

Leo ran the install himself during the owner pause and restarted the gateway. The installed bundle `~/.hermes/desktop-plugins/hermes-genui/plugin.js` is sha256 `4a37b5a49da6…` — byte-identical to the `t_b70149fb` round-4 candidate, which the frozen `LIVE-INVENTORY.md` had already proven a superset of everything installed before it (0 missing markers in all five categories) plus rail, phases and badges. Markers re-verified in the installed file (`hb-rail` x2, `tab-badge` x3, `pareto` x24, `hb-card-shelf` x4). The installer card itself remains open — its round-4 review asked for rollback-safety changes that do not alter bundle bytes — so this ledger counts the three pieces as live. **22 of 23 ledger rows are live on Leo's system**; the only one that does not is open-board-refresh, which is mid-build right now.

## Also found (deliberately not counted as pieces)

- **Six blocks are Sagar's, not ours** — calendar, upnext, weather, briefing, tracker, prepared came into our feature branches via upstream merges; our main simply predates them (49 commits behind).
- **Re-anchor fix is host-side** (Hermes app, not the plugin) — built, reviewed, then parked per t_3c22d9dd ("re-anchor is host-side (Nous)"); its evidence is on fork main.
- **The storyboard consumer lane** (front-door board `3d728216`, 10-minute refresher, story numbers, compact-density push) lives in flywheel-cards / Mission Control repos, is running today, and is not a plugin piece.
- **The ask documents** in this folder (GENUI-DISPLAY-REQUESTS → #88, PORTFOLIO-CARDS-BLOCK → #87, STORYBOARD-BLOCKS-ASK → rail+phases, MC-TILE-FIT-ASK → self-fixed, VISION-AND-INTERFACE-GOAL) are the specs that drove the builds.

## Open actions this ledger surfaces

1. Merge (or deliberately decline) **PR 87 + PR 88** — meanwhile, our fork `main` should carry the portfolio/display pack code it already runs live today.
2. Decide **Library offer** and **adaptive-look offer**: prepared-but-unposted vs local-only.
3. **Now installed (16:05): offer rail + phases + tab badges upstream** per Leo's build-first-then-offer rule, and fold all five live-but-not-on-main pieces (portfolio, display, rail, phases, badges) into fork `main`.
4. Local images: choose between offering our provenance hook or adopting Sagar's own images route.
5. Update the **open-board-refresh** row the moment `t_69f43199` pushes `feat/open-board-refresh` (branch already cut locally at 6ec32e0) and passes review.
6. Optional: mirror the Dory docs gallery into fork `docs/`.

This ledger is recorded in our fork as **leosgarza/hermes-genui PR #1** (branch `docs/fork-ledger` → `main`), file set `fork-ledger/`.

## How to re-verify

`python3 ledger_check.py` (same folder) validates the JSON shape, checks every PR number and branch still exists on GitHub, re-checks the states the ledger claims, and recomputes the three counts. It must exit 0.