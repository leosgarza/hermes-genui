# Non-chart nested details — candidate handoff

## Candidate and scope

- Parent: approved chart-details freeze `feat/chart-nested-details` at `7882ca3c4aa0630305c70bcc22420f6aff9f5152`.
- Candidate branch: `feat/non-chart-nested-details`; product and rendered-evidence tree: `bdb39ea` (the state reproduced by `candidate.patch`). A later documentation-only freeze commit contains this package.
- The parent’s optional `details` shape (`string | {label, note?, run?}`), caps, run-safety rules, dialog list, and “Ask about this” action now apply to stat/KPI values, cards, progress, list rows, table rows, timeline stops, and steps. Existing actions stay separate; no second dialog was introduced. Text fallbacks carry details, and catalog guidance stays within its existing budget.
- A first build preflight caught that a ReactDOM portal would include unsupported `react-dom` code. It was removed; the accepted inline shared dialog is reused. The root `OUTCOME.md` and `candidate-freeze/` already belong to another candidate, so this task’s freeze files are namespaced in `evidence/nonchart-details/freeze-r1/`.

## Verification

- Python: **1,873 passed, 8 skipped**, one existing Starlette/httpx deprecation warning.
- Web: **1,480 tests passed** across 126 files; TypeScript typecheck passed.
- Real Chrome: candidate passed; the frozen parent failed for the expected reason (no item Details control). Candidate assertions also verified a viewport-sized overlay, focus cycling, and correct table-row identity across paging/filtering.
- Ruff: targeted checks on changed Python and the capture driver passed. Full candidate and parent Ruff reports were byte-identical, containing only the same three pre-existing findings.
- Bundle: two consecutive `npm run build` runs produced identical 762,988-byte output, SHA-256 `a387ea74673bbb6ddc7c75b675492a7cf1a358b3ab0fe9f527f87e265fb5cd4a`; the frozen-bundle test pin matches.
- Render evidence: eight before/after pairs (stat, KPI, cards, progress, list, table, timeline, steps), each 1440×1000. The capture log verifies byte-identical no-details DOM for each type, no Details trigger when absent, and “Ask about this” in every after-dialog. Per instruction, I did not inspect the images using vision; they are supplied for independent review.
- No install, push, upstream change, live swap, or service restart was performed.

## Limits

The only lint findings are the three unchanged parent-baseline findings. Visual files are supplied, but no independent pixel/vision assessment is claimed. `candidate.patch` is a raw binary-capable Git diff that reproduces the product/evidence tree at `bdb39ea`; its preserved context includes original trailing whitespace, while the product diff itself passes `git diff --check`. `MANIFEST.sha256` records the changed files plus this outcome and patch; the manifest itself is intentionally not self-hashed.
