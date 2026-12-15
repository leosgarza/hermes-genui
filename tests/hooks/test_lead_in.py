"""The board's tag, written by the tool-progress helper at the start of the reply (the "lead-in").

A model almost never writes the tag before its board call (0 of 15 real turns), so the helper does it: GenUI registers
one line per tool, `register_lead_in("show_blocks", fn, regex=...)`, and `fn(session_id)` hands out the tag of the board
reserved for that session's turn. Nothing here runs unless the helper is there: no helper, no registration, the same
reminder and the same reply as before.
"""

import importlib
import json
import re
import sys
import time
import types

import pytest

from conftest import load_plugin_package

load_plugin_package()
nudge = importlib.import_module("hermes_genui.hooks.visual_nudge")
text_fallback = importlib.import_module("hermes_genui.hooks.text_fallback")
show_blocks = importlib.import_module("hermes_genui.tools.show_blocks")
store = importlib.import_module("hermes_genui.core.store")
tool_progress = importlib.import_module("hermes_genui.core.tool_progress")
reserved = importlib.import_module("hermes_genui.core.reserved")
surface = importlib.import_module("hermes_genui.core.surface")

TEXT = {"type": "text", "text": "hi"}
ADDRESS = re.compile(r"Your board address for this reply is ([0-9a-f]{8})")
# the exact pattern the helper's card names; the helper checks the line against it in full
CARD_REGEX = r'^\n?::blocks\{id="[0-9a-f]{8}"\}\n$'


@pytest.fixture(autouse=True)
def isolated(tmp_path, monkeypatch):
    monkeypatch.setattr(store, "default_root", lambda: tmp_path)
    monkeypatch.setattr(store, "profile_stores", lambda *a, **k: [])
    monkeypatch.setattr(surface, "can_draw", lambda *a, **k: True)
    monkeypatch.setattr(tool_progress, "_setting", True)
    monkeypatch.setattr(tool_progress, "_streaming", True)
    monkeypatch.setattr(tool_progress, "_helper_enabled", lambda: True)
    monkeypatch.setattr(tool_progress, "_registered", False)
    monkeypatch.setattr(tool_progress, "_starter", None)
    monkeypatch.delitem(sys.modules, tool_progress.HUB_MODULE, raising=False)
    reserved._held.clear()
    reserved._claimed.clear()
    yield tmp_path
    sys.modules.pop(tool_progress.HUB_MODULE, None)  # a stand-in hub must not outlive its test: turns now look for it


def ask(text="make me a budget dashboard", session="s1"):
    return nudge.visual_nudge(user_message=text, platform="local", session_id=session)


def address_of(reminder):
    return ADDRESS.search(reminder).group(1)


class Hub:
    """A stand-in for the helper's hub object (the same call shape as the real one)."""

    def __init__(self):
        self.calls = []

    def register_lead_in(self, tool, fn, regex=None, pattern=None):
        self.calls.append((tool, fn, regex))
        return lambda: None


def install_hub(hub):
    module = types.ModuleType(tool_progress.HUB_MODULE)
    module.register_lead_in = hub.register_lead_in
    sys.modules[tool_progress.HUB_MODULE] = module
    return module


# ---- the line --------------------------------------------------------------------------------------------------

def test_the_line_is_the_reserved_boards_tag_and_matches_the_regex_in_full():
    address = address_of(ask())
    line = reserved.lead_in_line("s1")
    assert line == f'\n::blocks{{id="{address}"}}\n'
    assert re.fullmatch(CARD_REGEX, line) and re.fullmatch(tool_progress.LEAD_IN_REGEX, line)
    assert len(line) <= 200


def test_the_line_is_handed_out_once_per_reservation():
    ask()
    assert reserved.lead_in_line("s1")
    assert reserved.lead_in_line("s1") is None


def test_a_new_turn_gets_a_new_line():
    first = address_of(ask(session="s1"))
    assert first in reserved.lead_in_line("s1")
    second = address_of(ask("now a chart of sales", session="s1"))
    assert second != first and second in reserved.lead_in_line("s1")


def test_a_turn_that_reserved_nothing_gets_no_line():
    assert ask("what's the capital of Peru?") is None
    assert reserved.lead_in_line("s1") is None


def test_an_unknown_blank_or_odd_session_gets_no_line():
    ask()
    for session in ("other", "", None, 7, object()):
        assert reserved.lead_in_line(session) is None


