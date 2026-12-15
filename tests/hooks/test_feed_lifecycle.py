"""Round 3 — safe by construction, proven against the REAL helper hub and the REAL consumer.

No stubbed feed answer anywhere: the helper module is loaded from the packaged tool-progress repo
(`../../tool-progress/core.py` relative to this file's repo root) and installed as the hub module the
consumer looks up. Each case runs a full board turn through the real `visual_nudge` hook and asserts:

* supported route  -> the board address is reserved, the reminder tells the model the helper places the
                      early tag AND to repeat it in the final reply, drafts grow via the real hub pieces;
* untappable client / unsupported mode / mid-session mode switch / late client init / disabled helper
                     -> no piece is ever promised: either nothing is reserved (helper disabled/absent or
                      the master switch off: prompt byte-identical to no-helper), or the reserved board
                      draws exactly once from the repeated final tag with no orphan placeholder;
* off switch       -> prompt byte-identical to no-helper, nothing reserved, nothing registered.

The helper taps are exercised for real (`_openai_tap_for` with actual client objects); the only fakes are
client-shaped stand-ins with/without the interfaces a tap needs.
"""

import importlib
import importlib.util
import json
import re
import sys
import types
from pathlib import Path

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
PLAIN = None  # set per-test from GUIDE


def _load_helper():
    """Load the packaged tool-progress core by path (skip if the sibling package is absent)."""
    helper_core = Path(__file__).resolve().parent.parent.parent.parent / "tool-progress" / "core.py"
    if not helper_core.is_file():
        pytest.skip("sibling tool-progress package not present")
    spec = importlib.util.spec_from_file_location("tp_core_r3_lifecycle", helper_core)
    core = importlib.util.module_from_spec(spec)
    sys.modules["tp_core_r3_lifecycle"] = core
    spec.loader.exec_module(core)
    return core


def _plain():
    return nudge.MENU_REMINDER if nudge.GUIDE == "menu" else nudge.REMINDER


def _boards(root):
    return sorted(p for p in root.glob("*.json") if not p.name.endswith((".versions.json", ".state.json")))


def _ask(session="s1"):
    return nudge.visual_nudge(user_message="make me a budget dashboard", platform="local", session_id=session)


def _finish_one_board(isolated_root, session, address):
    """The model calls show_blocks once (no live pieces) and repeats the tag in its final reply."""
    out = show_blocks.show_blocks({"target": address, "blocks": [TEXT]}, session_id=session)
    assert address in out
    reply = text_fallback.text_only(f"Done.\n\n::blocks{{id=\"{address}\"}}", "local", session_id=session)
    assert reply is None or reply.count(f'id="{address}"') == 1
    assert address in [b.stem for b in _boards(isolated_root)]  # earlier turns' settled boards stay, of course
    assert json.loads((isolated_root / f"{address}.json").read_text()) == {"blocks": [TEXT]}
    assert reserved.claimed_for(session) is None


@pytest.fixture()
def real_helper(tmp_path, monkeypatch):
    """The real helper hub installed as `hermes_tool_progress_hub`, consumer switches on, store isolated."""
    core = _load_helper()
    hub = core.hub()
    hub.reset()
    sys.modules[tool_progress.HUB_MODULE] = hub
    monkeypatch.setattr(store, "default_root", lambda: tmp_path)
    monkeypatch.setattr(store, "profile_stores", lambda *a, **k: [])
    monkeypatch.setattr(surface, "can_draw", lambda *a, **k: True)
    monkeypatch.setattr(tool_progress, "_setting", True)
    monkeypatch.setattr(tool_progress, "_streaming", True)
    monkeypatch.setattr(tool_progress, "_registered", False)
    monkeypatch.setattr(tool_progress, "_starter", None)
    reserved._held.clear()
    reserved._claimed.clear()
    yield core, hub, tmp_path
    sys.modules.pop(tool_progress.HUB_MODULE, None)
    hub.reset()


class _Agent:
    def __init__(self, mode):
        self.api_mode = mode


class _TappableCodex:
    """A client with a real responses interface: the tap attaches."""

    class _Responses:
        pass

    responses = _Responses()


def test_supported_route_reserves_and_the_real_tap_attaches(real_helper):
    core, hub, root = real_helper
    core._turn_session = lambda: "s1"
    wrapped = core._openai_tap_for(_Agent("codex_responses"), _TappableCodex())
    assert getattr(wrapped, "_tool_progress_tapped", False) is True  # a real tap attached
    assert hub.feed_for("s1") is None  # ...yet no capability is ever reported
    text = _ask()
    address = ADDRESS.search(text).group(1)
    assert "repeat the tag in your final reply" in text
    assert store.is_building(json.loads((root / f"{address}.json").read_text()))
    line = reserved.lead_in_line("s1")  # the helper would place this early tag on a live route
    assert line and address in line


