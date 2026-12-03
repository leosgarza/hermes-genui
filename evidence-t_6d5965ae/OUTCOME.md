# t_6d5965ae — ring words never cut (round 4, simplified)
Rule: no word inside the ring; the stage word is one caption line under it (11px, white-space wraps only at spaces, keep-all, no ellipsis/abbreviation/slice).
Full word also in caption title, svg <title>, aria-label.
Asserting real-Chrome matrix: web/src/blocks/cards/Cards.chrome.test.ts (in the vitest suite) and evidence drive.mjs (exit 1 on failure; captures4/).

## Round 5
- Cause of the 429px cards: the 1-column grid track was `1fr` (min-content floor) and `.hb-card`/ring wrap could not shrink. Now `minmax(0,1fr)`, `.hb-card{min-width:0}`, ring wrap shrinkable, caption `overflow-wrap:anywhere; max-width:100%`.
- Documented exception: a single unbroken token wider than the card content (30-char "SUPERCALIFRAGILISTICEXPIALIDOCIOUS" at 240px) wraps inside the token rather than leave the card. Everything that fits stays whole; multi-word labels wrap only at spaces.
- Cards.chrome.test.ts asserts measured card width == 240/360/760 (±1), caption == full label, caption box inside card, single fitting words one line. Matrix JSON: captures5/matrix.json (42 rows).

## Round 6
- Cause: ring wrapper could shrink (flex 0 1) so overflow-wrap:anywhere broke a word that fit the card. Now wrapper flex:0 0 auto, max-width:100