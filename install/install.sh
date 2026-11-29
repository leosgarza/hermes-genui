#!/bin/zsh
# install.sh — put the live-safe GenUI candidate (rail + phases + every installed half) onto this
# machine. Order of operations, deliberately:
#   1. VALIDATE the whole staged payload against MANIFEST.sha256 BEFORE any live write — a tampered or
#      truncated STAGE leaves both live trees byte-unchanged and not even a backup dir is created.
#   2. BACK UP both live dirs into a freshly mkdir'd (atomic, collision-proof) directory, and VERIFY
#      the backup byte-for-byte against the live originals before anything is modified. Record whether
#      each target existed, so rollback.sh can restore an originally-ABSENT tree to absence.
#   3. COPY the candidate over the live plugin dir (merge: nothing outside STAGE is removed) and the
#      bundle into the Desktop half.
#   4. STAMP the Desktop half's .hermes-package.json exactly the way the installed host computes it —
#      source = <plugins>/desktop, sourceMtimeMs = the plugin.js FILE's stat mtime in float milliseconds
#      (the host's freshness test is marker.sourceMtimeMs >= fs.statSync(plugin.js).mtimeMs, so seconds,
#      or a directory's mtime, make the host treat every install as stale and republish the tree).
#      Proven by install/tests/host-freshness.mjs, which runs the host's own materializeDesktopHalf
#      comparison verbatim from /Applications/Hermes.app/.../electron-main.mjs against the fake install.
#   5. VERIFY every declared file at the installed location, hash by hash, and the marker invariant.
#   6. RECORD the post-install state of BOTH target trees (every file's sha256, every symlink target,
#      every directory) inside the backup dir, so rollback.sh can tell its own bytes from user data
#      and refuses to destroy anything it did not install.
# Copies and verifies ONLY: never launchctl, never a restart, never anything outside $HOME/.hermes.
#
#   usage: install/install.sh            (from anywhere; the STAGE sits beside it)
#   exit:  0 = installed and every hash verified
#          non-zero = refused (nothing written) OR a post-copy mismatch (rollback.sh restores the backup)
set -u -e

HERE="$(cd "$(dirname "$0")" && pwd)"
STAGE="$HERE/STAGE"
MANIFEST="$HERE/MANIFEST.sha256"
HOME_DIR="${HOME:-$(eval echo ~$(logname))}"
PLUGINS="$HOME_DIR/.hermes/plugins/hermes-genui"
DESKTOP="$HOME_DIR/.hermes/desktop-plugins/hermes-genui"
BACKUPS="$HOME_DIR/.hermes/backups"
fail() { print -u2 "install FAILED: $*"; exit 1; }

[ -d "$STAGE" ] || fail "no STAGE directory at $STAGE"
[ -f "$MANIFEST" ] || fail "no MANIFEST.sha256 at $MANIFEST"
[ -f "$STAGE/desktop/plugin.js" ] || fail "STAGE carries no desktop/plugin.js — refuse"

# --- 1. validate the COMPLETE staged payload before any write anywhere ----------------------------
( cd "$STAGE" && shasum -a 256 -c "$MANIFEST" ) > /dev/null \
  || fail "the staged payload does not match MANIFEST.sha256 — nothing was written"
# nothing extra either: every file STAGE holds must be declared by the manifest
stage_count=$(find "$STAGE" -type f | wc -l | tr -d ' ')
manifest_count=$(grep -c "^" "$MANIFEST")
[ "$stage_count" = "$manifest_count" ] \
  || fail "STAGE holds $stage_count files but MANIFEST declares $manifest_count — nothing was written"
print "STAGE validated: $manifest_count files match MANIFEST.sha256 (and nothing is undeclared)"

# --- 2. an unambiguous backup, verified against the originals, before any modification -------------
# mkdir (no -p) is atomic: an existing same-second directory can never be reused or nested into.
TS="$(date +%Y%m%dT%H%M%S)"
BACKUP="$BACKUPS/genui-live-$TS"
try=0
while ! mkdir -p "$BACKUPS" 2>/dev/null || [ -e "$BACKUP" ]; do
  [ -d "$BACKUPS" ] || fail "cannot create $BACKUPS"
  try=$((try + 1))
  [ "$try" -le 99 ] || fail "cannot claim a fresh backup name under $BACKUPS"
  BACKUP="$BACKUPS/genui-live-$TS-$try"
