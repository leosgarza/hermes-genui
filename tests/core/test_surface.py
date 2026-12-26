import importlib

import httpx
import pytest

from conftest import load_plugin_package

load_plugin_package()
surface = importlib.import_module("hermes_genui.core.surface")
tools = importlib.import_module("hermes_genui.tools.show_blocks")
markets = importlib.import_module("hermes_genui.tools.market_history")
photos = importlib.import_module("hermes_genui.tools.photos")
plugin_store = importlib.import_module("hermes_genui.core.store")


def env(**values):
    return lambda name: values.get(name, "")


@pytest.mark.parametrize(("values", "draws"), [
    ({"HERMES_SESSION_PLATFORM": "local"}, True),
    ({"HERMES_SESSION_SOURCE": "desktop"}, True),
    ({"HERMES_SESSION_PLATFORM": "telegram"}, False),
    ({"HERMES_SESSION_SOURCE": "cli"}, False),
    ({"HERMES_PLATFORM": "slack"}, False),
    ({}, True),  # unknown surface: keep drawing, as before
])
def test_can_draw(values, draws):
    assert surface.can_draw(env(**values)) is draws


@pytest.fixture
def text_surface(tmp_path, monkeypatch):
    monkeypatch.setattr(surface, "can_draw", lambda getenv=None, session_id="": False)
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    return tmp_path


def test_show_blocks_says_it_cant_draw_here_and_stores_nothing(text_surface):
    result = tools.show_blocks({"blocks": [{"type": "text", "text": "hi"}]})
    assert "can't draw blocks" in result and "::blocks" not in result
    assert list(text_surface.glob("*.json")) == []


def test_market_history_returns_only_the_summary(text_surface):
    closes = [24000.0, 24310.5]
    meta = {"symbol": "^NSEI", "shortName": "NIFTY 50", "currency": "INR", "exchangeTimezoneName": "Asia/Kolkata"}
    result = {"meta": meta, "timestamp": [1761955200, 1762041600], "indicators": {"quote": [{"close": closes}]}}
    payload = {"chart": {"result": [result]}}
    client = httpx.Client(transport=httpx.MockTransport(lambda r: httpx.Response(200, json=payload)))
    result = markets.history("NIFTY", "1mo", client=client)
    assert "NIFTY 50" in result and "::blocks" not in result and "Put this" not in result
    assert list(text_surface.glob("*.json")) == []


def test_find_photos_lists_links_without_a_board(text_surface, monkeypatch):
    monkeypatch.setattr(photos, "find", lambda query, **kw: [{"url": "https://a.example/x.jpg", "caption": "X",
                                                              "source": "a.example"}])
    result = photos.find_photos({"query": "Lisbon"})
    assert "https://a.example/x.jpg" in result and "::blocks" not in result
    assert list(text_surface.glob("*.json")) == []


def test_a_comparison_chart_hides_its_change_chip(tmp_path, monkeypatch):
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    board = markets._compare_board([
        {"name": "A", "sym": "A", "unit": "USD", "x": ["1", "2"], "y": [100.0, 110.0]},
        {"name": "B", "sym": "B", "unit": "USD", "x": ["1", "2"], "y": [50.0, 45.0]},
    ], "1mo")
    chart = next(b for b in board if b["type"] == "chart")
    assert chart["figure"] is False


def test_the_surface_noted_for_a_session_wins():
    surface.note_platform("s-cli", "cli")
    surface.note_platform("s-desk", "local")
    assert surface.can_draw(env(), session_id="s-cli") is False
    assert surface.can_draw(env(), session_id="s-desk") is True
    assert surface.can_draw(env(), session_id="s-unknown") is True


def test_the_nudge_hook_notes_the_surface():
    nudge = importlib.import_module("hermes_genui.hooks.visual_nudge")
    nudge.visual_nudge(user_message="hello", platform="telegram", session_id="s-tg")
    assert surface.can_draw(env(), session_id="s-tg") is False


def test_tools_use_the_session_they_run_in(tmp_path, monkeypatch):
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    surface.note_platform("s-cli2", "cli")
    result = tools.show_blocks({"blocks": [{"type": "text", "text": "hi"}]}, session_id="s-cli2")
    assert "can't draw blocks" in result
    assert list(tmp_path.glob("*.json")) == []


def test_the_session_list_stays_small():
    for i in range(surface.MAX_SESSIONS + 50):
        surface.note_platform(f"bulk-{i}", "cli")
    assert len(surface._seen) <= surface.MAX_SESSIONS


# --- the Hermes phone apps (#4): a Desktop-labelled session, a "mobile" client on the turn ---------------------------

IPHONE = {"kind": "mobile", "name": "hermes-mobile-ios", "version": "1.0.0"}  # as the iPhone app announced itself


@pytest.mark.parametrize(("client", "phone"), [
    (IPHONE, True),
    ({"kind": "Mobile", "name": "hermes-mobile-android"}, True),
    ({"kind": "desktop", "name": "hermes-desktop"}, False),
    # The web app is not in the text set: boards draw there, so its kind alone never makes a turn a
    # phone turn; the platform still decides (a webapp on Telegram stays text).
    ({"kind": "webapp", "name": "hermes-webapp"}, False),
    ({"name": "some-client"}, False),  # a client that names no kind leaves the decision to the platform, as before
    ({}, False),
    (None, False),
])
def test_phone_turn(client, phone):
    assert surface.phone_turn(lambda: client) is phone


