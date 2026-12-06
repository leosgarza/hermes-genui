"""Real-Chrome proof for the shared item dialog and row-attached details."""
from __future__ import annotations

import json
import os
import subprocess
import tempfile
from contextlib import contextmanager
from pathlib import Path

import pytest

from test_chart_details_chrome import CHROME, CDP, _devtools_port, _page_socket, wait_js, _tab

ROOT = Path(os.environ.get("GENUI_DETAILS_SOURCE_ROOT", Path(__file__).resolve().parents[1]))
SRC = ROOT / "web" / "src"
ESBUILD = ROOT / "web" / "node_modules" / ".bin" / "esbuild"
CSS = [
    SRC / "styles" / "tokens.css",
    SRC / "styles" / "shared.css",
    SRC / "host" / "blockTag.css",
    SRC / "blocks" / "chart" / "chart.css",
    SRC / "blocks" / "kpis" / "kpis.css",
    SRC / "blocks" / "table" / "table.css",
]
DRIVER = """
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { Blocks } from "./src/core/Blocks";
import { readBlocks } from "./src/core/readBlocks";
import { BlockActions } from "./src/host/actions";
const blocks = readBlocks(JSON.parse(document.getElementById("spec").textContent));
const send = async (message) => { window.__sent = message; return "sent"; };
createRoot(document.getElementById("app")).render(
  createElement(BlockActions.Provider, { value: { send, fill: () => {} } },
    createElement(Blocks, { blocks })));
"""


def _board() -> list[dict]:
    table_rows = [{
        "cells": {"name": {"text": f"Record {i:02d}"}},
        "details": [f"Record {i:02d} source"],
    } for i in range(1, 13)]
    return [
        {"type": "kpis", "items": [
            {"label": "Revenue", "value": 42,
             "details": [{"label": "Invoice 42", "note": "matched", "run": "Explain invoice 42"}]},
            {"label": "Returns", "value": 3,
             "details": [{"label": "Return memo", "note": "verified", "run": "Explain return 3"}]},
        ]},
        {"type": "table", "caption": "Registry", "filterable": True, "page": 2,
         "columns": [{"id": "name", "label": "Name"}], "rows": table_rows},
    ]


def _bundle() -> str:
    if CHROME is None or not ESBUILD.exists():
        pytest.skip("Chrome or web/node_modules is unavailable")
    proc = subprocess.run(
        [str(ESBUILD), "--bundle", "--format=iife", "--jsx=automatic", "--loader=tsx", "--log-level=warning"],
        input=DRIVER, capture_output=True, text=True, timeout=120, cwd=str(ROOT / "web"))
    assert proc.returncode == 0, proc.stderr
    return proc.stdout


@contextmanager
def _real_page(bundle_js: str):
    if CHROME is None:
        pytest.skip("no Chrome/Chromium binary on this machine")
    with tempfile.TemporaryDirectory(prefix="genui-item-details-") as temp:
        work = Path(temp)
        (work / "driver.js").write_text(bundle_js)
        page = work / "probe.html"
        css_text = "\n".join(path.read_text() for path in CSS)
        page.write_text(
            "<!doctype html><html><head><meta charset='utf-8'>"
            f"<style>{css_text}</style></head><body style='margin:0'>"
            "<div id='app'></div>"
            f"<script id='spec' type='application/json'>{json.dumps(_board())}</script>"
            "<script src='driver.js'></script></body></html>")
        profile = work / "profile"
        profile.mkdir()
        proc = subprocess.Popen(
            [str(CHROME), "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars",
             "--force-device-scale-factor=1", "--force-prefers-reduced-motion", "--window-size=1400,1000",
             f"--user-data-dir={profile}", "--remote-debugging-port=0", f"file://{page}"],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        cdp = None
        try:
            cdp = CDP(*_page_socket(_devtools_port(profile)))
            wait_js(cdp, "!!document.querySelector('button[aria-label=\"Show details for Returns\"]')")
            yield cdp
        finally:
            if cdp is not None:
                cdp.close()
            proc.terminate()
            try:
                proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                proc.kill()


def _click(cdp: CDP, selector: str) -> None:
    point = cdp.js(f"""(() => {{
      const el = document.querySelector({json.dumps(selector)});
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
    }})()""")
    assert point and point["w"] > 0 and point["h"] > 0, (selector, point)
    cdp.mouse(point["x"], point["y"])


def test_real_chrome_item_dialog_focus_trap_and_table_row_identity():
    bundle_js = _bundle()
    with _real_page(bundle_js) as cdp:
        _click(cdp, 'button[aria-label="Show details for Returns"]')
        wait_js(cdp, "!!document.querySelector('.hb-chart-detail')")
        overlay = cdp.js("""(() => {
          const box = document.querySelector('.hb-chart-detail').getBoundingClientRect();
          const style = getComputedStyle(document.querySelector('.hb-chart-detail'));
          return {position: style.position, left: box.left, top: box.top,
            right: box.right, bottom: box.bottom, width: innerWidth, height: innerHeight};
        })()""")
        assert overlay["position"] == "fixed"
        assert abs(overlay["left"]) <= 1 and abs(overlay["top"]) <= 1
        assert abs(overlay["right"] - overlay["width"]) <= 1
        assert abs(overlay["bottom"] - overlay["height"]) <= 1
        assert cdp.js("document.querySelector('.hb-chart-detail').getAttribute('aria-label')") == "Details: Returns"
        text = cdp.js("document.querySelector('.hb-chart-detail').textContent")
        assert "Return memo" in text and "verified" in text and "Invoice 42" not in text
        assert cdp.js("document.activeElement===document.querySelector('.hb-overlay-close')") is True
        _tab(cdp)
        assert cdp.js("document.activeElement===document.querySelector('.hb-detail-item-action')") is True
        _tab(cdp)
        assert cdp.js("document.activeElement===document.querySelector('.hb-detail-ask')") is True
        _tab(cdp)
        assert cdp.js("document.activeElement===document.querySelector('.hb-overlay-close')") is True
        _click(cdp, ".hb-overlay-close")
        wait_js(cdp, "!document.querySelector('.hb-chart-detail')")

        # The table starts on page 2. Its first visible row is the eleventh source row, not item zero.
        assert cdp.js("document.querySelector('.hb-table-pages span').textContent") == "Page 2 of 2"
        _click(cdp, 'button[aria-label="Show details for Record 11"]')
        wait_js(cdp, "!!document.querySelector('.hb-chart-detail')")
        text = cdp.js("document.querySelector('.hb-chart-detail').textContent")
        assert "Record 11 source" in text and "Record 01 source" not in text
        _click(cdp, ".hb-overlay-close")
        wait_js(cdp, "!document.querySelector('.hb-chart-detail')")

        # Filtering down to source row 12 must keep its own details, not transfer the original array index.
        cdp.js("document.querySelector('input[aria-label=\"Filter rows\"]').focus()")
        cdp.call("Input.insertText", text="Record 12")
        wait_js(cdp, '!!document.querySelector("button[aria-label=\\\"Show details for Record 12\\\"]")')
        _click(cdp, 'button[aria-label="Show details for Record 12"]')
        wait_js(cdp, "!!document.querySelector('.hb-chart-detail')")
        text = cdp.js("document.querySelector('.hb-chart-detail').textContent")
        assert "Record 12 source" in text and "Record 11 source" not in text
