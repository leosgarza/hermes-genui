"""Real-Chrome regression for long chart details, scrolling, and the live focus trap."""
from __future__ import annotations

import json
import os
import subprocess
import tempfile
from contextlib import contextmanager
from pathlib import Path

import pytest

from test_chart_scatter_cluster_chrome import CDP, CHROME, DRIVER, ESBUILD, _devtools_port, _page_socket, wait_js

ROOT = Path(os.environ.get("GENUI_DETAILS_SOURCE_ROOT", Path(__file__).resolve().parents[1]))
SRC = ROOT / "web" / "src"
CSS = [SRC / "styles" / "tokens.css", SRC / "styles" / "shared.css",
       SRC / "host" / "blockTag.css", SRC / "blocks" / "chart" / "chart.css"]


def _board() -> list[dict]:
    items = [{"label": f"Job {i + 1:02d} — closed task",
              "note": "Processed, checked, and recorded against the source."} for i in range(20)]
    items[0]["run"] = "Open details for job 1"
    items[-1]["label"] = ("Final settlement export — " + "R" * 80)[:80]
    items[-1]["note"] = ("Reconciliation reviewed; " + "completed with source verification " * 4)[:120]
    items[-1]["run"] = "Open details for the final job"
    bar = {"type": "chart", "kind": "bar", "title": "Jobs finished by day",
           "x": ["Dec 1", "Dec 2", "Dec 3", "Dec 4", "Dec 5", "Dec 6", "Dec 7"],
           "series": [{"name": "Finished", "data": [1, 2, 3, 4, 5, 6, 7]}],
           "details": [[], [], [], items, [], [], []]}
    return [bar]


def _bundle() -> str:
    if CHROME is None or not ESBUILD.exists():
        pytest.skip("Chrome or web/node_modules is unavailable")
    proc = subprocess.run([str(ESBUILD), "--bundle", "--format=iife", "--jsx=automatic", "--loader=tsx",
                          "--log-level=warning"], input=DRIVER, capture_output=True, text=True, timeout=120,
                         cwd=str(ROOT / "web"))
    assert proc.returncode == 0, proc.stderr
    return proc.stdout


