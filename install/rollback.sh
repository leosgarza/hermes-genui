#!/bin/zsh
# rollback.sh — undo a genui-live install by RENAME ONLY. Round-4 contract (parent directive,
# binding): this script NEVER DELETES anything. Whatever currently stands at a live target is
# moved aside into a fresh printed directory — post-install user files, edits and permission
# changes all survive there byte-exact — and the backed-up baseline is renamed back into place.
#
# Before touching anything (fail-closed, proven by install/tests/rehearsal.sh):
#   * the backup must carry the v2 STATE step journal with a TARGET record for both trees;
#   * every baseline that stands in the backup is verified against its complete INVENTORY —
#     every entry's path, TYPE, MODE, SIZE, SHA-256 and SYMLINK TARGET. One added, removed or
#     changed entry refuses the rollback with the drifted paths named and classified, while both
#     live trees stand exactly where they are;
#   * per target the journal decides the action: baseline present -> restore; install never
#     swapped that tree (no DONE swap-out line) -> leave the live tree alone (it IS the baseline);
#     baseline was swapped back in by an auto-revert (UNDO) or an earlier rollback (ROLLED-BACK)
#     and stands at the live path -> leave; baseline missing with no revert recorded -> refuse;
#   * a TARGET record saying "absent" must find no baseline in the backup (inconsistent = refuse);
#     its live tree, if any, is moved aside so absence is restored — by rename, never by rm.
# After each restore rename, the tree at the target is verified against its INVENTORY again
# (a rename preserves every byte, entry, mode and symlink; the check proves it did).
# Renames and verifies only: no launchctl, no restart, no rm, nothing outside $HOME/.hermes.
#
#   usage: install/rollback.sh [backup-dir]   (default: the newest $HOME/.hermes/backups/genui-live-*)
#   exit:  0 = both trees restored (or absence restored) and verified; displaced trees KEPT under
#          the printed $HOME/.hermes/backups/genui-rolledback-<ts>/
#          non-zero = refused before anything moved, or a post-rename verification failed — the
#          message states where every tree stands; nothing is ever deleted either way
set -u -e

HERE="$(cd "$(dirname "$0")" && pwd)"
TREEINV="$HERE/tree-inventory.py"
HOME_DIR="${HOME:-$(eval echo ~$(logname))}"
BACKUPS="$HOME_DIR/.hermes/backups"
PLUGINS="$HOME_DIR/.hermes/plugins/hermes-genui"
DESKTOP="$HOME_DIR/.hermes/desktop-plugins/hermes-genui"
NAME_P="plugins-hermes-genui"
NAME_D="desktop-plugins-hermes-genui"
fail() { print -u2 "rollback FAILED: $*"; exit 1; }
[ -f "$TREEINV" ] || fail "no tree-inventory.py at $TREEINV"

