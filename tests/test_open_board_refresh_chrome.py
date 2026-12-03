# Real-browser proof for the living refresh (t_69f43199).
#
# The claim this file owns is the whole promise in one living page: a board is drawn from the REAL door
# (dashboard/plugin_api.py served in-process over a loopback port on a tmp store, exactly like the
# Dashboard runs it), the reader picks a rail pane, and THEN — with the page still open — the store is
# updated through the REAL core/store.py update(): same address, version bumped, the old bytes archived
# beside it. A window focus redraws the board immediately; the 60 s beat redraws it with no prompting at
# all; a page that reloads never (window.__boot is the same before and after); and the rail the reader
# picked is the SAME DOM element still lit on P2, even after it moves and gains an attention dot.
# After a swap, a beat that finds nothing new asks its one /versions and fetches NO board: unchanged
# means no re-render. The window itself is never reloaded, never re-navigated: the only page acts are
# one real pointer click and the two events a reader's machine fires (focus, and time passing).
#
# The interval legs wait REAL sixty-second minutes — the claim is the cadence itself, and a fake clock
# cannot witness it. Nothing external is ever asked: window.__net saw every fetch the page made, and
# only the loopback door appears in it.
from __future__ import annotations

import importlib.util
import json
import subprocess
import tempfile
import threading
import time
from contextlib import contextmanager
from pathlib import Path

import pytest
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from conftest import ROOT, load_plugin_package

load_plugin_package()

from test_chart_scatter_cluster_chrome import (  # noqa: E402
    CDP, CSS, ESBUILD, _devtools_port, _page_socket, real_click, wait_js,
)
from test_layout_alignment import CHROME  # noqa: E402

WINDOW_W, WINDOW_H = 1100, 900

V1 = [
    {"type": "heading", "text": "FRONT DOOR v1"},
    {"type": "tabs", "style": "rail", "tabs": [
        {"label": "P0", "children": [{"type": "text", "text": "body zero"}]},
        {"label": "P1", "children": [{"type": "text", "text": "body one"}]},
        {"label": "P2", "children": [{"type": "text", "text": "body two"}]},
    ]},
]
# The rewrite the scheduled builder would do: one block INSERTED at the front (every later slot shifts —
# positions would lose the pick, carried identity must not), heading reworded, the rail kept whole.
V2 = [
    {"type": "text", "text": "the builder rewrote this board"},
    {"type": "heading", "text": "FRONT DOOR v2"},
    V1[1],
]
V2_REORDERED = [*V2[:2], {**V1[1], "tabs": [
    V1[1]["tabs"][0], {**V1[1]["tabs"][2], "label": "🟡 P2"}, V1[1]["tabs"][1],
]}]


@pytest.fixture
def door():
    """plugin_api.py, really served, over a loopback port on a tmp store folder — the same code the
    Dashboard runs. One FRESH store per test; the folder is yielded so the test can script store.update
    exactly as the scheduled builder does."""
    work = Path(tempfile.mkdtemp(prefix="refresh-door-"))
    spec = importlib.util.spec_from_file_location("hb_plugin_api", ROOT / "dashboard" / "plugin_api.py")
    api = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(api)
    api.store.default_root = lambda: work

    app = FastAPI()
    app.include_router(api.router)
    app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
    config = uvicorn.Config(app, host="127.0.0.1", port=0, log_level="error")
    server = uvicorn.Server(config)
    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()
    end = time.monotonic() + 30
    port = None
    while time.monotonic() < end:
        if server.started and server.servers:
            port = server.servers[0].sockets[0].getsockname()[1]
            break
        time.sleep(0.1)
    assert port, "uvicorn never opened a port"
    try:
        yield api, f"http://127.0.0.1:{port}", work
    finally:
        server.should_exit = True
        thread.join(timeout=10)


