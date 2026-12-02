"""Attribute a Kanban card to the project home that created it."""
from __future__ import annotations

import json
import os
import re
import sqlite3
from pathlib import Path
from typing import Any

_PROJECT_ID = re.compile(r"PJ-\d{8}-\d{3}")


def _project_homes_path() -> Path:
    override = os.environ.get("HERMES_MISSION_CONTROL_PROJECT_HOMES")
    if override:
        return Path(override).expanduser()
    return Path.home() / "Projects" / "hermes-mission-control" / "storyboard" / "project_homes.json"


def _result_fields(result: Any) -> dict[str, Any]:
    if isinstance(result, str):
        try:
            result = json.loads(result)
        except (TypeError, ValueError):
            return {}
    return result if isinstance(result, dict) else {}


def _unique_project_for_session(homes: Any, session_ids: list[str]) -> str | None:
    if not isinstance(homes, dict):
        return None
    valid_rows = {
        project_id: row
        for project_id, row in homes.items()
        if isinstance(project_id, str)
        and _PROJECT_ID.fullmatch(project_id)
        and isinstance(row, dict)
        and isinstance(row.get("name"), str)
        and isinstance(row.get("desktop_project"), str)
        and row["desktop_project"].startswith("p_")
    }
    for session in session_ids:
        matches = [pid for pid, row in valid_rows.items() if row.get("home_session") == session]
        if len(matches) == 1:
            return matches[0]
        if len(matches) > 1:
            return None
    return None


def label_project_home_kanban(
    *, tool_name: str = "", result: Any = None, session_id: str = "",
    conversation_id: str = "", **_: Any,
) -> None:
    """Best-effort post-create label; never alters an existing project label."""
    try:
        if tool_name != "kanban_create":
            return
        fields = _result_fields(result)
        task_id = fields.get("task_id")
        if fields.get("ok") is not True or not isinstance(task_id, str) or not task_id:
            return
        session_ids = []
        for value in (conversation_id, session_id):
            if isinstance(value, str) and value and value not in session_ids:
                session_ids.append(value)
        if not session_ids:
            return
        homes = json.loads(_project_homes_path().read_text(encoding="utf-8"))
        project_id = _unique_project_for_session(homes, session_ids)
        if not project_id:
            return

        # Resolve the same selected board as Hermes (including worker board pins).
        from hermes_cli.kanban_db import kanban_db_path
        db_path = kanban_db_path()
        with sqlite3.connect(db_path, timeout=5) as conn:
            conn.execute(
                "UPDATE tasks SET project_id=? WHERE id=? AND (project_id IS NULL OR project_id='')",
                (project_id, task_id),
            )
    except Exception:
        # Attribution must never turn a successful card creation into a failed tool call.
        return


def register(ctx) -> None:
    """Register post-create project attribution."""
    ctx.register_hook("post_tool_call", label_project_home_kanban)
