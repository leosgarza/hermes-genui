# Real-browser geometry proof for the phases path.
#
# jsdom does not run CSS container queries, so the claims the block rests on — a horizontal path of connected
# nodes at wide widths, the fold to a vertical list below 560px, nothing clipped and the marker on the right
# node — are measured here in headless Chrome over the repo's OWN stylesheets, with the DOM the phases
# renderer draws (the shape Phases.test.tsx pins on the jsdom side): (1) WIDE (900px): every step is present
# and counted against the data, nodes ride one level row left to right, connectors join node to node, the
# "You are here" marker sits above its own node, and every word fits its box; (2) NARROW (380px): the same
# order stacked downward, connectors run between consecutive nodes, notes wrap instead of widening anything;
# (3) the boundary: 560px stays horizontal, 559px folds — the query fires where the CSS says; (4) the 16-step
# worst case at both widths: the tightest cells still wrap their labels and the marker without clipping;
# (5) three negative controls, each a defect shape reproduced by scoped rules that are NOT shipped CSS: a
# path that never degrades, labels that clip inside themselves, and a note too wide for its box. Each control
# MUST light its detector; if a shipped frame ever matches one, this probe is reading markup, not geometry.
from __future__ import annotations

import html
import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

import pytest

SRC = Path(__file__).resolve().parents[1] / "web" / "src"

CHROME = next(
    (str(p) for p in map(Path, [
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/Applications/Chromium.app/Contents/MacOS/Chromium",
    ]) if p.exists()),
    shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chrome"),
)

# The stylesheet set the phase path needs, in the order styles/index.ts joins it.
CSS = [SRC / "styles" / "tokens.css", SRC / "styles" / "shared.css", SRC / "blocks" / "phases" / "phases.css"]

# The controls: scoped rules that are NOT shipped, each restoring one defect shape.
NEG_CSS = """
.nc-a.hb-phases { container-type: normal; }  /* the path never degrades */
.nc-b .hb-phase-body { align-self: stretch; }         /* pins the text column to the cell, as a clamped card would */
.nc-b .hb-phase-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }  /* labels clip */
.nc-b .hb-phase-here { white-space: nowrap; overflow: hidden; }  /* and so does the marker */
.nc-c .hb-phase-note { width: 520px; }       /* a note too wide for its box */
"""

MARKS = {"done": "✓", "doing": "●", "next": "→", "waiting": "⏸", "blocked": "⛔"}

