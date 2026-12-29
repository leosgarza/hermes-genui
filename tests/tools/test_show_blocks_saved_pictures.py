"""A picture image_generate saved, drawn from a board: the hook notes it, show_blocks swaps its path for an id, and the
path appears nowhere that is stored or said."""

import importlib
import json

import pytest

from conftest import load_plugin_package

load_plugin_package()
tools = importlib.import_module("hermes_genui.tools.show_blocks")
plugin_store = importlib.import_module("hermes_genui.core.store")
sp = importlib.import_module("hermes_genui.core.saved_pictures")
tool_photos = importlib.import_module("hermes_genui.hooks.tool_photos")
prompt_section = importlib.import_module("hermes_genui.hooks.prompt_section")
board_page = importlib.import_module("hermes_genui.tools.board_page")
check = importlib.import_module("hermes_genui.core.check")
images = importlib.import_module("hermes_genui.blocks.images")

PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 16
HTTPS = "https://images.example/generated/one.png"


@pytest.fixture
def home(tmp_path, monkeypatch):
    cache = tmp_path / "private-name" / "cache" / "generated" / "images"
    cache.mkdir(parents=True)
    root = tmp_path / "private-name" / "plugin-data" / "hermes-genui" / "blocks"
    root.mkdir(parents=True)
    monkeypatch.setattr(plugin_store, "default_root", lambda: root)
    monkeypatch.setattr(sp, "cache_dir", lambda: cache)
    sp.configure(lambda key, default=None: True)
    yield type("Home", (), {"cache": cache, "root": root, "base": tmp_path / "private-name"})
    sp.configure(lambda key, default=None: default)


def saved_picture(home, name="sunset.png"):
    path = home.cache / name
    path.write_bytes(PNG)
    return path


def generated(path, **extra):
    return json.dumps({"success": True, "image": str(path), "modality": "text", **extra})


def board(url, **photo):
    return [{"type": "images", "title": "Made for you", "images": [{"url": url, "caption": "Sunset", **photo}]}]


def stored_id(result):
    return result.strip().splitlines()[-1][len('::blocks{id="'):-2]


def everything_on_disk(root):
    return "".join(p.read_text(encoding="utf-8", errors="replace") for p in root.rglob("*") if p.is_file())


# --- the hook: only a successful image_generate result inside the cache is noted --------------------------------

def test_a_successful_image_generate_path_in_the_cache_is_noted(home):
    path = saved_picture(home)
    tool_photos.note_tool_photos(tool_name="image_generate", result=generated(path))
    assert sp.resolve(sp.ref_for(str(path), home.root), home.root) == str(path.resolve())
    assert plugin_store.known_photo_urls(root=home.root) == set(), "a path is never kept in the photo URL list"


def test_a_result_given_as_a_dict_works_too(home):
    path = saved_picture(home)
    tool_photos.note_tool_photos(tool_name="image_generate", result={"success": True, "image": str(path)})
    assert sp.ref_for(str(path), home.root)


def test_a_failed_image_generate_notes_nothing(home):
    path = saved_picture(home)
    for result in ({"success": False, "image": str(path)}, {"image": str(path)},
                   {"success": "true", "image": str(path)}, {"success": True, "image": None}, "not json", None, 5,
                   {"success": True, "image": str(path.parent)}):
        tool_photos.note_tool_photos(tool_name="image_generate", result=result)
    assert sp.ref_for(str(path), home.root) is None


def test_a_path_from_another_tool_is_never_noted(home):
    path = saved_picture(home)
    for name in ("web_fetch", "read_file", "browser_navigate", "image_generate_alt", "find_photos", "standin_photos"):
        tool_photos.note_tool_photos(tool_name=name, result={"success": True, "image": str(path)})
    assert sp.ref_for(str(path), home.root) is None


def test_the_standin_tool_never_notes_a_path_even_while_its_own_setting_is_on(home):
    path = saved_picture(home)
    tool_photos.record_standin(True)
    try:
        tool_photos.note_tool_photos(tool_name="standin_photos", result={"success": True, "image": str(path)})
    finally:
        tool_photos.record_standin(False)
    assert sp.ref_for(str(path), home.root) is None