# resolve the backup: an explicit directory, else the newest claimed genui-live-*
if [ $# -ge 1 ]; then
  BACKUP="$1"
else
  BACKUP="$(find "$BACKUPS" -maxdepth 1 -name "genui-live-*" 2>/dev/null | sort -V | tail -1 || true)"
fi
[ -n "${BACKUP:-}" ] && [ -d "$BACKUP" ] || fail "no backup dir found under $BACKUPS (pass one explicitly)"
STATE="$BACKUP/STATE"
[ -f "$STATE" ] || fail "$BACKUP carries no STATE step journal — refusing an ambiguous backup; nothing was changed"
head -1 "$STATE" | grep -q "^GENUI-INSTALL-JOURNAL v2" \
  || fail "$BACKUP/STATE is not a v2 install journal (this rollback pairs with the round-4 install.sh) — refusing; nothing was changed"

# --- 1. decide each target's action from the journal + filesystem, verifying every baseline ----------
plan() {  # plan <name> <rec> <live-target> <undo-token> -> prints restore|leave|absent; fails on ambiguity
  local NAME="$1" REC="$2" T="$3" TOK="$4"
  if [ "$REC" = "absent" ]; then
    [ -e "$BACKUP/$NAME" ] \
      && fail "journal says $NAME was absent at install time, but a baseline tree stands in $BACKUP — inconsistent backup, refusing; nothing was changed"
    print absent
    return 0
  fi
  if [ -e "$BACKUP/$NAME" ]; then
    [ -f "$BACKUP/INVENTORY.$NAME" ] \
      || fail "$NAME baseline stands in $BACKUP but its INVENTORY is missing — cannot prove the bytes; refusing; nothing was changed"
    local inv_out
    inv_out="$(python3 "$TREEINV" check "$BACKUP/$NAME" "$BACKUP/INVENTORY.$NAME" 2>&1)" \
      || { print -u2 "$inv_out"
           fail "$NAME baseline no longer matches its recorded INVENTORY (drifted entries above) — refusing BEFORE touching either target; nothing was changed"; }
    print restore
    return 0
  fi
  # baseline not in the backup — was it ever moved there?
  if ! grep -q "^DONE swap-out $NAME" "$STATE"; then
    print leave   # install never swapped this tree: whatever stands live is the user's own state
    return 0
  fi
  if grep -q "^UNDO.*$TOK" "$STATE" || grep -q "^ROLLED-BACK" "$STATE"; then
    [ -e "$T" ] \
      || fail "the journal records $NAME's baseline being renamed back to $T, but $T does not exist and no baseline stands in $BACKUP — cannot explain the tree; refusing; nothing was changed"
    print leave
    return 0
  fi
  fail "$NAME was recorded as existing and its swap-out completed, but no baseline stands in $BACKUP and no revert is recorded — ambiguous backup, refusing; nothing was changed"
}
P_REC="$(grep "^TARGET $NAME_P " "$STATE" | tail -1 | awk '{print $3}' || true)"
D_REC="$(grep "^TARGET $NAME_D " "$STATE" | tail -1 | awk '{print $3}' || true)"
[ "$P_REC" = "existed" ] || [ "$P_REC" = "absent" ] || fail "STATE has no usable TARGET $NAME_P record — refusing; nothing was changed"
[ "$D_REC" = "existed" ] || [ "$D_REC" = "absent" ] || fail "STATE has no usable TARGET $NAME_D record — refusing; nothing was changed"
PP="$(plan "$NAME_P" "$P_REC" "$PLUGINS" "plugins:")" || exit 1
PD="$(plan "$NAME_D" "$D_REC" "$DESKTOP" "desktop:")" || exit 1
if [ "$PP" = "leave" ]; then print "plugins: the journal shows its baseline was never displaced here (or already renamed back) — the live tree will NOT be touched"; fi
if [ "$PD" = "leave" ]; then print "desktop: same — its live tree will NOT be touched"; fi
if [ "$PP" = "leave" ] && [ "$PD" = "leave" ]; then
  fail "nothing left to restore: both baselines already stand at their live paths (the journal shows a revert or a completed rollback) — refusing to move user data for no reason; nothing was changed"
fi
print "backup verified against its complete inventories: $BACKUP"

# --- 2. one volume for renames, then atomically claim the aside dir ----------------------------------
dev() { /usr/bin/stat -f %d "$1" 2>/dev/null || print "x"; }
mkdir -p "$HOME_DIR/.hermes/plugins" "$HOME_DIR/.hermes/desktop-plugins" "$BACKUPS" \
  || fail "cannot create the target parent dirs; nothing was changed"
DEV_B="$(dev "$BACKUP")"; DEV_PP="$(dev "$HOME_DIR/.hermes/plugins")"; DEV_DP="$(dev "$HOME_DIR/.hermes/desktop-plugins")"
[ "$DEV_B" = "$DEV_PP" ] && [ "$DEV_B" = "$DEV_DP" ] \
  || fail "the targets and $BACKUPS are on different volumes ($DEV_B / $DEV_PP / $DEV_DP) — renames would not be atomic; nothing was changed"
claim_dir() {  # claim_dir <base-path> — plain mkdir is atomic: never reuse, never nest; -N on collision
  local base="$1" p k=0
  while true; do
    p="$base"; [ "$k" -gt 0 ] && p="$base-$k"
    if mkdir "$p" 2>/dev/null; then print "$p"; return 0; fi
    k=$((k + 1))
    [ "$k" -le 99 ] || return 1
  done
}
TS="$(date +%Y%m%dT%H%M%S)"
ROLL="$(claim_dir "$BACKUPS/genui-rolledback-$TS")" || fail "cannot claim a fresh rolledback dir under $BACKUPS; nothing was changed"
print -r -- "GENUI-ROLLBACK-JOURNAL v2 ts=$TS source=$BACKUP" > "$ROLL/STATE" \
  || fail "cannot write $ROLL/STATE; nothing was changed"

# --- 3. move aside (NEVER delete): whatever stands at the targets goes into $ROLL, kept in full ------
aside() {  # aside <name> <target>
  local NAME="$1" T="$2"
  if [ -e "$T" ]; then
    mv "$T" "$ROLL/$NAME" \
      || fail "could not move $T aside — no restore has happened yet; every tree's location is in $STATE and $ROLL/STATE; nothing was deleted"
    print "moved aside (kept in FULL, including every post-install user file, edit and permission change): $T -> $ROLL/$NAME"
    print -r -- "ASIDE $NAME -> $ROLL/$NAME" >> "$ROLL/STATE" 2>/dev/null || print -u2 "note: could not annotate $ROLL/STATE (the move itself completed)"
  else
    print "nothing to move aside: $T is already absent"
    print -r -- "ASIDE $NAME (skipped: absent)" >> "$ROLL/STATE" 2>/dev/null || true
  fi
}
case "$PP" in
  restore|absent) aside "$NAME_P" "$PLUGINS" ;;
