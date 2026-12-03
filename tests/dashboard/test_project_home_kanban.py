"""Projects Kanban cards from the originating home-chat session."""
import importlib.util
import json
import sqlite3
import sys
import types
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

PROJECT_ID = "PJ-20261118-003"
HOME_SESSION = "local-a010dba2207203ab5590ea9828cbe6e81fa573b687b9995d2664357b77d49a20"


def load_hook():
    path = ROOT / "hooks" / "project_home_kanban.py"
    spec = importlib.util.spec_from_file_location("genui_project_home_kanban_test", path)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def setup_scratch(tmp_path, monkeypatch, homes):
    homes_path = tmp_path / "project_homes.json"
    homes_path.write_text(json.dumps(homes), encoding="utf-8")
    db_path = tmp_path / "kanban.db"
    with sqlite3.connect(db_path) as conn:
        conn.execute("CREATE TABLE tasks (id TEXT PRIMARY KEY, project_id TEXT)")
        conn.execute("INSERT INTO tasks(id, project_id) VALUES ('task-1', NULL)")
        conn.execute("INSERT INTO tasks(id, project_id) VALUES ('task-labeled', 'PJ-20261201-001')")
    monkeypatch.setenv("HERMES_MISSION_CONTROL_PROJECT_HOMES", str(homes_path))
    # The helper is the real Hermes board resolver seam; pin it to this disposable DB.
    package = types.ModuleType("hermes_cli")
    package.__path__ = []
    db_module = types.ModuleType("hermes_cli.kanban_db")
    db_module.kanban_db_path = lambda: db_path
    monkeypatch.setitem(sys.modules, "hermes_cli", package)
    monkeypatch.setitem(sys.modules, "hermes_cli.kanban_db", db_module)
    return db_path


def home_map():
    return {
        PROJECT_ID: {
            "name": "Cold Print Lab",
            "desktop_project": "p_d0275783",
            "home_session": HOME_SESSION,
        },
    }


def read_label(db_path, task_id):
    with sqlite3.connect(db_path) as conn:
        return conn.execute("SELECT project_id FROM tasks WHERE id=?", (task_id,)).fetchone()[0]


def test_home_session_create_labels_card_in_scratch_board_db(tmp_path, monkeypatch):
    db_path = setup_scratch(tmp_path, monkeypatch, home_map())
    hook = load_hook()

    hook.label_project_home_kanban(
        tool_name="kanban_create", result={"ok": True, "task_id": "task-1"},
        session_id="rotated-child", conversation_id=HOME_SESSION,
    )

    assert read_label(db_path, "task-1") == PROJECT_ID


def test_non_home_session_leaves_card_untouched(tmp_path, monkeypatch):
    db_path = setup_scratch(tmp_path, monkeypatch, home_map())
    load_hook().label_project_home_kanban(
        tool_name="kanban_create", result={"ok": True, "task_id": "task-1"},
        session_id="unmapped-session",
    )
    assert read_label(db_path, "task-1") is None


def test_existing_project_label_is_never_overwritten(tmp_path, monkeypatch):
    db_path = setup_scratch(tmp_path, monkeypatch, home_map())
    load_hook().label_project_home_kanban(
        tool_name="kanban_create", result={"ok": True, "task_id": "task-labeled"},
        conversation_id=HOME_SESSION,
    )
    assert read_label(db_path, "task-labeled") == "PJ-20261201-001"


def test_malformed_homes_map_fails_silently(tmp_path, monkeypatch):
    db_path = setup_scratch(tmp_path, monkeypatch, home_map())
    (tmp_path / "project_homes.json").write_text("{broken json", encoding="utf-8")
    load_hook().label_project_home_kanban(
        tool_name="kanban_create", result={"ok": True, "task_id": "task-1"},
        conversation_id=HOME_SESSION,
    )
    assert read_label(db_path, "task-1") is None


def test_hook_only_registers_on_post_tool_call():
    hook = load_hook()
    registered = []

    class Context:
        def register_hook(self, name, callback):
            registered.append((name, callback))

    hook.register(Context())
    assert registered == [("post_tool_call", hook.label_project_home_kanban)]
