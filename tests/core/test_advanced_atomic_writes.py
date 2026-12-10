"""Concurrent gate publications must own separate temporary files.

The gate remains a best-effort cache, not a transactional read/modify/write store.
"""

import importlib
import json
import os
import stat
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Event, local

from conftest import load_plugin_package

load_plugin_package()
advanced = importlib.import_module("hermes_genui.core.advanced")


def test_concurrent_gate_records_publish_independently(tmp_path, monkeypatch):
    monkeypatch.setattr(advanced, "default_root", lambda: tmp_path)
    target = tmp_path / advanced.GATE_FILE
    first_ready, second_ready, first_done = Event(), Event(), Event()
    role = local()
    original_replace = Path.replace
    sources, published, errors = {}, {}, {}

    def replace(source, destination):
        if Path(destination) != target:
            return original_replace(source, destination)
        writer = role.name
        sources[writer] = source
        if writer == "first":
            first_ready.set()
            assert second_ready.wait(10), "Second writer did not reach replacement"
        else:
            second_ready.set()
            assert first_done.wait(10), "First writer did not complete replacement"
        try:
            result = original_replace(source, destination)
            published[writer] = json.loads(target.read_text(encoding="utf-8"))
            return result
        except OSError as exc:
            errors[writer] = type(exc).__name__
            raise
        finally:
            if writer == "first":
                first_done.set()

    def record(name, passed):
        role.name = name
        advanced.record("model", passed)

    monkeypatch.setattr(Path, "replace", replace)
    with ThreadPoolExecutor(max_workers=2) as pool:
        a = pool.submit(record, "first", True)
        assert first_ready.wait(10), "First writer did not reach replacement"
        b = pool.submit(record, "second", False)
        a.result(timeout=20)
        b.result(timeout=20)

    first = {"version": advanced.GATE_VERSION, "models": {"model": {"status": "passed", "checks": 1}}}
    second = {"version": advanced.GATE_VERSION, "models": {"model": {"status": "failed", "checks": 1}}}
    observed = {
        "distinct_temporary_files": len(set(sources.values())) == 2,
        "published": published,
        "errors": errors,
        "final": json.loads(target.read_text(encoding="utf-8")),
        "remaining": sorted(p.name for p in tmp_path.iterdir()),
    }
    assert (
        len(sources) == 2
        and observed["distinct_temporary_files"]
        and all(p.parent == target.parent for p in sources.values())
        and published == {"first": first, "second": second}
        and not errors
        and observed["final"] == second
        and observed["remaining"] == [advanced.GATE_FILE]
    ), "Concurrent gate publications collided: " + json.dumps(observed, sort_keys=True)
    # Both records read the same original cache: no claim of merging or count serialization.


def test_gate_replace_failure_is_ignored_and_cleans_up(tmp_path, monkeypatch):
    monkeypatch.setattr(advanced, "default_root", lambda: tmp_path)
    advanced.record("model", True)
    target = tmp_path / advanced.GATE_FILE
    previous = target.read_bytes()
    original_replace = Path.replace
    attempted = []

    def refuse(source, destination):
        if Path(destination) == target:
            attempted.append(source)
            raise OSError("injected replacement failure")
        return original_replace(source, destination)

    monkeypatch.setattr(Path, "replace", refuse)
    advanced.record("model", False)
    assert len(attempted) == 1
    assert target.read_bytes() == previous
    assert advanced.status("model") == "passed"
    assert sorted(p.name for p in tmp_path.iterdir()) == [advanced.GATE_FILE]


def test_gate_unicode_and_private_permissions(tmp_path, monkeypatch):
    monkeypatch.setattr(advanced, "default_root", lambda: tmp_path)
    advanced.record("模型", True)
    target = tmp_path / advanced.GATE_FILE
    assert "模型" in target.read_text(encoding="utf-8")
    assert advanced.status("模型") == "passed"
    if os.name == "posix":
        assert stat.S_IMODE(target.stat().st_mode) == 0o600
