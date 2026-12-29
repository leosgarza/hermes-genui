"""Deterministic filesystem races at snapshot observation boundaries.

Only temporary test stores are mutated. These tests exercise observed
changes; they do not claim transactional isolation across files.
"""

import errno
import importlib
import json
import os

import pytest

from conftest import load_plugin_package

pytestmark = pytest.mark.usefixtures("folder_reads")

load_plugin_package()

reader = importlib.import_module(
    "hermes_genui.core.board_page_snapshot"
)
store = importlib.import_module("hermes_genui.core.store")

BOARD_ID = "7f3a09bc"
BOARD_NAME = f"{BOARD_ID}.json"
STATE_NAME = f"{BOARD_ID}.state.json"
HISTORY_NAME = f"{BOARD_ID}.versions.json"

BOARD = [{"type": "text", "text": "Original"}]
NEW_BOARD = [{"type": "text", "text": "Replaced"}]
STATE = {"historical": 1}
NEW_STATE = {"historical": 2}


def write_json(path, value):
    path.write_text(
        json.dumps(value, ensure_ascii=False),
        encoding="utf-8",
    )


def replace_json(path, value):
    temporary = path.with_name(path.name + ".replacement")
    write_json(temporary, value)
    temporary.replace(path)


@pytest.fixture
def root(tmp_path):
    path = tmp_path / "authorized-store"
    path.mkdir()
    write_json(path / BOARD_NAME, BOARD)
    return path


@pytest.fixture
def attempts(monkeypatch):
    calls = []
    original = reader._read_attempt

    def counted(block_id, folder):
        calls.append((block_id, folder))
        return original(block_id, folder)

    monkeypatch.setattr(reader, "_read_attempt", counted)
    return calls


def after_observation(monkeypatch, name, change):
    """Mutate once, after one genuine file observation."""
    original = reader._observe
    fired = []

    def observe(directory, filename, limit):
        result = original(directory, filename, limit)

        if filename == name and not fired:
            fired.append(result)
            change()

        return result

    monkeypatch.setattr(reader, "_observe", observe)
    return fired


@pytest.mark.parametrize(
    "operation",
    ["appears", "disappears", "replaced", "in_place"],
)
def test_state_changes_retry(
    root, monkeypatch, attempts, operation
):
    path = root / STATE_NAME

    if operation != "appears":
        write_json(path, STATE)

    def change():
        if operation == "disappears":
            path.unlink()
        elif operation == "in_place":
            write_json(path, NEW_STATE)
        else:
            replace_json(path, NEW_STATE)

    fired = after_observation(
        monkeypatch, STATE_NAME, change
    )

    snapshot = reader.read_snapshot(BOARD_ID, root=root)

    assert len(fired) == 1
    assert len(attempts) == 2
    assert snapshot.board == BOARD

    expected = (
        {} if operation == "disappears" else NEW_STATE
    )

    assert snapshot.state == expected

    if operation == "disappears":
        assert not path.exists()
    else:
        assert json.loads(path.read_text()) == expected


def test_initially_missing_board_appears(
    root, monkeypatch, attempts
):
    path = root / BOARD_NAME
    path.unlink()

    fired = after_observation(
        monkeypatch,
        BOARD_NAME,
        lambda: write_json(path, BOARD),
    )

    snapshot = reader.read_snapshot(BOARD_ID, root=root)

    assert fired[0].kind == "missing"
    assert len(attempts) == 2
    assert snapshot.board == BOARD
    assert snapshot.state == {}


def test_invalid_board_repaired_during_read(
    root, monkeypatch, attempts
):
    path = root / BOARD_NAME
    path.write_bytes(b"[{broken")

    fired = after_observation(
        monkeypatch,
        BOARD_NAME,
        lambda: replace_json(path, BOARD),
    )

    snapshot = reader.read_snapshot(BOARD_ID, root=root)

    assert len(fired) == 1
    assert len(attempts) == 2
    assert snapshot.board == BOARD


def test_native_board_update_during_snapshot(
    root, monkeypatch, attempts
):
    write_json(root / STATE_NAME, STATE)

    fired = after_observation(
        monkeypatch,
        STATE_NAME,
        lambda: store.update(
            BOARD_ID, NEW_BOARD, root=root
        ),
    )

    snapshot = reader.read_snapshot(BOARD_ID, root=root)

    assert len(fired) == 1
    assert len(attempts) == 2
    assert snapshot.board_version == 2
    assert snapshot.state == {}

    updated = json.loads(
        (root / BOARD_NAME).read_text()
    )

    assert updated["version"] == 2
    assert updated["blocks"] == NEW_BOARD
    assert snapshot.board == updated
    assert (root / HISTORY_NAME).is_file()


def test_history_appears_during_snapshot(
    root, monkeypatch, attempts
):
    fired = after_observation(
        monkeypatch,
        STATE_NAME,
        lambda: write_json(
            root / HISTORY_NAME,
            {"versions": []},
        ),
    )

    with pytest.raises(reader.SnapshotConflict):
        reader.read_snapshot(BOARD_ID, root=root)

    assert len(fired) == 1
    assert len(attempts) == 2


