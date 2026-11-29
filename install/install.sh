#!/bin/zsh
# install.sh — put the live-safe GenUI candidate (rail + phases + every installed half) onto this
# machine. ROUND-4 CONTRACT (parent directive, binding): whole-directory renames that NEVER DELETE.
# Nothing this script does destroys a byte the user had. Everything displaced is KEPT and its path
# printed. The order of operations, deliberately:
#   1. VALIDATE the whole staged payload against MANIFEST.sha256 BEFORE any write anywhere — a
#      tampered or truncated STAGE leaves both live trees byte-unchanged, no backup dir is claimed
#      and no staging dir is created.
#   2. CLAIM the backup dir atomically (plain mkdir; same-second names get a -N suffix, never reuse,
#      never nest) and open the STATE step journal. EVERY step writes its INTENT line BEFORE the
#      step runs and a DONE line after: the journal is the crash-forensics record rollback.sh reads.
#   3. STAGE the new payload as a sibling of each target — `T.genui-new.<ts>` — and verify the
#      STAGED copy against MANIFEST.sha256 (plugin half) / bundle bytes (desktop half). Staging
#      writes only fresh sibling dirs; the live trees are untouched until every byte is proven.
#   4. SWAP each target by SAME-VOLUME RENAME (device numbers are checked first; cross-volume is
#      refused): `mv T → <backup>/<name>` (or record "absent"), inventory the moved baseline
#      COMPLETELY (every entry's path, type, mode, size, sha256, symlink target — install/
#      tree-inventory.py), then `mv T.genui-new.<ts> → T`. This REPLACES the target tree wholesale;
#      everything the old tree held (including .git, sidecars, user strays) is preserved byte-exact
#      in the backup and restored by rollback.sh.
#   5. STAMP the Desktop half's .hermes-package.json exactly the way the installed host computes it —
#      source = <plugins>/desktop, sourceMtimeMs = the plugin.js FILE's mtime in float milliseconds
#      using NODE's own formula ((sec*1e3 + nsec/1e6) in double math; a 1-ULP-low value makes the
#      host republish the tree at startup). Proven by install/tests/host-freshness.mjs, which runs
#      the host's verbatim materializeDesktopHalf comparison against the fake install. Origin
#      metadata is read from the installed tree first, then from the moved baseline in the backup,
#      so the marker keeps the same repo field the live machine carries today.
#   6. VERIFY everything at the installed location (manifest hashes, file count, both bundle copies,
#      the stamp invariant re-read from disk).
# ANY failure from step 4 onward AUTO-REVERTS: completed swaps are undone by renaming back (never
# deleting), the journal records the revert, and the report says exactly where every tree now is —
# live location, backup location, and the preserved candidate payload. rollback.sh can also complete
# a revert after a hard kill, using the journal + filesystem facts.
# Renames, copies and verifies ONLY: no launchctl, no restart, nothing outside $HOME/.hermes.
#
#   usage: install/install.sh            (from anywhere; the STAGE sits beside it)
#   exit:  0 = installed, both baselines moved aside and inventoried in the backup (paths printed)
#          non-zero = refused before any swap, OR every completed swap was auto-reverted — the
#          report names every tree's exact location; nothing was deleted either way
set -u -e
setopt no_nomatch

HERE="$(cd "$(dirname "$0")" && pwd)"
STAGE="$HERE/STAGE"
MANIFEST="$HERE/MANIFEST.sha256"
TREEINV="$HERE/tree-inventory.py"
HOME_DIR="${HOME:-$(eval echo ~$(logname))}"
PLUGINS="$HOME_DIR/.hermes/plugins/hermes-genui"
DESKTOP="$HOME_DIR/.hermes/desktop-plugins/hermes-genui"
BACKUPS="$HOME_DIR/.hermes/backups"
NAME_P="plugins-hermes-genui"
NAME_D="desktop-plugins-hermes-genui"

# --- swap tracking (in-memory authority for THIS process's auto-revert) ----------------------------
P_EXISTED=0; P_OUT=0; P_IN=0; P_INV=0     # plugins: baseline existed / moved out / new moved in / inventoried
D_EXISTED=0; D_OUT=0; D_IN=0; D_INV=0     # desktop: same
BACKUP=""; STATE=""; TS=""
SIBP=""; SIBD=""

