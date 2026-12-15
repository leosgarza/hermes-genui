"""Draft and final writes of a building board exclude each other (one flock per board), so a late draft can never
overwrite the final board, nor bring back a cleared or abandoned one. Interleavings are forced, not hoped for."""

import importlib
import json
import subprocess
import sys
import threading

from conftest import load_plugin_package

load_plugin_package()
store = importlib.import_module("hermes_genui.core.store")

DRAFT = {"type": "callout", "tone": "info", "title": "partial", "text": "x"}
FINAL = [{"type": "heading", "text": "FINAL"}, {"type": "callout", "tone": "info", "title": "all", "text": "y"}]


def read(root, block_id):
    return json.loads((root / f"{block_id}.json").read_text())


def paused_draft(monkeypatch, tmp_path, block_id, **kwargs):
    """Start a draft in a thread and hold it right before it writes. Returns (thread, release, other_writes_during)."""
    reached, release = threading.Event(), threading.Event()
    real = store._write_whole
    me = {}

    def hooked(path, text):
        if threading.current_thread() is me.get("t") and not reached.is_set():
            reached.set()
            assert release.wait(10)
        real(path, text)

    monkeypatch.setattr(store, "_write_whole", hooked)
    thread = threading.Thread(target=lambda: store.stream_draft(block_id, [DRAFT], tmp_path, **kwargs))
    me["t"] = thread
    thread.start()
    assert reached.wait(10)
    return thread, release


def run_while_held(action, release, thread):
    """Start `action` in its own thread while the draft holds the lock; it must not finish until the draft does."""
    done = threading.Event()
    box = {}

    def go():
        try:
            box["result"] = action()
        except Exception as error:  # noqa: BLE001
            box["error"] = error
        done.set()

    worker = threading.Thread(target=go)
    worker.start()
    assert not done.wait(0.3), "the final write ran in the middle of the draft's read-check-write"
    release.set()
    thread.join(10)
    worker.join(10)
    assert done.is_set()
    return box


def test_a_late_draft_cannot_overwrite_the_final_board(tmp_path, monkeypatch):
    block_id = store.reserve(root=tmp_path)
    thread, release = paused_draft(monkeypatch, tmp_path, block_id)
    box = run_while_held(lambda: store.update(block_id, FINAL, root=tmp_path), release, thread)
    assert "error" not in box
    board = read(tmp_path, block_id)
    assert board == {"blocks": FINAL} or board == FINAL  # the final board, whole
    assert not isinstance(board, dict) or "building" not in board


def test_the_draft_that_comes_after_the_final_write_writes_nothing(tmp_path):
    block_id = store.reserve(root=tmp_path)
    store.update(block_id, FINAL, root=tmp_path)
    assert store.stream_draft(block_id, [DRAFT], tmp_path) is False
    assert read(tmp_path, block_id) == FINAL or read(tmp_path, block_id) == {"blocks": FINAL}


def test_a_late_draft_cannot_bring_back_an_abandoned_board(tmp_path, monkeypatch):
    block_id = store.reserve(root=tmp_path)
    thread, release = paused_draft(monkeypatch, tmp_path, block_id)
    box = run_while_held(lambda: store.abandon(block_id, tmp_path), release, thread)
    assert box.get("result") is True
    assert read(tmp_path, block_id) == {"abandoned": True, "blocks": []}
    assert store.stream_draft(block_id, [DRAFT], tmp_path) is False


def test_a_late_draft_cannot_overwrite_a_clear(tmp_path, monkeypatch):
    block_id = store.reserve(root=tmp_path)
    thread, release = paused_draft(monkeypatch, tmp_path, block_id, call_id="c1")
    box = run_while_held(lambda: store.clear_draft(block_id, tmp_path, call_id="c1"), release, thread)
    assert box.get("result") is True
    assert read(tmp_path, block_id)["blocks"][0]["title"] == "Building your board…"  # the clear came last
    assert store.stream_draft(block_id, [DRAFT], tmp_path, call_id="c1") is False  # and c1 stays cleared


def test_the_generation_goes_up_when_a_board_is_filled_or_cleared(tmp_path):
    block_id = store.reserve(root=tmp_path)
    first = store.draft_gen(block_id, tmp_path)
    assert store.stream_draft(block_id, [DRAFT], tmp_path, gen=first) is True
    store.clear_draft(block_id, tmp_path)
    assert store.stream_draft(block_id, [DRAFT], tmp_path, gen=first) is False  # an older generation: dropped
    assert store.stream_draft(block_id, [DRAFT], tmp_path, gen=store.draft_gen(block_id, tmp_path)) is True
    store.update(block_id, FINAL, root=tmp_path)
    assert store.stream_draft(block_id, [DRAFT], tmp_path, gen=store.draft_gen(block_id, tmp_path)) is False


def test_clearing_one_call_leaves_a_replacement_calls_pieces(tmp_path):
    block_id = store.reserve(root=tmp_path)
    store.stream_draft(block_id, [DRAFT], tmp_path, call_id="old")
    store.stream_draft(block_id, [FINAL[0]], tmp_path, call_id="new")
    assert store.clear_draft(block_id, tmp_path, call_id="old") is True
    assert read(tmp_path, block_id)["blocks"] == [FINAL[0]]
    assert store.stream_draft(block_id, [DRAFT], tmp_path, call_id="old") is False


def test_the_lock_holds_across_processes(tmp_path):
    """The gateway's tool call and the dashboard's route are different processes: another process holding the board's
    lock keeps the final write waiting."""
    block_id = store.reserve(root=tmp_path)
    holder = subprocess.Popen(
        [sys.executable, "-c",
         "import fcntl,sys,time;h=open(sys.argv[1],'a+');fcntl.flock(h,fcntl.LOCK_EX)\n"
         "print('held',flush=True);time.sleep(1.5)",
         str(tmp_path / f"{block_id}.lock")],
        stdout=subprocess.PIPE, text=True)
    try:
        assert holder.stdout.readline().strip() == "held"
        finished = threading.Event()
        worker = threading.Thread(target=lambda: (store.update(block_id, FINAL, root=tmp_path), finished.set()))
        worker.start()
        assert not finished.wait(0.5)
        worker.join(10)
        assert finished.is_set()
    finally:
        holder.wait(10)