def test_continuous_state_changes_exhaust_retries(
    root, monkeypatch, attempts
):
    path = root / STATE_NAME
    write_json(path, STATE)

    original = reader._observe
    observations = []

    def observe(directory, name, limit):
        result = original(directory, name, limit)

        if name == STATE_NAME:
            observations.append(result)

            replace_json(
                path,
                {"historical": len(observations) + 1},
            )

        return result

    monkeypatch.setattr(reader, "_observe", observe)

    with pytest.raises(reader.SnapshotUnavailable):
        reader.read_snapshot(BOARD_ID, root=root)

    assert len(attempts) == reader.MAX_ATTEMPTS == 3
    assert len(observations) == 6


@pytest.mark.parametrize("name", [BOARD_NAME, STATE_NAME])
def test_replacement_between_stat_and_open(
    root, monkeypatch, attempts, name
):
    write_json(root / STATE_NAME, STATE)

    replacement = (
        NEW_BOARD if name == BOARD_NAME else NEW_STATE
    )

    original = reader._stat_at
    fired = []

    def stat_at(directory, filename):
        result = original(directory, filename)

        if filename == name and not fired:
            assert result is not None
            fired.append(result.st_ino)
            replace_json(root / name, replacement)

        return result

    monkeypatch.setattr(reader, "_stat_at", stat_at)

    snapshot = reader.read_snapshot(BOARD_ID, root=root)

    assert len(fired) == 1
    assert len(attempts) == 2

    assert snapshot.board == (
        NEW_BOARD if name == BOARD_NAME else BOARD
    )

    assert snapshot.state == (
        NEW_STATE if name == STATE_NAME else STATE
    )


@pytest.mark.parametrize(
    "location",
    ["root", "board", "state"],
)
def test_permission_failure_is_unavailable(
    root, monkeypatch, attempts, location, folder_reads
):
    write_json(root / STATE_NAME, STATE)

    denied_path = {
        "root": root,
        "board": root / BOARD_NAME,
        "state": root / STATE_NAME,
    }[location]

    # By path, a folder is looked at but never opened.
    call = "lstat" if (location, folder_reads) == ("root", "by path") else "open"
    original = getattr(os, call)
    fired = []

    def denied(path, *args, **kwargs):
        if root / path == denied_path:  # a name inside the held folder, or a whole path
            fired.append(path)
            raise PermissionError(
                errno.EACCES, "Injected access denial"
            )

        return original(path, *args, **kwargs)

    monkeypatch.setattr(os, call, denied)

    with pytest.raises(reader.SnapshotUnavailable):
        reader.read_snapshot(BOARD_ID, root=root)

    assert len(fired) == 1
    assert len(attempts) == 1


def test_store_directory_replacement_is_detected(
    root, monkeypatch, attempts
):
    original = reader._observe
    board_observations = []

    def observe(directory, name, limit):
        result = original(directory, name, limit)

        if name == BOARD_NAME:
            board_observations.append(result)

            if len(board_observations) == 2:
                # Replace the directory after the second
                # board observation, before store validation.
                root.rename(root.with_name("retired-store"))
                root.mkdir()
                write_json(root / BOARD_NAME, NEW_BOARD)

        return result

    monkeypatch.setattr(reader, "_observe", observe)

    snapshot = reader.read_snapshot(BOARD_ID, root=root)

    assert len(attempts) == 2
    assert len(board_observations) == 4
    assert snapshot.board == NEW_BOARD
    assert snapshot.state == {}

    assert json.loads(
        (root.with_name("retired-store") / BOARD_NAME)
        .read_text()
    ) == BOARD


def test_symlinked_store_root_is_unavailable(
    root, tmp_path
):
    other = tmp_path / "foreign-store"
    root.rename(other)
    root.symlink_to(other, target_is_directory=True)

    with pytest.raises(reader.SnapshotUnavailable):
        reader.read_snapshot(BOARD_ID, root=root)


@pytest.mark.skipif(not hasattr(os, "mkfifo"), reason="no fifo on this system")
@pytest.mark.parametrize("name", [BOARD_NAME, STATE_NAME])
def test_fifo_is_refused_without_opening(
    root, monkeypatch, name
):
    path = root / name

    if path.exists():
        path.unlink()

    os.mkfifo(path, 0o600)

    original = reader.os.open

    def guarded(filename, flags, *args, **kwargs):
        if root / filename == path:
            pytest.fail("Nonregular file was opened")

        return original(filename, flags, *args, **kwargs)

    monkeypatch.setattr(reader.os, "open", guarded)

    error = (
        reader.SnapshotNotFound
        if name == BOARD_NAME
        else reader.SnapshotConflict
    )

    with pytest.raises(error):
        reader.read_snapshot(BOARD_ID, root=root)


def test_missing_board_never_reads_state(
    root, monkeypatch
):
    (root / BOARD_NAME).unlink()
    write_json(root / STATE_NAME, STATE)

    original = reader._observe

    def observe(directory, name, limit):
        if name == STATE_NAME:
            pytest.fail("State read for a missing board")

        return original(directory, name, limit)

    monkeypatch.setattr(reader, "_observe", observe)

    with pytest.raises(reader.SnapshotNotFound):
        reader.read_snapshot(BOARD_ID, root=root)