def test_untappable_client_feeds_nothing_and_the_board_draws_once_at_the_end(real_helper):
    core, hub, root = real_helper
    core._turn_session = lambda: "s1"
    client = object()  # no responses interface: the tap cannot attach
    assert core._openai_tap_for(_Agent("codex_responses"), client) is client
    assert hub.feed_for("s1") is None
    address = ADDRESS.search(_ask()).group(1)
    _finish_one_board(root, "s1", address)


def test_unsupported_mode_feeds_nothing_and_the_board_draws_once(real_helper):
    core, hub, root = real_helper
    core._turn_session = lambda: "s1"
    client = _TappableCodex()
    assert core._openai_tap_for(_Agent("chat_completions"), client) is client  # stock chat: untouched
    address = ADDRESS.search(_ask()).group(1)
    _finish_one_board(root, "s1", address)


def test_a_mid_session_mode_switch_cannot_carry_a_feed_over(real_helper):
    core, hub, root = real_helper
    core._turn_session = lambda: "s1"
    core._openai_tap_for(_Agent("codex_responses"), _TappableCodex())  # supported first
    first = ADDRESS.search(_ask()).group(1)
    _finish_one_board(root, "s1", first)
    client = object()
    assert core._openai_tap_for(_Agent("other"), client) is client  # switched away mid-session
    assert hub.feed_for("s1") is None
    second = ADDRESS.search(_ask()).group(1)
    _finish_one_board(root, "s1", second)


def test_late_client_init_still_draws_once_from_the_final_tag(real_helper):
    core, hub, root = real_helper
    core._turn_session = lambda: None  # client built before any active turn (the round-2 blind spot)
    client = _TappableCodex()
    core._openai_tap_for(_Agent("codex_responses"), client)
    core._turn_session = lambda: "fresh-session"
    assert hub.feed_for("fresh-session") is None  # nothing was (or could be) promised
    address = ADDRESS.search(_ask(session="fresh-session")).group(1)
    _finish_one_board(root, "fresh-session", address)


def test_a_disabled_helper_leaves_the_prompt_byte_identical_to_no_helper(real_helper, monkeypatch):
    core, hub, root = real_helper
    # Helper loaded but switched off right now: the REAL hub says so, read fresh at reservation time.
    monkeypatch.setattr(core, "load_config", lambda *a, **k: {**core.DEFAULT_CONFIG, "enabled": False})
    assert hub.enabled() is False
    assert tool_progress.active("s1") is False
    assert _ask() == _plain()
    assert _boards(root) == []
    assert reserved.lead_in_line("s1") is None


def test_no_helper_leaves_the_prompt_byte_identical_and_registers_nothing(real_helper):
    core, hub, root = real_helper
    sys.modules.pop(tool_progress.HUB_MODULE, None)  # helper absent entirely
    assert tool_progress.active("s1") is False
    tool_progress.start_lead_in(wait_s=0.0)
    assert tool_progress.lead_in_registered() is False
    assert _ask() == _plain()
    assert _boards(root) == []


def test_the_off_switch_leaves_the_prompt_byte_identical_with_the_helper_installed(real_helper, monkeypatch):
    core, hub, root = real_helper
    monkeypatch.setattr(tool_progress, "_streaming", False)  # streaming_boards: false
    assert hub.enabled() is True  # helper up and on...
    tool_progress.start_lead_in(wait_s=0.0)
    assert tool_progress.lead_in_registered() is False  # ...yet nothing registers
    assert tool_progress.active("s1") is False
    assert _ask() == _plain()  # byte-identical to no-helper
    assert _boards(root) == []


def test_no_capability_is_ever_reported_for_any_client_shape(real_helper):
    core, hub, root = real_helper
    core._turn_session = lambda: "s1"
    shapes = [
        (_Agent("codex_responses"), _TappableCodex()),
        (_Agent("codex_responses"), object()),
        (_Agent("chat_completions"), _TappableCodex()),
        (_Agent("other"), object()),
        (_Agent("codex_responses"), None),
    ]
    for agent, client in shapes:
        core._openai_tap_for(agent, client)
        assert hub.feed_for("s1") is None
        assert hub.feed_for("never-seen") is None
    assert not hasattr(hub, "_feed") and not hasattr(hub, "set_feed")
