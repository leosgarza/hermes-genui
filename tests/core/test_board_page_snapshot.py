"""Strict standalone snapshots, independent of native lookup behavior."""

import importlib
import json

import pytest

from conftest import load_plugin_package

pytestmark = pytest.mark.usefixtures("folder_reads")

load_plugin_package()

store = importlib.import_module("hermes_genui.core.store")

BOARD_ID = "7f3a09bc"

BLOCKS = [
    {"type": "text", "text": "Résumé — 東京"},
    {"type": "checklist", "items": ["Passport", "Map"]},
]

STATE = {
    "1": [0],
    "historical": {
        "keep": True,
        "values": [1, 2, 3],
        "label": "東京",
    },
}


@pytest.fixture
def reader():
    return importlib.import_module(
        "hermes_genui.core.board_page_snapshot"
    )


@pytest.fixture
def root(tmp_path):
    path = tmp_path / "authorized-profile" / store.STORE_DIR
    path.mkdir(parents=True)
    return path


def board_path(root):
    return root / f"{BOARD_ID}.json"


def state_path(root):
    return root / f"{BOARD_ID}.state.json"


def write_json(path, value):
    path.write_text(
        json.dumps(value, ensure_ascii=False),
        encoding="utf-8",
    )


def write_board(root, board=None):
    write_json(
        board_path(root),
        BLOCKS if board is None else board,
    )


def inventory(root):
    return {
        p.name: p.read_bytes()
        for p in root.iterdir()
        if p.is_file()
    }


def test_legacy_board_and_state_round_trip(reader, root):
    write_board(root)
    write_json(state_path(root), STATE)
    before = inventory(root)

    snapshot = reader.read_snapshot(BOARD_ID, root=root)

    assert snapshot.board == BLOCKS
    assert snapshot.state == STATE
    assert snapshot.board_version == 1
    assert inventory(root) == before


@pytest.mark.parametrize("explicit_version", [False, True])
def test_envelope_words_are_preserved(
    reader, root, explicit_version
):
    board = {
        "blocks": BLOCKS,
        "align": "center",
        "text_align": "left",
        "follow_ups": [{"label": "Continue", "run": "Go"}],
        "future_field": {"keep": True},
    }

    if explicit_version:
        board["version"] = 1

    write_board(root, board)
    write_json(state_path(root), STATE)

    snapshot = reader.read_snapshot(BOARD_ID, root=root)

    assert snapshot.board == board
    assert snapshot.state == STATE
    assert snapshot.board_version == 1


def test_genuinely_missing_state_is_empty_without_writing(
    reader, root
):
    write_board(root)

    snapshot = reader.read_snapshot(BOARD_ID, root=root)

    assert snapshot.state == {}
    assert snapshot.board_version == 1
    assert not state_path(root).exists()
    assert set(inventory(root)) == {f"{BOARD_ID}.json"}


def test_explicit_empty_state_is_valid(reader, root):
    write_board(root)
    write_json(state_path(root), {})

    assert reader.read_snapshot(
        BOARD_ID, root=root
    ).state == {}


def test_authorized_root_is_required(reader):
    with pytest.raises(TypeError):
        reader.read_snapshot(BOARD_ID)


@pytest.mark.parametrize(
    "block_id",
    [
        "",
        "../etc/passwd",
        "7F3A09BC",
        "7f3a09b",
        "7f3a09bcc",
        "7f3a09bc.json",
        "7f3a09bc\n",
        "7f3a09bc/../../other",
    ],
)
def test_malformed_ids_are_refused(reader, root, block_id):
    before = inventory(root)

    with pytest.raises(reader.SnapshotNotFound):
        reader.read_snapshot(block_id, root=root)

    assert inventory(root) == before


def test_missing_board_is_not_found(reader, root):
    with pytest.raises(reader.SnapshotNotFound):
        reader.read_snapshot(BOARD_ID, root=root)


def test_missing_store_is_not_found(reader, tmp_path):
    with pytest.raises(reader.SnapshotNotFound):
        reader.read_snapshot(
            BOARD_ID, root=tmp_path / "absent"
        )


def test_orphaned_state_does_not_create_board(reader, root):
    write_json(state_path(root), STATE)

    with pytest.raises(reader.SnapshotNotFound):
        reader.read_snapshot(BOARD_ID, root=root)