DRIVER = """
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { BlockTag } from "./src/host/BlockTag";
import { BlockActions } from "./src/host/actions";

declare const window: any;
window.__boot = Date.now();  // one stamp per load: a redraw must never be a reload wearing the old page

// Every fetch the page ever makes, in order. The claims below read this ledger: a version check, a board
// refetch, or nothing — decided from the page's own traffic, not from a guess.
window.__net = [];
const realFetch = window.fetch;
window.fetch = (u: RequestInfo | string, o?: RequestInit) => {
  window.__net.push(String(u));
  return realFetch(u as any, o);
};

const spec = JSON.parse(document.getElementById("spec")!.textContent!);
const door = String(spec.door);
const rest = (path: string, init?: { method?: string; body?: unknown }) =>
  fetch(door + path, {
    method: init?.method,
    headers: init?.body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
  }).then((r) =>
    r.ok ? r.json() : r.text().then((t) => Promise.reject(new Error(`${path} -> ${r.status} ${t}`))));

// spec.nodor: the ONE-SHOT surface — a provider with no REST door at all (the app's previews; actions.ts
// says the door is "absent in tests and previews"). The board still loads through load(); nothing else.
const value: Record<string, unknown> = { send: async () => "nowhere", fill: () => {} };
if (!spec.nodor) value.rest = rest;

createRoot(document.getElementById("app")!).render(
  createElement(BlockActions.Provider, { value },
    createElement(BlockTag, { id: spec.id, streaming: false, load: (id: string) => rest(`/blocks/${id}`) })));
window.__ready = true;
"""

TAB = ("(() => [...document.querySelectorAll('[role=\"tab\"]')]"
       ".find(t => t.textContent === 'P2').getBoundingClientRect())()")


def says(cdp: CDP, words: str) -> str:
    return f"document.body.textContent.includes({json.dumps(words)})"


def counts(cdp: CDP, needle: str) -> str:
    return f"window.__net.filter(u => u.includes({json.dumps(needle)})).length"


