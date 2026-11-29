#!/bin/zsh
# rollback.sh — restore the newest genui-live backup, byte-exactly, into both live dirs and verify.
# Existence-aware: the backup records (EXISTS.txt) whether each tree was present when install.sh ran,
# so a tree that did NOT exist is restored to ABSENCE, not left behind. A backup with no existence
# record is an ambiguous baseline: rollback REFUSES it rather than guessing (install.sh has always
# written the record, so this only trips on hand-made or pre-contract backups). And every backup tree
# is verified against its own hash list BEFORE any destructive step — a corrupt backup never overwrites
# a live tree; if restoration cannot be verified the script stops non-zero and says exactly what differs.
# Copies and verifies ONLY: no launchctl, no restart, nothing outside $HOME/.hermes.
#
#   usage: install/rollback.sh [backup-dir]   (default: the newest $HOME/.hermes/backups/genui-live-*)
#   exit:  0 = both trees restored and verified (byte-exact, absence restored where it was recorded)
#          non-zero = nothing was changed yet, or the restore is unverified — the backup stands untouched
set -u -e

HOME_DIR="${HOME:-$(eval echo ~$(logname))}"
BACKUPS="$HOME_DIR/.hermes/backups"
PLUGINS="$HOME_DIR/.hermes/plugins/hermes-genui"
DESKTOP="$HOME_DIR/.hermes/desktop-plugins/hermes-genui"
fail() { print -u2 "rollback FAILED: $*"; exit 1; }

if [ $# -ge 1 ]; then
  BACKUP="$1"
else
  BACKUP="$(ls -1d "$BACKUPS"/genui-live-* 2>/dev/null | sort -V | tail -1 || true)"
fi
[ -n "${BACKUP:-}" ] && [ -d "$BACKUP" ] || fail "no backup dir found under $BACKUPS (pass one explicitly)"

# --- 1. the baseline must be unambiguous BEFORE any change -----------------------------------------
STATE="$BACKUP/EXISTS.txt"
[ -f "$STATE" ] || fail "$BACKUP carries no EXISTS.txt existence record — refusing an ambiguous baseline"
. "$STATE" 2>/dev/null || true
[ "${plugins:-}" = "existed" ] || [ "${plugins:-}" = "absent" ] || fail "EXISTS.txt has no plugins= record"
[ "${desktop:-}" = "existed" ] || [ "${desktop:-}" = "absent" ] || fail "EXISTS.txt has no desktop= record"

# --- 2. verify the backup's own bytes BEFORE destroying anything -----------------------------------
check() {  # check <backup-subdir> <hash-list>     (only when that tree existed to be backed up)
  local sub="$1" sha="$2" flag="$3"
  if [ "$flag" = "existed" ]; then
    [ -d "$BACKUP/$sub" ] || fail "EXISTS.txt says $sub existed but the backup copy is missing"
    [ -f "$BACKUP/$sub.sha256" ] || fail "backup $BACKUP/$sub has no hash list"
    ( cd "$BACKUP/$sub" && shasum -a 256 -c "$BACKUP/$sub.sha256" ) > /dev/null \
      || fail "the backup itself is corrupt ($sub) — refusing to restore from it"
  fi
}
check "plugins-hermes-genui" "plugins-hermes-genui.sha256" "$plugins"
check "desktop-plugins-hermes-genui" "desktop-plugins-hermes-genui.sha256" "$desktop"
print "backup verified intact: $BACKUP"

# --- 3. restore: byte-exact where it existed, ABSENT where it did not --------------------------------
restore() {  # restore <backup-subdir> <target> <existed|absent>
  local sub="$1" DST="$2" flag="$3"
  if [ "$flag" = "absent" ]; then
    if [ -e "$DST" ]; then
      rm -rf "$DST" || fail "could not remove $DST (it did not exist before install)"
    fi
    [ ! -e "$DST" ] || fail "$DST still exists — absence was not restored"
    print "restored absence: $DST is gone, exactly as before the install"
    return 0
  fi
  SRC="$BACKUP/$sub"
  rm -rf "$DST" || fail "could not clear $DST"
  mkdir -p "$(dirname "$DST")"
  cp -a "$SRC" "$DST" || fail "could not restore $DST"
  ( cd "$DST" && shasum -a 256 -c "$BACKUP/$sub.sha256" ) > /dev/null \
    || fail "restored bytes under $DST differ from the backup"
  # nothing extra either: the restored tree must equal the backup file-for-file and byte-for-byte
  diff -r "$SRC" "$DST" > /dev/null || fail "the restored tree $DST is not identical to the backup"
  print "restored $DST (verified byte-exact, file-for-file)"
}
restore "plugins-hermes-genui" "$PLUGINS" "$plugins"
restore "desktop-plugins-hermes-genui" "$DESKTOP" "$desktop"

print "rollback OK from $BACKUP"
exit 0
