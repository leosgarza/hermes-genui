"""Boards that build up live: the per-turn reminder reserves the board's address and the turn's end settles it.

Everything here is switched on only when the generic tool-progress plugin is there (or the plugin's `tool_progress`
setting says so). Without it the reminder, the store and the reply are exactly what they were.
"""

import importlib
import json
import re

import pytest

from conftest import load_plugin_package

load_plugin_package()
nudge = importlib.import_module("hermes_genui.hooks.visual_nudge")
text_fallback = importlib.import_module("hermes_genui.hooks.text_fallback")
show_blocks = importlib.import_module("hermes_genui.tools.show_blocks")
store = importlib.import_module("hermes_genui.core.store")
tool_progress = importlib.import_module("hermes_genui.core.tool_progress")
reserved = importlib.import_module("hermes_genui.core.reserved")
prompt = importlib.import_module("hermes_genui.hooks.prompt_section")
surface = importlib.import_module("hermes_genui.core.surface")

TEXT = {"type": "text", "text": "hi"}
ADDRESS = re.compile(r"Your board address for this reply is ([0-9a-f]{8})")


@pytest.fixture(autouse=True)
def isolated(tmp_path, monkeypatch):
    monkeypatch.setattr(store, "default_root", lambda: tmp_path)
    monkeypatch.setattr(store, "profile_stores", lambda *a, **k: [])
    monkeypatch.setattr(surface, "can_draw", lambda *a, **k: True)
    monkeypatch.setattr(tool_progress, "_setting", "auto")
    monkeypatch.setattr(tool_progress, "_streaming", True)
    monkeypatch.setattr(tool_progress, "present", lambda home=None: False)
    monkeypatch.setattr(tool_progress, "_helper_enabled", lambda: True)
    reserved._held.clear()
    return tmp_path


def on(monkeypatch):
    monkeypatch.setattr(tool_progress, "_setting", True)


def boards(root):
    return sorted(p for p in root.glob("*.json") if not p.name.endswith((".versions.json", ".state.json")))


def ask(text="make me a budget dashboard", session="s1"):
    return nudge.visual_nudge(user_message=text, platform="local", session_id=session)


# ---- reserve -----------------------------------------------------------------------------------------------------

def test_a_visual_turn_reserves_an_address_and_tells_the_model(isolated, monkeypatch):
    on(monkeypatch)
    text = ask()
    found = ADDRESS.search(text)
    assert found, text
    address = found.group(1)
    assert f'::blocks{{id="{address}"}}' in text and f'target "{address}"' in text
    assert store.is_building(json.loads((isolated / f"{address}.json").read_text()))


def test_the_reminder_asks_for_the_tag_first_and_again_in_the_final_reply(monkeypatch):
    on(monkeypatch)
    text = ask()
    assert "start that same message with" in text and "repeat the tag in your final reply" in text
    assert text.startswith(nudge.MENU_REMINDER[:-1]) or text.startswith(nudge.REMINDER[:-1])


def test_the_new_line_is_short(monkeypatch):
    on(monkeypatch)
    plain = nudge.MENU_REMINDER if nudge.GUIDE == "menu" else nudge.REMINDER
    assert len(ask()) - len(plain) <= 330


def test_a_non_visual_turn_reserves_nothing(isolated, monkeypatch):
    on(monkeypatch)
    assert ask("what's the capital of Peru?") is None
    assert boards(isolated) == []


def test_other_surfaces_and_the_other_reminders_reserve_nothing(isolated, monkeypatch):
    on(monkeypatch)
    assert nudge.visual_nudge("make me a dashboard", "telegram", session_id="s1") is None
    assert ask("put NVDA on my Today page") == nudge.KEEP_REMINDER
    assert ask("be my assistant and watch my inbox") == nudge.ASSISTANT_REMINDER
    assert boards(isolated) == []


def test_without_the_tool_progress_plugin_nothing_changes(isolated):
    plain = nudge.MENU_REMINDER if nudge.GUIDE == "menu" else nudge.REMINDER
    assert ask() == plain
    assert boards(isolated) == []


def test_on_a_route_without_a_feed_the_reserved_board_still_draws_once_at_the_end(isolated, monkeypatch):
    """Safe by construction (round 3): whether the board grows live depends only on pieces actually
    arriving, never on a guessed capability. With the helper up but this route feeding nothing, the turn
    still reserves (the reminder always repeats the final tag), no draft ever lands, and the final call
    draws the one board — no orphan placeholder, no second board."""
    on(monkeypatch)
    address = ADDRESS.search(ask()).group(1)
    assert store.is_building(json.loads((isolated / f"{address}.json").read_text()))
    out = show_blocks.show_blocks({"target": address, "blocks": [TEXT]}, session_id="s1")
    assert address in out
    reply = text_fallback.text_only(f"Done.\n\n::blocks{{id=\"{address}\"}}", "local", session_id="s1")
    assert reply is None or reply.count(f'id="{address}"') == 1
    assert [b.stem for b in boards(isolated)] == [address]
    assert json.loads((isolated / f"{address}.json").read_text()) == {"blocks": [TEXT]}


def test_a_disabled_helper_reserves_nothing_and_leaves_the_prompt_untouched(isolated, monkeypatch):
    """Helper installed but switched OFF right now (its live enabled() is False): the plain reminder,
    byte-identical to no-helper, no reservation, no board file."""
    on(monkeypatch)
    monkeypatch.setattr(tool_progress, "_helper_enabled", lambda: False)
    plain = nudge.MENU_REMINDER if nudge.GUIDE == "menu" else nudge.REMINDER
    assert ask() == plain
    assert boards(isolated) == []