journal() {           # journal <line> — written BEFORE every destructive step; failure stops the run
  # TEST SEAM (rehearsal case I4/I5): GENUI_TEST_FAIL_JOURNAL_AT=<exact line> makes that journal
  # write fail once, simulating an EIO on the STATE file mid-install. Unset = zero effect.
  [ -n "${GENUI_TEST_FAIL_JOURNAL_AT:-}" ] && [ "$1" = "$GENUI_TEST_FAIL_JOURNAL_AT" ] && return 1
  print -r -- "$*" >> "$STATE" || return 1
}
dev() { /usr/bin/stat -f %d "$1" 2>/dev/null || print "x"; }

revert() {  # best-effort auto-revert of completed swaps, in reverse order, by renames only
  local note=""
  if [ "$D_IN" = 1 ]; then
    if mv "$DESKTOP" "$SIBD" 2>/dev/null; then D_IN=0; note="$note desktop:new->$SIBD"
    else note="$note desktop:MANUAL(tree at $DESKTOP, candidate payload could not move to $SIBD)"; fi
  fi
  if [ "$P_IN" = 1 ]; then
    if mv "$PLUGINS" "$SIBP" 2>/dev/null; then P_IN=0; note="$note plugins:new->$SIBP"
    else note="$note plugins:MANUAL(tree at $PLUGINS, candidate payload could not move to $SIBP)"; fi
  fi
  if [ "$P_IN" = 0 ] && [ "$P_OUT" = 1 ] && [ "$P_EXISTED" = 1 ]; then
    if mv "$BACKUP/$NAME_P" "$PLUGINS" 2>/dev/null; then P_OUT=0; note="$note plugins:baseline->$PLUGINS"
    else note="$note plugins:MANUAL(baseline at $BACKUP/$NAME_P, target $PLUGINS)"; fi
  fi
  if [ "$D_IN" = 0 ] && [ "$D_OUT" = 1 ] && [ "$D_EXISTED" = 1 ]; then
    if mv "$BACKUP/$NAME_D" "$DESKTOP" 2>/dev/null; then D_OUT=0; note="$note desktop:baseline->$DESKTOP"
    else note="$note desktop:MANUAL(baseline at $BACKUP/$NAME_D, target $DESKTOP)"; fi
  fi
  print -r -- "UNDO$note" >> "$STATE" 2>/dev/null || true
  return 0
}

report_trees() {  # where every tree is right now, one line each
  local p d
  if [ -e "$PLUGINS" ]; then p="live $PLUGINS"; else p="ABSENT"; fi
  if [ -e "$DESKTOP" ]; then d="live $DESKTOP"; else d="ABSENT"; fi
  print -u2 "  plugins target:  $p"
  print -u2 "  desktop target:  $d"
  [ -n "$BACKUP" ] && { print -u2 "  backup dir:    $BACKUP"; \
    [ -e "$BACKUP/$NAME_P" ] && print -u2 "  plugins baseline: $BACKUP/$NAME_P"; \
    [ -e "$BACKUP/$NAME_D" ] && print -u2 "  desktop baseline: $BACKUP/$NAME_D"; }
  [ -n "$SIBP" ] && [ -e "$SIBP" ] && print -u2 "  candidate plugin payload (kept): $SIBP"
  [ -n "$SIBD" ] && [ -e "$SIBD" ] && print -u2 "  candidate bundle payload (kept): $SIBD"
  return 0
}

abort() {  # abort <reason> — revert what was swapped, report every tree, exit non-zero
  print -u2 "install FAILED: $1"
  if [ "$P_OUT$P_IN$D_OUT$D_IN" != "0000" ]; then
    print -u2 "auto-reverting completed swaps by rename (nothing will be deleted)..."
    revert
    print -u2 "install REVERTED — every tree is back where this run found it, and the candidate payload is kept:"
  else
    print -u2 "no swap had completed — the live trees were never touched:"
  fi
  report_trees
  exit 1
}

# --- 0. preconditions ------------------------------------------------------------------------------
[ -d "$STAGE" ] || { print -u2 "install FAILED: no STAGE directory at $STAGE"; exit 1; }
[ -f "$MANIFEST" ] || { print -u2 "install FAILED: no MANIFEST.sha256 at $MANIFEST"; exit 1; }
[ -f "$TREEINV" ] || { print -u2 "install FAILED: no tree-inventory.py at $TREEINV"; exit 1; }
[ -f "$STAGE/desktop/plugin.js" ] || { print -u2 "install FAILED: STAGE carries no desktop/plugin.js — refuse"; exit 1; }

