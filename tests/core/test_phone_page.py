"""A board as an HTML file for the Hermes phone app (core/phone_page.py)."""
import base64
import hashlib
import importlib
import json
import os
import re
import shutil
import subprocess
import zlib

import pytest
from conftest import load_plugin_package

pytestmark = pytest.mark.usefixtures("folder_reads")

load_plugin_package()
page = importlib.import_module("hermes_genui.core.phone_page")
store = importlib.import_module("hermes_genui.core.store")
asset = importlib.import_module("hermes_genui.core.board_page_asset")

BOARD = [{"type": "heading", "text": "Plans"},
         {"type": "checklist", "id": "sw", "title": "Switching", "items": ["Check the exit fee"]},
         {"type": "actions", "items": [{"label": "Hidden fees", "run": "What fees are hidden?"}]}]


@pytest.fixture
def board(tmp_path):
    root, work = tmp_path / "store", tmp_path / "work"
    work.mkdir()
    return store.save(BOARD, root=root), work, root


def test_the_page_fits_what_hermes_reads_and_carries_the_renderer_whole(board):
    block_id, work, root = board
    made = page.write_page(block_id, str(work), root)
    assert made == work / "genui-boards" / f"{block_id}.html"
    text = made.read_bytes()
    assert len(text) < page.MAX_FILE_BYTES
    packed = re.search(rb'data-size="(\d+)">([^<]+)</script>', text)
    renderer = zlib.decompress(base64.b64decode(packed[2]), -15)
    assert renderer == asset.load_renderer().renderer and len(renderer) == int(packed[1])
    policy = re.search(rb'Content-Security-Policy" content="([^"]+)"', text)[1].decode()
    assert "script-src &#x27;unsafe-inline&#x27;" in policy and "sha256" not in policy
    assert "connect-src &#x27;none&#x27;" in policy and "default-src &#x27;none&#x27;" in policy
    assert {p.name for p in made.parent.iterdir()} == {made.name, ".gitignore"}  # no half-written file left


def test_a_new_folder_asks_git_to_skip_it_and_one_that_was_there_keeps_its_own_rules(board):
    block_id, work, root = board
    page.write_page(block_id, str(work), root)
    ignore = work / "genui-boards" / ".gitignore"
    assert ignore.read_text() == "*\n"
    ignore.write_text("mine\n")
    page.write_page(block_id, str(work), root)
    assert ignore.read_text() == "mine\n"
    ignore.unlink()
    page.write_page(block_id, str(work), root)
    assert not ignore.exists()


def test_the_same_board_again_replaces_its_own_page(board):
    block_id, work, root = board
    first = page.write_page(block_id, str(work), root)
    store.update(block_id, [{"type": "heading", "text": "New plans"}], root=root)
    before = first.read_bytes()
    assert page.write_page(block_id, str(work), root) == first and first.read_bytes() != before
    assert [p.name for p in first.parent.glob("*.html")] == [first.name]


@pytest.mark.skipif(os.name == "nt", reason="Windows has no such file modes")
def test_a_page_is_only_for_this_user_new_or_replaced(board):
    block_id, work, root = board
    before = os.umask(0o022)
    try:
        modes = [page.write_page(block_id, str(work), root).stat().st_mode & 0o777 for _ in range(2)]
    finally:
        os.umask(before)
    assert modes == [0o600, 0o600]


def test_a_file_that_isnt_ours_is_never_replaced(board):
    block_id, work, root = board
    home = work / "genui-boards"
    home.mkdir()
    (home / f"{block_id}.html").write_text("the project's own file")
    made = page.write_page(block_id, str(work), root)
    assert made.name == f"{block_id}-2.html" and page.write_page(block_id, str(work), root) == made
    assert (home / f"{block_id}.html").read_text() == "the project's own file"
    made.write_text("changed by the user")  # ours once, theirs now
    assert page.write_page(block_id, str(work), root).name == f"{block_id}-3.html"
    assert made.read_text() == "changed by the user"
    for n in range(4, page.NAMES + 1):
        (home / f"{block_id}-{n}.html").write_text("theirs")
    (home / f"{block_id}-3.html").write_text("theirs")
    assert page.write_page(block_id, str(work), root) is None  # every name taken: the reply gets text


def test_a_damaged_list_makes_no_file_ours(board):
    block_id, work, root = board
    made = page.write_page(block_id, str(work), root)
    kept = made.read_bytes()
    for damage in ("{not json", "[]", json.dumps({str(made): 5})):
        (root / page.PAGE_LIST).write_text(damage)
        assert page.write_page(block_id, str(work), root) != made
        assert made.read_bytes() == kept