# An 8-step project with every state, both optional fields, one long unbroken word, and the marker asked by
# label onto the doing step. The same data drives the geometry frame and the rendered evidence PNGs.
PROJECT = {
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

SMALL = {"title": "Pilot", "steps": [
    {"label": "Plan", "state": "done"},
    {"label": "Fly", "state": "doing", "note": "Watch the wind"},
    {"label": "Land", "state": "next"},
    {"label": "Log", "state": "waiting"},
]}

MAX16 = {"title": "Sixteen", "steps": (
    [{"label": "A very long label for a step", "state": "done", "note": "A note with ordinary words."}] * 2
    + [{"label": "Now", "state": "doing"}]
    + [{"label": f"Step {i} with a wordlikeAntennaStrapOnThatWonotBreak", "state": "next"} for i in range(4)]
    + [{"label": "Held", "state": "waiting", "date": "Nov 30"}]
    + [{"label": f"S{i}", "state": "blocked", "note": "Blocked"} for i in range(3)]
    + [{"label": f"T{i}", "state": "next"} for i in range(5)]
)}


def marker_index(spec: dict) -> int | None:
    """Where the marker sits for this spec, the way read.ts resolves it: the label or index asked for, else
    the first doing step, else none."""
    here, steps = spec.get("here"), spec["steps"]
    if isinstance(here, int):
        return here
    if isinstance(here, str):
        return next((i for i, s in enumerate(steps) if s["label"].strip() == here.strip()), None)
    return next((i for i, s in enumerate(steps) if s["state"] == "doing"), None)


def phases(pid: str, spec: dict, width: int, cls: str = "") -> str:
    """The DOM the renderer draws for `spec`, at a given container width, ids prefixed by `pid`."""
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
        items.append(f'<li class="hb-phase hb-phase-{s["state"]}" data-role="i:{i}" data-state="{s["state"]}">{inner}</li>')
    title = spec.get("title")
    here_attr = f' data-here="{marked}"' if marked is not None else ""
    root_cls = (cls + " " if cls else "") + "hb-card hb-phases"
    return (f'<div class="{root_cls}" id="{pid}" data-root style="width:{width}px" data-steps="{len(steps)}">'
            + (f'<div class="hb-card-title">{title}</div>' if title else "")
            + f'<ol class="hb-phase-path"{here_attr} id="{pid}-path">{"".join(items)}</ol></div>')


def fixture_html() -> str:
    roots = (
        phases("wide8", PROJECT, 900)
        + phases("narrow8", PROJECT, 380)
        + phases("e560", SMALL, 560)
        + phases("e559", SMALL, 559)
        + phases("max16", MAX16, 900)
        + phases("max16n", MAX16, 380)
        + phases("nca", SMALL, 380, cls="nc-a")
        + phases("ncb", MAX16, 900, cls="nc-b")
        + phases("ncc", PROJECT, 380, cls="nc-c")
    )
    css = "\n".join(p.read_text(encoding="utf-8") for p in CSS)
    return (
        "<!doctype html><html><head><meta charset='utf-8'>"
        f"<style>{css}\n{NEG_CSS}</style></head>"
        # The host wraps every drawn root in .hb-blocks (and with it the border-box rule the nodes assume).
        f"<body style='margin:0'><div class='hb-blocks'>{roots}</div><pre id='out' style='display:none'></pre>"
        "<script>"
        "const roots=[...document.querySelectorAll('[data-root]')];"
        "const rows=[];"
        "for (const r of roots) {"
        "  const rb=r.getBoundingClientRect();"
        "  rows.push(`${r.id} ${rb.width.toFixed(3)} ${r.scrollWidth} ${r.clientWidth} ${rb.height.toFixed(3)}`);"
        "  const parts=[['node','.hb-phase-node'],['word','.hb-phase-word'],['label','.hb-phase-label'],"
        "    ['date','.hb-phase-date'],['note','.hb-phase-note'],['marker','.hb-phase-here'],"
        "    ['in','.hb-phase-line-before'],['out','.hb-phase-line-after']];"
        "  for (const li of r.querySelectorAll('li[data-role]')) {"
        "    const k=li.getAttribute('data-role');"
        "    for (const [n,sel] of parts) {"
        "      const el=li.querySelector(sel); if(!el) continue;"
        "      const x=el.getBoundingClientRect();"
        "      if(!x.width && !x.height) continue;   /* display:none in this mode (folded runners) */"
        "      rows.push(`${r.id}/${k}/${n} ${x.width.toFixed(3)} ${x.height.toFixed(3)} `"
        "        + `${(x.left-rb.left).toFixed(3)} ${(x.top-rb.top).toFixed(3)} `"
        "        + `${el.scrollWidth} ${el.clientWidth} ${el.scrollHeight} ${el.clientHeight}`);"
        "    }"
        "  }"
        "}"
        "rows.push(`viewport ${window.innerWidth} ${window.innerHeight}`);"
        "document.getElementById('out').textContent=rows.join('\\n');"
        "</script></body></html>"
    )


@pytest.fixture(scope="module")
def metrics() -> dict:
    if CHROME is None:
        pytest.skip("no Chrome/Chromium binary on this machine")
    out = _probe()
    if sink := __import__("os").environ.get("PHASES_METRICS_OUT"):
        Path(sink).write_text(json.dumps(out, indent=1), encoding="utf-8")   # numeric witness for the handoff
    return out


def _probe() -> dict:
    with tempfile.TemporaryDirectory() as work:
        page = Path(work) / "probe.html"
        page.write_text(fixture_html(), encoding="utf-8")
        profile = Path(work) / "profile"
        profile.mkdir()
        cmd = [
            str(CHROME), "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars",
            "--force-device-scale-factor=1", "--force-prefers-reduced-motion", "--window-size=1400,900",
            f"--user-data-dir={profile}", "--virtual-time-budget=2000", "--dump-dom", f"file://{page}",
        ]
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
        m = re.search(r"<pre id=\"out\"[^>]*>(.*?)</pre>", proc.stdout, re.S)
        assert m, f"probe never reported; chrome said: {proc.stderr[-400:]}"
        text_out = html.unescape(m.group(1)).strip()
    out: dict[str, dict] = {}
    for line in text_out.splitlines():
        bits = line.split()
        if bits[0] == "viewport":
            out["viewport"] = {"w": float(bits[1]), "h": float(bits[2])}
            continue
        if len(bits) == 5:                       # a root: id width scrollWidth clientWidth height
            out[bits[0]] = {"w": float(bits[1]), "sw": float(bits[2]), "cw": float(bits[3]), "h": float(bits[4])}
            continue
        assert len(bits) == 9, line               # id/step/part w h l t sw cw sh ch
        out[bits[0]] = dict(zip(("w", "h", "l", "t", "sw", "cw", "sh", "ch"), (float(b) for b in bits[1:])))
    return out


def steps_of(out: dict, pid: str, n: int) -> list[dict]:
    """Every step's parts as [{i, node, label, word, date?, note?, marker?, in?, out?}] — and a COUNT check:
    the frame must hold exactly one li per step in the data, no more and no fewer."""
    li = [k for k in out if re.fullmatch(rf"{pid}/i:\d+/node", k)]
    assert len(li) == n, f"{pid}: {len(li)} nodes drawn for {n} steps in the data"
    frames = []
    for i in range(n):
        parts = {"i": i}
        for name in ("node", "word", "label", "date", "note", "marker", "in", "out"):
            key = f"{pid}/i:{i}/{name}"
            if key in out:
                parts[name] = out[key]
        frames.append(parts)
    return frames


def nothing_clips(out: dict, pid: str, n: int) -> None:
    """Every text part fits its own box in BOTH directions (wrapped words grow height, never scroll away),
    and the path never overflows its root."""
    for part in steps_of(out, pid, n):
        for name in ("word", "label", "date", "note", "marker"):
            if name in part:
                box = part[name]
                assert box["sw"] <= box["cw"] + 1, f"{pid} step {part['i']} {name} clipped horizontally: {box}"
                assert box["sh"] <= box["ch"] + 1, f"{pid} step {part['i']} {name} clipped vertically: {box}"
    root = out[pid]
    assert root["sw"] <= root["cw"] + 1, f"{pid}: the path blows out of its box {root}"


class TestPhasesGeometryWide:
    N = len(PROJECT["steps"])

    def test_every_step_is_drawn_and_counted(self, metrics):
        steps_of(metrics, "wide8", self.N)
        assert metrics["wide8"]["h"] > 100, "the path drew itself away to nothing"

    def test_the_nodes_ride_one_level_row_left_to_right(self, metrics):
        parts = steps_of(metrics, "wide8", self.N)
        centers = [p["node"]["l"] + p["node"]["w"] / 2 for p in parts]
        tops = [p["node"]["t"] for p in parts]
        assert all(a < b for a, b in zip(centers, centers[1:])), "the steps are not a left-to-right path"
        assert max(tops) - min(tops) < 1.5, "the node row is not level"

    def test_connectors_join_each_neighbouring_pair(self, metrics):
        parts = steps_of(metrics, "wide8", self.N)
        row = parts[0]["node"]["t"] + parts[0]["node"]["h"] / 2
        for a, b in zip(parts, parts[1:]):
            assert "out" in a and "in" in b
            assert abs(a["out"]["t"] + 1 - row) < 1.5, "a connector drifts off the node row"
            assert abs(a["out"]["l"] + a["out"]["w"] - b["in"]["l"]) < 1.5, "the halves miss each other"
            node = b["node"]
            assert a["out"]["l"] + a["out"]["w"] <= node["l"] + 1.5, "a connector runs under its node"
        assert "in" not in parts[0] and "out" not in parts[-1], "the ends carry no outer connector"

    def test_the_marker_sits_above_its_own_node(self, metrics):
        parts = steps_of(metrics, "wide8", self.N)
        marked = [p for p in parts if "marker" in p]
        assert len(marked) == 1 and marked[0]["i"] == marker_index(PROJECT)
        p = marked[0]
        assert p["marker"]["t"] + p["marker"]["h"] <= p["node"]["t"] + 1.5, "the marker is not above the node"
        mc, nc = p["marker"]["l"] + p["marker"]["w"] / 2, p["node"]["l"] + p["node"]["w"] / 2
        assert abs(mc - nc) < 1.5, "the marker is off-centre from its node"

    def test_nothing_clips_at_wide(self, metrics):
        nothing_clips(metrics, "wide8", self.N)

    def test_the_probe_reports_a_real_viewport(self, metrics):
        assert metrics["viewport"]["w"] >= 1000, metrics["viewport"]   # the 900px roots need the room


class TestPhasesGeometryNarrow:
    N = len(PROJECT["steps"])

    def test_every_step_survives_the_fold_in_order(self, metrics):
        parts = steps_of(metrics, "narrow8", self.N)
        tops = [p["node"]["t"] for p in parts]
        assert all(a < b for a, b in zip(tops, tops[1:])), "the folded list is not the same order downward"
        xs = [p["node"]["l"] for p in parts]
        assert max(xs) - min(xs) < 1.5, "the folded nodes do not ride one column"

    def test_connectors_run_down_between_consecutive_nodes(self, metrics):
        parts = steps_of(metrics, "narrow8", self.N)
        for a, b in zip(parts, parts[1:]):
            assert "out" in a and "in" not in a, "vertical draws one runner per gap, none behind"
            assert abs(a["out"]["l"] + 1 - (a["node"]["l"] + a["node"]["w"] / 2)) < 1.5, "the runner leaves the column"
            assert a["out"]["t"] >= a["node"]["t"] + a["node"]["h"] - 1.5, "the runner starts above its node"
            gap = b["node"]["t"] - (a["node"]["t"] + a["node"]["h"])
            assert a["out"]["h"] >= gap - 1.5, "the runner stops short of the next node"

    def test_long_notes_wrap_under_their_labels(self, metrics):
        parts = steps_of(metrics, "narrow8", self.N)
        with_note = [p for p in parts if "note" in p]
        assert len(with_note) == sum(1 for s in PROJECT["steps"] if s.get("note"))
        for p in with_note:
            assert p["note"]["l"] >= p["node"]["l"] + p["node"]["w"], "the note crowds the node column"
            assert p["note"]["w"] < metrics["narrow8"]["w"], "the note keeps its own width past the box"

    def test_the_marker_still_names_the_right_step(self, metrics):
        parts = steps_of(metrics, "narrow8", self.N)
        marked = [p for p in parts if "marker" in p]
        assert len(marked) == 1 and marked[0]["i"] == marker_index(PROJECT)
        p = marked[0]
        assert p["marker"]["t"] + p["marker"]["h"] <= p["node"]["t"] + 1.5, "the marker is not above its row"

    def test_nothing_clips_at_narrow(self, metrics):
        nothing_clips(metrics, "narrow8", self.N)


class TestPhasesBoundaryAndMax:
    def test_the_fold_boundary_is_where_the_css_says(self, metrics):
        parts560 = steps_of(metrics, "e560", len(SMALL["steps"]))
        xs = [p["node"]["l"] for p in parts560]
        assert xs == sorted(xs) and len(set(xs)) == len(xs), "560px must still ride the row"
        parts559 = steps_of(metrics, "e559", len(SMALL["steps"]))
        ys = [p["node"]["t"] for p in parts559]
        assert ys == sorted(ys) and len(set(ys)) == len(ys), "559px must already be stacked"

    def test_sixteen_steps_wide_stay_counted_and_unclipped(self, metrics):
        parts = steps_of(metrics, "max16", len(MAX16["steps"]))
        assert len(parts) == 16
        for p in parts:
            assert p["label"]["sw"] <= p["label"]["cw"] + 1, f"step {p['i']} label clipped at 16 wide"
        nothing_clips(metrics, "max16", len(MAX16["steps"]))

    def test_sixteen_steps_narrow_stay_counted_and_unclipped(self, metrics):
        nothing_clips(metrics, "max16n", len(MAX16["steps"]))

    def test_the_tightest_marker_still_fits_its_slot(self, metrics):
        # 16 cells at 900px put "YOU ARE HERE" at its narrowest box: it may grow to two lines, never scroll.
        parts = steps_of(metrics, "max16", len(MAX16["steps"]))
        marked = [p for p in parts if "marker" in p]
        assert len(marked) == 1 and marked[0]["i"] == marker_index(MAX16)
        p = marked[0]
        assert p["marker"]["t"] + p["marker"]["h"] <= p["node"]["t"] + 1.5


class TestNegativeControls:
    """Each defect shape MUST light its detector — the shipped frames prove they do not."""

    def test_a_path_that_never_degrades_keeps_the_row(self, metrics):
        parts = steps_of(metrics, "nca", len(SMALL["steps"]))
        xs = [p["node"]["l"] for p in parts]
        assert xs == sorted(xs) and len(set(xs)) == len(xs), "the control failed: it folded like the shipped path"
        tops = [p["node"]["t"] for p in parts]
        assert max(tops) - min(tops) < 1.5, "the control failed: the nodes do not ride a level row"
        # …and the shipped 380px path cannot pass that same test: it stacks.
        shipped = steps_of(metrics, "narrow8", len(PROJECT["steps"]))
        ys = [p["node"]["t"] for p in shipped]
        assert ys == sorted(ys) and len(set(ys)) == len(ys)

    def test_clipped_labels_light_the_clip_detector(self, metrics):
        clipped = [i for i in range(len(MAX16["steps"]))
                   if metrics[f"ncb/i:{i}/label"]["sw"] > metrics[f"ncb/i:{i}/label"]["cw"] + 1]
        assert len(clipped) >= 3, f"only {clipped} labels clipped — the control must bite deep"

    def test_a_wide_note_blows_the_path_out_of_its_box(self, metrics):
        root = metrics["ncc"]
        assert root["sw"] > root["cw"] + 1, "the control failed: the note stayed inside"
        assert root["cw"] <= 381, root