# --- 1. validate the COMPLETE staged payload BEFORE any write anywhere ------------------------------
( cd "$STAGE" && shasum -a 256 -c "$MANIFEST" ) > /dev/null \
  || { print -u2 "install FAILED: the staged payload does not match MANIFEST.sha256 — nothing was written"; exit 1; }
stage_count=$(find "$STAGE" -type f | wc -l | tr -d ' ')
manifest_count=$(grep -c "^" "$MANIFEST")
[ "$stage_count" = "$manifest_count" ] \
  || { print -u2 "install FAILED: STAGE holds $stage_count files but MANIFEST declares $manifest_count — nothing was written"; exit 1; }
print "STAGE validated: $manifest_count files match MANIFEST.sha256 (and nothing is undeclared)"

# --- 2. claim the backup dir atomically and open the STATE journal -----------------------------------
# Plain mkdir is atomic: an existing same-second directory can never be reused or nested into.
mkdir -p "$BACKUPS" || { print -u2 "install FAILED: cannot create $BACKUPS"; exit 1; }
claim_dir() {  # claim_dir <base-path> — atomically claim <base>, else <base>-1..-99; echoes the path
  local base="$1" p k=0
  while true; do
    p="$base"; [ "$k" -gt 0 ] && p="$base-$k"
    if mkdir "$p" 2>/dev/null; then print "$p"; return 0; fi
    k=$((k + 1))
    [ "$k" -le 99 ] || return 1
  done
}
TS="$(date +%Y%m%dT%H%M%S)"
BACKUP="$(claim_dir "$BACKUPS/genui-live-$TS")" \
  || { print -u2 "install FAILED: cannot claim a fresh backup name under $BACKUPS"; exit 1; }
STATE="$BACKUP/STATE"
print "claimed fresh backup dir $BACKUP"
journal "GENUI-INSTALL-JOURNAL v2 ts=$TS stage=$STAGE" \
  || { print -u2 "install FAILED: cannot write the STATE journal — removing the empty backup dir? NO: nothing is ever deleted; the empty dir stands at $BACKUP"; exit 1; }

# record existence of both targets (the journal is the authority rollback reads)
if [ -e "$PLUGINS" ]; then P_EXISTED=1; journal "TARGET $NAME_P existed" || abort "journal write failed at the existence record"; else journal "TARGET $NAME_P absent" || abort "journal write failed at the existence record"; fi
if [ -e "$DESKTOP" ]; then D_EXISTED=1; journal "TARGET $NAME_D existed" || abort "journal write failed at the existence record"; else journal "TARGET $NAME_D absent" || abort "journal write failed at the existence record"; fi

# renames only work on one volume: every source/destination parent must share a device number
mkdir -p "$HOME_DIR/.hermes/plugins" "$HOME_DIR/.hermes/desktop-plugins" \
  || abort "cannot create the parent dirs for the targets"
DEV_B="$(dev "$BACKUP")"; DEV_PP="$(dev "$HOME_DIR/.hermes/plugins")"; DEV_DP="$(dev "$HOME_DIR/.hermes/desktop-plugins")"
if [ "$DEV_B" != "$DEV_PP" ] || [ "$DEV_B" != "$DEV_DP" ]; then
  abort "the targets and $BACKUPS are on different volumes (dev $DEV_B / $DEV_PP / $DEV_DP) — renames would not be atomic; nothing was swapped"
fi

# --- 3. stage the new payloads as siblings and verify the STAGED copies -------------------------------
SIB_BASE="$(claim_dir "$PLUGINS.genui-new.$TS")" || abort "cannot claim a fresh staging name beside $PLUGINS"
SIBP="$SIB_BASE"
journal "INTENT stage $NAME_P $SIBP" || abort "cannot write the stage intent to the journal"
ditto "$STAGE" "$SIBP" || abort "copying STAGE into $SIBP failed"
( cd "$SIBP" && shasum -a 256 -c "$MANIFEST" ) > /dev/null \
  || abort "the staged plugin copy does not match MANIFEST.sha256 (nothing was swapped; live trees are intact)"
[ "$(find "$SIBP" -type f | wc -l | tr -d ' ')" = "$manifest_count" ] \
  || abort "the staged plugin copy holds an unexpected number of files (nothing was swapped)"
journal "DONE stage $NAME_P" || abort "cannot record the stage in the journal"
print "staged + verified plugin payload: $SIBP"