def test_a_link_in_the_chats_folder_never_sends_a_page_elsewhere(board, tmp_path):
    block_id, work, root = board
    away, kept = tmp_path / "away", tmp_path / "kept.txt"
    away.mkdir()
    kept.write_text("mine")
    (work / "genui-boards").symlink_to(away, target_is_directory=True)
    assert page.write_page(block_id, str(work), root) is None and list(away.iterdir()) == []
    (work / "genui-boards").unlink()
    (work / "genui-boards").mkdir()
    link = work / "genui-boards" / f"{block_id}.html"
    link.symlink_to(kept)
    made = page.write_page(block_id, str(work), root)
    assert made.name == f"{block_id}-2.html" and made.is_file() and not made.is_symlink()
    assert link.is_symlink() and kept.read_text() == "mine"


@pytest.mark.parametrize("cwd", ["", ".", "no/such", "/no/such/folder"])
def test_no_working_folder_means_no_page(board, cwd):
    block_id, _, root = board
    assert page.write_page(block_id, cwd, root) is None


def test_an_unknown_board_or_a_folder_that_cant_be_written_means_no_page(board):
    block_id, work, root = board
    assert page.write_page("0badc0de", str(work), root) is None
    (work / "genui-boards").write_text("a file in the way")
    assert page.write_page(block_id, str(work), root) is None


def test_only_the_oldest_of_our_own_pages_are_dropped(tmp_path):
    pages = {}
    for i in range(6):
        file = tmp_path / f"0000000{i}.html"
        file.write_text("x")
        os.utime(file, (i, i))
        if i:  # the oldest is named like a page, but this plugin did not write it
            pages[str(file)] = hashlib.sha256(b"x").hexdigest()
    (tmp_path / "00000001.html").write_text("changed by the user")
    os.utime(tmp_path / "00000001.html", (1, 1))
    pages[str(tmp_path / "0000000f.html")] = "gone"
    other = str(tmp_path / "elsewhere" / "00000009.html")
    pages[other] = "another chat's"
    page._drop_oldest(tmp_path, pages, keep=2)
    assert sorted(p.name for p in tmp_path.iterdir()) == [
        "00000000.html", "00000001.html", "00000004.html", "00000005.html"]
    assert sorted(pages) == sorted([str(tmp_path / "00000004.html"), str(tmp_path / "00000005.html"), other])


def test_past_the_limit_writing_a_page_drops_the_oldest(board, monkeypatch):
    block_id, work, root = board
    monkeypatch.setattr(page._drop_oldest, "__defaults__", (2,))
    ids = [block_id, *(store.save(BOARD, root=root) for _ in range(3))]
    for i, each in enumerate(ids):
        os.utime(page.write_page(each, str(work), root), (i, i))
    page.write_page(ids[3], str(work), root)
    left = {p.stem for p in (work / "genui-boards").glob("*.html")}
    assert left == set(ids[2:]) and len(page._listed(root)) == 2


CHROME = os.environ.get("HB_CHROME") or shutil.which("google-chrome") or shutil.which("chromium")
# What the client adds: it measures once the page has loaded, and its own hermes.send answers {ok: true}.
HOST = """<script>window.sent=[];window.hermes={send:function(t){sent.push(t);return Promise.resolve({ok:true})}};
addEventListener("load",function(){
  var root=document.getElementById("hb-standalone-root"),at=Math.round(root.getBoundingClientRect().height);
  var tick=root.querySelector('[role=checkbox]');tick.click();
  [].find.call(root.querySelectorAll("button"),function(b){return /Hidden fees/.test(b.textContent)}).click();
  setTimeout(function(){
    document.title="RESULT "+JSON.stringify({at:at,later:Math.round(root.getBoundingClientRect().height),
      ticked:tick.getAttribute("aria-checked"),sent:sent,said:/Sent to chat/.test(root.textContent)});
  },300);
});</script>"""


@pytest.mark.skipif(not CHROME, reason="Chrome/Chromium unavailable")
def test_the_board_is_drawn_when_the_page_has_loaded_and_its_buttons_reach_the_chat(board, tmp_path):
    block_id, work, root = board
    made = page.write_page(block_id, str(work), root)
    text = made.read_text(encoding="utf-8")
    made.write_text(text.replace("</body>", HOST + "</body>"), encoding="utf-8")
    run = subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-first-run", "--window-size=360,700",
                          f"--user-data-dir={tmp_path / 'profile'}", "--virtual-time-budget=4000", "--dump-dom",
                          made.as_uri()], capture_output=True, text=True, timeout=60)
    found = re.search(r"<title>RESULT (.+?)</title>", run.stdout)
    assert found, run.stderr[-800:]
    result = json.loads(found[1].replace("&amp;", "&"))
    assert result["at"] > 100, result  # 0 when the board is drawn later: the app then shows a sliver of it
    assert result["ticked"] == "true" and result["sent"] == ["What fees are hidden?"] and result["said"], result
