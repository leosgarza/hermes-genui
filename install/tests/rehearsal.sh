#!/bin/zsh
# rehearsal.sh — prove install.sh and rollback.sh against fake $HOME copies of the REAL live dirs.
# Round-4 contract: whole-directory renames, NEVER a delete. Nothing here touches the real machine
# outside the disposable fake homes it creates (and /tmp scratch). Cases:
#   A  good install (existed)   → exit 0; installed plugin tree == STAGE exactly; BOTH baselines
#                                 moved into the backup complete (symlink + mode fixtures included)
#                                 and verified against pristine inventories; journal closed
#   B  host freshness           → the INSTALLED HOST's verbatim materializeDesktopHalf comparison
#                                 (tests/host-freshness.mjs from electron-main.mjs) leaves the fake
#                                 install untouched; the seconds-precision CONTROL republishes; the
#                                 stamp equals the host's statSync mtimeMs BIT-FOR-BIT; repo kept
#   C  tampered STAGE           → exit 1 BEFORE any write: trees unchanged, no backup claimed, no
#                                 staging sibling created
#   D  collision names          → pre-seeded backup dir names AND a pre-seeded staging sibling are
#                                 never reused/nested/polluted; fresh -N names claimed; success
#   E  rollback keeps user edits→ post-install ADDED file, MODIFIED installed file, CHMOD all
#                                 survive byte-exact in the moved-aside tree (printed); targets are
#                                 back to pristine (diff -r + inventory checks both pass)
#   F  absence restored BY RENAME→ empty-home install; rollback makes both targets ABSENT again by
#                                 MOVING them into the rolledback dir (kept, never rm'd)
#   G  refuse ambiguous/tampered→ extra file / deleted file / file->symlink type change / chmod
#                                 drift inside a backed-up baseline; missing INVENTORY; missing
#                                 STATE; a v1 journal; an absent-record with a baseline standing —
#                                 each REFUSES before any change: trees byte-unchanged, no
#                                 rolledback dir claimed
#   H  fault injection          → forced mv failure at the plugins swap-in; forced failure at the
#                                 desktop swap-in (the between-the-two-swaps seam); a forced
#                                 journal-write failure after both swaps; and the swap seam on an
#                                 ABSENT baseline: install exits non-zero and the AUTO-REVERT puts
#                                 every tree back exactly as found (absent stays absent), journals
#                                 UNDO, keeps the candidate payload; the recommended rollback on
#                                 such a reverted backup then REFUSES without moving anything
#   I  crash recovery           → a torn journal (killed after swap-out, before swap-in): rollback
#                                 renames the baseline back and LEAVES the never-displaced tree
#   J  second rollback          → a spent backup refuses "nothing left to restore", moves nothing
#   K  never-delete audit       → no rm/rmdir/unlink/-delete and no launchctl/killall/osascript in
#                                 executable positions of either shipped script
set -u -e
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"           # install/
REAL_HOME="${REAL_HOME:-$HOME}"
LIVE_PLUGINS="$REAL_HOME/.hermes/plugins/hermes-genui"
LIVE_DESKTOP="$REAL_HOME/.hermes/desktop-plugins/hermes-genui"
WORK="$(mktemp -d /tmp/genui-rehearse.XXXXXX)"
SHIM="$WORK/shim"
trap 'chflags -R nouchg "$WORK" 2>/dev/null; rm -rf "$WORK"' EXIT
ok()   { print "PASS: $*"; }
bad()  { print -u2 "FAIL: $*"; exit 1; }
unchanged() { diff -r "$1" "$2" > /dev/null; }   # file-for-file, byte-for-byte
treeinv() { python3 "$ROOT/tree-inventory.py" "$@"; }

# shims: a pinned date (deterministic names) and a one-shot mv sabotager (fault injection).
mkdir -p "$SHIM"
cat > "$SHIM/date" <<'SH'
#!/bin/zsh
case "$*" in
  *%Y%m%dT%H%M%S*) print ${FIXED_TS:-20260101T000000} ;;
  *) exec /bin/date "$@" ;;
esac
SH
cat > "$SHIM/mv" <<'SH'
#!/bin/zsh
if [ -n "${MV_FAIL_SRC:-}" ] && [ "$1" = "$MV_FAIL_SRC" ] && [ "$2" = "${MV_FAIL_DST:-}" ]; then
  print -u2 "mv-shim: injected rename failure: $1 -> $2"
  exit 1
fi
exec /bin/mv "$@"
SH
chmod +x "$SHIM/date" "$SHIM/mv"

print "=== rehearsal against fake \$HOME copies of the real live dirs (source: $REAL_HOME) ==="
[ -d "$LIVE_PLUGINS" ] || bad "no live plugin dir to copy"

