#!/bin/zsh
# rehearsal.sh — prove install.sh and rollback.sh against fake $HOME copies of the REAL live dirs.
# Nothing here touches the real machine outside the disposable fake homes it creates. Cases:
#   A  good install            → exit 0; bundle bytes == STAGE at both homes; manifest verifies
#   B  host freshness          → the INSTALLED HOST's own materializeDesktopHalf comparison (verbatim
#                               electron-main.mjs logic in tests/host-freshness.mjs) leaves A's tree
#                               untouched (returns null, never publishes); CONTROL: a seconds-precision
#                               marker (the old defect) makes the same host logic republish
#   C  tampered STAGE          → exit 1 and BOTH pre-existing trees byte-unchanged; no backup dir
#   D  same-second collision   → a pre-existing backup name can never be reused or nested into
#   E  rollback (existed)      → both trees byte-exact vs the pristine copies (diff -r clean)
#   F  rollback (absence)      → install into an empty home records absence; rollback RESTORES ABSENCE
#                               (the old defect returned 0 while leaving both installed trees in place)
#   G  rollback refuses        → a backup without EXISTS.txt, and a corrupt backup: refused BEFORE
#                               touching anything; the installed trees stay exactly as they were
set -u -e
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"           # install/
SAY=/tmp/genui-rehearsal-notes.$$
REAL_HOME="${REAL_HOME:-$HOME}"
LIVE_PLUGINS="$REAL_HOME/.hermes/plugins/hermes-genui"
LIVE_DESKTOP="$REAL_HOME/.hermes/desktop-plugins/hermes-genui"
WORK="$(mktemp -d /tmp/genui-rehearse.XXXXXX)"
trap 'rm -rf "$WORK"' EXIT
ok()  { print "PASS: $*"; }
bad() { print -u2 "FAIL: $*"; exit 1; }
mkhome() {  # seed a fake home with byte copies of the real live dirs (read-only source)
  local H="$1"
  mkdir -p "$H/.hermes/plugins" "$H/.hermes/desktop-plugins" "$H/.hermes/backups"
  [ -d "$LIVE_PLUGINS" ] && ditto "$LIVE_PLUGINS" "$H/.hermes/plugins/hermes-genui"
  [ -d "$LIVE_DESKTOP" ] && ditto "$LIVE_DESKTOP" "$H/.hermes/desktop-plugins/hermes-genui"
  print "$H"
}
unchanged() { # <dir A> <dir B> — file-for-file, byte-for-byte
  diff -r "$1" "$2" > /dev/null
}

print "=== rehearsal against fake \$HOME copies of the real live dirs (source: $REAL_HOME) ==="
[ -d "$LIVE_PLUGINS" ] || bad "no live plugin dir to copy"

# --- A good install -------------------------------------------------------------------------------
HA="$(mkhome "$WORK/A")"
ditto "$HA/.hermes/plugins/hermes-genui" "$WORK/A-pristine-plugins"
ditto "$HA/.hermes/desktop-plugins/hermes-genui" "$WORK/A-pristine-desktop"
HOME="$HA" "$ROOT/install.sh" > "$WORK/A.out" || bad "A: install.sh exited non-zero: $(tail -3 "$WORK/A.out")"
grep -q "install OK" "$WORK/A.out" || bad "A: no success line"
B_SHA="$(shasum -a 256 < "$ROOT/STAGE/desktop/plugin.js")"
[ "$(shasum -a 256 < "$HA/.hermes/plugins/hermes-genui/desktop/plugin.js")" = "$B_SHA" ] || bad "A: plugin bundle differs from STAGE"
[ "$(shasum -a 256 < "$HA/.hermes/desktop-plugins/hermes-genui/plugin.js")" = "$B_SHA" ] || bad "A: desktop bundle differs from STAGE"
( cd "$HA/.hermes/plugins/hermes-genui" && shasum -a 256 -c "$ROOT/MANIFEST.sha256" ) > /dev/null || bad "A: manifest mismatch at install location"
ok "A good install: bundle bytes equal STAGE in both dirs; manifest verifies"

