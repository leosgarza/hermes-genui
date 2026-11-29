#!/usr/bin/env python3
"""tree-inventory.py — complete-tree inventories for the live-safe installer (round-4 design).

The installer never deletes anything: baselines are MOVED into a backup, and rollback may only
restore a baseline it can prove is still exactly what was moved in. That proof is this inventory:
ONE line per entry under a tree, recording everything that could drift:

    kind \t mode \t size \t sha256-or-dash \t symlink-target-or-dash \t relpath

kind: F regular file (hashed) | L symlink (target recorded, never followed) | D directory
(mode recorded) | O anything else (fifo/socket/device: mode recorded). Sorted, deterministic.

usage:
    tree-inventory.py write <tree-root> <inventory-file>
    tree-inventory.py check <tree-root> <inventory-file>      exit 0 = exact match, 1 = drift

`check` names and CLASSIFIES every mismatch (ADDED / REMOVED / TYPE / MODE / SYMLINK / CONTENT /
SIZE) and prints at most 40 of each. Read-only: never writes, never follows symlinks, never
deletes. A name containing a tab or newline fails loudly instead of producing an ambiguous file.
"""
from __future__ import annotations

import hashlib
import os
import stat
import sys
from pathlib import Path

KINDS = {"F": "file", "L": "symlink", "D": "dir", "O": "other"}


def _boom(err: OSError) -> None:  # never let an unreadable directory walk silently short
    raise err


def walk(root: str) -> dict[str, tuple[str, str, str, str, str]]:
    """relpath -> (kind, mode, size, sha, link) for every entry under root (lstat, no follows)."""
    out: dict[str, tuple[str, str, str, str, str]] = {}
    base = Path(root)
    for dirpath, dirnames, filenames in os.walk(base, followlinks=False, onerror=_boom):
        for name in sorted(dirnames + filenames):
            p = Path(dirpath) / name
            rel = str(p.relative_to(base))
            if "\t" in rel or "\n" in rel:
                raise SystemExit(f"tree-inventory: refusing to record a name with tab/newline: {rel!r}")
            st = p.lstat()
            mode = oct(stat.S_IMODE(st.st_mode))
            if stat.S_ISLNK(st.st_mode):
                out[rel] = ("L", mode, "-", "-", str(p.readlink()))
            elif stat.S_ISDIR(st.st_mode):
                out[rel] = ("D", mode, "-", "-", "-")
            elif stat.S_ISREG(st.st_mode):
                h = hashlib.sha256()
                with p.open("rb") as fh:
                    for chunk in iter(lambda: fh.read(1 << 20), b""):
                        h.update(chunk)
                out[rel] = ("F", mode, str(st.st_size), h.hexdigest(), "-")
            else:
                out[rel] = ("O", mode, "-", "-", "-")
    return out


def load(record_path: str) -> dict[str, tuple[str, str, str, str, str]]:
    out: dict[str, tuple[str, str, str, str, str]] = {}
    with Path(record_path).open() as fh:
        for lineno, line in enumerate(fh, 1):
            line = line.rstrip("\n")
            if not line:
                continue
            parts = line.split("\t")
            if len(parts) != 6:
                raise SystemExit(f"tree-inventory: corrupt line {lineno} in {record_path}")
            kind, mode, size, sha, link, rel = parts
            if kind not in KINDS or "\t" in rel or "\n" in rel:
                raise SystemExit(f"tree-inventory: corrupt line {lineno} in {record_path}")
            out[rel] = (kind, mode, size, sha, link)
    return out


def cmd_write(root: str, record: str) -> int:
    entries = walk(root)
    tmp = Path(record + ".part")
    with tmp.open("w") as fh:
        for rel in sorted(entries):
            kind, mode, size, sha, link = entries[rel]
            fh.write(f"{kind}\t{mode}\t{size}\t{sha}\t{link}\t{rel}\n")
    tmp.replace(Path(record))  # atomic: an inventory file is never half-written
    n_f = sum(1 for k in entries.values() if k[0] == "F")
    n_l = sum(1 for k in entries.values() if k[0] == "L")
    n_d = sum(1 for k in entries.values() if k[0] == "D")
    print(f"inventory written: {record} ({len(entries)} entries: {n_f} files, {n_d} dirs, {n_l} symlinks)")
    return 0


def cmd_check(root: str, record: str) -> int:
    want = load(record)
    have = walk(root)
    added = sorted(r for r in have if r not in want)
    removed = sorted(r for r in want if r not in have)
    type_ch, mode_ch, sym_ch, cont_ch, size_ch = [], [], [], [], []
    for r in sorted(set(want) & set(have)):
        w, h = want[r], have[r]
        if w[0] != h[0]:
            type_ch.append(r)
        elif w[0] == "L" and w[4] != h[4]:
            sym_ch.append(r)
        else:
            if w[1] != h[1]:
                mode_ch.append(r)
            if w[0] == "F" and w[3] != h[3]:
                cont_ch.append(r)
            if w[0] == "F" and w[2] != h[2] and w[3] == h[3]:
                size_ch.append(r)  # same hash but different size is impossible; kept for form
    groups = [("ADDED", added), ("REMOVED", removed), ("TYPE", type_ch),
              ("MODE", mode_ch), ("SYMLINK", sym_ch), ("CONTENT", cont_ch), ("SIZE", size_ch)]
    total = sum(len(g[1]) for g in groups)
    if total:
        print(f"inventory MISMATCH for {root} vs {record}: {total} drifted entries")
        for tag, rels in groups:
            if not rels:
                continue
            for r in rels[:40]:
                print(f"  {tag:<8} {r}")
            if len(rels) > 40:
                print(f"  {tag:<8} ...and {len(rels) - 40} more")
        return 1
    n_f = sum(1 for k in want.values() if k[0] == "F")
    n_l = sum(1 for k in want.values() if k[0] == "L")
    print(f"inventory match: {root} == {record} "
          f"({len(want)} entries: {n_f} files, {n_l} symlinks — paths, types, modes, sizes, hashes, targets)")
    return 0


def main(argv: list[str]) -> int:
    if len(argv) != 4 or argv[1] not in ("write", "check"):
        raise SystemExit("usage: tree-inventory.py write|check <tree-root> <inventory-file>")
    cmd, root, record = argv[1], argv[2], argv[3]
    if cmd == "write":
        return cmd_write(root, record)
    if not Path(root).is_dir():
        raise SystemExit(f"tree-inventory: cannot check {root} — it does not exist")
    return cmd_check(root, record)


if __name__ == "__main__":
    sys.exit(main(sys.argv))