mkhome() {  # mkhome <dir> — fake home seeded with byte copies of both REAL live dirs, + fixtures
  local H="$1"
  mkdir -p "$H/.hermes/plugins" "$H/.hermes/desktop-plugins" "$H/.hermes/backups"
  ditto "$LIVE_PLUGINS" "$H/.hermes/plugins/hermes-genui"
  ditto "$LIVE_DESKTOP" "$H/.hermes/desktop-plugins/hermes-genui"
  # fixtures the inventory must capture (symlink TARGET + MODE bit), mirroring what the REAL
  # live plugin dir holds today (.git, .backup-cards-*, __pycache__): the wholesale rename keeps
  # them all; these two prove completeness mechanically.
  ln -s README.md "$H/.hermes/plugins/hermes-genui/link-to-readme"
  print 'user script' > "$H/.hermes/plugins/hermes-genui/user-tool.sh"
  chmod 700 "$H/.hermes/plugins/hermes-genui/user-tool.sh"
  print "$H"
}
pristine_inv() {  # pristine_inv <home> <tag> — inventories of the current (baseline) trees
  treeinv write "$1/.hermes/plugins/hermes-genui" "$WORK/$2-plugins.inv"
  treeinv write "$1/.hermes/desktop-plugins/hermes-genui" "$WORK/$2-desktop.inv"
}
B_SHA="$(shasum -a 256 < "$ROOT/STAGE/desktop/plugin.js")"

# --- A good install over an existing baseline --------------------------------------------------------
HA="$(mkhome "$WORK/A")"
ditto "$HA/.hermes/plugins/hermes-genui" "$WORK/A-pristine-plugins"
ditto "$HA/.hermes/desktop-plugins/hermes-genui" "$WORK/A-pristine-desktop"
pristine_inv "$HA" A
HOME="$HA" "$ROOT/install.sh" > "$WORK/A.out" || bad "A: install.sh exited non-zero: $(tail -5 "$WORK/A.out")"
grep -q "install OK" "$WORK/A.out" || bad "A: no success line"
# the installed plugin tree is EXACTLY STAGE (wholesale swap, not a merge) and the bundle matches
unchanged "$ROOT/STAGE" "$HA/.hermes/plugins/hermes-genui" || bad "A: installed plugin tree != STAGE"
[ "$(shasum -a 256 < "$HA/.hermes/desktop-plugins/hermes-genui/plugin.js")" = "$B_SHA" ] \
  || bad "A: desktop bundle differs from STAGE"
[ "$(shasum -a 256 < "$HA/.hermes/plugins/hermes-genui/desktop/plugin.js")" = "$B_SHA" ] \
  || bad "A: plugin-side bundle differs from STAGE"
( cd "$HA/.hermes/plugins/hermes-genui" && shasum -a 256 -c "$ROOT/MANIFEST.sha256" ) > /dev/null \
  || bad "A: manifest mismatch at the installed location"
BN_A="$(find "$HA/.hermes/backups" -maxdepth 1 -name "genui-live-*" | sort -V | tail -1)"
# the baselines moved in COMPLETE and byte-exact: every pristine entry survives — regular files,
# the symlink (with its target), directories, the 700 mode bit
unchanged "$BN_A/plugins-hermes-genui" "$WORK/A-pristine-plugins" || bad "A: moved plugins baseline != pristine"
unchanged "$BN_A/desktop-plugins-hermes-genui" "$WORK/A-pristine-desktop" || bad "A: moved desktop baseline != pristine"
treeinv check "$BN_A/plugins-hermes-genui" "$WORK/A-plugins.inv" > /dev/null || bad "A: plugins baseline fails its pristine inventory"
treeinv check "$BN_A/desktop-plugins-hermes-genui" "$WORK/A-desktop.inv" > /dev/null || bad "A: desktop baseline fails its pristine inventory"
# the recorded inventory covers types, link targets and modes — not just hashes
TAB=$'\t'
grep -q "^L${TAB}.*${TAB}link-to-readme\$" "$BN_A/INVENTORY.plugins-hermes-genui" || bad "A: INVENTORY has no symlink entry (with its target)"
grep -q "^F${TAB}0o700${TAB}.*${TAB}user-tool.sh\$" "$BN_A/INVENTORY.plugins-hermes-genui" || bad "A: INVENTORY has no mode entry for the 700 file"
# journal complete, staging siblings consumed by their renames, nothing left behind
for L in "TARGET plugins-hermes-genui existed" "TARGET desktop-plugins-hermes-genui existed" \
         "DONE swap-out plugins-hermes-genui" "DONE inventory plugins-hermes-genui" \
         "DONE swap-in plugins-hermes-genui" "DONE swap-out desktop-plugins-hermes-genui" \
         "DONE inventory desktop-plugins-hermes-genui" "DONE swap-in desktop-plugins-hermes-genui" \
         "DONE stamp" "DONE verify" "DONE install"; do
  grep -Fq -- "$L" "$BN_A/STATE" || bad "A: journal missing: $L"