done
mkdir "$BACKUP" || fail "cannot create the backup dir $BACKUP"
print "claimed fresh backup dir $BACKUP"

# record existence so rollback knows absence is the correct restore state
if [ -e "$PLUGINS" ]; then echo "plugins=existed" > "$BACKUP/EXISTS.txt"; else echo "plugins=absent" > "$BACKUP/EXISTS.txt"; fi
if [ -e "$DESKTOP" ]; then echo "desktop=existed" >> "$BACKUP/EXISTS.txt"; else echo "desktop=absent" >> "$BACKUP/EXISTS.txt"; fi
# (the two trees are handled explicitly below, matching what EXISTS.txt recorded)
if [ -d "$PLUGINS" ]; then
  cp -a "$PLUGINS" "$BACKUP/plugins-hermes-genui" || fail "could not back up $PLUGINS"
  ( cd "$BACKUP/plugins-hermes-genui" && find . -type f -exec shasum -a 256 {} + ) \
    > "$BACKUP/plugins-hermes-genui.sha256" || fail "could not hash the plugin backup"
  # the backup must equal the ORIGINAL bytes: verify the live tree against the backup's own list
  ( cd "$PLUGINS" && shasum -a 256 -c "$BACKUP/plugins-hermes-genui.sha256" ) > /dev/null \
    || fail "the plugin backup does not match the live tree — nothing was written"
fi
if [ -d "$DESKTOP" ]; then
  cp -a "$DESKTOP" "$BACKUP/desktop-plugins-hermes-genui" || fail "could not back up $DESKTOP"
  ( cd "$BACKUP/desktop-plugins-hermes-genui" && find . -type f -exec shasum -a 256 {} + ) \
    > "$BACKUP/desktop-plugins-hermes-genui.sha256" || fail "could not hash the desktop backup"
  ( cd "$DESKTOP" && shasum -a 256 -c "$BACKUP/desktop-plugins-hermes-genui.sha256" ) > /dev/null \
    || fail "the desktop backup does not match the live tree — nothing was written"
fi
print "backup verified byte-exact against both live trees"

# --- 3. copy the candidate over the live plugin dir (merge: nothing outside STAGE is removed) ------
mkdir -p "$PLUGINS"
ditto "$STAGE" "$PLUGINS" || fail "copy into $PLUGINS failed (backup at $BACKUP — run rollback.sh)"

# --- 4. the Desktop half: the SAME bundle bytes, plus a host-accurate package stamp ----------------
mkdir -p "$DESKTOP"
cp "$STAGE/desktop/plugin.js" "$DESKTOP/plugin.js" || fail "bundle copy failed (backup at $BACKUP)"
PLUGINS="$PLUGINS" DESKTOP="$DESKTOP" python3 <<'PY' || fail "could not stamp the desktop half (backup at $BACKUP)"
import json, os, re
plugins = os.environ["PLUGINS"]
desktop = os.environ["DESKTOP"]
path = os.path.join(desktop, ".hermes-package.json")
marker = {}
try:                                    # keep any extra keys the host itself once wrote
    with open(path) as fh:
        marker = json.load(fh)
except Exception:
    marker = {}
# packageOrigin, mirroring the host exactly: the catalog sidecar first, then the git config remote
origin = {}
try:
    side = json.load(open(os.path.join(plugins, ".hermes-catalog.json")))
    if side.get("repo"):
        origin = {"catalogName": side.get("catalog_name"), "repo": side["repo"], "sha": side.get("sha")}
except Exception:
    pass
if not origin:
    try:
        cfg = open(os.path.join(plugins, ".git", "config")).read()
        m = re.search(r'\[remote "origin"\][^[]*?url\s*=\s*(\S+)', cfg)
        if m:
            origin = {"repo": m.group(1)}
    except Exception:
        pass
source_dir = os.path.join(plugins, "desktop")
entry = os.path.join(source_dir, "plugin.js")
if not os.path.isfile(entry):
    raise SystemExit(f"{entry} is missing after copy")
