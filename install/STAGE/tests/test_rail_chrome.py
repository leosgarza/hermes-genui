# Real-browser geometry proof for the project rail (tabs with style "rail").
#
# jsdom does not run CSS container queries, so the one claim the rail rests on — the vertical pane list
# BESIDE the panel at wide container widths, and a horizontally scrollable strip ABOVE it below ~560px — is
# measured here in headless Chrome over the repo's OWN stylesheets, with the DOM the frozen renderer draws
# (.hb-rail > .hb-tabs.hb-tabs-rail > .hb-tab-bar + .hb-tab-panel, the shape Rail.test.tsx pins on the
# jsdom side): (1) WIDE (900px): the bar sits left of the panel, panes stack downward, the bar scrolls
# VERTICALLY (20 panes past its cap), and nothing blows out horizontally; (2) NARROW (380px): the strip
# sits above the panel, scrolls HORIZONTALLY, every label is reachable (laid out inside the strip's own
# scroll content, none clipped within itself), and the content area keeps its full box without clipping;
# (3) the boundary: 561px still rides beside, 560px stacks — the query fires where the CSS says;
# (4) three negative controls, each a defect shape reproduced by scoped rules that are NOT shipped CSS: a
# rail that never degrades, a grid whose panel track blows the board out of its box, and buttons that clip
# their own labels. Each control MUST light its detector; if a shipped frame ever matches one, this probe
# is reading markup, not geometry.
from __future__ import annotations

import html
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

# The stylesheet set the rail needs, in the order styles/index.ts joins it.
CSS = [SRC / "styles" / "tokens.css", SRC / "styles" / "shared.css", SRC / "blocks" / "layout" / "layout.css"]

# The controls: scoped rules that are NOT shipped, each restoring one defect shape.
NEG_CSS = """
.nc-a.hb-rail { container-type: normal; }                                  /* the rail never degrades */
.nc-b .hb-tabs-rail { grid-template-columns: 220px 1fr; }                  /* panel track blows out of the board */
.nc-c .hb-tab-bar .hb-tab { flex: 1 1 0; min-width: 0; overflow: hidden; } /* labels clip inside the button */
"""

N_PANES = 20
BODY = ("The selected pane's blocks ride here: a paragraph long enough to show the panel keeps its "
        "own box and simply wraps what it is given, wide or narrow.")


def rail(pid: str, width: int, cls: str = "", extra_panel: str = "") -> str:
    """The DOM the rail renderer draws, at a given container width. `pid` prefixes every id so roots cannot
    collide; `cls` carries a negative-control class; `extra_panel` is fixed-width content for the blowout."""
    btns = "".join(
        f'<button type="button" role="tab" tabindex="{0 if i == 0 else -1}" '
        f'class="{"hb-tab hb-tab-on" if i == 0 else "hb-tab"}" id="{pid}-t{i}">Pane {i:02d} label</button>'
        for i in range(N_PANES))
    panel_inner = f'<div class="hb-text">{BODY}</div>{extra_panel}'
    rail_cls = (cls + " " if cls else "") + "hb-rail"
    return (f'<div class="{rail_cls}" id="{pid}-rail" style="width:{width}px" data-root>'
            f'<div class="hb-tabs hb-tabs-rail">'
            f'<div class="hb-tab-bar" role="tablist" aria-orientation="vertical" id="{pid}-bar">{btns}</div>'
            f'<div class="hb-tab-panel hb-appear" role="tabpanel" id="{pid}-panel">{panel_inner}</div>'
            f'</div></div>')


def fixture_html() -> str:
    roots = (
        rail("wide", 900)
        + rail("narrow", 380)
        + rail("e560", 560)
        + rail("e561", 561)
        + rail("nca", 380, cls="nc-a")
        + rail("ncb", 380, cls="nc-b", extra_panel='<div id="ncb-fixed" style="width:520px">fixed min-content</div>')
        + rail("ncc", 380, cls="nc-c")
    )
    css = "\n".join(p.read_text(encoding="utf-8") for p in CSS)
    return (
        "<!doctype html><html><head><meta charset='utf-8'>"
        f"<style>{css}\n{NEG_CSS}</style></head>"
        f"<body style='margin:0'>{roots}<pre id='out' style='display:none'></pre>"
        "<script>"
        "const roots=[...document.querySelectorAll('[data-root]')];"
        "const rows=roots.map((r)=>{const rb=r.getBoundingClientRect();"
        "return [`${r.id} ${rb.width.toFixed(3)} ${r.scrollWidth} ${r.clientWidth} ${rb.height.toFixed(3)}`,"
        " ...[...r.querySelectorAll('[id]')].map((e)=>{const x=e.getBoundingClientRect();"
        "return `${e.id} ${x.width.toFixed(3)} ${x.height.toFixed(3)} ${(x.left-rb.left).toFixed(3)} "
        + "${(x.top-rb.top).toFixed(3)} ${e.scrollWidth} ${e.clientWidth} ${e.scrollHeight} ${e.clientHeight}`;"
        "})];}).flat();"
        "rows.push(`viewport ${window.innerWidth} ${window.innerHeight}`);"
        "document.getElementById('out').textContent=rows.join('\\n');"
        "</script></body></html>")


@pytest.fixture(scope="module")
def metrics() -> dict[str, dict[str, float]]:
    if CHROME is None:
        pytest.skip("no Chrome/Chromium binary on this machine")
    import json
    import os
    out = _probe()
    if sink := os.environ.get("RAIL_METRICS_OUT"):
        Path(sink).write_text(json.dumps(out, indent=1), encoding="utf-8")   # numeric witness for the handoff
    return out


