# GenUI tabs remember the open project

**Prepared for review; not installed.** A living board can move the open project or change its attention dot without switching the reader to another project. If that project is absent, the first tab is shown (Portfolio on Mission Control). This works for the vertical rail and plain tabs.

## Mission Control companion

The sorting rollout does not need to add keys: existing labels already work. If the companion opts into explicit identities, emit a short, stable, unique string in **`tabs[].key`** before readers first open the updated renderer, for example `{"key":"PJ-20261024-002","label":"🔴 GenUI","children":[…]}`. Use the project's permanent ID, not its name, position, or attention status. Portfolio can use the constant `portfolio` and should remain first, as the fallback is always index 0. No Mission Control source was changed here.

## Implementation and compatibility

- The outer Tabs block keeps its existing board-state address. The selected value is now a tab identity, not a number. Clicks and arrow keys both save it. The panel and selected tab are resolved against the current list on each render.
- Without an author key, the identity is the label with leading red, yellow, green or white attention dots removed (including optional emoji selectors/spacing). Display labels, badges, ordering and style are untouched. The fallback identity uses the label before display clipping. Duplicate identities are distinguished in list order for existing boards; supply unique author keys if same-named tabs must remain distinguishable across reorders.
- A legacy nonnegative integer is decoded against the first rendered tab order, then written to the same state slot in the current format. An out-of-range index maps to the first tab. A late state read cannot remap the index against a newer order or overwrite a newer reader click. If a legacy answer is first opened *after* the list has already reordered, its number can only describe the first list rendered; it contains no old label to recover. A missing saved identity falls back visually without erasing the saved choice. A later switch from label identity to author identity is not itself a label-to-key migration.
- Python accepts optional nonblank text keys and the `show_blocks` parameter documentation describes the field. Existing no-key specs remain valid. The lenient renderer still accepts existing specs and ignores an unusable key.

## Verification

- Preflight: checked local fork, base `3d8f470`, installed-build bundle pin and existing state paths; ran baseline suites before product edits. Vitest and the actual Chrome/store witness reproduced the old failure. Chrome shows the same stamped button still selected and the correct panel after both a move and a dot change, without reloading the page. The refresh tests also cover removing the open tab while another tab takes its former position, in both styles.
- Migration tests seed the real state slot with a number, require write-back and then reopen against a reordered board using only the saved bytes. A delayed-response test checks the first-order rule; the negative control in a disposable checkout selected `P1` instead of `P2` when it interpreted the number against the refreshed order.
- The author-key test renames and moves a selected tab next to a label that spells its key. Both the renderer and Python key-validation tests failed before key support and passed after it.
- Bundle: `cd web && npm run build` twice, moving the first output aside before the second run and comparing with `cmp`. Node `v26.10.0`, esbuild `0.28.2`; both outputs SHA-256 `b93866251d9a68cc5744180189d984d81ce6938da3827a5170b7e32a83728d8f`. Updated the host integration byte pin. A third build in a clean-base checkout with the candidate patch applied also matched.
- Final gates: 1,267 web tests passed and TypeScript was clean. Python: 1,675 passed, 2 skipped, with the same 3 hook-registration failures reproduced on the pristine base. Full source lint reported the same pre-existing `PTH105` in `dashboard/plugin_api.py`; every changed Python file passed lint. `freeze-tabs-stable-key/VERIFICATION.txt` lists the exact failures and baseline comparison. No new suite failures.

## Freeze and scope

- Fork branch: `feat/tabs-stable-key`; code/build tip `2fe43cf68e44675e74836f0b876555b9c8800b57`. This document is a separate commit. `freeze-tabs-stable-key/candidate.patch` is the code/build diff from `3d8f470` only; applying it to that base produced tree `2b4ec890badba70fca9ebe2612d27ed6bba964e2`. From the repository root run `shasum -a 256 -c freeze-tabs-stable-key/MANIFEST.sha256`.
- Prepare only. No live GenUI install, Desktop plugin replacement, Mission Control edit, push, or PR. The existing `freeze-upstream-0.4.0/` and `install/STAGE` were left alone.