@contextmanager
def live_page(bundle_js: str, board_id: str, door_url: str, nodoor: bool = False):
    with tempfile.TemporaryDirectory() as work:
        (Path(work) / "driver.js").write_text(bundle_js)
        page = Path(work) / "probe.html"
        spec_dict: dict = {"door": door_url, "id": board_id}
        if nodoor:
            spec_dict["nodor"] = True
        spec = json.dumps(spec_dict).replace("</", "<\\/")
        css = "\n".join(p.read_text() for p in CSS)
        page.write_text(
            "<!doctype html><html><head><meta charset='utf-8'>"
            f"<style>{css}</style></head><body style='margin:0'>"
            f"<div id='app'></div>"
            f"<script id='spec' type='application/json'>{spec}</script>"
            "<script src='driver.js'></script></body></html>")
        profile = Path(work) / "profile"
        profile.mkdir()
        proc = subprocess.Popen(
            [str(CHROME), "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars",
             "--force-device-scale-factor=1", "--force-prefers-reduced-motion",
             f"--window-size={WINDOW_W},{WINDOW_H}", "--remote-debugging-port=0",
             f"--user-data-dir={profile}", f"file://{page}"],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        cdp = None
        try:
            cdp = CDP(*_page_socket(_devtools_port(profile)))
            wait_js(cdp, "window.__ready === true", 20)
            yield cdp
        finally:
            if cdp is not None:
                try:
                    cdp.close()
                except Exception:
                    pass
            proc.terminate()
            try:
                proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                proc.kill()


@pytest.fixture(scope="module")
def bundle() -> str:
    if CHROME is None:
        pytest.skip("no Chrome/Chromium binary on this machine")
    if not ESBUILD.exists():
        pytest.skip("web/node_modules not installed — cannot bundle the real components")
    proc = subprocess.run(
        [str(ESBUILD), "--bundle", "--format=iife", "--jsx=automatic", "--loader=tsx",
         "--log-level=warning"],
        input=DRIVER, capture_output=True, text=True, timeout=180, cwd=str(ROOT / "web"))
    assert proc.returncode == 0, proc.stderr
    return proc.stdout


def mount_v1(api, work: Path) -> str:
    return api.store.save(V1, work)


def pick_p2_and_stamp(cdp: CDP) -> None:
    """The reader picks the rail pane P2 with a REAL pointer, and the elements the swap must NOT remount
    get stamped with an expando no re-created node could carry."""
    find_p2 = ("(() => { const t = [...document.querySelectorAll('[role=\"tab\"]')]"
               ".find(x => x.textContent === 'P2');")
    wait_js(cdp, "document.querySelector('.hb-rail') !== null")
    real_click(cdp, TAB)
    wait_js(cdp, says(cdp, "body two"))
    assert cdp.js(find_p2 + " t.__mine = 'rail'; document.querySelector('.hb-rail').__mine = 'container';"
                  " return true; })()")


class TestOpenBoardRefresh:
    def test_focus_rechecks_and_the_store_update_lands_in_place(self, door, bundle):
        api, url, work = door
        board_id = mount_v1(api, work)
        with live_page(bundle, board_id, url) as cdp:
            pick_p2_and_stamp(cdp)
            boot = cdp.js("window.__boot")
            assert cdp.js(counts(cdp, "/versions")) == 0, "the page asked its version before anything moved"

            api.store.update(board_id, V2_REORDERED, work)  # the scheduled builder, mid-session, for real
            cdp.js("window.dispatchEvent(new Event('focus')); true")

            wait_js(cdp, says(cdp, "FRONT DOOR v2"), 20)  # focus = ask NOW, not at the next beat
            assert cdp.js("window.__boot") == boot, "the redraw was a reload, not an in-place swap"
            selected = ("(() => { const t = [...document.querySelectorAll('[role=\"tab\"]')]"
                        ".find(x => x.textContent === '🟡 P2');"
                        " return t && t.__mine === 'rail' && t.getAttribute('aria-selected') === 'true'; })()")
            assert cdp.js(selected), "the rail was remounted or the reader's pane pick was lost"
            assert cdp.js("document.querySelector('[role=tabpanel]').textContent.includes('body two')")
            assert cdp.js("document.querySelector('.hb-rail').__mine === 'container'")
            assert cdp.js("document.querySelector('.hb-live-version').textContent") == "v2"
            assert cdp.js(counts(cdp, "/versions")) == 1  # exactly the focus's cheap version ask did it
            # …and only the loopback door was ever asked.
            for u in cdp.js("window.__net"):
                assert u.startswith(f"{url}/"), f"the page asked somewhere else: {u}"
            # The swap fetched the board once more (the poke path), not twice: the ledger says so.
            board_asks = [u for u in cdp.js("window.__net") if u.rstrip("?").endswith(f"/blocks/{board_id}")]
            assert len(board_asks) == 2, board_asks  # mount load + the swap's refetch

    def test_the_sixty_second_beat_alone_redraws_and_unchanged_beats_refetch_nothing(self, door, bundle):
        api, url, work = door
        board_id = mount_v1(api, work)
        with live_page(bundle, board_id, url) as cdp:
            wait_js(cdp, "document.querySelector('.hb-rail') !== null")
            boot = cdp.js("window.__boot")
            api.store.update(board_id, V2, work)         # nobody pokes, nobody focuses: just the minute

            wait_js(cdp, says(cdp, "FRONT DOOR v2"), 75)  # within one interval, unprompted
            assert cdp.js("window.__boot") == boot, "the beat came in as a reload"

            # Steady state: clear the ledger, let one more minute pass with NOTHING changed. The sentinel
            # must ask its one cheap version row and fetch no board — an unchanged answer re-renders nothing.
            total_before = cdp.js(counts(cdp, "/versions"))
            cdp.js("window.__net = []; true")
            time.sleep(5)                                # keep clear of the beat that just landed
            cdp.js("window.__net = []; true")
            time.sleep(62)
            versions = cdp.js(counts(cdp, "/versions"))
            ledger = cdp.js("window.__net.slice(-10)")
            vis = cdp.js("document.visibilityState")
            assert versions == 1, (f"expected one unchanged beat: {versions} asks, "
                                   f"ledger {ledger}, vis {vis}, before {total_before}")
            refetches = [u for u in cdp.js("window.__net") if u.rstrip("?").endswith(f"/blocks/{board_id}")]
            assert refetches == [], f"an unchanged version refetched the board: {refetches}"

    def test_a_one_shot_surface_never_arms(self, door, bundle):
        # The same page WITHOUT the door on the provider (a preview surface): BlockTag draws from load()
        # exactly once and nothing ever re-asks — byte-identical one-shot behaviour, proven at the browser
        # level, not only from the unit side.
        api, url, work = door
        board_id = mount_v1(api, work)
        with live_page(bundle, board_id, url, nodoor=True) as cdp:
            wait_js(cdp, says(cdp, "FRONT DOOR v1"), 20)
            api.store.update(board_id, V2, work)
            cdp.js("window.dispatchEvent(new Event('focus')); true")
            cdp.js("window.__net = []; true")
            time.sleep(6)
            assert len(cdp.js("window.__net")) == 0, "a surface with no door asked something anyway"
            assert not cdp.js(says(cdp, "FRONT DOOR v2"))  # one-shot: what it drew is what it keeps