def test_a_path_outside_the_cache_from_image_generate_is_not_noted(home, tmp_path):
    other = tmp_path / "elsewhere.png"
    other.write_bytes(PNG)
    tool_photos.note_tool_photos(tool_name="image_generate", result=generated(other))
    assert sp.ref_for(str(other), home.root) is None


def test_with_the_setting_off_the_hook_records_nothing_and_asks_for_nothing(home, monkeypatch):
    path = saved_picture(home)
    sp.configure(lambda key, default=None: False)
    asked, noted = [], []
    monkeypatch.setattr(sp, "cache_dir", lambda: asked.append(1) or home.cache)
    monkeypatch.setattr(sp, "remember", lambda *args, **kwargs: noted.append(args) or None)
    tool_photos.note_tool_photos(tool_name="image_generate", result=generated(path))
    assert asked == [], "the image folder must not even be asked for"
    assert noted == [], "nothing may be handed to the saved-pictures list"
    assert sorted(p.name for p in home.root.iterdir()) == []


@pytest.mark.parametrize("on", [True, False])
def test_https_pictures_are_noted_as_before_whatever_the_setting(home, on):
    sp.configure(lambda key, default=None: on)
    tool_photos.note_tool_photos(tool_name="image_generate", result={"success": True, "image": HTTPS})
    assert plugin_store.known_photo_urls(root=home.root) == {HTTPS}


@pytest.mark.parametrize("on", [True, False])
def test_an_https_board_is_stored_unchanged_whatever_the_setting(home, on):
    sp.configure(lambda key, default=None: on)
    plugin_store.remember_photo_urls([HTTPS], root=home.root)
    blocks = board(HTTPS)
    reply = tools.show_blocks({"blocks": blocks})
    assert plugin_store.load(stored_id(reply), root=home.root) == blocks


# --- show_blocks ------------------------------------------------------------------------------------------------

def test_a_noted_path_is_stored_as_an_id_and_the_path_is_nowhere(home):
    path = saved_picture(home)
    tool_photos.note_tool_photos(tool_name="image_generate", result=generated(path))
    reply = tools.show_blocks({"blocks": board(str(path))})
    assert "Drawn." in reply
    stored = plugin_store.load(stored_id(reply), root=home.root)
    ref = stored[0]["images"][0]["url"]
    assert sp.is_ref(ref) and stored[0]["images"][0]["caption"] == "Sunset"
    assert str(path) not in reply and str(home.base) not in reply and "sunset" not in reply
    # The board file, its version archive and everything else the plugin wrote about the board.
    board_files = "".join(p.read_text(encoding="utf-8") for p in home.root.iterdir()
                          if not p.name.startswith("saved-pictures"))
    assert str(path) not in board_files and str(home.base) not in board_files and "private-name" not in board_files
    assert ref in board_files


def test_updating_a_board_in_place_keeps_the_path_out_of_every_version(home):
    path = saved_picture(home)
    tool_photos.note_tool_photos(tool_name="image_generate", result=generated(path))
    first = stored_id(tools.show_blocks({"blocks": board(str(path))}))
    reply = tools.show_blocks({"blocks": board(str(path), caption="Sunset, again"), "target": first})
    assert first in reply
    board_files = "".join(p.read_text(encoding="utf-8") for p in home.root.iterdir()
                          if not p.name.startswith("saved-pictures"))
    assert "private-name" not in board_files and str(path) not in board_files
    assert board_files.count("saved-image:") >= 2, "both versions hold the id"


def test_a_picture_inside_a_tab_is_swapped_too(home):
    path = saved_picture(home)
    tool_photos.note_tool_photos(tool_name="image_generate", result=generated(path))
    tabs = [{"type": "tabs", "tabs": [{"label": "A", "children": board(str(path))},
                                      {"label": "B", "children": [{"type": "text", "text": "Hi"}]}]}]
    stored = plugin_store.load(stored_id(tools.show_blocks({"blocks": tabs})), root=home.root)
    assert sp.is_ref(stored[0]["tabs"][0]["children"][0]["images"][0]["url"])


def test_a_path_no_tool_returned_is_refused_without_saying_the_path(home):
    path = saved_picture(home, "invented.png")  # a real file in the cache, but image_generate never returned it
    reply = tools.show_blocks({"blocks": board(str(path))})
    assert reply.startswith("Not drawn")
    assert str(path) not in reply and "invented" not in reply and str(home.base) not in reply
    assert list(p.name for p in home.root.iterdir() if p.suffix == ".json") == []