def test_foreign_profile_is_not_searched(
    reader, root, tmp_path, monkeypatch
):
    other = tmp_path / "other-profile" / store.STORE_DIR
    other.mkdir(parents=True)

    write_board(other)
    write_json(state_path(other), STATE)

    def forbidden(*args, **kwargs):
        raise AssertionError("Cross-profile lookup attempted")

    monkeypatch.setattr(store, "find_root", forbidden)
    monkeypatch.setattr(store, "profile_stores", forbidden)
    monkeypatch.setattr(store, "default_root", forbidden)

    with pytest.raises(reader.SnapshotNotFound):
        reader.read_snapshot(BOARD_ID, root=root)


def test_same_id_in_two_profiles_stays_separate(
    reader, root, tmp_path
):
    other = tmp_path / "other-profile" / store.STORE_DIR
    other.mkdir(parents=True)

    write_board(root)
    write_json(state_path(root), STATE)

    write_board(
        other,
        [{"type": "text", "text": "Foreign board"}],
    )
    write_json(state_path(other), {"foreign": True})

    snapshot = reader.read_snapshot(BOARD_ID, root=root)

    assert snapshot.board == BLOCKS
    assert snapshot.state == STATE


@pytest.mark.parametrize(
    "raw",
    [
        b"",
        b"[{broken",
        b"\xff",
        b"null",
        b"42",
        b"[]",
        b"{}",
        b'{"blocks":[]}',
        b'{"blocks":"not a list"}',
        b"[null]",
        b'[{"text":"missing type"}]',
        b'[{"type":"text","text":"a","text":"b"}]',
        b'[{"type":"text","value":NaN}]',
        b'[{"type":"text","value":Infinity}]',
        b'[{"type":"text","value":1e999}]',
        b'[{"type":"text","text":"\\ud800"}]',
        b'[{"type":"text","\\udfff":true}]',
    ],
)
def test_invalid_board_is_not_found(reader, root, raw):
    board_path(root).write_bytes(raw)

    with pytest.raises(reader.SnapshotNotFound):
        reader.read_snapshot(BOARD_ID, root=root)

    assert board_path(root).read_bytes() == raw


def test_oversized_board_is_refused(reader, root):
    raw = (
        b'[{"type":"text","text":"'
        + b"x" * store.BOARD_LIMIT
        + b'"}]'
    )

    board_path(root).write_bytes(raw)

    with pytest.raises(reader.SnapshotNotFound):
        reader.read_snapshot(BOARD_ID, root=root)


@pytest.mark.parametrize(
    "version",
    [None, True, False, 0, -1, 1.0, "1", 1 << 53],
)
def test_ambiguous_or_unsupported_version_is_conflict(
    reader, root, version
):
    write_board(root, {
        "blocks": BLOCKS,
        "version": version,
    })

    with pytest.raises(reader.SnapshotConflict):
        reader.read_snapshot(BOARD_ID, root=root)


def test_update_metadata_is_not_current_legacy_snapshot(
    reader, root
):
    write_board(root, {
        "blocks": BLOCKS,
        "version": 1,
        "updated_at": "2026-12-07T12:00:00Z",
    })

    with pytest.raises(reader.SnapshotConflict):
        reader.read_snapshot(BOARD_ID, root=root)


def test_history_sidecar_is_not_supported_v1_snapshot(
    reader, root
):
    write_board(root)

    write_json(
        root / f"{BOARD_ID}.versions.json",
        {"versions": [
            {"version": 1, "board": BLOCKS}
        ]},
    )

    with pytest.raises(reader.SnapshotConflict):
        reader.read_snapshot(BOARD_ID, root=root)


@pytest.mark.parametrize(
    "raw",
    [
        b"",
        b"{half",
        b"\xff",
        b"null",
        b"[]",
        b"true",
        b"42",
        b'{"1":[0],"1":[1]}',
        b'{"nested":{"x":1,"x":2}}',
        b'{"x":NaN}',
        b'{"x":Infinity}',
        b'{"x":-Infinity}',
        b'{"x":1e999}',
        b'{"x":"\\ud800"}',
        b'{"\\udfff":1}',
        b'{"x":9007199254740992}',
        b'{"x":-9007199254740992}',
        b'{"x":1e20}',
    ],
)
def test_invalid_state_is_conflict_not_empty(
    reader, root, raw
):
    write_board(root)
    state_path(root).write_bytes(raw)
    before = inventory(root)

    with pytest.raises(reader.SnapshotConflict):
        reader.read_snapshot(BOARD_ID, root=root)

    assert inventory(root) == before


