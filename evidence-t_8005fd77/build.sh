#!/bin/sh
# usage: build.sh <web dir> <outfile>   — bundles the harness against that checkout's web/src
WEB="$1"; OUT="$2"
sed "s#__SRC__#$WEB/src#g" "$(dirname "$0")/harness-entry.tsx" > "$WEB/.harness-entry.tsx"
cd "$WEB" && node_modules/.bin/esbuild .harness-entry.tsx --bundle --outfile="$OUT" --jsx=automatic --loader:.css=text --format=iife --target=es2022 --log-level=warning
rm -f "$WEB/.harness-entry.tsx"
