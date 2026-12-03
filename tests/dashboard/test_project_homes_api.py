"""The plugin API updates only a project's first home-session link."""
import importlib.util
import json
from pathlib import Path

from fastapi import FastAPI
from fastapi.testclient import TestClient

from conftest import ROOT


PROJECT_ID = "PJ-20261118-003"
SESSION_ID = "local-a010dba2207203ab5590ea9828cbe6e81fa573b687b9995d2664357b77d49a20"


def test_default_project_home_map_path_is_the_authoritative_board_file(monkeypatch):
    spec = importlib.util.spec_from_file_location("hb_project_homes_default_path", ROOT / "dashboard" / "plugin_api.py")
    assert spec is not None and spec.loader is not None
    api = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(api)
    monkeypatch.delenv("HERMES_MISSION_CONTROL_PROJECT_HOMES", raising=False)

    assert api._project_homes_path() == Path(
        "/Volumes/GOS_Ext_Store/Projects/hermes-mission-control/storyboard/project_homes.json"
    )


def project_home_client(tmp_path, monkeypatch):
    spec = importlib.util.spec_from_file_location("hb_project_homes_api", ROOT / "dashboard" / "plugin_api.py")
    assert spec is not None and spec.loader is not None
    api = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(api)
    map_path = tmp_path / "project_homes.json"
    monkeypatch.setattr(api, "_project_homes_path", lambda: map_path, raising=False)
    app = FastAPI()
    app.include_router(api.router)
    return TestClient(app), map_path


def test_known_project_home_can_be_read_and_filled_once(tmp_path, monkeypatch):
    http, path = project_home_client(tmp_path, monkeypatch)
    row = {"name": "Cold Print Lab", "desktop_project": "p_d0275783", "home_session": SESSION_ID}
    path.write_text(json.dumps({PROJECT_ID: row}), encoding="utf-8")

    assert http.get(f"/project-homes/{PROJECT_ID}").json() == row
    response = http.put(f"/project-homes/{PROJECT_ID}", json={"home_session": SESSION_ID})
    assert response.status_code == 200
    assert response.json() == {"ok": True, "home_session": SESSION_ID}
    assert json.loads(path.read_text(encoding="utf-8"))[PROJECT_ID] == row


def test_project_home_write_refuses_to_replace_a_different_existing_session(tmp_path, monkeypatch):
    http, path = project_home_client(tmp_path, monkeypatch)
    row = {"name": "Cold Print Lab", "desktop_project": "p_d0275783", "home_session": SESSION_ID}
    path.write_text(json.dumps({PROJECT_ID: row}), encoding="utf-8")

    response = http.put(f"/project-homes/{PROJECT_ID}", json={"home_session": "local-other-home"})
    assert response.status_code == 409
    assert json.loads(path.read_text(encoding="utf-8"))[PROJECT_ID] == row


def test_missing_or_malformed_project_home_map_fails_as_a_distinct_unavailable_result(tmp_path, monkeypatch):
    http, path = project_home_client(tmp_path, monkeypatch)
    missing = http.get(f"/project-homes/{PROJECT_ID}")
    assert missing.status_code == 404
    assert missing.json() == {"error": "project home map unavailable"}

    path.write_text("{not valid json", encoding="utf-8")
    malformed = http.get(f"/project-homes/{PROJECT_ID}")
    assert malformed.status_code == 503
    assert malformed.json() == {"error": "project home map unavailable"}


def test_unknown_project_is_not_added_to_the_map(tmp_path, monkeypatch):
    http, path = project_home_client(tmp_path, monkeypatch)
    path.write_text(json.dumps({PROJECT_ID: {
        "name": "Cold Print Lab", "desktop_project": "p_d0275783", "home_session": SESSION_ID
    }}), encoding="utf-8")

    response = http.put("/project-homes/PJ-20261128-999", json={"home_session": "local-nope"})
    assert response.status_code == 404
    assert set(json.loads(path.read_text(encoding="utf-8"))) == {PROJECT_ID}