@contextmanager
def _real_page(board: list[dict], bundle_js: str):
    if CHROME is None:
        pytest.skip("no Chrome/Chromium binary on this machine")
    with tempfile.TemporaryDirectory(prefix="genui-chart-details-") as temp:
        work = Path(temp)
        (work / "driver.js").write_text(bundle_js)
        page = work / "probe.html"
        css_text = chr(10).join(path.read_text() for path in CSS)
        page.write_text("<!doctype html><html><head><meta charset='utf-8'>"
                        f"<style>{css_text}</style></head><body style='margin:0'>"
                        "<div id='app'></div>"
                        f"<script id='spec' type='application/json'>{json.dumps(board)}</script>"
                        "<script src='driver.js'></script></body></html>")
        profile = work / "profile"
        profile.mkdir()
        proc = subprocess.Popen([str(CHROME), "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars",
                                 "--force-device-scale-factor=1", "--force-prefers-reduced-motion",
                                 "--window-size=1400,1000", f"--user-data-dir={profile}", "--remote-debugging-port=0",
                                 f"file://{page}"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        cdp = None
        try:
            cdp = CDP(*_page_socket(_devtools_port(profile)))
            wait_js(cdp, "!!document.querySelector('figure.hb-chart svg.hb-chart-svg')")
            yield cdp
        finally:
            if cdp is not None:
                cdp.close()
            proc.terminate()
            try:
                proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                proc.kill()


def _tab(cdp: CDP, *, shift: bool = False) -> None:
    modifiers = 8 if shift else 0  # CDP modifier bit 3 is Shift.
    for event_type in ("keyDown", "keyUp"):
        cdp.call("Input.dispatchKeyEvent", type=event_type, key="Tab", code="Tab",
                 windowsVirtualKeyCode=9, nativeVirtualKeyCode=9, modifiers=modifiers)


def test_real_chart_dialog_with_twenty_items_scrolls_and_traps_focus():
    bundle_js = _bundle()
    with _real_page(_board(), bundle_js) as cdp:
        # Click the fourth actual SVG bar (Dec 4) through browser hit-testing, not a synthetic DOM event.
        point = cdp.js("""(() => {
          const path = document.querySelectorAll('figure.hb-chart svg.hb-chart-svg path.hb-chart-bar')[3];
          if (!path) return null;
          const r = path.getBoundingClientRect();
          return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height};
        })()""")
        assert point and point["w"] > 0 and point["h"] > 0, point
        cdp.mouse(point["x"], point["y"])
        wait_js(cdp, "!!document.querySelector('.hb-chart-detail')")
        assert cdp.js("document.querySelector('.hb-chart-detail').getAttribute('aria-label')") == "Chart details: Dec 4"
        assert cdp.js("document.querySelectorAll('.hb-detail-item').length") == 20, (
            "the clicked datum did not render its 20 nested items"
        )
        measured = cdp.js("""(() => {
          const card = document.querySelector('.hb-chart-detail-card');
          const rows = [...card.querySelectorAll('.hb-detail-item')];
          const textNodes = [...card.querySelectorAll(
            '.hb-detail-item-copy > span,.hb-detail-item-action,.hb-detail-item-note')];
          const textFits = textNodes.every(el => {
            const b = el.getBoundingClientRect();
            const r = document.createRange();
            r.selectNodeContents(el);
            return el.scrollWidth <= el.clientWidth + 1
              && [...r.getClientRects()].every(x =>
                x.left >= b.left - 1 && x.right <= b.right + 1
                && x.top >= b.top - 1 && x.bottom <= b.bottom + 1);
          });
          const cr = card.getBoundingClientRect();
          const pt = parseFloat(getComputedStyle(card).paddingTop);
          const pb = parseFloat(getComputedStyle(card).paddingBottom);
          card.scrollTop=0;const first=rows[0].getBoundingClientRect();
          card.scrollTop=card.scrollHeight-card.clientHeight;const last=rows[rows.length-1].getBoundingClientRect();
          return {
            count: rows.length,
            buttons: card.querySelectorAll('.hb-detail-item-action').length,
            ask: !!card.querySelector('.hb-detail-ask'),
            scrollHeight: card.scrollHeight,
            clientHeight: card.clientHeight,
            scrollTop: card.scrollTop,
            overflowY: getComputedStyle(card).overflowY,
            firstInside:first.top>=cr.top+pt-1&&first.bottom<=cr.bottom-pb+1,
            lastInside:last.top>=cr.top+pt-1&&last.bottom<=cr.bottom-pb+1,textFits};
        })()""")
        assert measured["count"] == 20, measured
        assert measured["buttons"] == 2 and measured["ask"], measured
        assert measured["scrollHeight"] > measured["clientHeight"] > 0, measured
        assert measured["scrollTop"] > 0 and measured["overflowY"] in ("auto", "scroll"), measured
        assert measured["firstInside"] and measured["lastInside"] and measured["textFits"], measured

        # The dialog's tabbable set must skip disabled, hidden, and negative-tabindex controls.
        cdp.js("""(() => {
          const d = document.querySelector('.hb-chart-detail');
          d.insertAdjacentHTML('beforeend',
          '<fieldset disabled style="position:absolute;left:-10000px">' +
          '<button id="excluded-fieldset">x</button></fieldset>' +
          '<button id="excluded-negative" tabindex="-1" ' +
          'style="position:absolute;left:-10000px">x</button>' +
          '<button id="excluded-hidden" hidden>x</button>'+
          '<button id="excluded-visibility" ' +
          'style="visibility:hidden;position:absolute;left:-10000px">x</button>');
          return true;
        })()""")
        actions = cdp.js("[...document.querySelectorAll('.hb-detail-item-action')].map(b=>b.textContent)")
        assert len(actions) == 2, actions
        cdp.js("document.querySelectorAll('.hb-detail-item-action')[0].focus()")
        _tab(cdp)
        assert cdp.js("document.activeElement===document.querySelectorAll('.hb-detail-item-action')[1]") is True
        cdp.js("document.querySelector('.hb-detail-ask').focus()")
        _tab(cdp)
        assert cdp.js("document.activeElement===document.querySelector('.hb-overlay-close')") is True
        cdp.js("document.querySelector('.hb-overlay-close').focus()")
        _tab(cdp, shift=True)
        assert cdp.js("document.activeElement===document.querySelector('.hb-detail-ask')") is True