def test_an_off_master_switch_reserves_nothing_even_with_the_helper_on(isolated, monkeypatch):
    """The plugin's own `streaming_boards: false`: the plain reminder and no board file, helper on."""
    on(monkeypatch)
    monkeypatch.setattr(tool_progress, "_streaming", False)
    assert tool_progress.active("s1") is False
    assert ask(session="s2") in (nudge.REMINDER, nudge.MENU_REMINDER)
    assert boards(isolated) == []


def test_the_setting_off_beats_a_present_plugin(isolated, monkeypatch):
    monkeypatch.setattr(tool_progress, "present", lambda home=None: True)
    monkeypatch.setattr(tool_progress, "_setting", False)
    assert ask() in (nudge.REMINDER, nudge.MENU_REMINDER)
    assert boards(isolated) == []


def test_auto_follows_the_plugin_being_present(isolated, monkeypatch):
    monkeypatch.setattr(tool_progress, "present", lambda home=None: True)
    assert ADDRESS.search(ask())
    assert len(boards(isolated)) == 1


def test_a_store_that_cannot_reserve_falls_back_to_the_plain_reminder(monkeypatch):
    on(monkeypatch)

    def broken(*a, **k):
        raise OSError("disk")

    monkeypatch.setattr(store, "reserve", broken)
    assert ask() in (nudge.REMINDER, nudge.MENU_REMINDER)


def test_the_prompt_section_is_untouched_and_within_its_budget():
    text = prompt.drawing_rule({"platform": "local"})
    assert len(text) <= prompt.MAX_CHARS
    assert "reserve" not in text.lower() and "building" not in text.lower()


# ---- cleanup -----------------------------------------------------------------------------------------------------

def test_the_turn_ending_unfilled_hides_the_reserved_board(isolated, monkeypatch):
    on(monkeypatch)
    address = ADDRESS.search(ask()).group(1)
    text_fallback.text_only("Here is your answer.", "local", session_id="s1")
    assert json.loads((isolated / f"{address}.json").read_text()) == {"abandoned": True, "blocks": []}


def test_a_filled_board_survives_the_end_of_the_turn(isolated, monkeypatch):
    on(monkeypatch)
    address = ADDRESS.search(ask()).group(1)
    show_blocks.show_blocks({"target": address, "blocks": [TEXT]}, session_id="s1")
    text_fallback.text_only(f'Done.\n\n::blocks{{id="{address}"}}', "local", session_id="s1")
    assert store.blocks_of(json.loads((isolated / f"{address}.json").read_text())) == [TEXT]


def test_a_new_message_gives_up_the_last_turns_unfilled_reservation(isolated, monkeypatch):
    on(monkeypatch)  # an interrupted turn never reaches the end-of-turn hook
    first = ADDRESS.search(ask(session="s1")).group(1)
    second = ADDRESS.search(ask("now a chart of sales", session="s1")).group(1)
    assert first != second
    assert json.loads((isolated / f"{first}.json").read_text())["abandoned"] is True
    assert store.is_building(json.loads((isolated / f"{second}.json").read_text()))


def test_another_sessions_reservation_is_left_alone(isolated, monkeypatch):
    on(monkeypatch)
    one = ADDRESS.search(ask(session="s1")).group(1)
    ask("compare two stocks", session="s2")
    text_fallback.text_only("done", "local", session_id="s2")
    assert store.is_building(json.loads((isolated / f"{one}.json").read_text()))


def test_settling_never_breaks_a_reply(monkeypatch):
    def broken(*a, **k):
        raise OSError("gone")

    monkeypatch.setattr(store, "abandon", broken)
    on(monkeypatch)
    ask()
    assert text_fallback.text_only("plain", "local", session_id="s1") is None


# ---- the first fill -----------------------------------------------------------------------------------------------

def test_filling_the_reserved_board_is_a_first_draft_with_the_ordinary_answer(isolated, monkeypatch):
    on(monkeypatch)
    address = ADDRESS.search(ask()).group(1)
    out = show_blocks.show_blocks({"target": address, "blocks": [TEXT]}, session_id="s1")
    assert address in out and "Drawn." in out
    assert "Updated" not in out and "vNone" not in out
    assert json.loads((isolated / f"{address}.json").read_text()) == {"blocks": [TEXT]}


def test_a_lost_final_tag_is_still_put_back_for_a_filled_reservation(isolated, monkeypatch):
    on(monkeypatch)
    address = ADDRESS.search(ask()).group(1)
    show_blocks.show_blocks({"target": address, "blocks": [TEXT]}, session_id="s1")
    reply = text_fallback.text_only("Here is your plan.", "local", session_id="s1")
    assert reply and f'::blocks{{id="{address}"}}' in reply


def test_a_second_write_to_the_filled_board_is_a_real_update(isolated, monkeypatch):
    on(monkeypatch)
    address = ADDRESS.search(ask()).group(1)
    show_blocks.show_blocks({"target": address, "blocks": [TEXT]}, session_id="s1")
    out = show_blocks.show_blocks({"target": address, "blocks": [TEXT, TEXT]}, session_id="s1")
    assert "Updated the same live board" in out and "to v2" in out
