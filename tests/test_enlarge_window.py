# A headless browser, the real board (BlockTag) inside a page shaped like Hermes Desktop: an enlarged board covers the
# whole window, has an obvious Close, answers Escape without the app behind it hearing it, and leaves the chat
# exactly where it was.
#
# Desktop wraps the chat in panes that clip a `position: fixed` child to the pane (`contain: layout paint` on the
# thread, `contain: layout style` on its group). A bare page has no such pane, so a check made on one passes
# while the real app fails: here the board is drawn inside the same kind of containment, beside a sidebar, a tab
# bar and a message box that must stay behind it.
from __future__ import annotations

import json
import subprocess
import tempfile
from contextlib import contextmanager
from pathlib import Path

import pytest
import test_export_chrome as page

BOARD = {
    "version": 1,
    "updated_at": "2026-12-26T09:00:00+05:30",
    "blocks": [
        {"type": "heading", "text": "Kyoto budget, day by day and stay by stay"},
        {"type": "text", "text": "Where the money goes, in the order you will spend it, with the stays first and the "
                                 "food after. " * 3},
        {"type": "chart", "kind": "bar", "title": "Cost by day", "x": ["Day 1", "Day 2", "Day 3"],
         "series": [{"name": "Cost", "data": [42000, 31500, 28000]}]},
        {"type": "table", "caption": "Lodging, compared", "columns": ["Hotel", "Price", "Notes"],
         "rows": [["Hotel Kanra", "42,000", "cypress bath"], ["Sequence Miyagasa", "31,500", "on the station"]]},
    ],
}
TALL = {**BOARD, "blocks": [*BOARD["blocks"], *({"type": "text", "text": f"Line {i}. " + "More words. " * 12}
                                               for i in range(40)), {"type": "text", "text": "The very last line."}]}

SHELL_CSS = """
*{box-sizing:border-box}
html,body{margin:0;height:100%}
body{font-family:system-ui,sans-serif;overflow:hidden}
#shell{display:flex;height:100vh;width:100vw;background:#f4f4f5}
#rail{flex:none;width:52px;background:#23272e;color:#dfe3ea;padding-top:10px;font-size:10px}
#sidelist{flex:none;width:200px;background:#1b1e24;color:#dfe3ea;padding:10px;font-size:13px}
#main{flex:1;display:flex;flex-direction:column;min-width:0;position:relative}
#tabbar{flex:none;height:42px;background:#e9eaee;display:flex;align-items:center;gap:8px;padding:0 10px;font-size:12px}
#tree{flex:1;min-height:0}
[data-tree-group]{contain:layout style;height:100%}
#thread{contain:layout paint;height:100%;overflow-y:auto;overflow-x:hidden}
#threadInner{min-height:100%;padding:10px 18px 120px}
#composer{position:absolute;left:18px;right:18px;bottom:14px;z-index:30;background:#fff;border:1px solid #bbb;
  border-radius:14px;padding:10px 12px;display:flex;gap:8px;align-items:center;color:#555}
#composer input{flex:1;border:0;outline:none;font:inherit;background:transparent}
.spacer{height:360px}
.light{--foreground:#1f2328;--background:#ffffff;--ui-text-tertiary:#6b7280}
.dark{--foreground:#e6edf3;--background:#0d1117;--ui-text-tertiary:#aebacd;color-scheme:dark}
#shell.dark{background:#0d1117;color:#e6edf3}
.dark #tabbar{background:#161b22;color:#dfe3ea}.dark #composer{background:#161b22;color:#dfe3ea;border-color:#444}
.dark #composer input{color:#dfe3ea}
@media (max-width: 500px){#rail,#sidelist{display:none}}
"""

