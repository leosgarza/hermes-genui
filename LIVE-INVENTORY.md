# LIVE-INVENTORY — installed plugin vs the candidate (live + rail + phases, nothing lost)

Branch `feat/storyboard-live` @ this tree, vs the installed live plugin
(`~/.hermes/plugins/hermes-genui`, bundle `desktop/plugin.js`
sha256 `c70e903d9978b21c042bb80f50b619e700240849d4f384bea0b91613b7d76fad`) and vs
the accepted fork branch `feat/storyboard-blocks` @ `a0d7f39`.

## How the installed state was mapped

The live dir is a checkout of upstream `sagarmainkar/hermes-genui` at `43de4cd`
plus 28 uncommitted changes; its `web/` folder is the OLD upstream source (Nov 14)
and is NOT the build source of the live bundle — the live bundle (Nov 27 18:31) was
built elsewhere and copied in, together with the evening patches. The fork's
`origin/installed-baseline` @ `8ec457d` ("build: sync source with installed plugin
baseline", Nov 27 10:26) is the committed mirror of that state, and every
live-only bundle marker (below) is present there with byte-equal counts, so
`installed-baseline`/`origin/local-full-stack` are the authoritative SOURCE for the
port. `a0d7f39` descends from both `installed-baseline` and `feat/cards-display`;
`feat/cards-display`'s reconcile commit `d7e3951` ("library and other packs
removed") is WHERE the live-only features were dropped.

## 1. Bundle feature-marker inventory (live `c70e903d` vs `a0d7f39` build `b82901d9`)

Host registrations — live bundle registers `hermes-genui-tag` (TRANSCRIPT_DIRECTIVE_AREA)
and `hermes-genui-shelf` (CHAT_EMPTY_AREA). The a0d7f39 build registered the tag,
Today (`hermes-genui-today` + `-nav`, routes/sidebar.nav), and per-board pages
(`hermes-genui-page-*`), and LOST the shelf.

| marker class | live count | a0d7f39 | candidate `1ed18317` |
|---|---|---|---|
| `hermes-genui-shelf` / `CHAT_EMPTY_AREA` | present | **0 (lost)** | present (ported from 7e04bc5-era) |
| Library chrome (`hb-library*` 28 classes, `hb-lib*`, `hb-pin`, strings "Save to Library", "Open Library", "Board Library", "Unfiled", "Favorites"…) | present | **0 (lost)** | present |
| `/library` REST (GET, PUT, DELETE) in bundle | 4 hits | **0 (lost)** | present |
| adaptive look words (`data-density`, `data-palette`, `data-motion`, `comfortable`, `reduced`, `--hb-margin`) | present | **0 (lost)** | present |
| provenance footer line (`hb-provenance-line`, `Close chart details`+drill family, followups `hb-followups-center/right`, `hb-export-dialog`, `hb-table-filter`, `hb-table-sent`, `hb-tile-shade`) | present | **0 (lost)** | present — except the two SUPERSEDED rows below |
| tag/pages/today/nav registrations, dashboard routes (`/dashboard`, `/pages*`) | absent | present | present (branch feature, kept) |
| rail (`hb-rail`) / phases (`hb-phase*`, `data-here`) / tab badges (`badges:`) | absent | present | present (ALLOWED ADDITIONS) |

**Only two live hb- families remain absent from the candidate, both superseded by
newer reviewed designs in this branch:**

* `hb-bare` — the installed placement scheme wrapped EVERY block in a stable
  `.hb-place` root (`display: contents` when nothing asked) so a flip never
  remounts. `a0d7f39` achieves the same unmodified DOM by drawing NO wrapper for
  the default case and carrying block identity through the living-slots
  (`core/living-identity.ts`, `drawSlot.tsx`) so the no-remount guarantee survives
  the flip in a newer form. Pinned by this branch's accepted tests
  (`test_layout_alignment.py`, widths/DOM-identity pins). CALL: superseded, live
  behavior (byte-identical default DOM + stable live subtree) preserved without
  the class.
* `hb-tile-shade` — the installed full-bleed photo scrim. `origin/tiles-readability-fix`
  (merged before a0d7f39) replaced it with text-local darkening, pinned by
  `web/src/blocks/tiles/Tiles.test.tsx` ("darkens only behind the text, so the
  photo stays bright"). CALL: superseded by the later reviewed readability fix.

`Next: ` and `Generated image` strings live in the PYTHON text fallback
(`blocks/actions.py`, `blocks/images.py`), identical words in the candidate; in the
installed bundle they existed only inside its web-side markdown exporter
(`lib/markdown.ts`), which `a0d7f39` replaced with the ONE host writer
(`GET /blocks/<id>/markdown` → `hooks/text_fallback.py`). CALL: superseded, words
unchanged.

Block registry: live TYPES ∪ = candidate TYPES (candidate adds calendar, phases,
upnext, weather; NOTHING removed). Catalog block set: identical. REST paths: all
live paths present.

## 2. Python / recipes / hooks file-level outcomes (live working tree vs a0d7f39)

152 live files byte-identical; 5 live-only files; the rest differ. What the
differences DO, grouped (full per-file list in the audit log, r4-audit/):

* **live-only files, PORTED** — `hooks/media_provenance.py` (post_tool_call
  observer remembering local generated-image paths; registered as a SECOND
  post_tool_call hook next to the branch's `note_tool_photos` — verified the real
  host keeps a LIST per hook name); `recipes/visual-judgment/SKILL.md` (the
  accepted judgment recipe, from `4437bd7`); `evals/model_choice.py` +
  `evals/evidence/*.json` (kept as historical transcripts; the strict
  schema-hash pin became a loud drift-skip because the branch legitimately edited
  the schema after the capture — recapture nags, CI never lies).
* **live-only code in shared files, PORTED** — `core/store.py` (Library:
  `pin/unpin/update_entry/load_library/save_library/title_of` + the five
  envelope-word readers; byte-verbatim), `dashboard/plugin_api.py` (the three
  `/library` doors verbatim; `density/palette/motion/as_of/live` answer keys on
  `GET /blocks/{id}`), `blocks/common.py` (`is_local_path`, `choice_word`,
  `DENSITY/PALETTE/MOTION`, `as_of_line`, `live_flag`), `blocks/images.py` (base
  version verbatim: local-path drawable + "(generated image)" text),
  `tools/show_blocks.py` (five envelope words + schema parameter descriptions —
  `describe()` untouched, pin stays).
* **branch-wins differences (superseded live wording; NO lost behavior)** —
  `tools/market_history.py` (live still has the glibc-only `%-d`; the branch has
  the accepted fix `3a90471`), `plugin.yaml`/`core/manifest.py` versions
  (branch 0.3.0 + 15 tools — superset of live's 4), README/CONTRIBUTING/recipe
  wording (branch docs describe the branch's shipped feature set, which now
  includes everything live had), `core/catalog.json` (identical block set; branch
  wording matches its wider kinds), the `.github` templates (`a0d7f39` moved
  ideas to DISCUSSION_TEMPLATE; merge-install never deletes the live files).
* **live-vs-baseline evening patches** — the 15:18–19:11 Nov 27 patches (chart
  kinds incl. waterfall, cards display) are already inside the branch via
  `feat/cards-display` (kinds: live ∪ = branch ∪; the branch adds `range`); the
  waterfall strings count confirms it in the rebuilt bundle.

## 3. Behavior calls where live and branch genuinely disagreed

| # | disagreement | call | why |
|---|---|---|---|
| 1 | export chrome hidden while a board is expanded (branch) vs moves into the dialog (live) | **live wins** | installed feature; ported `hb-export-dialog`, `dialogMenu`, corner layer rides inside the dialog host; branch's corner geometry (GLOBAL stack) kept for the inline mode |
| 2 | pie slice click: branch = select/deselect, live = open detail dialog | **both** | first click picks AND opens (live's dialog one click from any slice); second click on the already-picked slice clears it (branch's lifecycle-wheel semantics, its tests keep passing) |
| 3 | followups footer order: live drew provenance ABOVE the strip, branch below | **branch wins** | accepted ordering in this branch's follow-ups lane; every word of both renders; documented here |
| 4 | interactive tables on plain string columns: branch reader DROPS the block, live draws filter+ticks | **live wins** | the live store holds this shape (board 75dfe8a3, verified by scan of `~/.hermes/plugin-data/hermes-genui/blocks`); reader now routes it to the structured work surface with derived ids; fresh writes still follow the branch's stricter Python contract |
| 5 | histogram without x (raw values): live bins them, branch needs counts+x | **live wins** | the live board 6eb10bba (verified); the reader now bins raw numbers into round edges again; x+counts form unchanged |
| 6 | scatter on category x (dots over labels): live draws it, branch reader only knows the numeric `points` shape | **live wins** | the live board 6eb10bba (verified); the legacy shape restored (value placement, clusters, ×n badge, cycle) while the numeric-axes pack keeps its file |
| 7 | blur clears the hover card (branch) vs keeps it when a dialog owns the keys (live) | **both** | blur-retention now applies only once a drawing has actually opened a drill dialog; never-drilled charts behave exactly as the branch pinned |
| 8 | provenance module structure (`core/provenance.ts` + footer absorbing a source block, live) vs inline no-echo footer (branch, maintainer note 2026-11-25) | **both, gated** | undeclared boards keep the branch rule byte-for-byte; a board that SPEAKS as_of/live gets the installed declared-provenance footer (absorbed source, chart sources, Live/Snapshot badge) |
| 9 | placement wrapper scheme (`hb-bare`, live) vs wrapper-free + slot identity (branch) | **branch wins** | same guarantees, newer mechanism (see §1) |
| 10 | tile scrim (live full-bleed vs branch text-local) | **branch wins** | later reviewed readability fix (see §1) |

## 4. Re-inventory of the candidate bundle

Rebuild twice, byte-identical: `1ed18317391266a9fd622762001568980328370f1d0cda7b8d70e323bab7f7eb`
(the shipped candidate after `75fbef8`'s scatter y-scale fix rebuilt the earlier
`1e37a198…` build; the marker audit below was re-run against these final bytes).

Against the installed bundle: **0 missing registration ids, 0 missing REST paths,
0 missing area strings, 0 missing feature strings** except the documented
supersessions; every live `hb-*` family present except `hb-bare` and
`hb-tile-shade` (both ruled superseded above). Additions beyond live, each
allowed by the card or by accepted branch lanes: rail (`hb-rail`), phases
(`hb-phase*`, `data-here`), tab badges (`badges:`), Today/pages/sidebar-nav
registrations + dashboard/pages/assistant REST (Living Boards, accepted upstream
of this card), weather/calendar/upnext/briefing blocks, chart pack additions.

## 5. Python/recipes/hooks outcome table

* identical: 152 files byte-equal (registry modules, store core, most tools/tests).
* live-only → PORTED: `hooks/media_provenance.py`, `recipes/visual-judgment/SKILL.md`,
  `evals/model_choice.py` (+2 evidence JSONs), plus the live-only CODE inside
  `core/store.py`, `dashboard/plugin_api.py`, `blocks/common.py`,
  `blocks/images.py`, `tools/show_blocks.py`, `__init__.py`.
* live-only → ruled superseded (no port): `web/` folder contents (live's web tree
  is stale upstream source, never the bundle's build source), `lib/markdown.ts`
  exporter (branch: one host writer), `.github/ISSUE_TEMPLATE/{idea,new-block}.yml`
  (branch moved them to DISCUSSION_TEMPLATE; a merge-install never deletes them on disk).
* differs → live wins: the six §3 rows marked live.
* differs → branch wins: market_history glibc fix, README/CONTRIBUTING wording,
  plugin.yaml version/tools lists, catalog wording, `hb-bare`/`hb-tile-shade` designs,
  `tests/evals/test_prompts_file.py` and the branch's whole evolved test corpus.