done
[ -z "$(find "$HA/.hermes/plugins" "$HA/.hermes/desktop-plugins" -maxdepth 1 -name '*genui-new*' -print -quit)" ] \
  || bad "A: staging siblings left behind after success"
ok "A good install: trees swapped by rename; baseline moved complete (symlink+mode proven) and inventoried; journal closed"

# --- B host freshness (the real host comparison, plus its staleness control) -------------------------
node "$HERE/host-freshness.mjs" "$HA" > "$WORK/B.json" || bad "B: host logic would REPUBLISH the installed tree: $(cat "$WORK/B.json")"
grep -q '"republished": false' "$WORK/B.json" || bad "B: republished flag wrong"
grep -q '"returnedTarget": null' "$WORK/B.json" || bad "B: the host would still touch the tree"
python3 - "$WORK/B.json" <<'PY'
import json, sys
d = json.load(open(sys.argv[1]))
assert d["markerSourceMtimeMs"] == d["hostFileMtimeMs"], \
    f"marker {d['markerSourceMtimeMs']!r} != host mtimeMs {d['hostFileMtimeMs']!r} — not bit-exact"
PY
[ "$?" = 0 ] || bad "B: the desktop-half stamp is not the host's exact mtimeMs"
MB="$HA/.hermes/desktop-plugins/hermes-genui/.hermes-package.json"
cp "$MB" "$WORK/B-marker-backup"
python3 - "$MB" <<'PY'
import json, sys
p = sys.argv[1]; m = json.load(open(p))
m["sourceMtimeMs"] = int(m["sourceMtimeMs"] // 1000)   # like stat -f %m: whole seconds (the old defect)
json.dump(m, open(p, "w"), indent=2)
PY
if node "$HERE/host-freshness.mjs" "$HA" > "$WORK/B2.json" 2>&1; then
  bad "B control: host accepted a seconds-precision marker (it must not)"
fi
grep -q '"republished": true' "$WORK/B2.json" || bad "B control: the stale marker did not trigger republish"
cp "$WORK/B-marker-backup" "$MB"
node "$HERE/host-freshness.mjs" "$HA" > /dev/null || bad "B: marker restore failed the freshness check"
# the origin metadata survives the wholesale swap: today's live marker carries repo= from the
# baseline's .git (now inside the backup); the new stamp must keep it
grep -q '"repo"' "$MB" || bad "B: the stamped marker lost the packageOrigin repo metadata"
ok "B host freshness: the installed host's own comparison leaves the tree untouched; stale control republishes; repo kept"

# --- C tampered STAGE: refused before ANY write anywhere ---------------------------------------------
HC="$(mkhome "$WORK/C")"
ditto "$HC/.hermes/plugins/hermes-genui" "$WORK/C-pristine-plugins"
ditto "$HC/.hermes/desktop-plugins/hermes-genui" "$WORK/C-pristine-desktop"
ditto "$ROOT" "$WORK/C-stage"                       # full copy of install/ — the tamper lands here
printf 'tampered' >> "$WORK/C-stage/STAGE/desktop/plugin.js"
HOME="$HC" "$WORK/C-stage/install.sh" > "$WORK/C.out" 2>&1 && bad "C: tampered STAGE exited 0"
grep -q "does not match MANIFEST" "$WORK/C.out" || bad "C: wrong failure: $(cat "$WORK/C.out")"
unchanged "$HC/.hermes/plugins/hermes-genui" "$WORK/C-pristine-plugins" || bad "C: the plugin tree was modified"
unchanged "$HC/.hermes/desktop-plugins/hermes-genui" "$WORK/C-pristine-desktop" || bad "C: the desktop tree was modified"
[ -z "$(ls -A "$HC/.hermes/backups")" ] || bad "C: a backup dir was claimed before validation"
[ -z "$(find "$HC/.hermes/plugins" "$HC/.hermes/desktop-plugins" -maxdepth 1 -name '*genui-new*' -print -quit)" ] \
  || bad "C: a staging sibling was created before validation"
ok "C tampered STAGE: refused before ANY write; both trees byte-unchanged; no backup, no staging"

# --- D collision: same-second backup names AND a pre-seeded staging sibling ---------------------------
HD="$(mkhome "$WORK/D")"
mkdir -p "$HD/.hermes/backups/genui-live-20260101T000000" "$HD/.hermes/backups/genui-live-20260101T000000-1"
print 'mine' > "$HD/.hermes/backups/genui-live-20260101T000000/marker.txt"
print 'mine' > "$HD/.hermes/backups/genui-live-20260101T000000-1/marker.txt"
mkdir -p "$HD/.hermes/plugins/hermes-genui.genui-new.20260101T000000"
print 'stale staging' > "$HD/.hermes/plugins/hermes-genui.genui-new.20260101T000000/stale.txt"
env PATH="$SHIM:$PATH" FIXED_TS=20260101T000000 HOME="$HD" "$ROOT/install.sh" > "$WORK/D.out" \
  || bad "D: install failed: $(tail -3 "$WORK/D.out")"
grep -q "claimed fresh backup dir .*genui-live-20260101T000000-2" "$WORK/D.out" \
  || bad "D: did not claim -2 atomically: $(grep claimed "$WORK/D.out")"
grep -q "staged + verified plugin payload: .*hermes-genui.genui-new.20260101T000000-1" "$WORK/D.out" \
  || bad "D: did not claim a fresh -1 staging name: $(grep staged "$WORK/D.out")"
[ "$(cat "$HD/.hermes/backups/genui-live-20260101T000000/marker.txt")" = "mine" ] \
  || bad "D: the same-second backup dir was reused or nested into"
[ "$(cat "$HD/.hermes/backups/genui-live-20260101T000000-1/marker.txt")" = "mine" ] \
  || bad "D: the -1 backup dir was reused or nested into"
[ "$(cat "$HD/.hermes/plugins/hermes-genui.genui-new.20260101T000000/stale.txt")" = "stale staging" ] \
  || bad "D: the pre-seeded staging dir was reused or polluted"
ok "D collision: backup names AND staging siblings are claimed fresh; pre-existing dirs untouched"

# --- E rollback keeps EVERY post-install user change (added, modified, chmod) -------------------------
HE="$(mkhome "$WORK/E")"
ditto "$HE/.hermes/plugins/hermes-genui" "$WORK/E-pristine-plugins"
ditto "$HE/.hermes/desktop-plugins/hermes-genui" "$WORK/E-pristine-desktop"
pristine_inv "$HE" E
HOME="$HE" "$ROOT/install.sh" > "$WORK/E.out" || bad "E: install failed: $(tail -3 "$WORK/E.out")"
# the reviewer's exact scenario, now under the keep-everything contract:
print 'user data created after install' > "$HE/.hermes/plugins/hermes-genui/added-after-install.txt"
print 'user appended a note' >> "$HE/.hermes/plugins/hermes-genui/desktop/plugin.js"
chmod 600 "$HE/.hermes/desktop-plugins/hermes-genui/plugin.js"
ditto "$HE/.hermes/plugins/hermes-genui" "$WORK/E-drifted-plugins"
ditto "$HE/.hermes/desktop-plugins/hermes-genui" "$WORK/E-drifted-desktop"
BN_E="$(find "$HE/.hermes/backups" -maxdepth 1 -name "genui-live-*" | sort -V | tail -1)"
NB0="$(find "$HE/.hermes/backups" -maxdepth 1 -name "genui-rolledback-*" 2>/dev/null | wc -l | tr -d ' ')"
HOME="$HE" "$ROOT/rollback.sh" > "$WORK/E2.out" || bad "E: rollback exited non-zero: $(tail -5 "$WORK/E2.out")"
# the targets are back to the PRISTINE baselines — content, the symlink target, the 700 mode bit
unchanged "$HE/.hermes/plugins/hermes-genui" "$WORK/E-pristine-plugins" || bad "E: plugins differ from pristine"
unchanged "$HE/.hermes/desktop-plugins/hermes-genui" "$WORK/E-pristine-desktop" || bad "E: desktop differs from pristine"
treeinv check "$HE/.hermes/plugins/hermes-genui" "$WORK/E-plugins.inv" > /dev/null || bad "E: restored plugins fail the pristine inventory"
treeinv check "$HE/.hermes/desktop-plugins/hermes-genui" "$WORK/E-desktop.inv" > /dev/null || bad "E: restored desktop fail the pristine inventory"
ROLL_E="$(find "$HE/.hermes/backups" -maxdepth 1 -name "genui-rolledback-*" | sort -V | tail -1)"
NB1="$(find "$HE/.hermes/backups" -maxdepth 1 -name "genui-rolledback-*" | wc -l | tr -d ' ')"
[ "$NB1" = "$((NB0 + 1))" ] || bad "E: the moved-aside dir was not claimed fresh"
grep -q "moved aside" "$WORK/E2.out" || bad "E: the report never mentions the moved-aside trees"
# the user's post-install bytes survived byte-exact in the moved-aside tree
[ "$(cat "$ROLL_E/plugins-hermes-genui/added-after-install.txt")" = "user data created after install" ] \
  || bad "E: the added-after-install user file did NOT survive"
cmp -s "$ROLL_E/plugins-hermes-genui/desktop/plugin.js" "$WORK/E-drifted-plugins/desktop/plugin.js" \
  || bad "E: the user's modified plugin.js did NOT survive byte-exact"
[ "$(stat -f %Lp "$ROLL_E/desktop-plugins-hermes-genui/plugin.js")" = "600" ] \
  || bad "E: the user's post-install chmod did NOT survive (Terra's permission observation)"
# and the backup journal/inventories still stand (the baseline trees were renamed back out)
[ -f "$BN_E/STATE" ] && [ -f "$BN_E/INVENTORY.plugins-hermes-genui" ] || bad "E: the backup journal/inventory was damaged"
ok "E rollback: post-install ADDED file, MODIFIED installed file and CHMOD all kept byte-exact in the printed moved-aside dir; targets restored pristine (inventory-verified)"

# --- F absence restored BY RENAME (installed trees are MOVED to the rolledback dir, never rm'd) -------
HF="$WORK/F"; mkdir -p "$HF/.hermes/backups"
HOME="$HF" "$ROOT/install.sh" > "$WORK/F.out" || bad "F: install into an empty home failed: $(tail -3 "$WORK/F.out")"
[ -d "$HF/.hermes/plugins/hermes-genui" ] || bad "F: install did not create the plugin tree"
BN_F="$(find "$HF/.hermes/backups" -maxdepth 1 -name "genui-live-*" | sort -V | tail -1)"
grep -Fq "TARGET plugins-hermes-genui absent" "$BN_F/STATE" || bad "F: absence not recorded in the journal"
grep -Fq "TARGET desktop-plugins-hermes-genui absent" "$BN_F/STATE" || bad "F: absence not recorded (desktop)"
[ ! -e "$BN_F/plugins-hermes-genui" ] || bad "F: a baseline was moved for an absent target"
HOME="$HF" "$ROOT/rollback.sh" > "$WORK/F2.out" || bad "F: rollback of an absent-baseline install failed: $(tail -5 "$WORK/F2.out")"
[ ! -e "$HF/.hermes/plugins/hermes-genui" ] || bad "F: plugin tree survived rollback although it had not existed"
[ ! -e "$HF/.hermes/desktop-plugins/hermes-genui" ] || bad "F: desktop tree survived rollback although it had not existed"
grep -q "restored absence" "$WORK/F2.out" || bad "F: no absence line printed"
ROLL_F="$(find "$HF/.hermes/backups" -maxdepth 1 -name "genui-rolledback-*" | sort -V | tail -1)"
[ "$(shasum -a 256 < "$ROLL_F/desktop-plugins-hermes-genui/plugin.js")" = "$B_SHA" ] \
  || bad "F: the moved-aside installed tree lost its bundle bytes"
ok "F absence: recorded absent in the journal; rollback restores ABSENCE by moving the installed trees into the kept rolledback dir — zero deletes"

# --- G tampered / ambiguous backups: refuse BEFORE touching anything ---------------------------------
# One seeded install; the backup dir is SNAPSHOT-restored before each tamper so the cases are
# independent (each refusal is proven atomic on its own).
HG="$(mkhome "$WORK/G")"
HOME="$HG" "$ROOT/install.sh" > "$WORK/G-install.out" 2>&1 || bad "G: seed install failed: $(tail -3 "$WORK/G-install.out")"
BN_G="$(find "$HG/.hermes/backups" -maxdepth 1 -name "genui-live-*" | sort -V | tail -1)"
ditto "$BN_G" "$WORK/G-backup-pristine"
gcase() {  # gcase <name> <tamper-fn> <grep-token>
  local NAME="$1" TAMPER="$2" TOK="$3" H="$HG"
  local BN="$H/.hermes/backups/$(basename "$BN_G")"
  rm -rf "$BN"; ditto "$WORK/G-backup-pristine" "$BN"
  ditto "$H/.hermes/plugins/hermes-genui" "$WORK/$NAME-before-plugins"
  ditto "$H/.hermes/desktop-plugins/hermes-genui" "$WORK/$NAME-before-desktop"
  local NB_BEFORE NB_AFTER
  NB_BEFORE="$(find "$H/.hermes/backups" -maxdepth 1 -name "genui-rolledback-*" 2>/dev/null | wc -l | tr -d ' ')"
  $TAMPER "$BN"
  if HOME="$H" "$ROOT/rollback.sh" "$BN" > "$WORK/$NAME.out" 2>&1; then
    bad "$NAME: rollback exited 0 on a $TOK-tampered backup"
  fi
  grep -qi "$TOK" "$WORK/$NAME.out" || bad "$NAME: unexpected refusal reason: $(cat "$WORK/$NAME.out")"
  unchanged "$H/.hermes/plugins/hermes-genui" "$WORK/$NAME-before-plugins" || bad "$NAME: the plugin tree moved despite the refusal"
  unchanged "$H/.hermes/desktop-plugins/hermes-genui" "$WORK/$NAME-before-desktop" || bad "$NAME: the desktop tree moved despite the refusal"
  NB_AFTER="$(find "$H/.hermes/backups" -maxdepth 1 -name "genui-rolledback-*" 2>/dev/null | wc -l | tr -d ' ')"
  [ "$NB_BEFORE" = "$NB_AFTER" ] || bad "$NAME: a rolledback dir was claimed despite the refusal"
  print "PASS: $NAME ($TOK): refused before any change; trees byte-unchanged; no rolledback dir claimed"
}
tamper_extra()   { print 'surprise' > "$1/plugins-hermes-genui/added-to-backup.txt"; }
tamper_deleted() { rm "$1/plugins-hermes-genui/user-tool.sh"; }
tamper_type()    { local f="$1/plugins-hermes-genui/user-tool.sh"; rm "$f"; ln -s /tmp/elsewhere "$f"; }
tamper_mode()    { chmod 644 "$1/plugins-hermes-genui/user-tool.sh"; }
tamper_noinv()   { rm "$1/INVENTORY.plugins-hermes-genui"; }
tamper_nostate() { rm "$1/STATE"; }
tamper_v1()      { print 'v1-era journal' > "$1/STATE"; }
gcase G-extra    tamper_extra   "ADDED"
gcase G-deleted  tamper_deleted "REMOVED"
gcase G-type     tamper_type    "TYPE"
gcase G-mode     tamper_mode    "MODE"
gcase G-noinv    tamper_noinv   "INVENTORY"
gcase G-nostate  tamper_nostate "STATE"
gcase G-v1       tamper_v1      "v2"
# an absent-record with a baseline standing in the backup is inconsistent: hand-built
mkdir -p "$WORK/G-absent-inv/plugins-hermes-genui"
print 'GENUI-INSTALL-JOURNAL v2 ts=x stage=y' > "$WORK/G-absent-inv/STATE"
print 'TARGET plugins-hermes-genui absent' >> "$WORK/G-absent-inv/STATE"
print 'TARGET desktop-plugins-hermes-genui absent' >> "$WORK/G-absent-inv/STATE"
print 'x' > "$WORK/G-absent-inv/plugins-hermes-genui/stray"
if HOME="$HG" "$ROOT/rollback.sh" "$WORK/G-absent-inv" > "$WORK/G-absent-inv.out" 2>&1; then
  bad "G-absent-inconsistent: rollback accepted an absent record with a baseline standing in the backup"
fi
grep -qi "inconsistent" "$WORK/G-absent-inv.out" || bad "G-absent-inconsistent: wrong reason: $(cat "$WORK/G-absent-inv.out")"
NB_G="$(find "$HG/.hermes/backups" -maxdepth 1 -name "genui-rolledback-*" 2>/dev/null | wc -l | tr -d ' ')"
[ "$NB_G" = "0" ] || bad "G: some refused rollback claimed a rolledback dir after all"
ok "G: extra/deleted/type/mode drift in a baseline, missing INVENTORY, missing STATE, a v1 journal and an inconsistent absent-record ALL refuse before any change — zero tree moves, zero rolledback dirs across the whole sequence"

# --- H fault injection during install: the auto-revert restores every tree exactly ---------------------
hcase() {  # hcase <name> <home> <mv|journal> <src-or-line> [dst]
  local NAME="$1" H="$2" MODE="$3" A4="$4" A5="${5:-}"
  if [ "$MODE" = mv ]; then
    env PATH="$SHIM:$PATH" FIXED_TS=20260101T000099 MV_FAIL_SRC="$A4" MV_FAIL_DST="$A5" \
      HOME="$H" "$ROOT/install.sh" > "$WORK/$NAME.out" 2>&1 \
      && bad "$NAME: install exited 0 despite the injected mv failure"
  else
    env PATH="$SHIM:$PATH" FIXED_TS=20260101T000099 GENUI_TEST_FAIL_JOURNAL_AT="$A4" \
      HOME="$H" "$ROOT/install.sh" > "$WORK/$NAME.out" 2>&1 \
      && bad "$NAME: install exited 0 despite the injected journal failure"
  fi
  unchanged "$H/.hermes/plugins/hermes-genui" "$WORK/$NAME-pristine-plugins" \
    || bad "$NAME: the plugins tree was NOT restored after the failed install"
  unchanged "$H/.hermes/desktop-plugins/hermes-genui" "$WORK/$NAME-pristine-desktop" \
    || bad "$NAME: the desktop tree was NOT restored after the failed install"
  grep -q "REVERTED" "$WORK/$NAME.out" || bad "$NAME: no REVERTED report: $(tail -5 "$WORK/$NAME.out")"
  local BN; BN="$(find "$H/.hermes/backups" -maxdepth 1 -name "genui-live-*" | sort -V | tail -1)"
  grep -q "^UNDO" "$BN/STATE" || bad "$NAME: the journal records no UNDO step"
  ok "$NAME: install failed by injection, the auto-revert restored both trees byte-exact, UNDO journaled"
}
hh() {  # hh <name> — seeded home + pristine snapshots under the pinned 20260101T000099 names
  local NAME="$1" H; H="$(mkhome "$WORK/$NAME")"
  ditto "$H/.hermes/plugins/hermes-genui" "$WORK/$NAME-pristine-plugins"
  ditto "$H/.hermes/desktop-plugins/hermes-genui" "$WORK/$NAME-pristine-desktop"
  print "$H"
}
H1="$(hh H-plugin-swapin)"
hcase H-plugin-swapin "$H1" mv "$H1/.hermes/plugins/hermes-genui.genui-new.20260101T000099" "$H1/.hermes/plugins/hermes-genui"
# the recommended rollback on the reverted backup must REFUSE and move nothing
BN_H1="$(find "$H1/.hermes/backups" -maxdepth 1 -name "genui-live-*" | sort -V | tail -1)"
ditto "$H1/.hermes/plugins/hermes-genui" "$WORK/H1-after-revert-plugins"
if HOME="$H1" "$ROOT/rollback.sh" "$BN_H1" > "$WORK/H1-rollback.out" 2>&1; then
  bad "H1-rollback: rollback claimed work on a fully auto-reverted install (exit 0)"
fi
grep -qi "nothing left to restore" "$WORK/H1-rollback.out" || bad "H1-rollback: wrong reason: $(cat "$WORK/H1-rollback.out")"
unchanged "$H1/.hermes/plugins/hermes-genui" "$WORK/H1-after-revert-plugins" || bad "H1-rollback: trees moved despite the refusal"
ok "H1-rollback: on the reverted backup rollback refuses 'nothing left to restore', trees byte-unchanged"
H2="$(hh H-desktop-swapin)"
hcase H-desktop-swapin "$H2" mv "$H2/.hermes/desktop-plugins/hermes-genui.genui-new.20260101T000099" "$H2/.hermes/desktop-plugins/hermes-genui"
H3="$(hh H-journal-state)"
hcase H-journal-state "$H3" journal "INTENT stamp"
# H4: the between-the-swaps seam on an ABSENT baseline: the revert must restore ABSENCE by renames
H4="$WORK/H4"; mkdir -p "$H4/.hermes/backups"
env PATH="$SHIM:$PATH" FIXED_TS=20260101T000099 \
  MV_FAIL_SRC="$H4/.hermes/desktop-plugins/hermes-genui.genui-new.20260101T000099" \
  MV_FAIL_DST="$H4/.hermes/desktop-plugins/hermes-genui" \
  HOME="$H4" "$ROOT/install.sh" > "$WORK/H4.out" 2>&1 \
  && bad "H4: install exited 0 despite the injected failure (absent baseline)"
[ ! -e "$H4/.hermes/plugins/hermes-genui" ] || bad "H4: the absent-baseline plugin tree was NOT reverted to absent"
[ ! -e "$H4/.hermes/desktop-plugins/hermes-genui" ] || bad "H4: the desktop tree survived the revert on an absent baseline"
BN_H4="$(find "$H4/.hermes/backups" -maxdepth 1 -name "genui-live-*" | sort -V | tail -1)"
grep -q "^UNDO" "$BN_H4/STATE" || bad "H4: no UNDO journaled"
KEEP="$(find "$H4/.hermes" -maxdepth 3 -name '*genui-new*' -type d)"
[ -n "$KEEP" ] || bad "H4: the candidate payload was deleted instead of kept"
KEEP_BUNDLE="$(find "$H4/.hermes" -name plugin.js -path '*genui-new*' -print -quit)"
[ -n "$KEEP_BUNDLE" ] && [ "$(shasum -a 256 < "$KEEP_BUNDLE")" = "$B_SHA" ] \
  || bad "H4: the kept candidate bundle lost its bytes"
grep -q "REVERTED" "$WORK/H4.out" || bad "H4: no REVERTED report"
ok "H4 absent-baseline seam: both targets back to ABSENT by renames, UNDO journaled, candidate payload kept byte-exact (never deleted)"

# --- I crash recovery: a torn journal (killed after swap-out, before swap-in) --------------------------
# Build the state a kill -9 leaves between the two renames of the plugins swap: journal cut after
# the swap-out DONE line, the baseline IN the backup, the live tree GONE. Rollback must finish the
# recovery by renaming the baseline back and must NOT touch the desktop half (never displaced).
HI="$(mkhome "$WORK/I")"
ditto "$HI/.hermes/plugins/hermes-genui" "$WORK/I-pristine-plugins"
ditto "$HI/.hermes/desktop-plugins/hermes-genui" "$WORK/I-pristine-desktop"
BI="$HI/.hermes/backups/genui-live-CRASH"
mkdir -p "$BI"
mv "$HI/.hermes/plugins/hermes-genui" "$BI/plugins-hermes-genui"
treeinv write "$BI/plugins-hermes-genui" "$BI/INVENTORY.plugins-hermes-genui"
{ print "GENUI-INSTALL-JOURNAL v2 ts=CRASH stage=/x"
  print "TARGET plugins-hermes-genui existed"
  print "TARGET desktop-plugins-hermes-genui existed"
  print "DONE swap-out plugins-hermes-genui" } > "$BI/STATE"
HOME="$HI" "$ROOT/rollback.sh" "$BI" > "$WORK/I.out" || bad "I: rollback could not recover the torn journal: $(tail -5 "$WORK/I.out")"
unchanged "$HI/.hermes/plugins/hermes-genui" "$WORK/I-pristine-plugins" || bad "I: recovered plugins tree != pristine"
unchanged "$HI/.hermes/desktop-plugins/hermes-genui" "$WORK/I-pristine-desktop" || bad "I: the never-displaced desktop tree was touched"
grep -q "will NOT be touched" "$WORK/I.out" || bad "I: no leave-plan reported for the desktop half"
ok "I crash recovery: rollback renames the baseline back from the torn journal and leaves the never-displaced tree alone"

# --- J a backup already rolled back: refuses, moves nothing -------------------------------------------
JJ="$(mkhome "$WORK/J")"
HOME="$JJ" "$ROOT/install.sh" > "$WORK/J-install.out" 2>&1 || bad "J: install failed: $(tail -3 "$WORK/J-install.out")"
BN_J="$(find "$JJ/.hermes/backups" -maxdepth 1 -name "genui-live-*" | sort -V | tail -1)"
HOME="$JJ" "$ROOT/rollback.sh" "$BN_J" > "$WORK/J.out" 2>&1 || bad "J: first rollback failed: $(tail -5 "$WORK/J.out")"
ditto "$JJ/.hermes/plugins/hermes-genui" "$WORK/J-after1-plugins"
ditto "$JJ/.hermes/desktop-plugins/hermes-genui" "$WORK/J-after1-desktop"
if HOME="$JJ" "$ROOT/rollback.sh" "$BN_J" > "$WORK/J2.out" 2>&1; then
  bad "J: a second rollback ran on the same (spent) backup"
fi
grep -qi "nothing left to restore" "$WORK/J2.out" || bad "J: wrong second-rollback reason: $(cat "$WORK/J2.out")"
unchanged "$JJ/.hermes/plugins/hermes-genui" "$WORK/J-after1-plugins" || bad "J: the second attempt moved the plugin tree despite refusing"
unchanged "$JJ/.hermes/desktop-plugins/hermes-genui" "$WORK/J-after1-desktop" || bad "J: the second attempt moved the desktop tree despite refusing"
ok "J double rollback: the spent backup refuses 'nothing left to restore' without moving anything"

# --- K never-delete audit -----------------------------------------------------------------------------
# command-position deletes and service controls in EXECUTABLE lines only (comments are exempt)
K_BAD=""
for F in "$ROOT/install.sh" "$ROOT/rollback.sh"; do
  while IFS= read -r line; do
    case "$line" in
      *'#'*) continue ;;
    esac
    if print -r -- "$line" | grep -qE '(^|[;&|])[[:space:]]*(rm|rmdir|unlink)([[:space:]]|$)|-delete|launchctl|killall|osascript|systemctl|brew[[:space:]]+(services|restart)'; then
      K_BAD="$K_BAD
$F: $line"
    fi
  done < "$F"
done
[ -z "$K_BAD" ] || bad "K: forbidden command found in executable lines:$K_BAD"
ok "K: no rm/rmdir/unlink/-delete and no launchctl/killall/osascript/systemctl in executable lines of either shipped script"

print "=== rehearsal complete: A B C D E F G H I J K all passed ==="
