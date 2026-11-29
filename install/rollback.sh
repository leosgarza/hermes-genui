#!/bin/zsh
# rollback.sh — restore the newest genui-live backup, byte-exactly, into both live dirs and verify.
# Copies and verifies ONLY: no launchctl, no restart, nothing outside $HOME/.hermes.
#
#   usage: install/rollback.sh [backup-dir]      (default: the newest $HOME/.hermes/backups/genui-live-*)
set -u -e

HOME_DIR="${HOME:-$(eval echo ~$(logname))}"
BACKUPS="$HOME_DIR/.hermes/backups"
PLUGINS="$HOME_DIR/.hermes/plugins/hermes-genui"
DESKTOP="$HOME_DIR/.hermes/desktop-plugins/hermes-genui"

fail() { print -u2 "rollback FAILED: $*"; exit 1; }

if [ $# -ge 1 ]; then
  BACKUP="$1"
else
  BACKUP="$(ls -1d "$BACKUPS"/genui-live-* 2>/dev/null | sort | tail -1)" || true
fi
[ -n "${BACKUP:-}" ] && [ -d "$BACKUP" ] || fail "no backup dir found under $BACKUPS (pass one explicitly)"

restore() {  # restore <backup-subdir> <manifest-sha-file> <target>
  local SRC="$BACKUP/$1" SHA="$BACKUP/$2" DST="$3"
  [ -d "$SRC" ] || { print "nothing to restore for $DST (no backup copy)"; return 0; }
  [ -f "$SHA" ] || fail "backup $SRC has no hash list $SHA"
  rm -rf "$DST" || fail "could not clear $DST"
  mkdir -p "$(dirname "$DST")"
  cp -a "$SRC" "$DST" || fail "could not restore $DST"
  ( cd "$DST" && shasum -a 256 -c "$SHA" ) > /dev/null || fail "restored bytes under $DST differ from the backup"
  print "restored $DST (verified byte-exact)"
}

restore "plugins-hermes-genui" "plugins-hermes-genui.sha256" "$PLUGINS"
restore "desktop-plugins-hermes-genui" "desktop-plugins-hermes-genui.sha256" "$DESKTOP"

print "rollback OK from $BACKUP"
exit 0
