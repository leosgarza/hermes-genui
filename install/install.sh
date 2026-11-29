#!/bin/zsh
# install.sh — put the live-safe GenUI candidate (rail + phases + every installed half) onto this
# machine, with a byte-exact backup first. Copies and verifies ONLY: this script never talks to
# launchctl, never restarts the gateway, and never touches anything outside $HOME/.hermes.
#
#   usage: install/install.sh            (from anywhere; the STAGE sits beside it)
#   exit:  0 = installed and every hash verified
#          non-zero = anything mismatched (the backup, if taken, is intact — run rollback.sh)
set -u -e

HERE="$(cd "$(dirname "$0")" && pwd)"
STAGE="$HERE/STAGE"
MANIFEST="$HERE/MANIFEST.sha256"
HOME_DIR="${HOME:-$(eval echo ~$(logname))}"
PLUGINS="$HOME_DIR/.hermes/plugins/hermes-genui"
DESKTOP="$HOME_DIR/.hermes/desktop-plugins/hermes-genui"
BACKUPS="$HOME_DIR/.hermes/backups"
TS="$(date +%Y%m%dT%H%M%S)"
BACKUP="$BACKUPS/genui-live-$TS"

fail() { print -u2 "install FAILED: $*"; exit 1; }

[ -d "$STAGE" ] || fail "no STAGE directory at $STAGE"
[ -f "$MANIFEST" ] || fail "no MANIFEST.sha256 at $MANIFEST"

# --- 1. back up both live dirs exactly as they are (skip what does not exist) -------------------
mkdir -p "$BACKUP"
if [ -d "$PLUGINS" ]; then
  cp -a "$PLUGINS" "$BACKUP/plugins-hermes-genui" || fail "could not back up $PLUGINS"
  ( cd "$BACKUP/plugins-hermes-genui" && find . -type f ! -name MANIFEST.sha256 -exec shasum -a 256 {} + ) \
    > "$BACKUP/plugins-hermes-genui.sha256" || fail "could not hash the backup"
fi
if [ -d "$DESKTOP" ]; then
  cp -a "$DESKTOP" "$BACKUP/desktop-plugins-hermes-genui" || fail "could not back up $DESKTOP"
  ( cd "$BACKUP/desktop-plugins-hermes-genui" && find . -type f -exec shasum -a 256 {} + ) \
    > "$BACKUP/desktop-plugins-hermes-genui.sha256" || fail "could not hash the desktop backup"
fi
print "backed up to $BACKUP"

# --- 2. copy the candidate over the live plugin dir (merge: nothing outside STAGE is removed) ----
mkdir -p "$PLUGINS"
ditto "$STAGE" "$PLUGINS" || fail "copy into $PLUGINS failed"

# --- 3. the Desktop half: the SAME bundle bytes, plus the package stamp kept in step with it ------
mkdir -p "$DESKTOP"
cp "$STAGE/desktop/plugin.js" "$DESKTOP/plugin.js" || fail "bundle copy failed"
PKG_JSON="$DESKTOP/.hermes-package.json"
if [ -f "$PKG_JSON" ]; then
  # keep the host's stamp pointing at this source and refreshed to its new mtime (the host uses
  # sourceMtimeMs to decide whether to re-sync; an honest fresh copy beats a stale comparison)
  MT="$(stat -f %m.0 "$PLUGINS/desktop")"
  python3 - "$PKG_JSON" "$MT" <<'PY' || fail "could not refresh .hermes-package.json"
import json, sys
path, mt = sys.argv[1], float(sys.argv[2])
data = json.load(open(path))
data["sourceMtimeMs"] = mt
json.dump(data, open(path, "w"), indent=2)
PY
fi

# --- 4. verify: every declared file, at the installed location, hash by hash ----------------------
cd "$PLUGINS" || fail "cannot enter $PLUGINS"
shasum -a 256 -c "$MANIFEST" > /dev/null || fail "installed files do not match MANIFEST.sha256"
[ "$(shasum -a 256 < "$PLUGINS/desktop/plugin.js")" = "$(shasum -a 256 < "$DESKTOP/plugin.js")" ] \
  || fail "the two bundle copies differ"

print "install OK: $(wc -l < "$MANIFEST" | tr -d ' ') files verified"
print "bundle  sha256: $(shasum -a 256 < "$DESKTOP/plugin.js" | cut -d' ' -f1)"
print "rollback: install/rollback.sh restores $BACKUP"
exit 0