def test_one_sessions_line_is_never_another_sessions(isolated):
    one = address_of(ask(session="s1"))
    two = address_of(ask("compare two stocks", session="s2"))
    assert one in reserved.lead_in_line("s1") and two in reserved.lead_in_line("s2")


def test_no_line_once_the_board_is_filled_or_given_up(isolated):
    address = address_of(ask(session="s1"))
    show_blocks.show_blocks({"target": address, "blocks": [TEXT]}, session_id="s1")
    assert reserved.lead_in_line("s1") is None
    address = address_of(ask("now a chart of sales", session="s2"))
    store.abandon(address)
    assert reserved.lead_in_line("s2") is None


def test_a_failing_store_never_breaks_the_stream(monkeypatch):
    ask()

    def broken(*a, **k):
        raise OSError("disk")

    monkeypatch.setattr(store, "load", broken)
    assert reserved.lead_in_line("s1") is None
    assert reserved.claimed_for("s1") is None


# ---- registering it with the helper ---------------------------------------------------------------------------

def test_the_line_is_registered_with_the_exact_call_the_card_names():
    hub = Hub()
    install_hub(hub)
    tool_progress.start_lead_in()
    assert tool_progress.lead_in_registered() is True
    ((tool, fn, regex),) = hub.calls
    assert tool == "show_blocks" and fn is reserved.lead_in_line and regex == CARD_REGEX


def test_no_helper_means_nothing_is_registered_and_nothing_raises():
    tool_progress.start_lead_in(wait_s=0.0)
    assert tool_progress.lead_in_registered() is False


def test_an_older_helper_without_lead_in_is_left_alone():
    sys.modules[tool_progress.HUB_MODULE] = types.ModuleType(tool_progress.HUB_MODULE)
    tool_progress.start_lead_in(wait_s=0.0)
    assert tool_progress.lead_in_registered() is False


def test_a_helper_that_refuses_the_line_leaves_boards_drawing_as_before():
    class Refusing:
        def register_lead_in(self, *a, **k):
            raise ValueError("no")

    install_hub(Refusing())
    tool_progress.start_lead_in(wait_s=0.0)
    assert tool_progress.lead_in_registered() is False


def test_a_helper_that_loads_later_is_found(monkeypatch):
    hub = Hub()
    tool_progress.start_lead_in(wait_s=5.0, pause_s=0.01)
    assert tool_progress.lead_in_registered() is False
    install_hub(hub)
    deadline = time.monotonic() + 3
    while not tool_progress.lead_in_registered() and time.monotonic() < deadline:
        time.sleep(0.01)
    assert tool_progress.lead_in_registered() is True and len(hub.calls) == 1


def test_a_helper_that_appears_ten_minutes_after_load_is_registered_on_the_next_board_turn(monkeypatch):
    """Hermes finds provider plugins at the first chat, so the hub can arrive long after the fast look has ended."""
    clock = [1000.0]
    monkeypatch.setattr(tool_progress.time, "monotonic", lambda: clock[0])
    monkeypatch.setattr(tool_progress, "_SLOW_PAUSE_S", 3600.0)  # the background look sleeps: only the turn can register
    tool_progress.start_lead_in(wait_s=120.0, pause_s=0.01)
    assert ask().count("start that same message with") == 1  # turn 1: no helper yet, the old ask
    clock[0] += 600.0  # ten minutes pass; the helper's provider loads
    hub = Hub()
    install_hub(hub)
    text = ask(session="s2")  # the next board turn
    assert tool_progress.lead_in_registered() is True and len(hub.calls) == 1
    assert "do not write it before the call" in text and "start that same message with" not in text
    ask(session="s3")
    assert len(hub.calls) == 1  # exactly one registration


def test_the_slow_background_look_has_no_end(monkeypatch):
    monkeypatch.setattr(tool_progress, "_SLOW_PAUSE_S", 0.01)
    tool_progress.start_lead_in(wait_s=0.0, pause_s=0.01)
    time.sleep(0.2)  # well past the fast phase
    hub = Hub()
    install_hub(hub)
    deadline = time.monotonic() + 3
    while not tool_progress.lead_in_registered() and time.monotonic() < deadline:
        time.sleep(0.01)
    assert tool_progress.lead_in_registered() is True and len(hub.calls) == 1


def test_a_turn_and_the_background_look_racing_register_once(monkeypatch):
    import threading

    hub = Hub()
    install_hub(hub)
    threads = [threading.Thread(target=tool_progress.ensure_registered) for _ in range(16)]
    [t.start() for t in threads]
    [t.join() for t in threads]
    assert len(hub.calls) == 1


