# GenUI chart nested details — frozen candidate

## Scope and state

- Candidate branch: `feat/chart-nested-details`
- Source-backed base: `335f27d` (`Carry forward installed tag-draw fast path`)
- Current code/bundle commit: `cfe2c5d`
- No live install, upstream push/comment, or restart was performed.
- The producer field remains named `details`; Mission Control data population is outside this card.

## Implementation

- Added optional chart `details`, aligned to the drawn datum sequence. Python validation enforces the x/details (or kind-specific point/group) alignment, item shape, 80-character labels, 120-character notes, 20 items per datum and 200 per chart. The shared helper is available for later blocks.
- Added reusable `web/src/core/DetailItems.tsx`. Chart dialogs display the items below the existing value rows; each optional `run` button uses the existing `BlockActions.send` path. The always-present “Ask about this” button names the chart, selected datum, values and visible item labels/notes, retaining in-chat submit/draft and outside-chat fresh-draft routing.
- Carried detail identity by source index through bar/hbar, pie (including merged slices), scatter, waterfall and `StatFrame` readers/callers; no value-based lookup. Added the short hover count hint and chart text-fallback lines.
- Added one compact catalog `fields` clause and refreshed its pinned fixture without increasing any budget.
- `c10d079` is the separate, approved first commit that source-backs the 20-line live-only cards CSS delta. Its rebuilt `desktop/plugin.js` is byte-identical to the installed bundle (`a2e682ec80478290655b622e152239781de9ee7fe9420c949c276089389b37e6`). The CSS was carried exactly; it was not otherwise changed.

## Test-first and verification evidence

- Test-first red/green: the x/details mismatch test first failed because the checker accepted a mismatch; the shared Python validator fixed it. A real-composer test first failed on a reference-like `@file:` datum label (the host correctly held the Ask prompt); narrowly escaping that reference in the generated question made the same test pass.
- Web: `vitest run` — **1,470 passed across 125 files**.
- TypeScript: `npm run typecheck` — passed.
- Python: full suite — **1,847 passed, 8 skipped**, with one existing Starlette/httpx deprecation warning.
- Real Chrome: `tests/test_chart_details_chrome.py` passed. Clicking the actual fourth bar showed all 20 items; the dialog scrolls to the last item, text stays within its boxes, and Tab/Shift+Tab wraps through the two item actions, Ask and Close while disabled/hidden/negative-tabindex controls are present. The 20-item probe against the pre-feature base showed 0 items as expected.
- Python lint on every changed Python file passed. Full-repository Ruff still reports three untouched base findings: `dashboard/plugin_api.py:478` (PTH105), `tests/core/test_manifest.py:81` (E501), and `tests/test_chart_scatter_cluster_chrome.py:263` (E501). These files/lines are unchanged by this candidate.

## Differential proof and images

`candidate-freeze/differential_report.json` records the measured comparisons. Both browser runs used the same 7-day bar-chart input; Dec 4 has four job items. The details-absent reference is `4b428bb` (the already-approved Ask-enabled version before nested details), so this isolates the optional field without claiming the new Ask button existed in `335f27d`. With `details` omitted, that reference and candidate React markup match byte-for-byte (3,884 bytes), and the measured chart/dialog rectangles match. The base and candidate Python validation and text-fallback outputs also match exactly when `details` is absent. With details supplied, the base renders 0 list items and the candidate renders 4; the existing header and value-row rectangles relative to the dialog card are unchanged.

The images were rendered through the skill's `scripts/genui_capture.py`, with the host CSS/DOM added at its shipped position and a Chrome wrapper using `--force-prefers-reduced-motion`:

- `candidate-freeze/before_chart_details.png` — 2080×1800, 54,901 bytes, SHA-256 `6f6690e8a6215c44d23bd538463434d2e45cb74ca586302614bf69436900403f`
- `candidate-freeze/after_chart_details.png` — 2080×1800, 111,533 bytes, SHA-256 `b499a212af2c33f5242deb960d00fbd5bde23c797facf8c135072aea3e332b70`

Per the card, I did not use vision on either image; the reviewer should inspect the rendered frames.

## Bundle and patch reproducibility

- Two consecutive `npm run build` outputs and the final `desktop/plugin.js` are byte-identical: SHA-256 `3b3a191abf1834e61a3118f729e279c6cdfe3186f328e51671371da6642cc14d`. Copies are `candidate-freeze/plugin-build-1.js` and `candidate-freeze/plugin-build-2.js`.
- A further build from the committed tree left `desktop/plugin.js` unchanged.
- `candidate-freeze/candidate.patch` is `git diff --binary 335f27d..cfe2c5d` (557,688 bytes; SHA-256 `3f971fcdd9d66d6f0909b8ca10b4011725faa453983eb46d959ac0385f4939af`). It applied cleanly in a fresh shared clone at `335f27d`; the reproduced tree matched `cfe2c5d` (`391145849f6b9bdf6c4aef092b58d5a588da34c2`), and rebuilding the reproduced patch yielded the same bundle SHA.

## Attachment note

The Kanban card is `workspace_kind=dir`; pre-freeze `kanban_attachments` was empty. The installed lifecycle attachment helper stages file paths only for `scratch` workspaces, so the requested `artifacts=[...]` review handoff may not create attachment rows here. The project tree and this freeze are in the persistent workspace; no attachment is claimed until the post-handoff attachment list is read back. If that list remains empty, an operator-side staging step is required for the large PNG, bundle and patch bytes.