SIBD="$(claim_dir "$DESKTOP.genui-new.$TS")" || abort "cannot claim a fresh staging name beside $DESKTOP"
journal "INTENT stage $NAME_D $SIBD" || abort "cannot write the stage intent to the journal"
cp "$STAGE/desktop/plugin.js" "$SIBD/plugin.js" || abort "copying the bundle into $SIBD failed"
[ "$(shasum -a 256 < "$SIBD/plugin.js")" = "$(shasum -a 256 < "$STAGE/desktop/plugin.js")" ] \
  || abort "the staged bundle does not match STAGE/desktop/plugin.js (nothing was swapped)"
journal "DONE stage $NAME_D" || abort "cannot record the stage in the journal"
print "staged + verified desktop payload: $SIBD"

# --- 4. swap the plugin half by rename; inventory the moved baseline BEFORE the tree is trusted -------
journal "INTENT swap-out $NAME_P" || abort "journal INTENT write failed before the plugins swap — nothing was swapped"
if [ "$P_EXISTED" = 1 ]; then
  mv "$PLUGINS" "$BACKUP/$NAME_P" || abort "renaming $PLUGINS into the backup failed"
  P_OUT=1
  journal "DONE swap-out $NAME_P" || abort "journal write failed after the plugins swap-out"
  python3 "$TREEINV" write "$BACKUP/$NAME_P" "$BACKUP/INVENTORY.$NAME_P" \
    || abort "could not inventory the moved plugins baseline"
  P_INV=1
  journal "DONE inventory $NAME_P" || abort "journal write failed after the plugins inventory"
else
  journal "DONE swap-out $NAME_P (skipped: absent)" || abort "journal write failed at the plugins swap-out"
fi
journal "INTENT swap-in $NAME_P" || abort "journal INTENT write failed before the plugins swap-in"
mv "$SIBP" "$PLUGINS" || abort "renaming the staged plugin payload into $PLUGINS failed"
P_IN=1
journal "DONE swap-in $NAME_P" || abort "journal write failed after the plugins swap-in"
print "swapped plugin tree by rename: baseline -> $BACKUP/$NAME_P, candidate -> $PLUGINS"

# --- 5. swap the desktop half the same way ------------------------------------------------------------
journal "INTENT swap-out $NAME_D" || abort "journal INTENT write failed before the desktop swap"
if [ "$D_EXISTED" = 1 ]; then
  mv "$DESKTOP" "$BACKUP/$NAME_D" || abort "renaming $DESKTOP into the backup failed"
  D_OUT=1
  journal "DONE swap-out $NAME_D" || abort "journal write failed after the desktop swap-out"
  python3 "$TREEINV" write "$BACKUP/$NAME_D" "$BACKUP/INVENTORY.$NAME_D" \
    || abort "could not inventory the moved desktop baseline"
  D_INV=1
  journal "DONE inventory $NAME_D" || abort "journal write failed after the desktop inventory"
else
  journal "DONE swap-out $NAME_D (skipped: absent)" || abort "journal write failed at the desktop swap-out"
fi
journal "INTENT swap-in $NAME_D" || abort "journal INTENT write failed before the desktop swap-in"
mv "$SIBD" "$DESKTOP" || abort "renaming the staged bundle into $DESKTOP failed"
D_IN=1
journal "DONE swap-in $NAME_D" || abort "journal write failed after the desktop swap-in"
print "swapped desktop half by rename: baseline -> $BACKUP/$NAME_D, candidate -> $DESKTOP"

# --- 6. stamp the desktop-half marker (host-accurate) and verify everything at the installed place ----
journal "INTENT stamp" || abort "journal INTENT write failed before stamping"
PLUGINS="$PLUGINS" DESKTOP="$DESKTOP" BASE_P="$BACKUP/$NAME_P" python3 <<'PY' || abort "could not stamp the desktop half"
import json, os, re
plugins = os.environ["PLUGINS"]
desktop = os.environ["DESKTOP"]
base_p = os.environ["BASE_P"]       # the moved plugins baseline: its .git / catalog keep origin alive
path = os.path.join(desktop, ".hermes-package.json")
# packageOrigin, mirroring the host exactly: the catalog sidecar first, then the git config remote —
# each looked for in the installed tree, then in the moved-aside baseline (.git lives in the baseline
# after the wholesale swap; today's live marker carries repo=… from it, and the stamp must not lose it)
def find_origin(where):
    try:
        side = json.load(open(os.path.join(where, ".hermes-catalog.json")))
        if side.get("repo"):
            return {"catalogName": side.get("catalog_name"), "repo": side["repo"], "sha": side.get("sha")}
    except Exception:
        pass
    try:
        cfg = open(os.path.join(where, ".git", "config")).read()
        m = re.search(r'\[remote "origin"\][^[]*?url\s*=\s*(\S+)', cfg)
        if m:
            return {"repo": m.group(1)}
    except Exception:
        pass
    return {}
