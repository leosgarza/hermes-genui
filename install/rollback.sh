#!/bin/zsh
# rollback.sh — restore the newest genui-live backup, byte-exactly, into both live dirs and verify.
# Three safety contracts, each proven by install/tests/rehearsal.sh:
#   * EXISTENCE-aware: the backup records (EXISTS.txt) whether each tree was present when install.sh
#     ran, so a tree that did NOT exist is restored to ABSENCE, not left behind. A backup with no
#     existence record is an ambiguous baseline: rollback REFUSES it rather than guessing.
#   * OWNERSHIP-aware (fail-closed): BEFORE any destructive step, BOTH target trees are re-walked and
#     compared against the post-install state install.sh recorded (<sub>.INSTALLED). Any file ADDED,
#     REMOVED, MODIFIED, or TYPE-CHANGED after the install is user data: rollback prints the exact
#     drift and exits non-zero with NOTHING changed in either tree (never a half-restore). A present
#     tree with no installed-state record is likewise refused — its bytes cannot be proven installer
#     bytes. The only path that skips the comparison is a tree the user removed entirely: it holds no
#     bytes at all, so there is nothing to destroy and the backup is simply recreated.
#   * INTEGRITY-first: every backup tree is verified against its own hash list BEFORE any destructive
#     step — a corrupt backup never overwrites a live tree; if restoration cannot be verified the
#     script stops non-zero and says exactly what differs.
# Copies and verifies ONLY: no launchctl, no restart, nothing outside $HOME/.hermes.
#
#   usage: install/rollback.sh [backup-dir]   (default: the newest $HOME/.hermes/backups/genui-live-*)
#   exit:  0 = both trees restored and verified (byte-exact; absence restored where it was recorded)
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

# --- 3. ownership preflight over BOTH trees BEFORE any destructive step ------------------------------
# Re-derives the current state of a target tree exactly the way install.sh recorded it, and refuses on
# ANY drift. Both trees are inspected even if the first already drifted, so one report shows every
# user change and the refusal provably happens before either tree is touched.
preflight() {  # preflight <backup-stem> <target-root>   0 = provably installer bytes, 1 = drift reported
  local stem="$1" root="$2" rec="$BACKUP/$1.INSTALLED"
  if [ ! -e "$root" ]; then
    print "preflight: $root does not exist — no bytes to destroy, nothing to compare"
    return 0
  fi
  [ -f "$rec" ] || fail "no $stem.INSTALLED record in $BACKUP — cannot tell installer bytes from user data; refusing to touch $root"
  REC="$rec" ROOT="$root" python3 <<'PY' || return 1
import hashlib, os, stat

def cur_state(root):
    out = {}
    for dirpath, dirnames, filenames in os.walk(root, followlinks=False):
        for name in dirnames + filenames:
            p = os.path.join(dirpath, name)
            rel = os.path.relpath(p, root)
            st = os.lstat(p)
            if stat.S_ISLNK(st.st_mode):
                out[rel] = ("L", os.readlink(p))
            elif stat.S_ISDIR(st.st_mode):
                out[rel] = ("D", "-")
            elif stat.S_ISREG(st.st_mode):
                with open(p, "rb") as fh:
                    out[rel] = ("F", hashlib.sha256(fh.read()).hexdigest())
            else:
                out[rel] = ("O", oct(st.st_mode))
    return out

record = {}
with open(os.environ["REC"]) as fh:
    for line in fh:
        kind, val, rel = line.rstrip("\n").split("\t", 2)
        record[rel] = (kind, val)
cur = cur_state(os.environ["ROOT"])
added   = sorted(r for r in cur if r not in record)
removed = sorted(r for r in record if r not in cur)
changed = sorted(r for r in cur if r in record and cur[r] != record[r])
type_ch = sorted(r for r in changed if cur[r][0] != record[r][0])
content = sorted(r for r in changed if cur[r][0] == record[r][0])

def show(tag, rels):
    for r in rels[:40]:
        print("  %-9s %s" % (tag, r))
    if len(rels) > 40:
        print("  %-9s ...and %d more" % (tag, len(rels) - 40))

if added or removed or changed:
    print("drift in %s: %d added, %d removed, %d modified, %d type-changed"
          % (os.environ["ROOT"], len(added), len(removed), len(content), len(type_ch)))
    show("ADDED", added); show("REMOVED", removed); show("MODIFIED", content); show("TYPE", type_ch)
    raise SystemExit(1)
print("preflight clean: %s matches its installed-state record (%d paths)"
      % (os.environ["ROOT"], len(record)))
PY
}
rc=0
preflight "plugins-hermes-genui" "$PLUGINS" || rc=1
preflight "desktop-plugins-hermes-genui" "$DESKTOP" || rc=1
[ "$rc" = 0 ] || fail "post-install user changes detected (drift listed above) — NOTHING was changed in either tree; every user byte stands. Move the listed files elsewhere and rerun, or restore by hand from $BACKUP"

# --- 4. restore: byte-exact where it existed, ABSENT where it did not --------------------------------
# Reaching this line means every present target tree was just proven byte-identical to what the
# install recorded: the removal below can only ever delete paths the installer itself wrote.
restore() {  # restore <backup-subdir> <target> <existed|absent>
  local sub="$1" DST="$2" flag="$3"
  if [ "$flag" = "absent" ]; then
    if [ -e "$DST" ]; then
      rm -rf "$DST" || fail "could not remove $DST (it did not exist before install)"
      print "restored absence: $DST is gone, exactly as before the install"
    else
      print "restored absence: $DST is already gone (nothing was installed there to remove)"
    fi
    [ ! -e "$DST" ] || fail "$DST still exists — absence was not restored"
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
