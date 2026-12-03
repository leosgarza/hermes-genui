# t_6d5965ae — ring words never cut
Before (captures/before.json): IMPLEMENT drawn as IMPLE / IMPLEM, VERIFY as VERIF, MAINTAIN as MAINT / MAINTA.
After (captures/after.json): word whole inside the ring when it reaches 9px; otherwise whole just under the ring.
BUILD stays inside both rings. Full text also in svg <title> + aria-label. No hover card exists on cards.
Real Chrome (headless, 2x). web: 1206 tests pass, tsc clean. Rebuilt desktop/plugin.js.