origin = find_origin(plugins) or find_origin(base_p)
source_dir = os.path.join(plugins, "desktop")
entry = os.path.join(source_dir, "plugin.js")
if not os.path.isfile(entry):
    raise SystemExit(f"{entry} is missing after swap")
# The host's freshness test is marker.sourceMtimeMs >= fs.statSync(plugin.js).mtimeMs, and node
# computes mtimeMs as (double)sec * 1e3 + (double)nsec / 1e6 — NOT total_ns / 1e6. The two can
# differ by 1 ULP (~28% of mtimes measured); a marker 1 ULP BELOW makes the host republish the
# tree at startup. Use node's exact formula, bit-for-bit (asserted again from disk in step 6):
st_entry = os.stat(entry)
mtime_ms = (st_entry.st_mtime_ns // 1_000_000_000) * 1000.0 + (st_entry.st_mtime_ns % 1_000_000_000) / 1_000_000.0
out = {"package": "hermes-genui", "source": source_dir, "sourceMtimeMs": mtime_ms}
out.update({k: v for k, v in origin.items() if v is not None})
if os.path.islink(plugins):
    out["linked"] = True
elif "linked" in out:
    del out["linked"]
tmp = path + ".part"
with open(tmp, "w") as fh:
    json.dump(out, fh, indent=2)
    fh.write("\n")
os.replace(tmp, path)               # atomic: the marker is never half-written
PY
journal "DONE stamp" || abort "journal write failed after stamping"

journal "INTENT verify" || abort "journal INTENT write failed before verification"
( cd "$PLUGINS" && shasum -a 256 -c "$MANIFEST" ) > /dev/null \
  || abort "installed files do not match MANIFEST.sha256"
[ "$(find "$PLUGINS" -type f | wc -l | tr -d ' ')" = "$manifest_count" ] \
  || abort "the installed plugin tree holds an unexpected number of files"
[ "$(shasum -a 256 < "$PLUGINS/desktop/plugin.js")" = "$(shasum -a 256 < "$DESKTOP/plugin.js")" ] \
  || abort "the two bundle copies differ"
PLUGINS="$PLUGINS" DESKTOP="$DESKTOP" python3 <<'PY' || abort "the desktop-half stamp is not host-fresh"
import json, os
plugins = os.environ["PLUGINS"]; desktop = os.environ["DESKTOP"]
marker = json.load(open(os.path.join(desktop, ".hermes-package.json")))
source_dir = os.path.join(plugins, "desktop")
st = os.stat(os.path.join(source_dir, "plugin.js"))
mt = (st.st_mtime_ns // 1_000_000_000) * 1000.0 + (st.st_mtime_ns % 1_000_000_000) / 1_000_000.0   # node's exact formula
assert marker["source"] == source_dir, f"marker.source {marker.get('source')!r} != {source_dir!r}"
assert marker["sourceMtimeMs"] == mt, f"marker {marker['sourceMtimeMs']!r} != the host's mtimeMs {mt!r} (a 1-ULP gap republishes)"
assert bool(marker.get("linked")) == os.path.islink(plugins), "marker.linked disagrees with the real tree"
print(f"stamp exact: sourceMtimeMs {marker['sourceMtimeMs']!r} == the host's plugin.js mtimeMs {mt!r}")
PY
journal "DONE verify" || abort "journal write failed after verification"
journal "DONE install" || abort "journal write failed at the end (the install itself is complete and verified)"

# --- 7. report: every displaced baseline is KEPT here, with a complete inventory ----------------------
print "install OK: $manifest_count files verified at $PLUGINS (the tree is exactly STAGE — a wholesale swap, never a merge)"
print "bundle  sha256: $(shasum -a 256 < "$DESKTOP/plugin.js" | cut -d' ' -f1)"
[ "$P_EXISTED" = 1 ] && print "plugins baseline moved aside (kept, inventoried): $BACKUP/$NAME_P"
[ "$D_EXISTED" = 1 ] && print "desktop baseline moved aside (kept, inventoried): $BACKUP/$NAME_D"
print "journal: $STATE"
print "rollback: install/rollback.sh moves the current trees aside (KEEPS every post-install change, prints the path) and renames the baselines back — nothing is ever deleted."
exit 0
