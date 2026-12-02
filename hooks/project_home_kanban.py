"""Assign Kanban jobs created in a project home to that Mission Control project."""
from __future__ import annotations

import json
import os
import re
from pathlib import Path
from typing import Any

_PROJECT_ID = re.compile(r"PJ-\d{8}-\d{3}")


def _project_homes_path() -> Path:
    override = os.environ.get("HERMES_MISSION_CONTROL_PROJECT_HOMES")
    if override:
        return Path(override).expanduser()
    return Path.home() / "Projects" / "hermes-mission-control" / "storyboard" / "project_homes.json"


def _originating_session_ids(session_id: str, conversation_id: str) -> list[str]:
    """Use the public, compression-stable conversation root before the current session id."""
    candidates: list[str] = []
    for candidate in (conversation_id, session_id):
        if isinstance(candidate, str) and candidate and candidate not in candidates:
            candidates.append(candidate)
    return candidates


def label_project_home_kanban(
    tool_name: str = "", args: Any = None, session_id: str = "", conversation_id: str = "", **_: Any,
) -> dict[str, Any] | None:
    """Set the task's project from its originating stored home-session id."""
    if tool_name != "kanban_create":
        return None
    session_ids = _originating_session_ids(session_id, conversation_id)
    if not session_ids:
        return None
    try:
        homes = json.loads(_project_homes_path().read_text(encoding="utf-8"))
    except (OSError, UnicodeError, ValueError):
        return None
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
        matches = {
            project_id
            for project_id, row in valid_rows.items()
            if row.get("home_session") == session
        }
        if len(matches) == 1:
            return {"action": "modify", "args": {"project": matches.pop()}}
        if matches:
            return None
    return None


def register(ctx) -> None:
    """Register the task-creation attribution hook with Hermes."""
    ctx.register_hook("pre_tool_call", label_project_home_kanban)