def _probe() -> dict[str, dict[str, float]]:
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
    out: dict[str, dict[str, float]] = {}
    for line in text_out.splitlines():
        bits = line.split()
        if bits[0] == "viewport":
            out["viewport"] = {"w": float(bits[1]), "h": float(bits[2])}
            continue
        if len(bits) == 5:                       # a root: id width scrollWidth clientWidth height
            out[bits[0]] = {"w": float(bits[1]), "sw": float(bits[2]), "cw": float(bits[3]), "h": float(bits[4])}
            continue
        assert len(bits) == 9, line               # id w h l t sw cw sh ch
        out[bits[0]] = dict(zip(("w", "h", "l", "t", "sw", "cw", "sh", "ch"), (float(b) for b in bits[1:])))
    return out


def shipped_narrow_shape(out, pid):
    """Strip above the panel, scrollable, every label reachable, content area uncut."""
    bar, panel, root = out[f"{pid}-bar"], out[f"{pid}-panel"], out[f"{pid}-rail"]
    assert bar["t"] < panel["t"], "the bar must sit ABOVE the panel once narrow"          # stacked
    assert panel["t"] >= bar["t"] + bar["h"] - 1.5, (bar, panel)
    assert abs(bar["l"] - panel["l"]) < 1.5, "both boxes ride the container's left edge"
    assert bar["sw"] > bar["cw"] + 1, "the strip must scroll — 20 labels never fit 380px"
    assert out[f"{pid}-t0"]["t"] == pytest.approx(out[f"{pid}-t19"]["t"], abs=1.5), "one row"
    for i in range(N_PANES):
        b = out[f"{pid}-t{i}"]
        assert b["l"] >= bar["l"] - 1, (i, b)                              # starts inside the strip
        assert b["l"] - bar["l"] + b["w"] <= bar["sw"] + 1, (i, b, bar)    # and lies wholly in its scroll range
        assert b["sw"] <= b["cw"] + 1, f"label {i} clipped inside its own button"
    assert root["sw"] <= root["cw"] + 1, "the board blows out of its box"
    assert panel["sw"] <= panel["cw"] + 1, "the content area clips horizontally"


def shipped_wide_shape(out, pid):
    """Bar left of the panel, panes stacked, the list scrolls vertically, nothing blows out."""
    bar, panel, root = out[f"{pid}-bar"], out[f"{pid}-panel"], out[f"{pid}-rail"]
    assert abs(bar["t"] - panel["t"]) < 1.5, "bar and panel ride side by side"
    assert panel["l"] >= bar["l"] + bar["w"], "the panel sits to the RIGHT of the bar"
    assert out[f"{pid}-t1"]["t"] > out[f"{pid}-t0"]["t"] + out[f"{pid}-t0"]["h"] - 1, "panes stack downward"
    assert bar["sh"] > bar["ch"] + 1, "20 panes must make the vertical list scroll"
    for i in range(N_PANES):
        b = out[f"{pid}-t{i}"]
        assert b["sw"] <= b["cw"] + 1, f"label {i} clipped inside its own button"
    assert root["sw"] <= root["cw"] + 1, "the board blows out of its box"
    assert panel["sw"] <= panel["cw"] + 1, "the content area clips horizontally"


class TestRailGeometry:
    def test_the_wide_rail_draws_beside_the_panel_and_scrolls_vertically(self, metrics):
        shipped_wide_shape(metrics, "wide")

    def test_the_narrow_rail_degrades_to_a_scrollable_strip_with_every_label_reachable(self, metrics):
        shipped_narrow_shape(metrics, "narrow")

    def test_the_degrade_boundary_is_where_the_css_says(self, metrics):
        # 561px still rides the wide shape; 560px stacks into the strip.
        bar561, panel561 = metrics["e561-bar"], metrics["e561-panel"]
        assert panel561["l"] >= bar561["l"] + bar561["w"], "561px must still be beside"
        bar560, panel560 = metrics["e560-bar"], metrics["e560-panel"]
        assert panel560["t"] >= bar560["t"] + bar560["h"] - 1.5, "560px must already be stacked"

    def test_the_probe_reports_a_real_viewport(self, metrics):
        assert metrics["viewport"]["w"] >= 1000, metrics["viewport"]   # the 900px root needs the room


class TestNegativeControls:
    """Each defect shape MUST light its detector — the shipped frames prove they do not."""

    def test_a_rail_that_never_degrades_keeps_the_panel_beside(self, metrics):
        bar, panel = metrics["nca-bar"], metrics["nca-panel"]
        assert panel["l"] >= bar["l"] + bar["w"], "the control failed: it stacked like the shipped rail"

    def test_a_blowout_panel_track_overflowed_its_board(self, metrics):
        railroot, panel = metrics["ncb-rail"], metrics["ncb-panel"]
        assert railroot["sw"] > railroot["cw"] + 1, "the control failed: nothing overflowed"
        assert railroot["cw"] <= 381, railroot
        # The min-content child forces the board wider than its box: the panel itself overflows its cell.
        assert panel["sw"] > panel["cw"] + 1 or panel["w"] > 500, (panel, railroot)

    def test_clipped_strip_buttons_light_the_label_detector(self, metrics):
        clipped = [i for i in range(N_PANES)
                   if metrics[f"ncc-t{i}"]["sw"] > metrics[f"ncc-t{i}"]["cw"] + 1]
        assert clipped, "the control failed: no label was clipped"
        assert len(clipped) >= 5, f"only {len(clipped)} labels clipped — the control must bite deep"
