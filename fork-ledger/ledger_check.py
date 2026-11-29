#!/usr/bin/env python3
"""ledger_check.py — validates FORK-LEDGER (hermes-genui fork ledger, card t_d0df6b76).

Checks, all read-only:
  1. fork-ledger.json shape: required keys, enums, date formats, unique ids.
  2. Every kanban card id cited exists in ~/.hermes/kanban.db.
  3. Every PR number cited in a piece exists on sagarmainkar/hermes-genui AND its
     live state matches what the ledger claims (merged/open/closed/superseded-ok).
  4. Every branch in on_fork.branches exists on leosgarza/hermes-genui;
     branch_planned entries must NOT exist yet (if one lands, the ledger row
     must be updated and this check re-run — a stale ledger fails on purpose).
  5. Recomputes the three counts (on our fork / given to Sagar / not given yet)
     and the total; the ledger's numbers must match exactly.

Exit 0 = the ledger is truthful as of its as_of stamp.
"""
from __future__ import annotations

import json
import re
import sqlite3
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
LEDGER = HERE / "fork-ledger.json"

WORKS = {"yes", "no", "untested"}
REVIEW = {"passed", "failed", "none"}
LIVE = {"yes", "no", "pending-install", "unknown"}
UPLINK = {"merged", "open", "closed", "not-offered", "wont-offer", "superseded"}
DECISION_RE = re.compile(r"^(keep|waiting|dropped \(tried, not worth it\))$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
CARD_RE = re.compile(r"^t_[0-9a-f]{8}$")
GIVEN_STATES = {"merged", "open"}
NOT_GIVEN_STATES = {"not-offered", "wont-offer"}
GH_STATE = {"MERGED": "merged", "OPEN": "open", "CLOSED": "closed"}

errors: list[str] = []


def fail(msg: str) -> None:
    errors.append(msg)


def gh(args: list[str]) -> str | None:
    try:
        r = subprocess.run(["gh", *args], capture_output=True, text=True, timeout=60)
        if r.returncode != 0:
            return None
        return r.stdout.strip()
    except Exception:
        return None


def main() -> int:
    data = json.loads(LEDGER.read_text())
    for k in ("as_of", "counts", "pieces"):
        if k not in data:
            fail(f"top-level key missing: {k}")
    pieces = data["pieces"]
    counts = data["counts"]

    # 1. shape
    ids = [p.get("id") for p in pieces]
    if len(ids) != len(set(ids)):
        fail("duplicate piece ids")
    for p in pieces:
        pid = p.get("id", "?")
        for k in ("id", "name", "plain", "built", "cards", "works", "review",
                  "live_on_leo", "on_fork", "upstream", "decision", "next"):
            if k not in p:
                fail(f"[{pid}] missing key {k}")
        if not DATE_RE.match(p.get("built", "")):
            fail(f"[{pid}] bad built date {p.get('built')!r}")
        if p.get("works") not in WORKS:
            fail(f"[{pid}] works enum violated: {p.get('works')!r}")
        if p.get("review") not in REVIEW:
            fail(f"[{pid}] review enum violated: {p.get('review')!r}")
        if p.get("live_on_leo") not in LIVE:
            fail(f"[{pid}] live_on_leo enum violated: {p.get('live_on_leo')!r}")
        if not DECISION_RE.match(p.get("decision", "")):
            fail(f"[{pid}] decision enum violated: {p.get('decision')!r}")
        of = p.get("on_fork", {})
        if not isinstance(of.get("main"), bool) or not isinstance(of.get("branches"), list):
            fail(f"[{pid}] on_fork shape violated")
        up = p.get("upstream", {})
        if up.get("state") not in UPLINK:
            fail(f"[{pid}] upstream.state enum violated: {up.get('state')!r}")
        pr = up.get("pr")
        if pr is not None and not isinstance(pr, int):
            fail(f"[{pid}] upstream.pr must be int or null, got {pr!r}")
        if up.get("state") in GIVEN_STATES | {"closed", "superseded"} and pr is None:
            fail(f"[{pid}] state {up['state']} requires a PR number")
        if up.get("state") in {"not-offered", "wont-offer"} and pr is not None:
            fail(f"[{pid}] state {up['state']} must not carry a PR number")
        for c in p.get("cards", []):
            if not CARD_RE.match(c):
                fail(f"[{pid}] bad card id {c!r}")

    # 2. kanban cards exist
    db = Path.home() / ".hermes" / "kanban.db"
    cited = {c for p in pieces for c in p.get("cards", [])}
    if db.exists():
        con = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
        have = {r[0] for r in con.execute(
            "select id from tasks where id in (%s)" % ",".join("?" * len(cited)),
            tuple(cited))}
        for c in sorted(cited - have):
            fail(f"card {c} cited but not in kanban.db")
        print(f"kanban: {len(cited)} cited cards, all found" if cited == have
              else f"kanban: {len(have)}/{len(cited)} cited cards found")
    else:
        fail("kanban.db not readable — card citations unverifiable")

    # 3. PRs exist with claimed state
    claims = {p["upstream"]["pr"]: (p["id"], p["upstream"]["state"])
              for p in pieces if p["upstream"].get("pr")}
    for num in sorted(claims):
        state = gh(["pr", "view", str(num), "-R", "sagarmainkar/hermes-genui",
                    "--json", "state", "--jq", ".state"])
        pid, ours = claims[num]
        if state is None:
            fail(f"PR {num} (piece {pid}) does not exist upstream")
        elif GH_STATE.get(state) is None:
            fail(f"PR {num}: unexpected live state {state!r}")
        elif GH_STATE[state] != ours and not (ours == "superseded" and GH_STATE[state] == "closed"):
            fail(f"PR {num} (piece {pid}): ledger says {ours!r}, GitHub says {GH_STATE[state]!r}")
        else:
            print(f"PR {num:>3}: GitHub {GH_STATE[state]:<7} ledger {ours:<11} ok")

    # Discover PR citations in BOTH ledger files, not a manually selected subset.
    # '#N' denotes an upstream PR except the explicitly identified fork PR #1.
    # Plain 'PR N' references are also supported, including numeric ranges.
    texts = [LEDGER.read_text(), (HERE / 'FORK-LEDGER.md').read_text()]
    citations = set(claims)
    for text in texts:
        text = re.sub(r'leosgarza/hermes-genui PR #?1\b', '', text)
        citations.update(map(int, re.findall(r'(?i)\bPR\s*#?(\d+)', text)))
        citations.update(map(int, re.findall(r'#(\d+)\b', text)))
        for start, end in re.findall(r'(?i)\bPR\s*#?(\d+)[–-](\d+)\b', text):
            citations.update(range(int(start), int(end) + 1))
    for num in sorted(citations - set(claims)):
        state = gh(['pr', 'view', str(num), '-R', 'sagarmainkar/hermes-genui', '--json', 'state', '--jq', '.state'])
        if state not in GH_STATE:
            fail(f'cited upstream PR {num} not found or invalid state: {state!r}')
        else:
            print(f'cited PR {num}: {state} exists')
    print(f'PR citations discovered across JSON and Markdown: {sorted(citations)}')
    fork_pr = gh(['pr', 'view', '1', '-R', 'leosgarza/hermes-genui', '--json', 'state,baseRefName,headRefName'])
    try:
        fork_pr_data = json.loads(fork_pr or '{}')
    except ValueError:
        fork_pr_data = {}
    if fork_pr_data != {'state': 'OPEN', 'baseRefName': 'main', 'headRefName': 'docs/fork-ledger'}:
        fail(f'fork ledger PR 1 has unexpected state or target: {fork_pr_data!r}')
    else:
        print('fork PR 1: OPEN docs/fork-ledger -> main ok')

    # 3b. Additional explicit state assertions for PRs/issues cited in notes.
    vm = data.get("verified_mentions", {})
    for num in vm.get("upstream_prs_merged", []):
        state = gh(["pr", "view", str(num), "-R", "sagarmainkar/hermes-genui",
                    "--json", "state", "--jq", ".state"])
        if state != "MERGED":
            fail(f"mentioned PR {num}: expected MERGED, got {state!r}")
        else:
            print(f"mentioned PR {num}: MERGED ok")
    for num in vm.get("upstream_issues_completed", []):
        out = gh(["issue", "view", str(num), "-R", "sagarmainkar/hermes-genui",
                  "--json", "state,stateReason", "--jq", '"\\(.state)/\\(.stateReason)"'])
        if out != "CLOSED/COMPLETED":
            fail(f"mentioned issue {num}: expected CLOSED/COMPLETED, got {out!r}")
        else:
            print(f"mentioned issue {num}: CLOSED/COMPLETED ok")

    # 4. fork branches
    want_branches = sorted({b for p in pieces for b in p["on_fork"]["branches"]})
    listed = gh(["api", "repos/leosgarza/hermes-genui/branches", "--paginate",
                 "--jq", ".[].name"])
    if listed is None:
        fail("could not list fork branches via gh")
        fork_branches = set()
    else:
        fork_branches = set(listed.splitlines())
    for b in want_branches:
        print(f"branch {b:<32} {'ok' if b in fork_branches else 'MISSING'}")
        if b not in fork_branches:
            fail(f"branch {b!r} cited but not on leosgarza/hermes-genui")
    for b in data.get("branch_planned", []):
        if b in fork_branches:
            fail(f"planned branch {b!r} now EXISTS — the ledger row must be updated, "
                 "move it into on_fork.branches and re-run")
        else:
            print(f"planned branch {b:<26} not pushed yet — as the ledger claims")

    # 5. counts
    on_fork = sum(1 for p in pieces if p["on_fork"]["main"] or p["on_fork"]["branches"])
    given = sum(1 for p in pieces if p["upstream"]["state"] in GIVEN_STATES)
    not_given = sum(1 for p in pieces if p["upstream"]["state"] in NOT_GIVEN_STATES)
    other = len(pieces) - given - not_given
    for name, got, claim in (("on_our_fork", on_fork, counts.get("on_our_fork")),
                             ("given_to_sagar", given, counts.get("given_to_sagar")),
                             ("not_given_yet", not_given, counts.get("not_given_yet")),
                             ("pieces_total", len(pieces), counts.get("pieces_total"))):
        if got != claim:
            fail(f"counts.{name}: ledger says {claim}, recomputed {got}")
        else:
            print(f"count {name:<15} = {got}  ok")
    superseded_closed = sum(1 for p in pieces
                            if p["upstream"]["state"] in {"superseded", "closed"})
    if given + not_given + superseded_closed != len(pieces):
        fail("the three buckets + superseded/closed do not cover every piece")
    print(f"superseded/closed (in neither given nor not-given): {superseded_closed}")

    print()
    if errors:
        print(f"LEDGER CHECK FAILED — {len(errors)} problem(s):")
        for e in errors:
            print(" -", e)
        return 1
    print("LEDGER CHECK PASSED — shape, cards, PRs, branches and counts all verified.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
