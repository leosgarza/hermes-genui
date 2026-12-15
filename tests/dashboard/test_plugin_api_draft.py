"""POST /blocks/{id}/draft: the open Desktop shows the pieces of a board while the model is still writing it.

Only a board that is `building` takes a draft, and every piece is checked with the same checker show_blocks uses. The
final show_blocks call remains the one real write (the first draft); these only grow what is on screen meanwhile.
"""

import importlib.util
import json

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from conftest import ROOT

CALLOUT = {"type": "callout", "tone": "info", "title": "T", "text": "x"}
KPIS = {"type": "kpis", "items": [{"label": "A", "value": 1}]}


@pytest.fixture
def client(tmp_path, monkeypatch):
    spec = importlib.util.spec_from_file_location("hb_plugin_api_draft", ROOT / "dashboard" / "plugin_api.py")
    api = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(api)
    monkeypatch.setattr(api.store, "default_root", lambda: tmp_path)
    monkeypatch.setattr(api.store, "profile_stores", lambda *a, **k: [])
    package_store = api._pkg_module("core.store")  # the package's own copy, which resolve_includes reads boards from
    monkeypatch.setattr(package_store, "default_root", lambda: tmp_path)
    monkeypatch.setattr(package_store, "profile_stores", lambda *a, **k: [])
    app = FastAPI()
    app.include_router(api.router)
    return TestClient(app), api


def stored(root, block_id):
    return json.loads((root / f"{block_id}.json").read_text())


def test_a_draft_fills_the_building_board_and_the_door_answers_it_as_building(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    response = http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT, KPIS]})
    assert response.status_code == 200 and response.json()["ok"] is True and response.json()["blocks"] == 2
    answer = http.get(f"/blocks/{block_id}").json()
    assert answer["blocks"] == [CALLOUT, KPIS]
    assert answer["stored"]["building"] is True
    assert "version" not in answer


def test_a_settled_board_refuses_a_draft_and_is_not_touched(client, tmp_path):
    http, api = client
    block_id = api.store.save([CALLOUT], root=tmp_path)
    response = http.post(f"/blocks/{block_id}/draft", json={"blocks": [KPIS]})
    assert response.status_code == 409
    assert api.store.load(block_id, tmp_path) == [CALLOUT]


def test_an_abandoned_board_refuses_a_draft(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    api.store.abandon(block_id, root=tmp_path)
    assert http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT]}).status_code == 409


def test_an_unknown_or_malformed_address_is_a_404(client):
    http, _ = client
    assert http.post("/blocks/0badc0de/draft", json={"blocks": [CALLOUT]}).status_code == 404
    assert http.post("/blocks/not-an-id/draft", json={"blocks": [CALLOUT]}).status_code == 404


def test_a_bad_body_is_a_400_and_writes_nothing(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    before = (tmp_path / f"{block_id}.json").read_text()
    for body in ({"blocks": "nope"}, {"blocks": []}, {"blocks": [1]}, {"nothing": True}, [CALLOUT]):
        assert http.post(f"/blocks/{block_id}/draft", json=body).status_code == 400, body
    assert http.post(f"/blocks/{block_id}/draft", content=b"{half").status_code == 400
    assert (tmp_path / f"{block_id}.json").read_text() == before


def test_a_piece_the_checker_refuses_stops_the_whole_draft(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    before = (tmp_path / f"{block_id}.json").read_text()
    response = http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT, {"type": "sundial"}]})
    assert response.status_code == 422 and response.json()["problems"]
    assert (tmp_path / f"{block_id}.json").read_text() == before


def test_a_photo_nobody_found_is_refused_as_the_final_call_would(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    photo = {"type": "images", "images": [{"url": "https://example.com/made-up.jpg", "alt": "x"}]}
    response = http.post(f"/blocks/{block_id}/draft", json={"blocks": [photo]})
    assert response.status_code == 422
    assert stored(tmp_path, block_id)["building"] is True and len(stored(tmp_path, block_id)["blocks"]) == 1


def test_a_board_over_the_limit_is_a_413_and_the_old_draft_stays(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    assert http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT]}).status_code == 200
    huge = {"type": "text", "text": "x" * (api.store.BOARD_LIMIT + 10)}
    assert http.post(f"/blocks/{block_id}/draft", json={"blocks": [huge]}).status_code == 413
    assert api.store.blocks_of(stored(tmp_path, block_id)) == [CALLOUT]


