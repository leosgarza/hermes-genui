#!/bin/zsh
# make_stage.sh — regenerate install/STAGE + install/MANIFEST.sha256 from the COMMITTED tree.
# STAGE is exactly what the plugin dir becomes: every tracked file except this card's own
# deliverables (install/, audit/, evidence-*/, freeze*/, LIVE-INVENTORY.md, OUTCOME.md).
# Run only after committing: it freezes git's tree at HEAD, not the working directory.
set -u -e
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(dirname "$HERE")"
STAGE="$REPO/install/STAGE"
MAN="$REPO/install/MANIFEST.sha256"
cd "$REPO"
[ -z "$(git status --porcelain --untracked-files=no)" ] || { print -u2 "tracked tree is dirty — commit first, then freeze"; exit 1; }
rm -rf "$STAGE"
mkdir -p "$STAGE"
git ls-files -z | while IFS= read -r -d '' f; do
  case "$f" in
    install/*|audit/*|evidence-*/*|freeze*/*|LIVE-INVENTORY.md|OUTCOME.md) continue ;;
  esac
  mkdir -p "$STAGE/$(dirname "$f")"
  cp -p "$f" "$STAGE/$f"
done
( cd "$STAGE" && find . -type f -exec shasum -a 256 {} + | sed 's|^\(\S*\)  \./|\1  |' | sort -k2 ) > "$MAN"
print "STAGE: $(find "$STAGE" -type f | wc -l | tr -d ' ') files; MANIFEST: $(wc -l < "$MAN" | tr -d ' ') lines"
print "bundle in STAGE: $(shasum -a 256 < "$STAGE/desktop/plugin.js" | cut -d' ' -f1)"