# --- B host freshness (the real host comparison, plus its staleness control) ----------------------
node "$HERE/host-freshness.mjs" "$HA" > "$WORK/B.json" || bad "B: host logic would REPUBLISH the installed tree: $(cat "$WORK/B.json")"
grep -q '"republished": false' "$WORK/B.json" || bad "B: republished flag wrong"
grep -q '"returnedTarget": null' "$WORK/B.json" || bad "B: the host would still touch the tree"
MB="$HA/.hermes/desktop-plugins/hermes-genui/.hermes-package.json"
cp "$MB" "$WORK/B-marker-backup"
# the OLD defect, reproduced: a SECONDS-precision marker against the host's ms comparison
python3 - "$MB" <<'PY'
import json, sys
p = sys.argv[1]; m = json.load(open(p))
m["sourceMtimeMs"] = int(m["sourceMtimeMs"] // 1000)   # like stat -f %m: whole seconds
json.dump(m, open(p, "w"), indent=2)
PY
if node "$HERE/host-freshness.mjs" "$HA" > "$WORK/B2.json" 2>&1; then
  bad "B control: host accepted a seconds-precision marker (it must not)"
fi
grep -q '"republished": true' "$WORK/B2.json" || bad "B control: the stale marker did not trigger republish"
cp "$WORK/B-marker-backup" "$MB"
node "$HERE/host-freshness.mjs" "$HA" > /dev/null || bad "B: marker restore failed the freshness check"
ok "B host freshness: the installed host's own comparison leaves the tree untouched; seconds-precision markers republish"

# --- C tampered STAGE must leave both existing trees untouched AND claim no backup -----------------
HC="$(mkhome "$WORK/C")"
ditto "$HC/.hermes/plugins/hermes-genui" "$WORK/C-pristine-plugins"
ditto "$HC/.hermes/desktop-plugins/hermes-genui" "$WORK/C-pristine-desktop"
mkdir -p "$WORK/C-stage"
ditto "$ROOT" "$WORK/C-stage"                  # a full copy of install/ (STAGE + scripts) — the tamper lands here
printf 'tampered' >> "$WORK/C-stage/STAGE/desktop/plugin.js"
HOME="$HC" "$WORK/C-stage/install.sh" > "$WORK/C.out" 2>&1 && bad "C: tampered STAGE exited 0"
grep -q "does not match MANIFEST" "$WORK/C.out" || bad "C: wrong failure: $(cat "$WORK/C.out")"
unchanged "$HC/.hermes/plugins/hermes-genui" "$WORK/C-pristine-plugins" || bad "C: the plugin tree was modified"
unchanged "$HC/.hermes/desktop-plugins/hermes-genui" "$WORK/C-pristine-desktop" || bad "C: the desktop tree was modified"
[ -z "$(ls -A "$HC/.hermes/backups")" ] || bad "C: a backup dir was created before validation"
ok "C tampered STAGE: refused before ANY write; both trees byte-unchanged; no backup claimed"

# --- D same-second backup collision (deterministic: a date shim pins the installer's timestamp) ----
HD="$(mkhome "$WORK/D")"
mkdir -p "$WORK/shim"
cat > "$WORK/shim/date" <<'SH'
#!/bin/zsh
case "$*" in
  *%Y%m%dT%H%M%S*) print 20260101T000000 ;;
  *) exec /bin/date "$@" ;;
esac
SH
chmod +x "$WORK/shim/date"
mkdir -p "$HD/.hermes/backups/genui-live-20260101T000000" "$HD/.hermes/backups/genui-live-20260101T000000-1"
print 'mine' > "$HD/.hermes/backups/genui-live-20260101T000000/marker.txt"
print 'mine' > "$HD/.hermes/backups/genui-live-20260101T000000-1/marker.txt"
PATH="$WORK/shim:$PATH" HOME="$HD" "$ROOT/install.sh" > "$WORK/D.out" || bad "D: install failed: $(tail -3 "$WORK/D.out")"
grep -q "claimed fresh backup dir .*genui-live-20260101T000000-2" "$WORK/D.out" || bad "D: did not claim -2 atomically: $(grep claimed "$WORK/D.out")"
[ "$(cat "$HD/.hermes/backups/genui-live-20260101T000000/marker.txt")" = "mine" ] || bad "D: the same-second dir was reused or nested into"
[ "$(cat "$HD/.hermes/backups/genui-live-20260101T000000-1/marker.txt")" = "mine" ] || bad "D: the -1 dir was reused or nested into"
ok "D collision: same-second names are never reused or nested; a fresh -N dir is claimed atomically"