def test_the_settled_board_is_what_the_final_call_wrote(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT]})
    api.store.update(block_id, [CALLOUT, KPIS], root=tmp_path)
    answer = http.get(f"/blocks/{block_id}").json()
    assert answer["blocks"] == [CALLOUT, KPIS] and "building" not in answer["stored"] and "version" not in answer
    assert http.post(f"/blocks/{block_id}/draft", json={"blocks": [KPIS]}).status_code == 409


def test_a_widget_waits_for_the_final_call(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    widget = {"type": "widget", "html": "<b>x</b>"}
    response = http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT, widget]})
    assert response.status_code in (422, 400)
    assert len(stored(tmp_path, block_id)["blocks"]) == 1 and stored(tmp_path, block_id)["building"] is True


def test_an_include_is_drawn_as_the_final_call_would_draw_it(client, tmp_path):
    http, api = client
    other = api.store.save([KPIS], root=tmp_path)
    block_id = api.store.reserve(root=tmp_path)
    response = http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT, {"type": "include", "id": other}]})
    assert response.status_code == 200
    assert api.store.blocks_of(stored(tmp_path, block_id)) == [CALLOUT, KPIS]


def test_deleting_a_draft_restores_the_placeholder(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT, KPIS]})
    assert http.delete(f"/blocks/{block_id}/draft").status_code == 200
    answer = http.get(f"/blocks/{block_id}").json()
    assert answer["stored"]["building"] is True and answer["blocks"][0]["title"] == "Building your board…"


def test_deleting_a_draft_of_a_settled_or_unknown_board_touches_nothing(client, tmp_path):
    http, api = client
    block_id = api.store.save([CALLOUT], root=tmp_path)
    assert http.delete(f"/blocks/{block_id}/draft").status_code == 409
    assert api.store.load(block_id, tmp_path) == [CALLOUT]
    assert http.delete("/blocks/0badc0de/draft").status_code == 404


def test_a_draft_carries_the_boards_own_words_like_the_final_board(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    body = {"blocks": [CALLOUT], "settings": {"align": "center", "text_align": "right", "evil": "x"}}
    assert http.post(f"/blocks/{block_id}/draft", json=body).status_code == 200
    drawn = stored(tmp_path, block_id)
    assert drawn["align"] == "center" and drawn["text_align"] == "right"
    assert "evil" not in drawn  # a word show_blocks would not keep is not kept here either
    assert drawn["building"] is True


def test_a_post_from_a_call_already_taken_back_is_refused(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    assert http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT], "call_id": "c1"}).status_code == 200
    assert http.delete(f"/blocks/{block_id}/draft?call_id=c1").status_code == 200
    late = http.post(f"/blocks/{block_id}/draft", json={"blocks": [KPIS], "call_id": "c1"})
    assert late.status_code == 409
    assert stored(tmp_path, block_id)["blocks"][0]["title"] == "Building your board…"
    # a replacement call is not the one that was taken back
    assert http.post(f"/blocks/{block_id}/draft", json={"blocks": [KPIS], "call_id": "c2"}).status_code == 200


def test_a_stale_generation_is_refused(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    gen = http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT]}).json()["gen"]
    http.delete(f"/blocks/{block_id}/draft")  # the generation moves on
    assert http.post(f"/blocks/{block_id}/draft", json={"blocks": [KPIS], "gen": gen}).status_code == 409


# ---- the board's provenance and next-step words ride the draft (so the settle moves nothing) ----------------------

# Upstream boards carry no as_of/live words: a draft must drop them exactly like any other unsaid word.
META = {"as_of": " 2026-11-18T14:05:09Z ", "live": False, "align": "center"}
UPS = [{"label": "Plan day 2", "run": "Plan the second day"}, {"label": "Cheaper", "run": "Make it cheaper"}]


