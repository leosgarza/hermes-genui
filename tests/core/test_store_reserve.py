"""Reserved boards: an address handed out BEFORE the blocks exist (live boards via the tool-progress plugin).

reserve() writes an empty "building" board; the first real write into it is the board's FIRST DRAFT (no version, no
history); stream_draft() may grow it while building; abandon() hides one that never got filled.
"""

import importlib
import json
import os
import time

import pytest

from conftest import load_plugin_package

load_plugin_package()
store = importlib.import_module("hermes_genui.core.store")

CALLOUT = {"type": "callout", "tone": "info", "title": "T", "text": "x"}
KPIS = {"type": "kpis", "items": [{"label": "A", "value": 1}]}


def read(root, block_id):
    return json.loads((root / f"{block_id}.json").read_text())


def test_reserve_writes_an_empty_building_board_at_a_fresh_address(tmp_path):
    block_id = store.reserve(root=tmp_path)
    assert len(block_id) == 8
    board = read(tmp_path, block_id)
    assert board["building"] is True
    assert isinstance(board["reserved_at"], str)
    assert len(board["blocks"]) == 1 and board["blocks"][0]["type"] == "callout"
    assert store.reserve(root=tmp_path) != block_id


def test_the_first_write_is_a_first_draft_not_an_update(tmp_path):
    block_id = store.reserve(root=tmp_path)
    store.update(block_id, [CALLOUT, KPIS], root=tmp_path)
    board = read(tmp_path, block_id)
    assert board == {"blocks": [CALLOUT, KPIS]}  # flag gone, no version, no updated_at
    assert not (tmp_path / f"{block_id}.versions.json").exists()


def test_a_first_draft_keeps_the_boards_own_words(tmp_path):
    block_id = store.reserve(root=tmp_path)
    store.update(block_id, {"align": "center", "blocks": [CALLOUT]}, root=tmp_path)
    assert read(tmp_path, block_id) == {"align": "center", "blocks": [CALLOUT]}


def test_the_second_write_is_a_normal_versioned_update(tmp_path):
    block_id = store.reserve(root=tmp_path)
    store.update(block_id, [CALLOUT, KPIS], root=tmp_path)
    store.update(block_id, [CALLOUT], root=tmp_path)
    board = read(tmp_path, block_id)
    assert board["version"] == 2 and "building" not in board
    assert (tmp_path / f"{block_id}.versions.json").exists()


def test_an_ordinary_board_still_updates_exactly_as_before(tmp_path):
    block_id = store.save([CALLOUT], root=tmp_path)
    store.update(block_id, [KPIS], root=tmp_path)
    assert read(tmp_path, block_id)["version"] == 2


def test_stream_draft_grows_the_building_board_and_keeps_it_building(tmp_path):
    block_id = store.reserve(root=tmp_path)
    reserved_at = read(tmp_path, block_id)["reserved_at"]
    assert store.stream_draft(block_id, [CALLOUT], root=tmp_path) is True
    assert read(tmp_path, block_id) == {"building": True, "reserved_at": reserved_at, "blocks": [CALLOUT]}
    assert store.stream_draft(block_id, [CALLOUT, KPIS], root=tmp_path) is True
    assert store.blocks_of(read(tmp_path, block_id)) == [CALLOUT, KPIS]
    assert not (tmp_path / f"{block_id}.versions.json").exists()


def test_stream_draft_never_touches_a_settled_board(tmp_path):
    block_id = store.save([CALLOUT], root=tmp_path)
    assert store.stream_draft(block_id, [KPIS], root=tmp_path) is False
    assert store.load(block_id, tmp_path) == [CALLOUT]


def test_stream_draft_refuses_unknown_and_malformed_addresses(tmp_path):
    assert store.stream_draft("0badc0de", [CALLOUT], root=tmp_path) is False
    assert store.stream_draft("../etc/passwd", [CALLOUT], root=tmp_path) is False


def test_stream_draft_over_the_limit_is_refused_and_writes_nothing(tmp_path):
    block_id = store.reserve(root=tmp_path)
    before = (tmp_path / f"{block_id}.json").read_text()
    huge = [{"type": "text", "text": "x" * store.BOARD_LIMIT}]
    with pytest.raises(store.BoardTooBig):
        store.stream_draft(block_id, huge, root=tmp_path)
    assert (tmp_path / f"{block_id}.json").read_text() == before


def test_abandon_hides_a_board_that_never_got_filled(tmp_path):
    block_id = store.reserve(root=tmp_path)
    assert store.abandon(block_id, root=tmp_path) is True
    board = read(tmp_path, block_id)
    assert board == {"abandoned": True, "blocks": []}
    assert store.blocks_of(board) == []


def test_abandon_leaves_a_filled_board_alone(tmp_path):
    block_id = store.reserve(root=tmp_path)
    store.update(block_id, [CALLOUT], root=tmp_path)
    assert store.abandon(block_id, root=tmp_path) is False
    assert store.blocks_of(read(tmp_path, block_id)) == [CALLOUT]


def test_a_late_fill_of_an_abandoned_board_is_still_a_first_draft(tmp_path):
    block_id = store.reserve(root=tmp_path)
    store.abandon(block_id, root=tmp_path)
    store.update(block_id, [CALLOUT], root=tmp_path)
    assert read(tmp_path, block_id) == {"blocks": [CALLOUT]}


def test_sweep_abandons_only_old_placeholder_only_reservations(tmp_path):
    old = store.reserve(root=tmp_path)
    fresh = store.reserve(root=tmp_path)
    plain = store.save([CALLOUT], root=tmp_path)
    long_ago = time.time() - store.RESERVATION_TTL_S - 60
    os.utime(tmp_path / f"{old}.json", (long_ago, long_ago))
    os.utime(tmp_path / f"{plain}.json", (long_ago, long_ago))
    assert store.sweep_reservations(root=tmp_path) == 1
    assert read(tmp_path, old) == {"abandoned": True, "blocks": []}
    assert read(tmp_path, fresh)["building"] is True
    assert store.load(plain, tmp_path) == [CALLOUT]


def test_reserve_sweeps_as_it_goes(tmp_path):
    old = store.reserve(root=tmp_path)
    long_ago = time.time() - store.RESERVATION_TTL_S - 60
    os.utime(tmp_path / f"{old}.json", (long_ago, long_ago))
    store.reserve(root=tmp_path)
    assert read(tmp_path, old)["abandoned"] is True


def test_is_reservation_reads_both_words():
    assert store.is_reservation({"building": True, "blocks": []})
    assert store.is_reservation({"abandoned": True, "blocks": []})
    assert not store.is_reservation({"blocks": []}) and not store.is_reservation([CALLOUT])
    assert not store.is_reservation({"building": "yes"})


def test_clear_draft_puts_the_placeholder_back_and_keeps_the_reservation_time(tmp_path):
    block_id = store.reserve(root=tmp_path)
    reserved_at = read(tmp_path, block_id)["reserved_at"]
    store.stream_draft(block_id, [CALLOUT, KPIS], root=tmp_path)
    assert store.clear_draft(block_id, root=tmp_path) is True
    board = read(tmp_path, block_id)
    assert board["building"] is True and board["reserved_at"] == reserved_at
    assert len(board["blocks"]) == 1 and board["blocks"][0]["title"] == "Building your board…"


def test_clear_draft_leaves_anything_else_alone(tmp_path):
    plain = store.save([CALLOUT], root=tmp_path)
    assert store.clear_draft(plain, root=tmp_path) is False and store.load(plain, tmp_path) == [CALLOUT]
    assert store.clear_draft("0badc0de", root=tmp_path) is False
