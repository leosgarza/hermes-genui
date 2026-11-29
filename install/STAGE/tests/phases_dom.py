"""The DOM the phases renderer draws, as one source for both the real-Chrome geometry probe and the
PNG capture driver: markup copied node-for-node from web/src/blocks/phases/Phases.tsx, plus the marker
rule copied from its reader (web/src/blocks/phases/read.ts). Nothing here invents shape; the two TS
files are the product, this is the harness that shows them."""

from __future__ import annotations

MARKS = {"done": "✓", "doing": "●", "next": "→", "waiting": "⏸", "blocked": "⛔"}

# The evidence project: 8 steps, every state, both optional fields, one long label, one long unbroken note
# word, the marker asked by label onto the doing step. The same data drives the geometry frame and the
# rendered PNGs, so the pictures and the numbers describe one board.
PROJECT8 = {
    "title": "Website rebuild",
    "here": "Build",
    "steps": [
        {"label": "Audit", "state": "done", "date": "2026-11-03", "note": "Old pages inventoried"},
        {"label": "Design", "state": "done", "date": "2026-11-14"},
        {"label": "Build", "state": "doing", "date": "Nov 28", "note": "Forms ported, CMS left"},
        {"label": "Write the copy people actually read", "state": "next"},
        {"label": "Review", "state": "waiting", "note": "Awaiting DNS owner"},
        {"label": "Launch", "state": "blocked", "note": "Needs vendor contract"},
        {"label": "Retro", "state": "done", "date": "2026-12-12", "note": "Booked"},
        {"label": "Archive", "state": "next", "note": "Bleed the CDN edge cache and purge the whole worldstring"},
    ],
}


def marker_index(spec: dict) -> int | None:
    """Where the marker sits for this spec, the way read.ts resolves it: the label or index asked for,
    else the first doing step, else none."""
    here, steps = spec.get("here"), spec["steps"]
    if isinstance(here, int) and not isinstance(here, bool) and 0 <= here < len(steps):
        return here
    if isinstance(here, str):
        return next((i for i, s in enumerate(steps) if s["label"].strip() == here.strip()), None)
    return next((i for i, s in enumerate(steps) if s["state"] == "doing"), None)


def phases(pid: str, spec: dict, width: int | str, cls: str = "") -> str:
    """The DOM the renderer draws for `spec`, ids prefixed by `pid`.

    `width` is px for an int, verbatim for a string (the capture driver uses "100%")."""
    if isinstance(width, int):
        width = f"{width}px"
    steps, marked = spec["steps"], marker_index(spec)
    last = len(steps) - 1
    items = []
    for i, s in enumerate(steps):
        inner = ""
        if marked == i:
            inner += '<span class="hb-phase-here" data-role="here">You are here</span>'
        if i > 0:
            inner += f'<span class="hb-phase-line hb-phase-line-before" data-role="i:{i}|in" aria-hidden="true"></span>'
        if i < last:
            inner += f'<span class="hb-phase-line hb-phase-line-after" data-role="i:{i}|out" aria-hidden="true"></span>'
        inner += f'<span class="hb-phase-node" aria-hidden="true">{MARKS[s["state"]]}</span>'
        body = f'<div class="hb-phase-word">{s["state"]}</div><div class="hb-phase-label">{s["label"]}</div>'
        if s.get("date"):
            body += f'<div class="hb-phase-date">{s["date"]}</div>'
        if s.get("note"):
            body += f'<div class="hb-phase-note">{s["note"]}</div>'
        inner += f'<div class="hb-phase-body">{body}</div>'
        items.append(f'<li class="hb-phase hb-phase-{s["state"]}" data-role="i:{i}" '
                     f'data-state="{s["state"]}">{inner}</li>')
    title = spec.get("title")
    here_attr = f' data-here="{marked}"' if marked is not None else ""
    root_cls = (cls + " " if cls else "") + "hb-card hb-phases"
    return (f'<div class="{root_cls}" id="{pid}" data-root style="width:{width}" data-steps="{len(steps)}">'
            + (f'<div class="hb-card-title">{title}</div>' if title else "")
            + f'<ol class="hb-phase-path"{here_attr} id="{pid}-path">{"".join(items)}</ol></div>')