def test_a_board_turn_without_the_helper_changes_nothing():
    first = ask()
    second = ask(session="s2")
    assert tool_progress.lead_in_registered() is False
    assert "start that same message with" in first and "start that same message with" in second


def test_a_plugin_that_does_not_reserve_boards_does_not_register_on_a_turn(monkeypatch):
    monkeypatch.setattr(tool_progress, "_setting", False)
    hub = Hub()
    install_hub(hub)
    ask()
    assert hub.calls == [] and tool_progress.ensure_registered() is False


def test_it_is_registered_only_once():
    hub = Hub()
    install_hub(hub)
    tool_progress.start_lead_in()
    tool_progress.start_lead_in()
    assert len(hub.calls) == 1


def test_a_plugin_that_does_not_reserve_boards_registers_nothing(monkeypatch):
    monkeypatch.setattr(tool_progress, "_setting", False)
    hub = Hub()
    install_hub(hub)
    tool_progress.start_lead_in()
    assert hub.calls == [] and tool_progress.lead_in_registered() is False


def test_the_plugins_register_starts_the_lead_in(monkeypatch):
    package = sys.modules["hermes_genui"]
    seen = []
    monkeypatch.setattr(package.tool_progress, "start_lead_in", lambda *a, **k: seen.append(1))
    ctx = types.SimpleNamespace(
        get_config=None, register_tool=lambda **k: None, register_hook=lambda *a, **k: None,
        register_system_prompt_section=lambda *a, **k: None, register_skill=lambda *a, **k: None,
        dispatch_tool=lambda *a, **k: None, register_command=lambda *a, **k: None,
    )
    try:
        package.register(ctx)
    except Exception:  # noqa: BLE001 - this ctx is a stub; only the start of the lead-in matters here
        pass
    assert seen == [1]


def test_with_streaming_boards_off_everything_streaming_is_off_even_with_the_helper_installed(monkeypatch):
    """`streaming_boards: false` is the master switch its label promises: no host argument streaming, no
    reservation, no lead-in registration — the original board display, with the helper installed."""
    package = sys.modules["hermes_genui"]
    registered = {}
    settings = {"streaming_boards": False, "tool_progress": True}
    ctx = types.SimpleNamespace(
        get_config=lambda key, default=None: settings.get(key, default),
        register_tool=lambda **k: registered.__setitem__(k["name"], k),
        register_hook=lambda *a, **k: None, register_system_prompt_section=lambda *a, **k: None,
        register_skill=lambda *a, **k: None, dispatch_tool=lambda *a, **k: None, register_command=lambda *a, **k: None,
    )
    try:
        package.register(ctx)
    except Exception:  # noqa: BLE001 - this ctx is a stub; only the tool registration matters here
        pass
    assert "show_blocks" in registered and "stream_arguments" not in registered["show_blocks"]
    assert tool_progress.streaming_enabled() is False
    hub = Hub()
    install_hub(hub)  # the helper's provider loads at the first chat, after startup: still nothing registers
    tool_progress.start_lead_in()
    assert tool_progress.lead_in_registered() is False and hub.calls == []
    text = ask()
    plain = nudge.MENU_REMINDER if nudge.GUIDE == "menu" else nudge.REMINDER
    assert text == plain and "board address" not in text
    assert reserved.lead_in_line("s1") is None


def test_on_a_route_without_a_feed_the_board_still_draws_from_the_repeated_final_tag(isolated):
    """Safe by construction (round 3): reservation never depends on guessing whether this turn's route
    will feed. The reminder always tells the model to repeat the tag in its final reply, so on an
    untappable/unsupported route no piece arrives, nothing is drawn early, and the ONE board still draws
    from that final tag — with no orphan placeholder left behind."""
    hub = Hub()
    install_hub(hub)
    tool_progress.start_lead_in()
    assert tool_progress.lead_in_registered() is True
    text = ask()
    address = address_of(text)
    assert "do not write it before the call" in text and "repeat the tag in your final reply" in text
    # No live feed: the helper never writes the early tag, and no model piece arrives. The model still
    # calls show_blocks with the reserved target and repeats the tag at the end: exactly one board.
    out = show_blocks.show_blocks({"target": address, "blocks": [TEXT]}, session_id="s1")
    assert address in out
    reply = text_fallback.text_only(f"Here you go.\n\n::blocks{{id=\"{address}\"}}", "local", session_id="s1")
    assert reply is None or reply.count(f'id="{address}"') == 1
    assert json.loads((isolated / f"{address}.json").read_text()) == {"blocks": [TEXT]}
    assert reserved.claimed_for("s1") is None  # no orphan claim, no second board


