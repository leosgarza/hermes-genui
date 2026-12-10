"""Concurrent publication must use independent temporary files."""

import importlib
import json
import os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Event

import pytest

from conftest import load_plugin_package

load_plugin_package()

store = importlib.import_module("hermes_genui.core.store")

BOARD_ID = "7f3a09bc"


@pytest.mark.parametrize("kind", ["board", "state"])
def test_concurrent_writers_publish_independently(
    tmp_path, monkeypatch, kind
):
    root = tmp_path / "store"
    root.mkdir()

    board_path = root / f"{BOARD_ID}.json"

    board_path.write_text(
        json.dumps([{"type": "text", "text": "Original"}]),
        encoding="utf-8",
    )

    if kind == "state":
        target = root / f"{BOARD_ID}.state.json"

        first = {"historical": "first writer"}
        second = {"historical": "second writer"}

        def write(value):
            store.save_state(BOARD_ID, value, root=root)

    else:
        target = board_path

        first = [{"type": "text", "text": "first writer"}]
        second = [{"type": "text", "text": "second writer"}]

        def write(value):
            store._write_whole(
                target,
                json.dumps(value, ensure_ascii=False),
            )

    first_at_replace = Event()
    second_at_replace = Event()
    first_finished = Event()

    original_replace = os.replace

    observations = {
        "sources": [],
        "published": {},
        "errors": {},
    }

    def controlled_replace(src, dst, *args, **kwargs):
        # Leave all unrelated filesystem operations untouched.
        if Path(dst) != target:
            return original_replace(src, dst, *args, **kwargs)

        if not first_at_replace.is_set():
            observations["sources"].append(str(src))

            first_at_replace.set()

            try:
                assert second_at_replace.wait(10), (
                    "Second writer never reached rename"
                )

                original_replace(src, dst, *args, **kwargs)

                observations["published"]["first"] = json.loads(
                    target.read_text(encoding="utf-8")
                )

            finally:
                first_finished.set()

        else:
            observations["sources"].append(str(src))

            second_at_replace.set()

            assert first_finished.wait(10), (
                "First writer never finished rename"
            )

            original_replace(src, dst, *args, **kwargs)

            observations["published"]["second"] = json.loads(
                target.read_text(encoding="utf-8")
            )

    monkeypatch.setattr(os, "replace", controlled_replace)

    with ThreadPoolExecutor(max_workers=2) as executor:
        first_future = executor.submit(write, first)

        assert first_at_replace.wait(10), (
            "First writer never reached rename"
        )

        second_future = executor.submit(write, second)

        for name, future in [
            ("first", first_future),
            ("second", second_future),
        ]:
            try:
                future.result(timeout=15)
            except OSError as exc:
                observations["errors"][name] = {
                    "type": type(exc).__name__,
                    "errno": exc.errno,
                }

    observations["final"] = json.loads(
        target.read_text(encoding="utf-8")
    )

    observations["distinct_temporary_files"] = (
        len(set(observations["sources"])) == 2
    )

    observations["remaining_files"] = sorted(
        path.name for path in root.iterdir()
    )

    print(
        "\nATOMIC_WRITE_OBSERVATION "
        + json.dumps(
            {"kind": kind, **observations},
            sort_keys=True,
        )
    )

    # Verify both writers published their own data successfully,
    # in the controlled order, with no abandoned temporary files.
    expected_files = {board_path.name, target.name}

    assert (
        len(observations["sources"]) == 2
        and observations["distinct_temporary_files"]
        and not observations["errors"]
        and observations["published"].get("first") == first
        and observations["published"].get("second") == second
        and observations["final"] == second
        and set(observations["remaining_files"]) == expected_files
    ), (
        "Concurrent writers did not independently publish: "
        + json.dumps(observations, sort_keys=True)
    )