# --- E rollback restores the pristine trees byte-exactly ------------------------------------------
HOME="$HA" "$ROOT/rollback.sh" > "$WORK/E.out" || bad "E: rollback exited non-zero"
unchanged "$HA/.hermes/plugins/hermes-genui" "$WORK/A-pristine-plugins" || bad "E: plugins differ from pristine"
unchanged "$HA/.hermes/desktop-plugins/hermes-genui" "$WORK/A-pristine-desktop" || bad "E: desktop differs from pristine"
ok "E rollback (existed): both trees byte-exact vs pristine (diff -r clean)"

# --- F rollback restores ABSENCE when the tree did not exist before install ------------------------
HF="$WORK/F"; mkdir -p "$HF/.hermes/backups"          # NO live dirs at all
HOME="$HF" "$ROOT/install.sh" > "$WORK/F.out" || bad "F: install into an empty home failed"
[ -d "$HF/.hermes/plugins/hermes-genui" ] || bad "F: install did not create the plugin tree"
HOME="$HF" "$ROOT/rollback.sh" > "$WORK/F2.out" || bad "F: rollback of an empty-baseline install failed (old defect)"
[ ! -e "$HF/.hermes/plugins/hermes-genui" ] || bad "F: plugin tree survived rollback although it had not existed"
[ ! -e "$HF/.hermes/desktop-plugins/hermes-genui" ] || bad "F: desktop tree survived rollback although it had not existed"
grep -q "restored absence" "$WORK/F2.out" || bad "F: no absence line printed"
ok "F absence: a tree absent before install is RESTORED TO ABSENCE — no leftover installed trees"

# --- G rollback refuses ambiguous or corrupt backups BEFORE touching anything ----------------------
HG="$(mkhome "$WORK/G")"
HOME="$HG" "$ROOT/install.sh" > "$WORK/G.out" || bad "G: install failed"
NEWEST="$(ls -1d "$HG/.hermes/backups"/genui-live-* | sort -V | tail -1)"
mv "$NEWEST/EXISTS.txt" "$WORK/G-exists-backup"
cp -a "$HG/.hermes/plugins/hermes-genui" "$WORK/G-before-plugins"
HOME="$HG" "$ROOT/rollback.sh" "$NEWEST" > "$WORK/G2.out" 2>&1 && bad "G: rollback accepted a backup with no existence record"
grep -qi "EXISTS.txt" "$WORK/G2.out" || bad "G: unexpected refusal reason: $(cat "$WORK/G2.out")"
unchanged "$HG/.hermes/plugins/hermes-genui" "$WORK/G-before-plugins" || bad "G: the tree changed despite the refusal"
mv "$WORK/G-exists-backup" "$NEWEST/EXISTS.txt"
# corrupt the backup's bytes: the integrity check must refuse BEFORE any rm of the live tree
victim="$(head -1 "$NEWEST/plugins-hermes-genui.sha256" | sed -e 's/^[0-9a-f]\{64\}[ ]\{1,2\}//' -e 's/^\.\///')"
printf 'corrupted' >> "$NEWEST/plugins-hermes-genui/$victim"
HOME="$HG" "$ROOT/rollback.sh" > "$WORK/G3.out" 2>&1 && bad "G: rollback accepted a corrupt backup"
grep -qi "corrupt" "$WORK/G3.out" || bad "G: unexpected refusal reason: $(cat "$WORK/G3.out")"
unchanged "$HG/.hermes/plugins/hermes-genui" "$WORK/G-before-plugins" || bad "G: the live tree was destroyed by a refused rollback"
ok "G refuses: missing existence record and corrupt backup both refused before any change; trees intact"

print "=== rehearsal complete: A B C D E F G all passed ==="