def test_words_show_blocks_would_not_keep_are_dropped(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    assert http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT], "settings": META}).status_code == 200
    envelope = stored(tmp_path, block_id)
    assert envelope["align"] == "center" and envelope["building"] is True
    assert "as_of" not in envelope and "live" not in envelope  # unsaid words are never invented by a draft


def test_follow_ups_are_kept_and_a_bad_one_is_dropped_whole(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT], "settings": {"follow_ups": UPS}})
    assert stored(tmp_path, block_id)["follow_ups"] == UPS
    bad = [*UPS, {"label": "Reset", "run": "/reset"}]  # a message Hermes would act on first: show_blocks refuses it
    http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT], "settings": {"follow_ups": bad}})
    assert "follow_ups" not in stored(tmp_path, block_id)
    too_many = [{"label": str(n), "run": "go"} for n in range(5)]
    http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT], "settings": {"follow_ups": too_many}})
    assert "follow_ups" not in stored(tmp_path, block_id)


def test_links_to_real_boards_are_kept_and_links_to_nothing_or_itself_are_dropped(client, tmp_path):
    http, api = client
    other = api.store.save([CALLOUT], root=tmp_path)
    block_id = api.store.reserve(root=tmp_path)
    http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT], "settings": {"links": [other.upper()]}})
    assert stored(tmp_path, block_id)["links"] == [{"id": other}]
    for bad in (["0badc0de"], [block_id], [other, other, other, other]):
        http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT], "settings": {"links": bad}})
        assert "links" not in stored(tmp_path, block_id), bad


def test_words_that_show_blocks_would_ignore_are_not_drafted(client, tmp_path):
    http, api = client
    block_id = api.store.reserve(root=tmp_path)
    settings = {"as_of": 5, "live": "yes", "links": "abcd1234", "follow_ups": "keep going", "bogus": 1}
    http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT], "settings": settings})
    assert set(stored(tmp_path, block_id)) == {"building", "reserved_at", "blocks"}


def test_the_draft_dresses_the_board_exactly_as_the_final_call_will(client, tmp_path):
    """Every word the draft carried is, byte for byte, what show_blocks then stores: nothing moves at the settle."""
    http, api = client
    package = api._pkg_module("tools.show_blocks")
    package_store = api._pkg_module("core.store")
    other = api.store.save([CALLOUT], root=tmp_path)
    block_id = api.store.reserve(root=tmp_path)
    words = {"align": "center", "text_align": "right", "links": [other], "follow_ups": UPS}
    http.post(f"/blocks/{block_id}/draft", json={"blocks": [CALLOUT, KPIS], "settings": words})
    live = stored(tmp_path, block_id)
    surface = api._pkg_module("core.surface")
    monkey = pytest.MonkeyPatch()
    try:
        monkey.setattr(surface, "can_draw", lambda *a, **k: True)
        package.show_blocks({"target": block_id, "blocks": [CALLOUT, KPIS], **words}, session_id="s")
    finally:
        monkey.undo()
    final = json.loads((tmp_path / f"{block_id}.json").read_text())
    assert package_store.is_building(final) is False
    for key in (*words, "blocks"):
        assert final[key] == live[key], key


def test_the_status_route_says_whether_the_helper_draws_boards(client, monkeypatch):
    http, api = client
    helper = api._pkg_module("core.tool_progress")
    monkeypatch.setattr(helper, "_setting", True)
    monkeypatch.setattr(helper, "_streaming", True)
    monkeypatch.setattr(helper, "_helper_enabled", lambda: True)
    assert http.get("/tool-progress/status").json() == {"active": True, "streaming": True}
    monkeypatch.setattr(helper, "_helper_enabled", lambda: False)  # helper off: active off, master switch still on
    assert http.get("/tool-progress/status").json() == {"active": False, "streaming": True}
    monkeypatch.setattr(helper, "_helper_enabled", lambda: True)
    monkeypatch.setattr(helper, "_setting", False)
    assert http.get("/tool-progress/status").json() == {"active": False, "streaming": True}
    monkeypatch.setattr(helper, "_setting", True)
    monkeypatch.setattr(helper, "_streaming", False)  # the master switch off beats a present helper
    assert http.get("/tool-progress/status").json() == {"active": False, "streaming": False}
