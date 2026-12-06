"""Capture real-renderer before/after pairs for optional item details; never interprets PNG pixels."""
from __future__ import annotations

import base64
import hashlib
import json
import os
import struct
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT.parent / "genui-nested-details"
OUT = Path(__file__).resolve().parent
TMP = Path(os.environ.get("TMPDIR", "/Volumes/GOS_Ext_Store/HermesData/tmp"))
CSS_FILES = [
    "src/styles/tokens.css",
    "src/styles/shared.css",
    "src/host/blockTag.css",
    "src/blocks/chart/chart.css",
    "src/blocks/kpis/kpis.css",
    "src/blocks/cards/cards.css",
    "src/blocks/progress/progress.css",
    "src/blocks/list/list.css",
    "src/blocks/table/table.css",
    "src/blocks/timeline/timeline.css",
    "src/blocks/steps/steps.css",
]
DRIVER = r"""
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
FIXTURES: list[tuple[str, list[dict]]] = [
    ("stat", [{
        "type": "stat", "label": "Revenue", "value": 42,
        "details": [
            "Invoice 42",
            {"label": "Source ledger", "note": "Matched to Q4 close.", "run": "Explain this ledger"},
            "Reviewed by finance",
        ],
    }]),
    ("kpis", [{
        "type": "kpis",
        "items": [
            {"label": "Revenue", "value": 42, "details": [
                "Invoice 42", {"label": "Source ledger", "note": "Matched", "run": "Explain this ledger"},
            ]},
            {"label": "Returns", "value": 3, "details": ["Return memo"]},
        ],
    }]),
    ("cards", [{
        "type": "cards",
        "items": [{
            "title": "Project North", "status": "active",
            "action": {"label": "Open project", "run": "Open North"},
            "details": [
                "Budget approved", {"label": "Milestone", "note": "On track", "run": "Explain milestone"},
            ],
        }],
    }]),
    ("progress", [{
        "type": "progress", "title": "Sprint", "value": 5, "goal": 10,
        "details": [
            "Two reviews left", {"label": "Source", "note": "Updated today", "run": "Explain progress"},
        ],
    }]),
    ("list", [{
        "type": "list", "title": "Travel",
        "items": [{
            "title": "Hotel", "subtitle": "Lisbon", "value": "$180", "run": "Book hotel",
            "details": [
                "Breakfast included", {"label": "Rate source", "note": "Verified", "run": "Explain rate"},
            ],
        }],
    }]),
    ("table", [{
        "type": "table", "caption": "Registry", "filterable": True,
        "columns": [{"id": "name", "label": "Record"}, {"id": "status", "label": "Status"}],
        "rows": [{
            "cells": {"name": {"text": "Record 11"}, "status": {"text": "Active"}},
            "details": [
                "Source record eleven", {"label": "Audit", "note": "Reconciled", "run": "Explain audit"},
            ],
        }],
    }]),
    ("timeline", [{
        "type": "timeline", "title": "Today",
        "groups": [{"label": "Morning", "items": [{
            "time": "09:00", "title": "Review", "place": "HQ", "note": "Bring the file",
            "details": ["Agenda attached", {"label": "Owner", "note": "Finance", "run": "Explain owner"}],
        }]}],
    }]),
    ("steps", [{
        "type": "steps", "title": "Close process",
        "items": [
            {"title": "Review", "text": "Check the close evidence.", "details": [
                "Source report",
                {"label": "Reviewer note", "note": "All totals match", "run": "Explain reviewer note"},
            ]},
            {"title": "Approve", "text": "Confirm the final amount."},
        ],
    }]),
]

sys.path.insert(0, str(ROOT / "tests"))
from test_chart_scatter_cluster_chrome import CDP, CHROME, _devtools_port, _page_socket, wait_js  # noqa: E402


def strip_details(value):
    if isinstance(value, dict):
        return {key: strip_details(item) for key, item in value.items() if key != "details"}
    if isinstance(value, list):
        return [strip_details(item) for item in value]
    return value


def bundle(root: Path) -> str:
    executable = root / "web/node_modules/.bin/esbuild"
    proc = subprocess.run(
        [
            str(executable), "--bundle", "--format=iife", "--jsx=automatic", "--loader=tsx",
            "--target=es2022", "--log-level=warning",
        ],
        input=DRIVER, capture_output=True, text=True, timeout=120, cwd=root / "web",
    )
    if proc.returncode:
        raise RuntimeError(f"esbuild failed in {root}: {proc.stderr}")
    return proc.stdout


def page_html(root: Path, blocks: list[dict]) -> str:
    css = "\n".join((root / "web" / path).read_text() for path in CSS_FILES)
    spec = json.dumps(blocks, ensure_ascii=False).replace("</", "<\\/")
    return ("<!doctype html><html><head><meta charset='utf-8'>"
            f"<style>{css}</style><style>html,body{{min-height:100%;margin:0}}body{{background:#f4f6fa}}"
            "#app{box-sizing:border-box;width:min(1040px,calc(100vw - 48px));margin:36px auto;padding:24px;"
            "border-radius:18px;background:#fff;box-shadow:0 8px 30px rgba(20,32,48,.08)}</style></head>"
            "<body><div id='app'></div>"
            f"<script id='spec' type='application/json'>{spec}</script>"
            "<script src='driver.js'></script></body></html>")


def page_context(root: Path, js_bundle: str, detailed: list[dict]):
    from contextlib import contextmanager

    @contextmanager
    def opened():
        if CHROME is None:
            raise RuntimeError("Chrome/Chromium is unavailable")
        with tempfile.TemporaryDirectory(prefix="genui-item-capture-", dir=TMP) as temp:
            work = Path(temp)
            (work / "driver.js").write_text(js_bundle)
            (work / "probe.html").write_text(page_html(root, detailed))
            (work / "default.html").write_text(page_html(root, strip_details(detailed)))
            profile = work / "profile"
            profile.mkdir()
            proc = subprocess.Popen(
                [str(CHROME), "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
                 "--hide-scrollbars", "--force-device-scale-factor=1", "--force-prefers-reduced-motion",
                 "--force-color-profile=srgb", "--window-size=1440,1000", f"--user-data-dir={profile}",
                 "--remote-debugging-port=0", f"file://{work / 'probe.html'}"],
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            cdp = None
            try:
                cdp = CDP(*_page_socket(_devtools_port(profile)))
                cdp.call("Page.enable")
                cdp.call("Runtime.enable")
                cdp.call("Emulation.setDeviceMetricsOverride", width=1440, height=1000,
                         deviceScaleFactor=1, mobile=False)
                wait_js(cdp, "!!document.querySelector('.hb-blocks')")
                time.sleep(0.25)
                yield cdp, work
            finally:
                if cdp is not None:
                    cdp.close()
                proc.terminate()
                try:
                    proc.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    proc.kill()
    return opened()


def screenshot(cdp: CDP, path: Path) -> dict:
    data = base64.b64decode(cdp.call("Page.captureScreenshot", format="png", fromSurface=True,
                                     captureBeyondViewport=False)["data"])
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise RuntimeError(f"invalid PNG returned for {path.name}")
    width, height = struct.unpack(">II", data[16:24])
    if width < 500 or height < 500:
        raise RuntimeError(f"unexpected viewport size {width}x{height}")
    path.write_bytes(data)
    return {"path": path.name, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest(),
            "width": width, "height": height}


def trigger_point(cdp: CDP) -> tuple[float, float]:
    point = cdp.js("""(() => { const e=document.querySelector('.hb-item-details-trigger'); if(!e)return null;
      const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}; })()""")
    if not point or point["w"] <= 0 or point["h"] <= 0:
        raise RuntimeError("Details trigger is missing or has no visible area")
    return point["x"], point["y"]


def main() -> None:
    if not TMP.exists() or not os.access(TMP, os.W_OK):
        raise RuntimeError(f"required external temp directory is unavailable: {TMP}")
    if not BASE.exists():
        raise RuntimeError(f"accepted parent source tree is missing: {BASE}")
    if CHROME is None:
        raise RuntimeError("Chrome/Chromium is unavailable")
    before_js, after_js = bundle(BASE), bundle(ROOT)
    manifest = {"baseline_root": str(BASE), "candidate_root": str(ROOT), "chrome": str(CHROME),
                "viewport": {"width": 1440, "height": 1000}, "blocks": {}, "default_dom_parity": {}}
    (OUT / "block-fixtures.json").write_text(json.dumps(dict(FIXTURES), ensure_ascii=False, indent=2) + "\n")
    for name, blocks in FIXTURES:
        spec = blocks[0]
        # Baseline: same data, but absent `details` is the before-state contract.
        with page_context(BASE, before_js, [strip_details(spec)]) as (before, _):
            before_dom = before.js("document.querySelector('#app').innerHTML")
            before_png = screenshot(before, OUT / f"before-{name}.png")
        # Candidate: open the real Details control and capture the shared dialog.
        with page_context(ROOT, after_js, blocks) as (after, work):
            x, y = trigger_point(after)
            after.mouse(x, y)
            wait_js(after, "!!document.querySelector('.hb-chart-detail[role=dialog]')")
            dialog_text = after.js("document.querySelector('.hb-chart-detail').textContent")
            if "Ask about this" not in dialog_text:
                raise RuntimeError(f"shared Ask action missing from {name} dialog")
            after_png = screenshot(after, OUT / f"after-{name}.png")
            after.call("Page.navigate", url=(work / "default.html").as_uri())
            wait_js(after, "!!document.querySelector('.hb-blocks')")
            time.sleep(0.25)
            after_default_dom = after.js("document.querySelector('#app').innerHTML")
            has_trigger = after.js("!!document.querySelector('.hb-item-details-trigger')")
        identical = before_dom == after_default_dom
        parity = {"byte_identical": identical, "baseline_html_bytes": len(before_dom.encode()),
                  "candidate_html_bytes": len(after_default_dom.encode()),
                  "baseline_html_sha256": hashlib.sha256(before_dom.encode()).hexdigest(),
                  "candidate_html_sha256": hashlib.sha256(after_default_dom.encode()).hexdigest(),
                  "candidate_has_details_trigger_when_absent": bool(has_trigger)}
        if not identical or has_trigger:
            raise RuntimeError(f"default DOM parity failed for {name}: {parity}")
        if before_png["sha256"] == after_png["sha256"]:
            raise RuntimeError(f"before/after PNGs unexpectedly identical for {name}")
        manifest["blocks"][name] = {"before": before_png, "after": after_png,
                                    "dialog_text_contains_ask": True}
        manifest["default_dom_parity"][name] = parity
        print(f"{name}: {before_png['width']}x{before_png['height']}; default DOM identical; pair captured")
    (OUT / "capture-log.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
    print(f"Captured {len(FIXTURES)} before/after block pairs; default DOM parity passed for all.")


if __name__ == "__main__":
    main()
