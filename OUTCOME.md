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
2. **The installer never deletes anything — it swaps folders by rename and
   keeps everything.** It validates the entire staged package *before writing
   anything*, then installs by *renaming*: the old folders move intact into a
   backup folder (every file, link and permission included, with a complete
   manifest recorded), the new ones move in, and every step is journaled. If
   anything fails halfway, the swap automatically renames back — no half-
   installs, and every folder's location is reported. A rollback never deletes
   either: whatever stands at the two folders today (including anything you
   added or changed after the install) moves aside into a printed folder and
   your originals come back, verified entry-for-entry. The Desktop sync stamp
   is written in the exact unit and from the exact file the installed Hermes
   host compares against — proven by running the host's own verbatim comparison
   code against a fake install (a fake install no longer makes the host
   republish; the old stamp did).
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
staged copy (`install/STAGE`), an `install.sh` that swaps the two live folders
by rename after a complete verified backup, and a `rollback.sh` that renames
them back — **neither script can delete a byte**. Both were rehearsed
(`install/tests/rehearsal.sh`, cases A–K all PASS, 22 assertions) against fake
`$HOME`s holding copies of your live dirs: install verified (the plugin folder
ends up exactly the staged copy; the old one lands intact in the printed backup
folder, symlink and permission entries included); tampered STAGE refuses with
**zero writes** (both trees unchanged, no backup or staging dir even claimed);
same-second folder names are claimed fresh, never reused or polluted; a
rollback after post-install user changes (file added, file modified, permission
changed) keeps every one of those bytes — they stand untouched in the printed
moved-aside folder — and restores your originals verified entry-for-entry; a
folder that did not exist before install is restored to absence **by moving it
out, not deleting it**; tampered or journal-less backups (extra file, deleted
file, file turned into a link, permission drift, missing manifest/journal)
refuse BEFORE touching anything; and injected mid-install failures (each of the
three real rename seams plus a journal write, on both present and absent
baselines) leave every folder exactly where it started via the automatic
rename-back, journal it, keep the candidate payload, and a rollback on such a
reverted backup then correctly reports "nothing left to restore"; a torn
journal from a hard kill is completed safely by the rollback itself. The
installed host's own freshness logic accepts the stamp. The parent runs the
install; you do the gateway restart and ⌘R.

## Branch and provenance