esac
case "$PD" in
  restore|absent) aside "$NAME_D" "$DESKTOP" ;;
esac

# --- 4. rename the verified baselines back; recorded absence is honored ------------------------------
restore() {  # restore <name> <target> <plan>
  local NAME="$1" T="$2" PLAN="$3"
  if [ "$PLAN" = "absent" ]; then
    [ ! -e "$T" ] || fail "$T reappeared between the move-aside and the absence check — refusing to guess; every location is in $ROLL/STATE"
    print "restored absence: $T does not exist, exactly as recorded before the install"
    print -r -- "RESTORED $NAME absence (baseline was absent at install time)" >> "$ROLL/STATE" 2>/dev/null || true
    return 0
  fi
  mv "$BACKUP/$NAME" "$T" \
    || fail "could not rename the verified baseline back into $T — the baseline stands at $BACKUP/$NAME, the displaced installer-era tree at $ROLL/$NAME; nothing was deleted, resolve by hand"
  python3 "$TREEINV" check "$T" "$BACKUP/INVENTORY.$NAME" > /dev/null \
    || fail "the tree at $T no longer matches its INVENTORY after the rename — investigate NOW; the pre-rollback bytes also stand complete at $ROLL/$NAME and nothing was deleted"
  print "restored $T from the backup (verified entry-for-entry: paths, types, modes, sizes, hashes, symlink targets)"
  print -r -- "RESTORED $NAME from $BACKUP/$NAME (verified vs INVENTORY.$NAME)" >> "$ROLL/STATE" 2>/dev/null || true
}
case "$PP" in
  restore) restore "$NAME_P" "$PLUGINS" restore ;;
  absent)  restore "$NAME_P" "$PLUGINS" absent ;;
esac
case "$PD" in
  restore) restore "$NAME_D" "$DESKTOP" restore ;;
  absent)  restore "$NAME_D" "$DESKTOP" absent ;;
esac

# --- 5. annotate the install journal so this backup can never be rolled back twice by accident -------
print -r -- "ROLLED-BACK $TS into $ROLL" >> "$STATE" 2>/dev/null \
  || print -u2 "rollback note: could not annotate $STATE (the restore itself completed and verified)"

print "rollback OK from $BACKUP"
print "displaced trees KEPT (never deleted), including every post-install user file, edit and permission change: $ROLL"
exit 0
