"""The door Desktop asks for a saved picture's file, and the board's other doors, which never carry the path."""

import importlib
import importlib.util
import json

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from conftest import ROOT, load_plugin_package

load_plugin_package()
tools = importlib.import_module("hermes_genui.tools.show_blocks")
plugin_store = importlib.import_module("hermes_genui.core.store")
sp = importlib.import_module("hermes_genui.core.saved_pictures")
tool_photos = importlib.import_module("hermes_genui.hooks.tool_photos")
phone_page = importlib.import_module("hermes_genui.core.phone_page")

PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 16
ON = {"plugins": {"entries": {"hermes-genui": {"settings": {"saved_pictures": True}}}}}


@pytest.fixture
def desk(tmp_path, monkeypatch):
    spec = importlib.util.spec_from_file_location("hb_plugin_api_saved", ROOT / "dashboard" / "plugin_api.py")
    api = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(api)
    base = tmp_path / "private-name"
    cache = base / "cache" / "generated" / "images"
    cache.mkdir(parents=True)
    root = base / "plugin-data" / "hermes-genui" / "blocks"
    root.mkdir(parents=True)
    for module in (plugin_store, api.store):
        monkeypatch.setattr(module, "default_root", lambda: root)
    for module in (sp, api.saved_pictures):
        monkeypatch.setattr(module, "cache_dir", lambda: cache)
    monkeypatch.setattr(api, "_hermes_config", lambda: ON)
    sp.configure(lambda key, default=None: True)
    app = FastAPI()
    app.include_router(api.router)
    yield type("Desk", (), {"http": TestClient(app), "api": api, "cache": cache, "root": root, "base": base})
    sp.configure(lambda key, default=None: default)


def make_board(desk):
    path = desk.cache / "sunset.png"
    path.write_bytes(PNG)
    tool_photos.note_tool_photos(tool_name="image_generate", result={"success": True, "image": str(path)})
    reply = tools.show_blocks({"blocks": [{"type": "images", "images": [{"url": str(path), "caption": "Sunset"}]}]})
    block_id = reply.strip().splitlines()[-1][len('::blocks{id="'):-2]
    tools.show_blocks({"blocks": [{"type": "images", "images": [{"url": str(path), "caption": "Again"}]}],
                       "target": block_id})
    return path, block_id


def ref_in(desk, block_id):
    return desk.http.get(f"/blocks/{block_id}").json()["blocks"][0]["images"][0]["url"]


def test_no_door_the_board_has_carries_the_path(desk):
    path, block_id = make_board(desk)
    answers = [desk.http.get(f"/blocks/{block_id}"), desk.http.get(f"/blocks/{block_id}?version=1"),
               desk.http.get(f"/blocks/{block_id}/markdown"), desk.http.get(f"/blocks/{block_id}/versions"),
               desk.http.get(f"/blocks/{block_id}/state")]
    for answer in answers:
        assert answer.status_code in (200, 404), answer.text
        for forbidden in (str(path), str(desk.base), "private-name", "sunset.png"):
            assert forbidden not in answer.text, forbidden
    assert "saved-image:" in answers[0].text and "generated image" in answers[2].text.lower()
    assert "saved-image:" not in answers[2].text, "the text version leaves the id out as well"


def test_the_standalone_page_and_the_phone_page_hold_the_id_only(desk, tmp_path):
    path, block_id = make_board(desk)
    page = desk.http.get(f"/blocks/{block_id}/page")
    assert page.status_code in (200, 503), page.text[:200]
    chat_folder = tmp_path / "chat"
    chat_folder.mkdir()
    written = phone_page.write_page(block_id, str(chat_folder), root=desk.root)
    pages = [page.text] + ([written.read_text(encoding="utf-8", errors="replace")] if written else [])
    for text in pages:
        for forbidden in (str(path), str(desk.base), "private-name", "sunset.png"):
            assert forbidden not in text, forbidden
    if page.status_code == 200:
        assert "saved-image:" in page.text


def test_desktop_asks_for_the_file_by_id_and_gets_the_real_path(desk):
    path, block_id = make_board(desk)
    ref = ref_in(desk, block_id)
    answer = desk.http.get(f"/saved-pictures/{ref.split(':', 1)[1]}")
    assert answer.status_code == 200
    assert answer.json() == {"path": str(path.resolve())}
    assert answer.headers["cache-control"] == "no-store"


def test_the_door_answers_the_same_nothing_for_every_kind_of_failure(desk, tmp_path):
    path, block_id = make_board(desk)
    key = ref_in(desk, block_id).split(":", 1)[1]
    nothing = (404, {"error": "not found"})

    def ask(name):
        answer = desk.http.get(f"/saved-pictures/{name}")
        return answer.status_code, answer.json()

    assert ask("0" * 32) == nothing and ask("nothex") == nothing and ask("A" * 32) == nothing
    path.unlink()
    assert ask(key) == nothing, "the file is gone"
    outside = tmp_path / "secret.png"
    outside.write_bytes(PNG)
    path.symlink_to(outside)
    assert ask(key) == nothing, "replaced by a link"


def test_the_door_is_shut_while_the_setting_is_off(desk, monkeypatch):
    _, block_id = make_board(desk)
    key = ref_in(desk, block_id).split(":", 1)[1]
    monkeypatch.setattr(desk.api, "_hermes_config", lambda: {})
    answer = desk.http.get(f"/saved-pictures/{key}")
    assert (answer.status_code, answer.json()) == (404, {"error": "not found"})


def test_an_id_from_another_profile_opens_nothing(desk, tmp_path, monkeypatch):
    _, block_id = make_board(desk)
    key = ref_in(desk, block_id).split(":", 1)[1]
    other_root = tmp_path / "other" / "blocks"
    other_root.mkdir(parents=True)
    other_cache = tmp_path / "other" / "cache"
    other_cache.mkdir()
    monkeypatch.setattr(desk.api.store, "default_root", lambda: other_root)
    monkeypatch.setattr(desk.api.saved_pictures, "cache_dir", lambda: other_cache)
    assert desk.http.get(f"/saved-pictures/{key}").status_code == 404


def test_the_stored_envelope_and_versions_files_hold_ids_only(desk):
    path, block_id = make_board(desk)
    files = {p.name: p.read_text(encoding="utf-8") for p in desk.root.iterdir() if p.is_file()}
    assert any("saved-image:" in text for name, text in files.items() if name.startswith(block_id))
    for name, text in files.items():
        if name.startswith("saved-pictures"):
            continue
        assert str(path) not in text and "private-name" not in text, name
    listed = [name for name in files if name.startswith("saved-pictures")]
    assert listed == ["saved-pictures.jsonl"], "the one place a path is kept"
    assert json.loads(files["saved-pictures.jsonl"].splitlines()[0])["path"] == str(path.resolve())