- Branch `feat/storyboard-live`, from `a0d7f39` (accepted rail + phases tip).
- Round-3 installer commits: `7795c17` (ownership-aware rollback + recorded
  post-install state) and `2e3a267` (the desktop-half stamp pinned bit-for-bit
  to node's exact `statSync().mtimeMs` formula). Round 4 (parent's binding
  design, comment 15:27) replaced the round-3 per-file drift mechanism
  (`*.INSTALLED` records, refusal-on-drift rollback) with the never-delete
  whole-directory rename swap + step journal + complete inventories described
  above; the round-2/3 stamp fixes are kept. Bundle, STAGE and MANIFEST are
  unchanged from the round-2 freeze. Where LIVE-INVENTORY.md describes the
  round-3 rollback mechanism, the OUTCOME.md text supersedes it (the inventory
  findings and dispositions themselves stand unchanged).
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
- install package (round 4 — parent's binding never-delete design): STAGE +
  MANIFEST unchanged from the round-2 freeze (`audit/make_stage.sh` output,
  re-verified 550/550 against this tree); `install/tree-inventory.py` (new,
  stdlib) records and re-checks a COMPLETE tree inventory — every entry's
  path, type, mode, size, sha256 and symlink target. `install.sh` now:
  validates STAGE against MANIFEST before ANY write; claims the backup dir
  atomically (plain `mkdir`, `-N` suffix — same-second names can never be
  reused or nested); opens a STATE step journal (INTENT line before every
  destructive step, DONE after); stages the new payload in a fresh sibling
  `T.genui-new.<ts>` and verifies the STAGED copy (MANIFEST hashes + file
  count; bundle bytes for the desktop half); then swaps each target by
  SAME-VOLUME rename (device numbers asserted first): baseline `mv` → backup,
  full `INVENTORY.<name>` of the moved baseline, new tree `mv` → target. It
  stamps the Desktop half exactly the way the installed host computes it
  (source = the plugin's desktop dir, `sourceMtimeMs` = the plugin.js FILE's
  mtime in node's own float-ms formula — the round-3 1-ULP fix stands: Python
  `ns/1e6` diverges from node's `sec*1e3+nsec/1e6` on ~28% of mtimes and a
  1-ULP-low stamp makes the host republish), keeping `repo`/origin metadata by
  reading it from the moved baseline too; then verifies every MANIFEST hash,
  both bundle copies and the stamp invariant at the installed location. ANY
  failure from the first rename onward AUTO-REVERTS by renaming back (new
  trees moved to their staging paths, baselines restored), journals `UNDO`,
  and prints where every tree stands. Zero `rm`/`rmdir`/`-delete` anywhere
  (case K audits executable lines mechanically). `rollback.sh` first verifies
  every baseline against its complete INVENTORY (added / removed / TYPE /
  MODE / CONTENT / SYMLINK drift all refuse BEFORE any change), then moves
  the current trees aside into a fresh printed
  `~/.hermes/backups/genui-rolledback-<ts>/` (post-install user edits,
  additions and permissions survive there byte-exact — the moved-aside paths
  are reported), renames the baselines back, verifies each restored tree
  against its INVENTORY again, honors recorded absence (restore-by-move, not
  by delete), refuses torn/ambiguous journals fail-closed, and annotates the
  journal so a spent backup cannot be rolled back twice. Rehearsal
  `install/tests/rehearsal.sh` cases A–K, **22 assertions, all PASS**,
  against fake `$HOME`s seeded with copies of both REAL live dirs, for BOTH
  baselines (present and absent): A wholesale swap proven (installed tree ==
  STAGE; baseline moved complete with symlink + 0700 mode entries proven in
  the INVENTORY; journal closed); B the installed host's verbatim
  `materializeDesktopHalf` comparison leaves the fake install untouched
  (returns null, never reaches `publishDesktopTree`) while the
  seconds-precision marker control republishes — and the marker equals the
  host harness's own `statSync` value bit-for-bit, and keeps `repo`;
  C tampered STAGE refuses with zero writes (no backup, no staging); D
  collision names claimed fresh (backup `-2`, staging `-1`, decoys untouched);
  E post-install ADDED/MODIFIED/CHMOD all kept byte-exact in the printed
  moved-aside dir while the targets come back pristine (diff -r + inventory);
  F absence restored by rename with the installed bundle bytes kept; G seven
  backup-tamper/ambiguity kinds each refuse before any change (no tree moved,
  no rolledback dir claimed) on an independently restored backup per case;
  H injected failures at the plugins swap-in, the desktop swap-in (the
  between-the-two-swaps seam), a journal write after both swaps, and the
  swap seam on an ABSENT baseline — every time: non-zero exit, both trees
  byte-identical to pristine afterwards, UNDO journaled, candidate payload
  kept (its bundle bytes verified), and the recommended rollback on a
  reverted backup refuses "nothing left to restore" without moving anything;
  I a torn journal (simulated hard kill mid-swap) is recovered completely by
  the rollback, which leaves the never-displaced tree untouched; J a spent
  backup refuses a second rollback; K the never-delete / no-restart audit.
  The round-3 fresh-clone catch (the 1-ULP stamp flake) stays fixed and is
  re-proven by case B's bit-equality assertion on these bytes.
  Neither script calls launchctl or restarts anything.
- repro: fresh-clone check — see review metadata.

## Install (for the parent — the worker installed NOTHING)

1. `install/install.sh` — validates STAGE against MANIFEST.sha256 **before any
   write**; claims a fresh `~/.hermes/backups/genui-live-<ts>/` and opens its
   STATE step journal; stages the new payload beside each target as
   `T.genui-new.<ts>` and verifies the staged copy (every MANIFEST hash + file
   count for the plugin tree; bundle bytes for the Desktop half); then swaps
   both targets by same-volume rename: the live tree moves (intact, with every
   non-repo file it holds — `.git`, caches, strays) into the backup and gets a
   complete `INVENTORY.<name>` (paths, types, modes, sizes, sha256, symlink
   targets), and the staged tree renames in. The Desktop half's
   `.hermes-package.json` is stamped exactly the way the installed host
   computes it (source = the plugin's desktop dir, `sourceMtimeMs` = the
   plugin.js file's mtime in node's own float-ms formula, bit-for-bit, so the
   host's startup freshness test never fires; `repo`/origin kept from the
   baseline). Then every MANIFEST hash is verified at the installed location
   and the stamp invariant re-read from disk. ANY failure after the first
   rename AUTO-REVERTS by renaming back (nothing deleted), journals the undo,
   and prints every tree's location. Note this is a WHOLESALE swap, not the
   round-3 merge: the plugin folder after install is exactly STAGE (verified);
   everything the old folder held stands complete in the backup until you no
   longer need it.
2. Restart the gateway + ⌘R (Leo).
3. Any doubt: `install/rollback.sh` — refuses (before touching anything) a
   backup whose trees drift from their inventories in ANY way (added, removed,
   content, type, mode, symlink target) or whose journal is missing/torn;
   otherwise it MOVES the current trees aside into a printed
   `genui-rolledback-<ts>/` — every post-install file, edit and permission
   change survives there byte-exact — renames your originals back, verifies
   each restored tree against its inventory, restores recorded absence by
   move-not-delete, and marks the backup spent so a second rollback cannot
   fire. Nothing is ever deleted; every folder's path is printed.
