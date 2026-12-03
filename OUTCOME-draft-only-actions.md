# GenUI draft-only actions, tab jumps, and timestamped checks

**Prepared for independent review; not installed.** The new buttons open a fresh chat with editable text and leave Send to the reader. The same behavior applies on a standalone board and inside a chat. A board can also jump to one of its own tabs without opening a chat, and a checklist remembers when each changed item was ticked or unticked. Nothing here sends a message or writes to NEMO.

## Mission Control builder contract

Use these fields on a `button`, an `actions.items[]` entry, or a `list.items[]` row (use `label` for buttons and `title` for list rows):

```json
{"type":"button","label":"💡 New idea","draft":{"text":"New idea for NEMO: "}}
{"type":"list","items":[{"title":"Talk about it","draft":{"text":"Let's talk about idea: Example title"}}]}
{"type":"button","label":"New project question","draft":{"text":"Question: ","project":"PJ-20261203-001"}}
{"type":"button","label":"See Loose questions","tab":"loose"}
```

- `draft.text` is required and nonblank. The original string, including the space after the colon, reaches the composer as-is. If present, `draft.project` is a **Mission Control `PJ-YYYYMMDD-NNN` ID** from the existing project-home map. Omit it for an unfiled draft. Do not add `run`, `ask`, `message`, `open`, `session`, `project_id`, `url`, or `tab` to the same action. The new renderer refuses mixed or invalid routes. An old renderer must never receive a legacy send field as a fallback for a draft.
- `tab` matches the target's explicit `tabs[].key`, not its label, dot, or current position. Put the action inside the same tabs block's panel. A missing key, a duplicate key, or no containing tabs block does nothing. A successful jump selects, focuses, and remembers the target like a click on the tab itself.
- For a checklist that changes rows across refreshes, give the checklist a unique stable `key` and give each row a unique stable `id` (the existing item ID field, trimmed and capped at 40 characters). Example: `{"type":"checklist","key":"portfolio-court","items":[{"id":"chat-abc","text":"Clear this item"}]}`. Duplicate or missing item IDs keep positional behavior and are not suitable for a clear action that survives reorder.
- Read state through **`GET /blocks/{board_id}/state`** or **`core.store.load_state(board_id)`**. The HTTP response is `{"state": {…}}`; the Python store returns the inner map. A Living Board uses its existing opaque `k:…` slot (version 1 retains positional slots). Inside the checklist value, read **`changes["id:" + item_id].checked`** and **`changes["id:" + item_id].changed_at`**. For example:

  ```json
  {"state":{"k:…":{"changes":{"id:chat-abc":{"checked":true,"changed_at":"2026-12-03T14:20:00.125Z"}}}}}
  ```

  The time is the client's UTC ISO timestamp at the actual tap, not the time of a refresh. An untick records `checked: false` and a new time. Other items keep their own times. Legacy numeric arrays still display correctly; a legacy row has no provable clear time. Treat no record, no valid time, or `checked: false` as **not cleared**. If the board contains mirrored controls or migrated copies, use globally distinguishable item IDs and take the latest valid timestamp for the logical item; on a conflicting tie, show the item rather than hiding it. Compare the latest qualifying reply time with `changed_at`: a strictly newer reply can resurface the item. The state endpoint's existing 20 KiB limit still applies; this candidate does not prune historical state or synchronize client clocks.

## Technical path and verification

- Base `707a916219338ed04b140016c5215c72dd1098f0` (`feat/tabs-stable-key`, accepted fork PR #8). Feature branch `feat/draft-only-actions`. The committed `desktop/plugin.js` is also exported as `freeze-draft-only-actions/plugin.js`; the manifest covers the exported bundle, patch, outcome, and recorded test results.
- Ordinary board sends and existing open actions are unchanged. Desktop's `newChat()` can inherit its currently entered project, so the explicit draft route does **not** call it. Without `project`, it asks the gateway to resolve the bare home and requires a resolved absolute path with no mapped project or git branch. It allocates a fresh session by request ID without a title, opens its exact stored ID, and calls only `setDraft` for the text. With `project`, it reuses the accepted new-project-chat allocation and then uses the same exact-address draft call. A missing map, unsafe home, unsupported host, or unacknowledged draft does not fall back to a send, the active composer, or another project. If the draft fails **after** allocation, an empty session may already exist. This does not change any existing session or project settings.
- RED controls failed on the accepted implementation: the explicit clicks had no handler, the tab button was absent, the saved tick was an array without a timestamp, and the Python checker did not enforce the new routes. The unsafe-home tests also failed against the initial ambient-new-chat approach.
- The actual plugin registration was exercised with a recording host in both placements, including project and failure cases. The exact rebuilt bundle was also loaded in real Chrome through the repo's Desktop host mirror: the new composer showed the text including its final space, neither composer called submit/insert, and neither transcript gained a message. A real Chrome test exercised the existing HTTP door and store for tick → read → close → reorder → reopen → untick, using two indistinguishable labels with different IDs. Legacy saved arrays were read before recording a new timestamp. The live Desktop renderer was not driven. The separate native gateway probe did not run to completion because its isolated runtime could not import a dependency; the host contract evidence is source inspection and the executed host mirror, not a native gateway end-to-end result. No plugin or host was installed, pushed, or published.
- TypeScript and all 1,278 web tests passed. The full Python suite reported 1,689 passed, two skipped, and the same three unrelated hook-registration failures reproduced on the untouched base (1,675 passed, two skipped). The final focused Python rerun, including the browser and schema tests, passed all 89. Changed Python files passed Ruff; the broader run found only the pre-existing `dashboard/plugin_api.py:478` diagnostic. Two Desktop bundle builds compared byte-for-byte.