# ---- what the model is told ------------------------------------------------------------------------------------

def test_the_reminder_with_a_registered_helper_hints_and_no_longer_asks_for_tag_first():
    install_hub(Hub())
    tool_progress.start_lead_in()
    text = ask()
    address = address_of(text)
    assert "start that same message with" not in text and "do not write it before the call" in text
    assert f'target "{address}"' in text and "repeat the tag in your final reply" in text


def test_the_reminder_without_the_helper_keeps_the_tag_first_ask():
    text = ask()
    assert "start that same message with" in text and "repeat the tag in your final reply" in text


def test_the_reminder_stays_short():
    install_hub(Hub())
    tool_progress.start_lead_in()
    plain = nudge.MENU_REMINDER if nudge.GUIDE == "menu" else nudge.REMINDER
    assert len(ask()) - len(plain) <= 330


def test_the_prompt_section_is_still_inside_its_budget():
    prompt = importlib.import_module("hermes_genui.hooks.prompt_section")
    assert len(prompt.drawing_rule({"platform": "local"})) <= prompt.MAX_CHARS


# ---- the tag in the reply and the board it points at: one board -----------------------------------------------

def test_a_board_call_that_forgets_its_target_fills_the_board_the_tag_points_at(isolated):
    address = address_of(ask())
    assert reserved.lead_in_line("s1")  # the helper put the tag in the reply
    out = show_blocks.show_blocks({"blocks": [TEXT]}, session_id="s1")  # no target
    assert address in out
    boards = [p for p in isolated.glob("*.json") if re.fullmatch(r"[0-9a-f]{8}\.json", p.name)]
    assert [p.stem for p in boards] == [address]  # no second board
    assert json.loads((isolated / f"{address}.json").read_text()) == {"blocks": [TEXT]}


def test_without_a_line_in_the_reply_a_forgotten_target_still_draws_a_new_board(isolated):
    address = address_of(ask())
    out = show_blocks.show_blocks({"blocks": [TEXT]}, session_id="s1")
    assert f'id="{address}"' not in out
    assert store.is_building(json.loads((isolated / f"{address}.json").read_text()))


def test_an_explicit_target_wins_over_the_tag_in_the_reply(isolated):
    other = store.save([TEXT])
    address = address_of(ask())
    reserved.lead_in_line("s1")
    out = show_blocks.show_blocks({"target": other, "blocks": [TEXT, TEXT]}, session_id="s1")
    assert other in out and store.is_building(json.loads((isolated / f"{address}.json").read_text()))


def test_the_repeated_tag_in_the_final_reply_is_the_same_single_board(isolated):
    address = address_of(ask())
    reserved.lead_in_line("s1")
    show_blocks.show_blocks({"target": address, "blocks": [TEXT]}, session_id="s1")
    reply = text_fallback.text_only(f'Here you go.\n\n::blocks{{id="{address}"}}', "local", session_id="s1")
    assert reply is None or reply.count(f'id="{address}"') == 1


def test_a_lost_final_tag_is_put_back_once_with_the_same_address(isolated):
    address = address_of(ask())
    reserved.lead_in_line("s1")
    show_blocks.show_blocks({"target": address, "blocks": [TEXT]}, session_id="s1")
    reply = text_fallback.text_only("Here is your plan.", "local", session_id="s1")
    assert reply and reply.count(f'id="{address}"') == 1


# ---- the line was put in the reply but the board is never filled -----------------------------------------------

def test_a_line_that_nobody_fills_is_given_up_at_the_turns_end(isolated):
    address = address_of(ask())
    reserved.lead_in_line("s1")
    text_fallback.text_only("Sorry, no board.", "local", session_id="s1")
    assert json.loads((isolated / f"{address}.json").read_text()) == {"abandoned": True, "blocks": []}
    assert reserved.claimed_for("s1") is None


def test_the_claim_does_not_leak_into_the_next_turn(isolated):
    ask()
    reserved.lead_in_line("s1")
    ask("now a chart of sales")  # the next message settles the last turn
    assert reserved.claimed_for("s1") is None
    assert reserved.lead_in_line("s1")  # the new turn's own line