def test_a_path_outside_the_cache_is_refused_even_if_a_tool_returned_it(home, tmp_path):
    outside = tmp_path / "outside" / "secret.png"
    outside.parent.mkdir()
    outside.write_bytes(PNG)
    tool_photos.note_tool_photos(tool_name="image_generate", result=generated(outside))
    reply = tools.show_blocks({"blocks": board(str(outside))})
    assert reply.startswith("Not drawn") and "secret" not in reply and str(tmp_path) not in reply


def test_a_noted_picture_swapped_for_a_link_before_the_board_is_made_is_refused(home, tmp_path):
    path = saved_picture(home)
    tool_photos.note_tool_photos(tool_name="image_generate", result=generated(path))
    outside = tmp_path / "secret.png"
    outside.write_bytes(PNG)
    path.unlink()
    path.symlink_to(outside)
    reply = tools.show_blocks({"blocks": board(str(path))})
    assert reply.startswith("Not drawn") and "secret" not in reply and str(tmp_path) not in reply


def test_a_made_up_id_is_refused(home):
    reply = tools.show_blocks({"blocks": board("saved-image:" + "e" * 32)})
    assert reply.startswith("Not drawn") and "e" * 32 not in reply


def test_an_id_from_the_list_is_accepted_when_the_model_hands_it_back(home):
    ref = sp.remember(str(saved_picture(home)), home.root)
    stored = plugin_store.load(stored_id(tools.show_blocks({"blocks": board(ref)})), root=home.root)
    assert stored[0]["images"][0]["url"] == ref


def test_a_board_brought_in_by_include_keeps_its_picture_only_while_the_picture_is_good(home):
    path = saved_picture(home)
    tool_photos.note_tool_photos(tool_name="image_generate", result=generated(path))
    first = stored_id(tools.show_blocks({"blocks": board(str(path))}))
    include = [{"type": "include", "id": first}]
    assert "Drawn." in tools.show_blocks({"blocks": include})
    path.unlink()
    assert tools.show_blocks({"blocks": include}).startswith("Not drawn")


def test_with_the_setting_off_a_path_is_refused_as_on_dev_and_nothing_is_read(home, monkeypatch):
    path = saved_picture(home)
    tool_photos.note_tool_photos(tool_name="image_generate", result=generated(path))
    ref = sp.ref_for(str(path), home.root)
    sp.configure(lambda key, default=None: False)
    monkeypatch.setattr(sp, "cache_dir", lambda: (_ for _ in ()).throw(AssertionError("must not be asked")))
    for url in (str(path), ref):
        reply = tools.show_blocks({"blocks": board(url)})
        assert reply.startswith("Not drawn"), url
    assert not [p for p in home.root.iterdir() if p.suffix == ".json"]


def test_the_error_for_a_path_in_an_unsupported_block_does_not_echo_it(home):
    path = saved_picture(home)
    tool_photos.note_tool_photos(tool_name="image_generate", result=generated(path))
    reply = tools.show_blocks({"blocks": [{"type": "image", "url": str(path)}]})
    assert reply.startswith("Not drawn") and str(path) not in reply and "private-name" not in reply


# --- the board's other doors: its check, its text, its prompt --------------------------------------------------

def test_a_stored_id_passes_the_board_check_and_a_bare_path_does_not(home):
    ref = "saved-image:" + "f" * 32
    assert check.check_blocks(board(ref)) == []
    assert check.check_blocks(board(str(home.cache / "x.png")))


def test_the_text_version_says_generated_image_and_never_the_id_or_a_path(home):
    ref = "saved-image:" + "f" * 32
    text = images.text_images(board(ref)[0])
    assert "Sunset" in text and "generated image" in text.lower()
    assert ref not in text and "saved-image" not in text and "/" not in text.replace("(generated image)", "")


