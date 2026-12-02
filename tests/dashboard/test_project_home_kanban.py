"""Projects Kanban creation by the exact chat session that originated the tool call."""
import importlib.util
import json

import pytest

from conftest import ROOT


PROJECT_ID = "PJ-20261118-003"
HOME_SESSION = "local-a010dba2207203ab5590ea9828cbe6e81fa573b687b9995d2664357b77d49a20"


def load_hook():
    path = ROOT / "hooks" / "project_home_kanban.py"
    spec = importlib.util.spec_from_file_location("genui_project_home_kanban_test", path)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def write_map(tmp_path, homes):
    path = tmp_path / "project_homes.json"
    path.write_text(json.dumps(homes), encoding="utf-8")
    return path


def test_kanban_create_uses_the_project_for_its_originating_home_session(tmp_path, monkeypatch):
    monkeypatch.setenv("HERMES_MISSION_CONTROL_PROJECT_HOMES", str(write_map(tmp_path, {
        PROJECT_ID: {
            "name": "Cold Print Lab",
            "desktop_project": "p_d0275783",
            "home_session": HOME_SESSION,
        },
    })))
    hook = load_hook()

    result = hook.label_project_home_kanban(
        tool_name="kanban_create",
        args={"title": "New project job", "project": "PJ-20261024-002"},
        session_id="runtime-session-id",
        conversation_id=HOME_SESSION,
    )

    assert result == {"action": "modify", "args": {"project": PROJECT_ID}}


def test_hook_prefers_the_stable_conversation_root_over_a_rotated_child_session(tmp_path, monkeypatch):
    other_project = "PJ-20261201-001"
    other_session = "rotated-child-session-id"
    monkeypatch.setenv("HERMES_MISSION_CONTROL_PROJECT_HOMES", str(write_map(tmp_path, {
        PROJECT_ID: {
            "name": "Cold Print Lab",
            "desktop_project": "p_d0275783",
            "home_session": HOME_SESSION,
        },
        other_project: {
            "name": "Home Printing",
            "desktop_project": "p_f4dd7ecf",
            "home_session": other_session,
        },
    })))
    hook = load_hook()

    assert hook.label_project_home_kanban(
        "kanban_create", {}, session_id=other_session, conversation_id=HOME_SESSION,
    ) == {"action": "modify", "args": {"project": PROJECT_ID}}



def test_hook_resolves_a_project_home_that_is_not_a_portfolio_tab(tmp_path, monkeypatch):
    project_id = "PJ-20261201-001"
    session_key = "local-9ce6b044e2ab8420c04d6faf4154e2e52f2a02ca19a216d31c5021edb2dc7fd7"
    monkeypatch.setenv("HERMES_MISSION_CONTROL_PROJECT_HOMES", str(write_map(tmp_path, {
        project_id: {
            "name": "Home Printing",
            "desktop_project": "p_f4dd7ecf",
            "home_session": session_key,
        },
    })))
    hook = load_hook()

    assert hook.label_project_home_kanban(
        "kanban_create", {}, session_id="rotated-child-session-id", conversation_id=session_key,
    ) == {"action": "modify", "args": {"project": project_id}}


def test_hook_ignores_unrelated_tools_and_sessions(tmp_path, monkeypatch):
    monkeypatch.setenv("HERMES_MISSION_CONTROL_PROJECT_HOMES", str(write_map(tmp_path, {
        PROJECT_ID: {
            "name": "Cold Print Lab",
            "desktop_project": "p_d0275783",
            "home_session": HOME_SESSION,
        },
    })))
    hook = load_hook()

    assert hook.label_project_home_kanban("kanban_list", {}, session_id="runtime-session-id") is None
    assert hook.label_project_home_kanban(
        "kanban_create", {}, session_id="runtime-session-id", conversation_id="local-unmapped",
    ) is None


@pytest.mark.parametrize("contents", [None, "{broken json"])
def test_hook_fails_open_when_the_map_is_missing_or_broken(tmp_path, monkeypatch, contents):
    path = tmp_path / "project_homes.json"
    if contents is not None:
        path.write_text(contents, encoding="utf-8")
    monkeypatch.setenv("HERMES_MISSION_CONTROL_PROJECT_HOMES", str(path))
    hook = load_hook()

    assert hook.label_project_home_kanban(
        "kanban_create", {}, session_id="runtime-session-id", conversation_id=HOME_SESSION,
    ) is None


def test_hook_registers_on_the_pre_tool_call_lifecycle():
    hook = load_hook()
    registered = []

    class Context:
        def register_hook(self, name, callback):
            registered.append((name, callback))

    hook.register(Context())

    assert registered == [("pre_tool_call", hook.label_project_home_kanban)]
