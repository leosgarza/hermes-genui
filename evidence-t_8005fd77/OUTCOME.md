# OUTCOME — #88 cards rework (Sagar's list), t_8005fd77

## For Leo, plainly
Sagar's five card complaints are fixed, and the cards/tasks/result/suggestions blocks from his #87 now ride in this
same pass so #87 can be closed.

| He said | Now |
|---|---|
| Card id under the title is noise | Not drawn at all (still in the plain-text version) |
| Ring words tiny; BUILD spills out | Words are 9-11px, sized to the ring; rings are bigger (64px, small 52px); a too-long word is cut so it stays inside |
| Tags bigger than the status | Status chip is 12px bold; tags are 10px regular, after it |
| Green "clear" on every card | No needs line unless something needs attention (or a value is "unknown") |
| Short cards stretch to the tallest | Each card keeps its own height |

Before/after pictures: `captures/before.png`, `captures/after.png` (real Chrome, same board).

## Shape
- Branch `feat/cards-display` (PR #88), retargeted to `dev`. Built on the #106 chart branch (`chart-kinds-dev`) because
  Sagar's order is #81, then charts, then cards; until #106 merges, #88's diff also shows those chart commits.
- #87's non-chart half (cards, tasks, result, suggestions) carried unchanged apart from the five items above; the
  display pack (#88's original commit) merged on top. Chart-side conflicts resolved in favour of #106's reworked charts;
  the display pack's donut centre/highlight re-applied on them. Stale #87-era chart files/tests that contradicted the
  reworked charts were not carried (the old "menu names every chart kind" test removed; chart.css cluster badge dropped).
- Menu: four card-family lines added as one line; ~10 other menu lines trimmed so the menu stays under its 3,000-char
  cap (2,930 now). `describe.txt` fixture regenerated. Catalog entries for cards/tasks/result/suggestions added.

## Gates
- RED first: commit `test(cards): RED` — 7 new web tests + 1 Python test failing, then the fix.
- vitest 106 files / 1,199 tests pass; `tsc --noEmit` clean; pytest all pass except
  `tests/tools/test_photo_sources.py::test_keys_never_come_from_the_shell_environment`, which fails identically on the
  reviewed #106 branch (this machine's shell has keys set) — not caused by this work.
- Bundle `desktop/plugin.js` rebuilt twice, byte-identical.
- Real Chrome (headless, 2x), measured in the page: id shown false; "clear" words 0; needs lines 4 -> 2 (kept the
  real ask and the honest "unknown"); card heights [173,173,164,164] -> [173,114,151,150]; chip 10.5 -> 12px vs tags
  10px; ring words 6.3-7px -> 9.4-10.6px and every word inside its ring (before: 4 of 4 spilled or touched).

## Limits
- Ring word cap: a word longer than fits at 9px is cut (IMPLEMENT shows "IMPLEM" in the 64px ring).
- Raggedness: unequal heights in a row are now visible by design (Sagar's ask).
- No upstream comment made.