SHELL = """<div id="shell" class="{mode}">
  <div id="rail">RAIL</div><div id="sidelist"><b>Chats</b></div>
  <div id="main">
    <div id="tabbar"><span>Explain Nous</span><span>Review completed</span></div>
    <div id="tree" data-tree-group><div id="thread"><div id="threadInner">
      <p id="above">Chat above the board.</p><div style="height:300px"></div>
      <div id="app"></div>
      <div class="spacer"></div><p id="below">End of the chat.</p>
    </div></div></div>
    <div id="composer"><span>+</span><input id="composerInput" placeholder="Ask Hermes anything"></div>
  </div>
</div>"""

WATCH = """
window.__escapeHeard = 0;   // the app's own Escape (stopping a running reply), listening where an app listens
document.addEventListener("keydown", (e) => { if (e.key === "Escape") window.__escapeHeard += 1; });
"""


@contextmanager
def desktop_page(board: dict, driver: str, *, width: int, height: int = 900, dark: bool = False):
    """One headless browser, one Desktop-shaped page, the board drawn in its thread. Yields the CDP client."""
    with tempfile.TemporaryDirectory() as work:
        (Path(work) / "driver.js").write_text(driver)
        (Path(work) / "probe.html").write_text(
            "<!doctype html><html><head><meta charset='utf-8'>"
            f"<style>{chr(10).join(p.read_text() for p in page.CSS)}\n{SHELL_CSS}</style></head><body>"
            + SHELL.format(mode="dark" if dark else "light")
            + f"<script id='spec' type='application/json'>{json.dumps(board)}</script>"
            f"<script>{WATCH}</script><script src='driver.js'></script></body></html>")
        profile = Path(work) / "profile"
        profile.mkdir()
        proc = subprocess.Popen(
            [str(page.CHROME), "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars",
             "--force-device-scale-factor=1", "--force-prefers-reduced-motion",
             f"--window-size={width},{height}", f"--user-data-dir={profile}",
             "--remote-debugging-port=0", f"file://{Path(work) / 'probe.html'}"],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            cdp = page.CDP(*page._page_socket(page._devtools_port(profile)))
            page.wait_js(cdp, "typeof window.__wantPng === 'function'")
            page.wait_js(cdp, "!!document.querySelector('.hb-blocks')")
            # The browser floors the window at 500px; the viewport is what the page measures, so say what it is.
            cdp.call("Emulation.setDeviceMetricsOverride", width=width, height=height, deviceScaleFactor=1,
                     mobile=False)
            yield cdp
            cdp.close()
        finally:
            proc.terminate()
            try:
                proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                proc.kill()


@pytest.fixture(scope="module")
def driver() -> str:
    return page.bundle()


WIDTHS = [1456, 390]
MODES = [False, True]
EXPAND = "document.querySelector('.hb-expand')"
BOX = """(e) => { const r = e.getBoundingClientRect();
  return {left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height}; }"""


def open_board(cdp) -> None:
    """A real click on Expand, then wait for the enlarged view."""
    page.hover_js(cdp, f"{EXPAND}.closest('.hb-tag').getBoundingClientRect()")
    page.click_until(cdp, f"{EXPAND}.getBoundingClientRect()", "!!document.querySelector('.hb-board-overlay')")
    page.wait_js(cdp, "document.getAnimations().length === 0")   # the dialog's own appear has finished


def key(cdp, name: str) -> None:
    codes = {"Escape": 27, "Tab": 9}
    cdp.key(name, name, codes[name])


@pytest.mark.parametrize("dark", MODES, ids=["light", "dark"])
@pytest.mark.parametrize("width", WIDTHS)
class TestOverTheWholeWindow:
    def test_the_enlarged_board_covers_the_window_above_the_sidebar_tabs_and_message_box(self, driver, width, dark):
        with desktop_page(BOARD, driver, width=width, dark=dark) as cdp:
            open_board(cdp)
            got = json.loads(cdp.js(f"""(() => {{
              const box = {BOX};
              const o = document.querySelector('.hb-board-overlay');
              const top = (x, y) => {{ const e = document.elementFromPoint(x, y); return !!e && o.contains(e); }};
              return JSON.stringify({{overlay: box(o), win: [innerWidth, innerHeight],
                covers: {{tabbar: top(innerWidth / 2, 20), composer: top(innerWidth / 2, innerHeight - 40),
                          corner: top(innerWidth - 4, innerHeight - 4), side: top(4, innerHeight / 2)}}}});
            }})()"""))
            w, h = got["win"]
            o = got["overlay"]
            assert (o["left"], o["top"], o["w"], o["h"]) == pytest.approx((0, 0, w, h), abs=1), got
            assert all(got["covers"].values()), got


@pytest.mark.parametrize("dark", MODES, ids=["light", "dark"])
@pytest.mark.parametrize("width", WIDTHS)
class TestAnObviousClose:
    def test_close_says_its_word_and_sits_clear_of_the_boards_words(self, driver, width, dark):
        with desktop_page(BOARD, driver, width=width, dark=dark) as cdp:
            open_board(cdp)
            got = json.loads(cdp.js(f"""(() => {{
              const box = {BOX};
              const close = document.querySelector('.hb-overlay-close');
              const c = box(close);
              const words = [];
              const walker = document.createTreeWalker(document.querySelector('.hb-board-overlay .hb-blocks'),
                NodeFilter.SHOW_TEXT);
              for (let n = walker.nextNode(); n; n = walker.nextNode()) {{
                if (!n.data.trim()) continue;
                const range = document.createRange(); range.selectNodeContents(n);
                for (const r of range.getClientRects()) words.push([r.left, r.top, r.right, r.bottom]);
              }}
              const over = words.filter((r) => Math.max(r[0], c.left) < Math.min(r[2], c.right) - 0.5
                && Math.max(r[1], c.top) < Math.min(r[3], c.bottom) - 0.5).length;
              return JSON.stringify({{word: close.innerText.trim(), box: c, over, win: [innerWidth, innerHeight]}});
            }})()"""))
            assert got["word"] == "Close", got
            assert got["box"]["h"] >= 36 and got["box"]["w"] >= 64, got
            assert got["box"]["left"] >= 0 and got["box"]["right"] <= got["win"][0], got
            assert got["over"] == 0, got

    def test_close_stays_in_view_while_the_board_scrolls(self, driver, width, dark):
        with desktop_page(TALL, driver, width=width, dark=dark) as cdp:
            open_board(cdp)
            before = cdp.js("document.querySelector('.hb-overlay-close').getBoundingClientRect().top")
            cdp.js("""(() => { const p = document.querySelector('.hb-board-overlay .hb-blocks');
              p.scrollTop = p.scrollHeight; return p.scrollTop; })()""")
            assert cdp.js("document.querySelector('.hb-board-overlay .hb-blocks').scrollTop") > 100
            after = cdp.js("document.querySelector('.hb-overlay-close').getBoundingClientRect().top")
            assert after == pytest.approx(before, abs=1)


@pytest.mark.parametrize("width", WIDTHS)
class TestEscapeAndFocus:
    def test_escape_closes_it_and_the_app_behind_never_hears_it(self, driver, width):
        with desktop_page(BOARD, driver, width=width) as cdp:
            open_board(cdp)
            key(cdp, "Escape")
            page.wait_js(cdp, "!document.querySelector('.hb-board-overlay')")
            assert cdp.js("window.__escapeHeard") == 0
            page.wait_js(cdp, "document.activeElement.classList.contains('hb-expand')")

    def test_escape_closes_it_from_the_message_box_too(self, driver, width):
        with desktop_page(BOARD, driver, width=width) as cdp:
            open_board(cdp)
            cdp.js("document.getElementById('composerInput').focus(), 1")
            key(cdp, "Escape")
            page.wait_js(cdp, "!document.querySelector('.hb-board-overlay')")
            assert cdp.js("window.__escapeHeard") == 0

    def test_a_clicked_close_hands_focus_back_to_expand(self, driver, width):
        with desktop_page(BOARD, driver, width=width) as cdp:
            open_board(cdp)
            page.real_click(cdp, "document.querySelector('.hb-overlay-close').getBoundingClientRect()")
            page.wait_js(cdp, "!document.querySelector('.hb-board-overlay')")
            page.wait_js(cdp, "document.activeElement.classList.contains('hb-expand')")


@pytest.mark.parametrize("width", WIDTHS)
class TestTheChatStaysWhereItWas:
    def test_after_closing_the_chat_is_exactly_where_it_was(self, driver, width):
        with desktop_page(TALL, driver, width=width) as cdp:
            # Read down the chat until the board's top (and its Expand button) is just in view, well below the top.
            cdp.js("""(() => { const t = document.getElementById('thread');
              t.scrollTop = t.scrollTop + document.querySelector('.hb-tag').getBoundingClientRect().top - 90;
              return t.scrollTop; })()""")
            before = cdp.js("document.getElementById('thread').scrollTop")
            assert before > 40
            open_board(cdp)
            page.real_click(cdp, "document.querySelector('.hb-overlay-close').getBoundingClientRect()")
            page.wait_js(cdp, "!document.querySelector('.hb-board-overlay')")
            page.wait_js(cdp, f"Math.abs(document.getElementById('thread').scrollTop - {before}) <= 1")


# The ⓘ rule: the item at the end of a board's first row steps left of Expand and Export while the board is
# inline, and nothing steps while it is enlarged (the buttons have left the board). The enlarged view must keep to it,
# and the marks must be back where they were once it closes.
INFO = [{"type": "text", "text": "Measured at rest."}]
TILES = [{"label": label, "value": value, "info": INFO}
         for label, value in (("Steps", 8420), ("Sleep", 7.2), ("Water", 2.1), ("Heart rate", 64))]
MARKS_BOARD = {"version": 1, "blocks": [{"type": "kpis", "items": TILES},
                                        {"type": "table", "columns": ["Day", "Steps"], "rows": [["Mon", "8,420"]]}]}
FIRST = [page.SRC / "styles" / "tokens.css", page.SRC / "styles" / "shared.css"]
ALL_CSS = FIRST + sorted(p for p in page.SRC.rglob("*.css") if p not in FIRST)
MARKS = """JSON.stringify([...document.querySelectorAll('.hb-blocks .hb-info-mark')].map(m => {
  const r = m.getBoundingClientRect();
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return {free: m.contains(hit), shift: m.parentElement.style.getPropertyValue('--hb-info-shift'),
          left: Math.round(r.left), top: Math.round(r.top)};
}))"""


@pytest.mark.parametrize("width", WIDTHS)
class TestInfoMarksWithTheEnlargedBoard:
    def test_marks_do_not_move_while_enlarged_and_are_right_again_after_closing(self, driver, monkeypatch, width):
        monkeypatch.setattr(page, "CSS", ALL_CSS)
        with desktop_page(MARKS_BOARD, driver, width=width) as cdp:
            page.wait_js(cdp, "document.querySelectorAll('.hb-info-mark').length === 4")
            page.wait_js(cdp, "document.getAnimations().length === 0")
            page.wait_js(cdp, f"JSON.parse({MARKS}).every(m => m.free)")   # each mark has moved out of the corner
            before = json.loads(cdp.js(MARKS))
            assert all(m["free"] for m in before), before
            open_board(cdp)
            page.wait_js(cdp, "document.querySelectorAll('.hb-board-overlay .hb-info-mark').length === 4")
            during = json.loads(cdp.js(MARKS))
            assert all(m["free"] and m["shift"] == "" for m in during), during
            page.real_click(cdp, "document.querySelector('.hb-overlay-close').getBoundingClientRect()")
            page.wait_js(cdp, "!document.querySelector('.hb-board-overlay')")
            page.wait_js(cdp, f"{MARKS} === {json.dumps(json.dumps(before, separators=(',', ':')))}")