def test_phone_turn_is_false_when_hermes_cant_say():
    def broken():
        raise RuntimeError("no turn")
    assert surface.phone_turn(broken) is False
    assert surface.phone_turn() is False  # outside Hermes: no turn client to read


def test_a_phone_turn_cant_draw_even_in_a_desktop_session():
    desktop = env(HERMES_SESSION_PLATFORM="desktop", HERMES_SESSION_SOURCE="gui")
    assert surface.can_draw(desktop, client=lambda: IPHONE) is False
    assert surface.can_draw(desktop, client=lambda: {"kind": "desktop"}) is True
    surface.note_platform("phone-session", "desktop")
    assert surface.can_draw(session_id="phone-session", client=lambda: IPHONE) is False
    assert surface.can_draw(session_id="phone-session", client=lambda: {}) is True


def test_a_webapp_turn_can_draw_like_a_desktop_client():
    desktop = env(HERMES_SESSION_PLATFORM="desktop", HERMES_SESSION_SOURCE="gui")
    assert surface.can_draw(desktop, client=lambda: {"kind": "webapp"}) is True
    assert surface.can_draw(desktop, client=lambda: {"kind": "mobile"}) is False
    assert surface.can_draw(desktop, client=lambda: {"kind": "desktop"}) is True


@pytest.mark.parametrize("platform", ["local", "desktop", "gui"])
def test_a_webapp_kind_follows_the_platform_like_any_client(platform):
    # Only the phone apps are the text set: a web app kind never makes a turn a phone turn. On a
    # drawing platform it draws; on a platform that can't draw (gui here), the platform decides.
    def webapp():
        return {"kind": "webapp", "name": "hermes-webapp"}

    assert surface.phone_turn(webapp) is False
    draws = platform in ("local", "desktop")
    assert surface.can_draw(env(HERMES_SESSION_PLATFORM=platform, HERMES_SESSION_SOURCE="gui"), client=webapp) is draws


def test_a_webapp_turn_saves_a_board_instead_of_a_text_refusal(tmp_path, monkeypatch):
    # Boards draw in the Webapp, so a drawing turn there stores the board and answers with its tag
    # (no refusal, policy or otherwise, and the board is really there to draw).
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    surface.note_platform("s-web-draw", "local")
    monkeypatch.setattr(surface, "_turn_client", lambda: {"kind": "webapp"})
    result = tools.show_blocks({"blocks": [{"type": "text", "text": "hi"}]}, session_id="s-web-draw")
    assert "::blocks{" in result and "can't draw blocks" not in result and "by policy" not in result
    assert list(tmp_path.glob("*.json"))


def test_a_webapp_on_a_text_platform_still_cant_draw(tmp_path, monkeypatch):
    # The platform still decides: a webapp kind on a session that can't draw (Telegram) is refused
    # with the plain can't-draw wording, never the (gone) policy wording.
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    monkeypatch.setattr(surface, "_turn_client", lambda: {"kind": "webapp"})
    surface.note_platform("s-web-tg", "telegram")
    result = tools.show_blocks({"blocks": [{"type": "text", "text": "hi"}]}, session_id="s-web-tg")
    assert "can't draw blocks" in result and "by policy" not in result and "::blocks" not in result
    assert list(tmp_path.glob("*.json")) == []


def test_desktop_classification_ignores_phone_like_fields():
    client = {"kind": "desktop", "name": "hermes-desktop", "device": "phone", "width": 390, "browser": "safari"}
    assert surface.phone_turn(lambda: client) is False
    assert surface.can_draw(env(HERMES_SESSION_PLATFORM="desktop", HERMES_SESSION_SOURCE="gui"),
                           client=lambda: client) is True


def test_a_getter_failure_falls_back_to_the_platform():
    def broken():
        raise RuntimeError("no turn client")
    desktop = env(HERMES_SESSION_PLATFORM="desktop")
    telegram = env(HERMES_SESSION_PLATFORM="telegram")
    # No usable client is not a phone: the platform decides, as before a client ever reported.
    assert surface.can_draw(desktop, client=broken) is True
    assert surface.can_draw(telegram, client=broken) is False
    assert surface.phone_turn(broken) is False


def test_no_client_keeps_the_platform():
    assert surface.can_draw(env(HERMES_SESSION_PLATFORM="desktop"), client=lambda: {}) is True
    assert surface.can_draw(env(HERMES_SESSION_PLATFORM="telegram"), client=lambda: {}) is False


def test_a_mobile_turn_makes_show_blocks_say_it_cant_draw(tmp_path, monkeypatch):
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    monkeypatch.setattr(surface, "_turn_client", lambda: IPHONE)
    result = tools.show_blocks({"blocks": [{"type": "text", "text": "hi"}]}, session_id="s-phone")
    assert "can't draw blocks" in result and "by policy" not in result and "::blocks" not in result
    assert list(tmp_path.glob("*.json")) == []