def test_the_text_version_keeps_a_saved_pictures_info_details_and_never_the_id_or_path(home):
    ref = "saved-image:" + "f" * 32
    photo_info = [{"type": "text", "text": "Made in chat."}, {"type": "list", "items": [{"title": "Two suns"}]}]
    saved = images.text_images(board(ref, info=photo_info)[0])
    web = images.text_images(board(HTTPS, info=photo_info)[0])
    assert "Sunset (generated image)" in saved
    assert "Made in chat." in saved and "Two suns" in saved, "a saved picture keeps its details as a web photo does"
    assert saved.endswith(web.splitlines()[-1]) or "Made in chat." in web
    assert ref not in saved and "saved-image" not in saved and str(home.base) not in saved
    assert "f" * 32 not in saved


# --- a board nested very deep: refused as nested too deep before anything is copied --------------------------------

def deep_board(depth=300):
    block = {"type": "text", "text": "bottom"}
    for _ in range(depth):
        block = {"type": "row", "children": [block]}
    return [block]


def test_a_board_nested_300_deep_with_the_setting_on_is_refused_before_any_copy(home, monkeypatch):
    path = saved_picture(home)
    tool_photos.note_tool_photos(tool_name="image_generate", result=generated(path))
    copied = []
    monkeypatch.setattr(sp, "deepcopy", lambda blocks: copied.append(1) or blocks)
    reply = tools.show_blocks({"blocks": deep_board(300)})
    assert reply.startswith("Not drawn") and "nested too deep (max 8)" in reply
    assert copied == [], "nothing may be copied before the nesting refusal"
    assert not [p for p in home.root.iterdir() if p.suffix == ".json"]


def test_localize_refuses_a_board_nested_300_deep_before_any_copy(home, monkeypatch):
    saved_picture(home)  # a board deep enough to run out of stack in the copy
    copied = []
    monkeypatch.setattr(sp, "deepcopy", lambda blocks: copied.append(1) or blocks)
    blocks = deep_board(300)
    same, problems = sp.localize(blocks, home.root)
    assert same is blocks and len(problems) == 1 and "nested too deep" in problems[0]
    assert copied == []


def test_the_prompt_gains_one_short_line_only_while_the_setting_is_on(home):
    on = prompt_section.drawing_rule({"platform": "local"})
    sp.configure(lambda key, default=None: False)
    off = prompt_section.drawing_rule({"platform": "local"})
    assert off == prompt_section.DRAW, "off: exactly what dev says"
    assert on.startswith(off) and 0 < len(on) - len(off) <= 60
    assert len(on) <= prompt_section.MAX_CHARS
    assert prompt_section.drawing_rule({"platform": "telegram"}) == prompt_section.TEXT


# --- a page kept in the sidebar checks its pictures the way show_blocks does -------------------------------------

def test_a_page_kept_in_the_sidebar_may_hold_a_saved_picture(home):
    ref = sp.remember(str(saved_picture(home)), home.root)
    assert board_page.check_page(board(ref), "dashboard", home.root) == []


def test_a_page_refuses_a_made_up_or_no_longer_valid_id(home):
    path = saved_picture(home)
    ref = sp.remember(str(path), home.root)
    path.unlink()
    for url in ("saved-image:" + "e" * 32, ref, str(path)):
        assert board_page.check_page(board(url), "dashboard", home.root), url


def test_a_page_with_the_setting_off_refuses_a_saved_picture_as_before(home):
    ref = sp.remember(str(saved_picture(home)), home.root)
    sp.configure(lambda key, default=None: False)
    assert board_page.check_page(board(ref), "dashboard", home.root)


def test_keeping_a_chat_board_with_a_saved_picture_works(home):
    (home.base / "config.yaml").write_text("mcp_servers:\n  mocksecops:\n    command: x\n", encoding="utf-8")
    path = saved_picture(home)
    tool_photos.note_tool_photos(tool_name="image_generate", result=generated(path))
    chat_board = stored_id(tools.show_blocks({"blocks": board(str(path))}))
    out = board_page.apply({"action": "keep", "title": "Pictures", "servers": ["mocksecops"], "board_id": chat_board},
                           home=home.base)
    assert out.startswith("Kept"), out
    pages_on_disk = "".join(p.read_text(encoding="utf-8") for p in home.root.parent.rglob("*")
                            if p.is_file() and not p.name.startswith("saved-pictures"))
    assert str(path) not in pages_on_disk and str(home.base) not in pages_on_disk