def test_state_safe_integer_boundaries(reader, root):
    write_board(root)

    state = {
        "positive": 9007199254740991,
        "negative": -9007199254740991,
        "fraction": 0.25,
    }

    write_json(state_path(root), state)

    assert reader.read_snapshot(
        BOARD_ID, root=root
    ).state == state


def test_oversized_state_is_conflict(reader, root):
    write_board(root)

    raw = b'{"x":"' + b"x" * store.STATE_LIMIT + b'"}'
    state_path(root).write_bytes(raw)

    with pytest.raises(reader.SnapshotConflict):
        reader.read_snapshot(BOARD_ID, root=root)

    assert state_path(root).read_bytes() == raw


def test_exact_state_byte_limit_is_accepted(reader, root):
    write_board(root)

    state = {"x": "a" * (store.STATE_LIMIT - 9)}
    write_json(state_path(root), state)

    assert state_path(root).stat().st_size == store.STATE_LIMIT

    assert reader.read_snapshot(
        BOARD_ID, root=root
    ).state == state


def test_excessively_nested_state_is_refused(reader, root):
    write_board(root)

    raw = b'{"x":' + b"[" * 150 + b"0" + b"]" * 150 + b"}"
    state_path(root).write_bytes(raw)

    with pytest.raises(reader.SnapshotConflict):
        reader.read_snapshot(BOARD_ID, root=root)


def test_symlinked_foreign_board_is_refused(
    reader, root, tmp_path
):
    foreign = tmp_path / "foreign.json"
    write_json(foreign, BLOCKS)

    board_path(root).symlink_to(foreign)

    with pytest.raises(reader.SnapshotNotFound):
        reader.read_snapshot(BOARD_ID, root=root)


def test_symlinked_foreign_state_is_refused(
    reader, root, tmp_path
):
    write_board(root)

    foreign = tmp_path / "foreign-state.json"
    write_json(foreign, STATE)

    state_path(root).symlink_to(foreign)

    with pytest.raises(reader.SnapshotConflict):
        reader.read_snapshot(BOARD_ID, root=root)


def test_dangling_state_symlink_is_not_missing_state(
    reader, root, tmp_path
):
    write_board(root)

    state_path(root).symlink_to(
        tmp_path / "does-not-exist.json"
    )

    with pytest.raises(reader.SnapshotConflict):
        reader.read_snapshot(BOARD_ID, root=root)


def test_state_directory_is_not_missing_state(reader, root):
    write_board(root)
    state_path(root).mkdir()

    with pytest.raises(reader.SnapshotConflict):
        reader.read_snapshot(BOARD_ID, root=root)


@pytest.mark.parametrize("version", [2, 3, 999])
def test_edited_board_snapshot_never_reads_old_state(reader, root, monkeypatch, version):
    board = {"version": version, "blocks": BLOCKS, "updated_at": "2026-12-12T00:00:00Z"}
    write_board(root, board)
    (root / f"{BOARD_ID}.state.json").write_bytes(b"{invalid old state")
    (root / f"{BOARD_ID}.versions.json").write_bytes(b"{not read")
    observe = reader._observe

    def checked(directory, name, limit):
        assert name == f"{BOARD_ID}.json"
        return observe(directory, name, limit)

    monkeypatch.setattr(reader, "_observe", checked)
    snapshot = reader.read_snapshot(BOARD_ID, root=root)
    assert snapshot.board == board
    assert snapshot.board_version == version
    assert snapshot.state == {}


@pytest.mark.parametrize("stamp", [None, True, "", "  "])
def test_edited_board_invalid_update_metadata(reader, root, stamp):
    write_board(root, {"version": 2, "blocks": BLOCKS, "updated_at": stamp})
    with pytest.raises(reader.SnapshotConflict):
        reader.read_snapshot(BOARD_ID, root=root)