# The host's freshness test is marker.sourceMtimeMs >= fs.statSync(plugin.js).mtimeMs, and node computes
# mtimeMs as (double)tv_sec * 1e3 + (double)tv_nsec / 1e6 — NOT total_ns / 1e6. The two expressions can
# differ by 1 ULP, and if the marker lands 1 ULP BELOW the host's value the host republishes at startup
# (this exact bug made the fresh-clone rehearsal fail once; pin it bit-for-bit with node's formula):
st_entry = os.stat(entry)
mtime_ms = (st_entry.st_mtime_ns // 1_000_000_000) * 1000.0 + (st_entry.st_mtime_ns % 1_000_000_000) / 1_000_000.0
out = {"package": "hermes-genui", "source": source_dir, "sourceMtimeMs": mtime_ms}
out.update({k: v for k, v in origin.items() if v is not None})
if os.path.islink(plugins):
    out["linked"] = True
elif "linked" in out:
    del out["linked"]
with open(path, "w") as fh:
    json.dump(out, fh, indent=2)
    fh.write("\n")
PY

# --- 5. verify: every declared file, at the installed location, hash by hash -----------------------
( cd "$PLUGINS" && shasum -a 256 -c "$MANIFEST" ) > /dev/null \
  || fail "installed files do not match MANIFEST.sha256 (backup at $BACKUP — run rollback.sh)"
[ "$(shasum -a 256 < "$PLUGINS/desktop/plugin.js")" = "$(shasum -a 256 < "$DESKTOP/plugin.js")" ] \
  || fail "the two bundle copies differ (backup at $BACKUP)"
# the freshness invariant the installed host applies at startup, re-read from disk right now
PLUGINS="$PLUGINS" DESKTOP="$DESKTOP" python3 <<'PY' || fail "the desktop-half stamp is not host-fresh"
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

# --- 6. record the post-install state, so rollback only ever touches what THIS install wrote -------
# One line per path, tab-separated "kind value relpath": F = regular file (sha256), L = symlink
# (target), D = directory, O = anything else (mode). Deterministic and sorted; rollback.sh re-derives
# the same lines over the current trees and refuses before any destructive step on ANY drift
# (added, removed, modified, type-changed). A tree is therefore never destroyed unless its current
# bytes are provably identical to what this installer put there.
PLUGINS="$PLUGINS" DESKTOP="$DESKTOP" BACKUP="$BACKUP" python3 <<'PY' || fail "could not record the installed state (backup at $BACKUP)"
import hashlib, os, stat

def state_lines(root):
    out = []
    for dirpath, dirnames, filenames in os.walk(root, followlinks=False):
        for name in sorted(dirnames + filenames):
            p = os.path.join(dirpath, name)
            rel = os.path.relpath(p, root)
            st = os.lstat(p)
            if stat.S_ISLNK(st.st_mode):
                out.append("L\t%s\t%s" % (os.readlink(p), rel))
            elif stat.S_ISDIR(st.st_mode):
                out.append("D\t-\t%s" % rel)
            elif stat.S_ISREG(st.st_mode):
                with open(p, "rb") as fh:
                    out.append("F\t%s\t%s" % (hashlib.sha256(fh.read()).hexdigest(), rel))
            else:
                out.append("O\t%s\t%s" % (oct(st.st_mode), rel))
    out.sort(key=lambda l: l.split("\t", 2)[2])
    return out

for env, stem in (("PLUGINS", "plugins-hermes-genui"), ("DESKTOP", "desktop-plugins-hermes-genui")):
    lines = state_lines(os.environ[env])
    path = os.path.join(os.environ["BACKUP"], stem + ".INSTALLED")
    with open(path, "w") as fh:
        fh.write("\n".join(lines) + "\n")
    n_f = sum(1 for l in lines if l[0] == "F")
    print(f"recorded installed state: {stem}.INSTALLED ({len(lines)} paths, {n_f} file hashes)")
PY

print "install OK: $manifest_count files verified at $PLUGINS"
print "bundle  sha256: $(shasum -a 256 < "$DESKTOP/plugin.js" | cut -d' ' -f1)"
print "rollback: install/rollback.sh restores $BACKUP"
exit 0
