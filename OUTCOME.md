# OUTCOME — the live-safe GenUI install package (plain language first)

## What this is, for Leo

You can install this and **nothing you use today disappears**. The fork's newest
branch had quietly dropped several things your current plugin does: the Library
(pins, saved boards, the shelf that stands in a brand-new chat), the words that
make a board comfortable/compact or bright/dark or still/animated, drawings from
`image_generate` read straight off disk, the click-a-datum chart detail dialog,
the tick-and-filter tables, and a few older boards' shapes (plain histograms,
scatter over labels). This package puts all of those back **and** keeps the two
new things you asked for: the rail of many panes and the phases path block.

The review round (Terra, 2026-11-29) asked for three things, and all three are
closed here rather than argued around:
1. **No exceptions left.** The two class names the branch had replaced by newer
   designs (`hb-bare`, the tile scrim) were re-checked against this card's own
   rule — live wins unless the difference *is* the rail/phases change, and
   neither of these was. Both are now genuinely back: every block again sits in
   its one stable placement root (placement flips are class changes, never
   remounts — exactly how your installed boards behave today), and photo tiles
   carry the installed full-bleed fade again, on top of the newer caption
   darkening. Two more live sentences that had vanished from the model's
   guidance (plain-board discipline; the compare-recipe's bar-chart rule) are
   restored verbatim too.
2. **The installer is honest before it is dangerous.** It now validates the
   entire staged package *before writing anything*, claims its backup folder
   atomically (two installs in the same second cannot collide or nest), verifies
   the backup against your live files *before touching them*, remembers which
   folders existed so a rollback restores a missing folder to *absence*, and
   writes the Desktop sync stamp in the exact unit and from the exact file the
   installed Hermes host compares against — proven by running the host's own
   verbatim comparison code against a fake install (a fake install no longer
   makes the host republish; the old stamp did).
3. **The inventory is complete and reproducible.** `audit/inventory.py`
   regenerates every table from the live dir + git; `audit/out/` carries the
   full per-file comparison (all 329 live files), the complete block-name /
   registration / REST / `hb-*`-class enumerations for live, the fork tip and
   the candidate, and a machine-checked close-out: **zero live markers missing
   in every category, zero files unclassified.**

It was proven in four ways, all on this machine:
- every feature marker the installed bundle has is in the candidate bundle —
  none missing, no supersession exceptions (tables in `audit/out/`);
- your real old boards, copied untouched from your live store, pass the real
  validator and draw in a real Chrome (PNGs in this freeze: `evidence-r5/`);
- the Library shelf draws, opens, and the new chat costs the door nothing until
  it is opened — the same real-Chrome witnesses the accepted lane ran;
- the whole test suite — web, Python, ruff — runs green, the bundle rebuilds
  byte-identical every time, and the marker audit re-runs against the final
  bytes with the exit-0 close-out above.

**Nothing was installed.** `~/.hermes/plugins/hermes-genui` and
`~/.hermes/desktop-plugins/hermes-genui` were only read. The freeze includes a
staged copy (`install/STAGE`), an `install.sh` that backs both live dirs up first
and verifies every hash, and a `rollback.sh` that restores the newest backup
byte-exactly. Both scripts were rehearsed (`install/tests/rehearsal.sh`, cases
A–Q all PASS) against a fake `$HOME` holding copies of your live dirs: install
verified; rollback byte-exact against pristine; absence restored where a folder
had not existed; tampered STAGE refuses with **zero writes** (both live trees
unchanged, no backup dir even claimed); corrupt or record-less backups refuse
before touching anything; a rollback after ANY post-install user change (file
added, modified, removed or type-changed in either tree) refuses BEFORE any
change, names and classifies every drifted path, and leaves every user byte —
and both trees, and the backup — exactly where they were (moving the listed
files aside lets the same rollback then restore byte-exact); and the installed
host's own freshness logic accepts
the stamp. The parent runs the install; you do the gateway restart and ⌘R.

## Branch and provenance

- Branch `feat/storyboard-live`, from `a0d7f39` (accepted rail + phases tip).
- Round-3 installer commits: `7795c17` (ownership-aware rollback + recorded
  post-install state, rehearsal cases H–Q) and `2e3a267` (the desktop-half
  stamp pinned bit-for-bit to node's exact `statSync().mtimeMs` formula).
  Bundle, STAGE and MANIFEST are unchanged from the round-2 freeze.
- Final bundle: `desktop/plugin.js` sha256
  `4a37b5a49da695b189012c857ea03df20ebec1a5bf964ffe3a057598eca14824`,
  built twice, byte-identical (`npm run build` in `web/`, esbuild, no minify).
  It replaces the round-1 freeze bytes `1ed18317…f7eb` (the difference is
  precisely the hb-bare / hb-tile-shade port) and the earlier `1e37a198…`.
- The installed bundle it must not lose: `c70e903d9978b21c…` (both live dirs,
  read-only).
- Reproducible commands (web suite, Python suite, ruff, audit, rehearsal):
  `LIVE-INVENTORY.md` §6. The Python line now includes `--with uvicorn`, which
  the library Chrome suites import — the CI workflow and CONTRIBUTING carried
  the deficient line and were fixed in this round.

## What was ported (each its own commit; live won everywhere the card required it)

1. **Library vertical** — `host/LibraryChrome.tsx`, the `chat.empty` shelf
   registration (`origin/local-full-stack` @ `7e04bc5`), pin/library chrome on
   every board, the `/library` doors in `dashboard/plugin_api.py` and their
   `core/store.py` functions, the shelf CSS section. Its real-Chrome suites
   (28 tests) run green against this bundle.
2. **Adaptive look words** — `density/palette/motion` from `core/fields.ts`,
   `as_of`/`live` from the envelope, root `data-*` attributes, the motion scope,
   the Flow/Layers/Piles consults, tokens.css rhythm/palette/motion rules, and
   the installed declared-provenance footer (source absorbed, chart sources,
   Live/Snapshot badge) — gated so undeclared boards keep the branch's byte-
   identical DOM.
3. **Generated local images** — `localImage.ts` + the one-route host reader
   (`window.hermesDesktop.readFileDataUrl`), `env.d.ts` bridge declarations,
   `images/read.ts` accepting a provenved local path; refusals stay final
   (security decision preserved verbatim).
4. **Chart drill-down** — `ChartDetail.tsx` over the shared overlay stack, wired
   into the XY chart (click/Enter, cluster cycle, ×n badge), the pie (click picks
   **and** opens; the branch's select/deselect survives as the second click),
   and the horizontal bars. The legacy scatter over category labels is restored
   (`ScatterMarks.tsx`, `dotSpots` clusters; the numeric-axes pack keeps its own
   file), including the scale fix so its values size the y-axis again.
5. **Follow-ups placement** — `hb-followups-center/right` following the board's
   align word (branch footer order kept, documented).
6. **Legacy board shapes** — plain-column interactive tables (live store board
   `75dfe8a3` verified) route to the structured work surface with derived ids;
   histogram without x bins raw values again (`6eb10bba` verified); `hb-table-
   filter`/`hb-table-sent` class aliases carry the installed DOM markers.
7. **Python-side halves** — `hooks/media_provenance.py` (registered as the
   second `post_tool_call` observer the installed tree had; the real host keeps
   a list per hook name), `blocks/images.py` local-path acceptance + the
   installed text words, `recipes/visual-judgment/SKILL.md`, `evals/` (its
   stale schema-hash pin now skips loudly and names the recapture, because the
   branch legitimately edited the schema after the transcript was taken).
8. **Export in the dialog** — the installed chrome keeps export alive while a
   board is expanded (the branch had hidden it "for now"): the menu moves beside
   the close control (`.hb-export-dialog`), the corner layer rides inside the
   dialog host; the branch's corner geometry (GLOBAL stack) is kept for inline.
9. **Round-2 ports (review round 1, LIVE-INVENTORY §3 rows 9–12)** — the
   installed Round-4 placement scheme (`hb-bare` roots, `display: contents`,
   the row-cell/overlay/library pass-through CSS pairs, and the slot/export
   unwraps the installed scan had); the installed full-bleed tile scrim
   (`hb-tile-shade` span + its verbatim gradient rule, the caption darkening
   kept); live's system-prompt discipline sentence; live's compare-recipe
   bar-chart rule.

## Verification ledger (final HEAD, bundle `4a37b5a4…`)

- web: `npx vitest run` → 109 files / 1170 tests green (with the Round-4
  placement + scrim port in the tree); `npx tsc --noEmit` clean.
- python: full suite `uv run --no-project -q --with pytest --with httpx
  --with fastapi --with psutil --with uvicorn pytest -c tests/pytest.ini
  --rootdir=tests tests` → **1651 passed, 2 skipped, exit 0** (final tree,
  bundle pin re-frozen inside it — the host-pipeline test loads exactly the
  candidate bytes).
- ruff (`E,F,W,UP,PTH`, line 120): clean over the tracked tree (web excluded,
  per project rule).
- bundle: built twice byte-identical (`4a37b5a49da695b1…14824`, matching HEAD);
  the frozen-bytes pin in `tests/test_library_host_integration.py` re-pinned to
  it, so the host-pipeline test loads exactly these bytes.
- marker audit (`python3 audit/inventory.py`, exit 0): against the installed
  bundle — 0 missing registrations, 0 missing registry names, 0 missing `hb-*`
  classes, 0 missing bundle REST literals, 0 missing plugin_api doors; the
  two round-1 exceptions are gone (ported, rows 9–10 above). All 329 live files
  classified with behavior + disposition; zero unclassified, zero outcome drift.
- real Chrome: shelf (28-test suite green), rail 16-pane draw
  (`evidence-r5/rail-16-wide.png`/`-narrow.png`), phases 8-step draw
  (`evidence-r5/phases-8-wide.png`/`-narrow.png`), live boards validated by the
  real door and drawn (`evidence-r5/old-live-cards-board.png` 1074bee3,
  `old-live-charts-board.png` 6eb10bba — scatter dots inside the plot, the
  y-scale fix proven, `old-live-table-board.png` 75dfe8a3), the shelf pinned,
  opened and reopened live (`shelf-open.png`, `shelf-reopened.png`), drill-down +
  cluster suites green. All nine PNGs re-captured from the FINAL bundle bytes
  are BYTE-IDENTICAL to the round-1 freeze's (`cmp` clean on all nine): the
  Round-4 placement roots draw boxless in real Chrome and the restored tile
  scrim touches none of these scenes — the port changed zero pixels. (The
  scrim's own effect is pinned by the Tiles computed-style test, which now
  asserts the live-parity pair.)
- install package: STAGE + MANIFEST regenerated from the final HEAD by
  `audit/make_stage.sh` (tracked tree minus this card's own deliverables);
  `install/tests/rehearsal.sh` cases A–Q **all PASS** against fake `$HOME`s
  seeded with copies of both REAL live dirs — including case B: the installed
  host's verbatim `materializeDesktopHalf` comparison
  (`install/tests/host-freshness.mjs`, extracted from
  `/Applications/Hermes.app/…/electron-main.mjs:20728–20830`) leaves the fake
  installation untouched (returns null, never reaches `publishDesktopTree`),
  while the seconds-precision marker (the old defect) makes the same host code
  republish — the control that proves the harness bites. Tampered STAGE:
  refused before ANY write, both trees byte-unchanged, no backup dir claimed.
  Same-second backup names: never reused or nested (atomic `mkdir`, `-N`
  suffix; pinned with a date shim). Rollback: restores recorded absence,
  refuses record-less/corrupt backups before any change, byte-exact + `diff -r`
  verified after. Round-3 addition (review finding): rollback is
  OWNERSHIP-aware — `install.sh` records the byte-exact post-install state of
  BOTH target trees inside the backup (`<sub>.INSTALLED`: sha256 per file,
  symlink targets, directories), and `rollback.sh` re-derives that state over
  the CURRENT trees and REFUSES, before touching anything, if any file was
  added, removed, modified or type-changed after the install (fail-closed also
  when the record is missing for a present tree; the only skip is a tree the
  user removed entirely — no bytes exist to destroy there). Cases H–Q prove
  each claim on fake `$HOME`s for BOTH baselines (pre-existing and absent):
  ADDED / MODIFIED / REMOVED / TYPE-change each → non-zero exit, the report
  names and classifies the drifted path, BOTH trees and the backup dir stay
  byte-unchanged (atomic refusal, never a half-restore), user bytes intact;
  N: record-less tree refused; O: whole-tree deletion restored byte-exact from
  the backup; Q: move the file aside → the same rollback then restores pristine
  (refusal is a detour, not a dead end); E/F remain the clean byte-exact and
  absence controls. Round-3 fresh-clone round-trip ALSO caught and fixed a
  latent stamping flake the second freeze had passed by luck: the stamp used
  Python `st_mtime_ns/1e6`, which lands 1 ULP away from node's
  `statSync().mtimeMs` (`sec*1e3 + nsec/1e6` in double math) on ~28% of
  mtimes (measured: diverged on 70 of 250 sampled real mtimes) — when it lands
  BELOW, the host republishes the desktop tree at startup. The stamp now uses
  node's exact formula (matched 250/250 sampled mtimes), install.sh verifies
  bit-equality from disk, and case B asserts the marker equals the host
  harness's own `fs.statSync` value. Three full rehearsal runs A–Q plus the
  fresh-clone round-trip all PASS on the final bytes.
  Neither script calls launchctl or restarts anything.
- repro: fresh-clone check — see review metadata.

## Install (for the parent — the worker installed NOTHING)

1. `install/install.sh` — validates STAGE against MANIFEST.sha256 **before any
   write**; backs up both live dirs to a freshly claimed
   `~/.hermes/backups/genui-live-<ts>/` (verified byte-exact against the
   originals; `EXISTS.txt` records which dirs existed); copies `install/STAGE`
   over the plugin dir (merge; nothing outside STAGE is deleted); puts the same
   bundle bytes at `~/.hermes/desktop-plugins/hermes-genui/plugin.js` with a
   host-accurate stamp (`source` = the plugin's desktop dir, `sourceMtimeMs` =
   the plugin.js file's mtime computed exactly the way node's `statSync().mtimeMs`
   does it — bit-for-bit, so the host's startup freshness test never fires);
   verifies every MANIFEST hash at the installed location and the stamp
   invariant, then records the post-install tree state for rollback.
2. Restart the gateway + ⌘R (Leo).
3. Any doubt: `install/rollback.sh` — newest backup, existence-aware (a dir that
   did not exist before is removed, not left installed), ownership-aware (it
   REFUSES before touching anything if files were added/removed/modified since
   the install, and names every drifted path — so a delayed rollback is safe;
   move the listed user files elsewhere and rerun, or restore by hand from the
   named backup dir), verified byte-exact after restoring.
