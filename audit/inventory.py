#!/usr/bin/env python3
"""inventory.py — the reproducible live-vs-fork-vs-candidate inventory (t_b70149fb, review round 1, F3).

Run from the repo root (stdlib only; no network, no writes outside audit/out/):

    python3 audit/inventory.py

Inputs (READ-ONLY):
  * the installed live plugin dir   ~/.hermes/plugins/hermes-genui   (bundle c70e903d…)
  * the accepted fork tip           git show a0d7f39:…               (bundle b82901d9…)
  * the candidate                   the working tree                 (bundle = desktop/plugin.js)

Outputs (committed, frozen deliverables):
  audit/out/bundle-registrations.md   every host registration (ctx.register ids + area/slot/route fields)
  audit/out/bundle-registry.md        every JS block-registry name in each bundle
  audit/out/bundle-classes.md         EVERY hb-* class token: counts in live / a0d7f39 / candidate
  audit/out/bundle-rest.md            every REST path literal in each bundle
  audit/out/files.md                  EVERY live file vs a0d7f39 vs candidate: identical / live-only /
                                      differs — with diff sizes, and each differs/live-only row carrying a
                                      behavior note from audit/dispositions.tsv
  audit/out/summary.json              machine-checkable: the marker sets and the missing-live-marker list

The dispositions file (audit/dispositions.tsv) is the hand-written table: tab-separated
    PATH <TAB> OUTCOME <TAB> DISPOSITION <TAB> BEHAVIOR
where OUTCOME is the expected outcome letter (I/D/L/C) so the script FAILS when the mechanically
computed outcome no longer matches what was reviewed. Rows found live-only/differs WITHOUT a
disposition line are listed as UNCLASSIFIED in summary.json — the freeze requires zero of them.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent          # the repo
OUT = ROOT / "audit" / "out"
LIVE = Path.home() / ".hermes" / "plugins" / "hermes-genui"
A0 = "a0d7f39"
SKIP_DIRS = {".git", "__pycache__", "node_modules", ".pytest_cache", ".ruff_cache", "dist"}
SKIP_NAMES = {".DS_Store"}


def git_show(rev: str, rel: str) -> bytes | None:
    r = subprocess.run(["git", "-C", str(ROOT), "show", f"{rev}:{rel}"], capture_output=True)
    return r.stdout if r.returncode == 0 else None


def sha(b: bytes) -> str:
    import hashlib
    return hashlib.sha256(b).hexdigest()


def bundle(rel: str) -> str:
    """The three bundle texts: live from disk, a0d7f39 from git, candidate from the working tree."""
    live = (LIVE / rel).read_text(encoding="utf-8", errors="replace")
    tip_b = git_show(A0, rel)
    tip = tip_b.decode("utf-8", errors="replace") if tip_b else ""
    cand = (ROOT / rel).read_text(encoding="utf-8", errors="replace")
    return live, tip, cand


# ---------------------------------------------------------------- marker extraction
def registrations(js: str) -> list[dict]:
    """Every .register({ … }) / register({ … }) call: brace-balance the object, lift its scalar fields."""
    out = []
    for m in re.finditer(r"(?:^|[^\w.])(?:\w+\.)?register\(\s*\{", js):
        start = js.find("{", m.end() - 1)
        depth, i = 0, start
        while i < len(js):
            if js[i] in "{[":
                depth += 1
            elif js[i] in "}]":
                depth -= 1
                if depth == 0:
                    break
            i += 1
        blk = js[start:i]
        g = {}
        for key in ("id", "area", "slot", "route", "path", "command", "title"):
            mm = re.search(rf'\b{key}:\s*(?:`([^`]*)`|"([^"]*)"|\'([^\']*)\'|([A-Za-z_][\w.]*))', blk)
            if mm:
                g[key] = next(x for x in mm.groups() if x is not None)
        if g:
            out.append(g)
    return out


def registry_keys(js: str) -> list[str]:
    m = re.search(r"var REGISTRY = \{", js)
    if not m:
        raise SystemExit("bundle carries no `var REGISTRY = {` — the extractor needs recalibration")
    seg = js[m.start():m.start() + 12000]
    return re.findall(r"^  ([a-z][a-z0-9-]*): \{", seg, re.M)


def classes(js: str) -> Counter:
    return Counter(re.findall(r"hb-[a-z0-9][a-z0-9-]*", js))


def rest_paths(js: str) -> set[str]:
    raw = set(re.findall(r"""['"`](/[a-z][a-z0-9_-]*(?:[/?#${][^'"`\s]*)?)['"`]""", js))
    norm = set()
    for p in raw:
        if p.startswith("/Users/") or p.startswith("/assets/") or p.startswith("/app"):
            continue                                     # filesystem/UI literals, not REST
        p = re.sub(r"\$\{[^}]*\}", "{}", p)               # /blocks/${id}/x -> /blocks/{}/x
        p = re.sub(r"\?.*$", lambda m: "?" + re.sub(r"\$\{[^}]*\}", "{}", m.group(0)[1:]), p)
        norm.add(p)
    return norm


def hunk_summary(a: bytes, b: bytes) -> str:
    import difflib
    la = a.decode("utf-8", "replace").splitlines(keepends=True)
    lb = b.decode("utf-8", "replace").splitlines(keepends=True)
    hunks = list(difflib.unified_diff(la, lb, n=0))
    added = sum(1 for x in hunks if x.startswith("+") and not x.startswith("+++"))
    removed = sum(1 for x in hunks if x.startswith("-") and not x.startswith("---"))
    n = sum(1 for x in hunks if x.startswith("@@"))
    return f"{n} hunks, +{added}/-{removed} lines"


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    live_js, tip_js, cand_js = bundle("desktop/plugin.js")
    print(f"bundles: live {sha(live_js.encode())[:8]} tip {sha(tip_js.encode())[:8]} cand {sha(cand_js.encode())[:8]}")

    # ---- registrations
    rows = []
    for src, js in (("live", live_js), ("a0d7f39", tip_js), ("candidate", cand_js)):
        for g in registrations(js):
            rows.append((g.get("id", ""), g.get("area", ""), g.get("slot", ""), g.get("route", g.get("path", "")), src))
    ids = {}
    for rid, area, slot, route, src in rows:
        ids.setdefault((rid, area, slot, route), set()).add(src)
    with (OUT / "bundle-registrations.md").open("w") as f:
        f.write("| host registration (id / area / slot / route) | live | a0d7f39 | candidate |\n|---|---|---|---|\n")
        for (rid, area, slot, route), seen in sorted(ids.items()):
            f.write(f"| `{rid}` area=`{area}` slot=`{slot}` route=`{route}` | "
                    f"{'y' if 'live' in seen else '-'} | {'y' if 'a0d7f39' in seen else '-'} | "
                    f"{'y' if 'candidate' in seen else '-'} |\n")

    # ---- registry block names
    rk = {n: set(registry_keys(js)) for n, js in (("live", live_js), ("a0d7f39", tip_js), ("candidate", cand_js))}
    lost = {n for n in sorted(rk["live"]) if n not in rk["candidate"]}
    with (OUT / "bundle-registry.md").open("w") as f:
        allk = sorted(set().union(*rk.values()))
        f.write("| block registry name | live | a0d7f39 | candidate |\n|---|---|---|---|\n")
        for k in allk:
            f.write(f"| `{k}` | {'y' if k in rk['live'] else '-'} | {'y' if k in rk['a0d7f39'] else '-'} | "
                    f"{'y' if k in rk['candidate'] else '-'} |\n")

    # ---- hb-* class families (complete enumeration, with counts)
    ck = {n: classes(js) for n, js in (("live", live_js), ("a0d7f39", tip_js), ("candidate", cand_js))}
    allc = sorted(set().union(*(c.keys() for c in ck.values())))
    missing_classes = [c for c in ck["live"] if c not in ck["candidate"]]
    with (OUT / "bundle-classes.md").open("w") as f:
        f.write("| hb-* marker | live count | a0d7f39 count | candidate count | status |\n|---|---|---|---|---|\n")
        for c in allc:
            lc, tc, dc = ck["live"].get(c, 0), ck["a0d7f39"].get(c, 0), ck["candidate"].get(c, 0)
            status = ("LOST" if lc and not dc
                      else ("live+candidate (fork dropped, ported)" if lc and tc == 0 and dc
                            else ("new (branch feature)" if not lc else "present")))
            f.write(f"| `{c}` | {lc} | {tc} | {dc} | {status} |\n")

    # ---- REST paths
    rp = {n: rest_paths(js) for n, js in (("live", live_js), ("a0d7f39", tip_js), ("candidate", cand_js))}
    missing_paths = sorted(rp["live"] - rp["candidate"])
    with (OUT / "bundle-rest.md").open("w") as f:
        f.write("| REST path literal (bundle-side) | live | a0d7f39 | candidate |\n|---|---|---|---|\n")
        for p in sorted(set().union(*rp.values())):
            f.write(f"| `{p}` | {'y' if p in rp['live'] else '-'} | {'y' if p in rp['a0d7f39'] else '-'} | "
                    f"{'y' if p in rp['candidate'] else '-'} |\n")

    # ---- per-file comparison of EVERY live file
    disp = {}
    dp = ROOT / "audit" / "dispositions.tsv"
    if dp.exists():
        for line in dp.read_text(encoding="utf-8").splitlines():
            if line.startswith("#") or not line.strip():
                continue
            parts = line.split("\t")
            disp[parts[0]] = parts
    live_files = []
    for p in sorted(LIVE.rglob("*")):
        if p.is_dir() or p.name in SKIP_NAMES or any(x in SKIP_DIRS for x in p.parts):
            continue
        live_files.append(p.relative_to(LIVE).as_posix())
    rows, unclassified = [], []
    counts = Counter()

    def note_for(rel: str):
        """Exact key wins; otherwise the longest `dir/*` wildcard key applies."""
        if rel in disp:
            return disp[rel]
        best = None
        for key in disp:
            if key.endswith("/*") and rel.startswith(key[:-1]) and (best is None or len(key) > len(best)):
                best = key
        return disp[best] if best else None
    for rel in live_files:
        lb = (LIVE / rel).read_bytes()
        tb = git_show(A0, rel)
        cp = ROOT / rel
        cb = cp.read_bytes() if cp.exists() else None
        if rel.startswith("web/") or rel.startswith("evals/"):
            outcome = "W" if rel.startswith("web/") else "E"   # out of the python/recipes/hooks scope
        elif tb is None:
            outcome = "L"                                       # live-only vs the fork tip
        elif tb == lb:
            outcome = "I"                                       # identical
        else:
            outcome = "D"                                       # differs
        counts[outcome] += 1
        cand = "same" if cb is not None and cb == lb else ("present" if cb is not None else "absent")
        d = note_for(rel)
        if outcome in ("L", "D") and d is None:
            unclassified.append(rel)
        if d and len(d) > 1 and d[1] not in ("?", outcome):
            unclassified.append(f"OUTCOME-MISMATCH {rel}: reviewed {d[1]} vs computed {outcome}")
        note = d[3] if d else ""
        dispo = d[2] if d else ""
        diff = ""
        if outcome == "D":
            diff = hunk_summary(lb, tb or b"")
        rows.append((rel, outcome, diff, cand, dispo, note))
    with (OUT / "files.md").open("w") as f:
        f.write("| live file | outcome | diff vs a0d7f39 | candidate | disposition | what the difference does |\n")
        f.write("|---|---|---|---|---|---|\n")
        for r in rows:
            f.write("| `" + r[0] + "` | " + r[1] + " | " + r[2] + " | " + r[3] + " | "
                    + r[4].replace("|", "/") + " | " + r[5].replace("|", "/") + " |\n")

    # ---- python-side REST doors too (plugin_api route decorators), for the record
    def routes_from(text: str) -> list[str]:
        return sorted(set(re.findall(r'@router\.(?:get|post|put|delete|patch)\(\s*["\']([^"\']+)["\']', text)))
    pr = {
        "live": routes_from((LIVE / "dashboard/plugin_api.py").read_text(encoding="utf-8", errors="replace")),
        "a0d7f39": routes_from((git_show(A0, "dashboard/plugin_api.py") or b"").decode("utf-8", "replace")),
        "candidate": routes_from((ROOT / "dashboard/plugin_api.py").read_text(encoding="utf-8", errors="replace")),
    }
    with (OUT / "python-routes.md").open("w") as f:
        f.write("| door (dashboard/plugin_api.py) | live | a0d7f39 | candidate |\n|---|---|---|---|\n")
        for p in sorted(set().union(*(set(v) for v in pr.values()))):
            f.write(f"| `{p}` | {'y' if p in pr['live'] else '-'} | {'y' if p in pr['a0d7f39'] else '-'} | "
                    f"{'y' if p in pr['candidate'] else '-'} |\n")

    summary = {
        "bundle_sha256": {"live": sha(live_js.encode()), "a0d7f39": sha(tip_js.encode()),
                          "candidate": sha(cand_js.encode())},
        "file_outcomes": dict(counts),
        "live_files_total": len(live_files),
        "missing_live_registry_names": sorted(lost),
        "missing_live_classes": sorted(missing_classes),
        "missing_live_rest_paths": missing_paths,
        "missing_live_python_routes": sorted(set(pr["live"]) - set(pr["candidate"])),
        "unclassified_files": unclassified,
    }
    (OUT / "summary.json").write_text(json.dumps(summary, indent=2))
    print(json.dumps(summary, indent=2))
    ok = not lost and not missing_paths and not unclassified and not missing_classes
    print("AUDIT:", "ALL LIVE MARKERS PRESENT; every file classified" if ok else "GAPS — see summary.json")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
