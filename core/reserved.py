"""The boards reserved for each session's current turn, so the turn's end (or the next message) can give up on one
nobody filled. In memory only: a restart forgets them, and the store's own sweep (store.sweep_reservations) is the
net under that.

note("s1", "7f3a09bc"); settle("s1") → hides every still-building reservation of s1 and forgets it
lead_in_line("s1") → '\\n::blocks{id="7f3a09bc"}\\n' once (the helper puts it at the start of the reply, right
before the board call), then None; claimed_for("s1") → "7f3a09bc" while that board is being built
"""

import threading

from . import store

MAX_SESSIONS = 200

_lock = threading.Lock()
_held: dict[str, list[str]] = {}
_claimed: dict[str, str] = {}  # session → the address whose tag the helper has put (or is putting) in the reply


def note(session_id: str, block_id: str) -> None:
    """Remember a board reserved for this session's turn."""
    if not session_id:
        return
    with _lock:
        _held.setdefault(session_id, []).append(block_id)
        while len(_held) > MAX_SESSIONS:
            _held.pop(next(iter(_held)))


def settle(session_id: str) -> int:
    """Give up on this session's reservations that were never filled (they stop drawing); answers how many. A board
    that got its first draft is left exactly as it is. Never raises: a reply must still go out."""
    with _lock:
        ids = _held.pop(session_id, [])
        _claimed.pop(session_id, None)
    gone = 0
    for block_id in ids:
        try:
            gone += 1 if store.abandon(block_id) else 0
        except Exception:  # noqa: BLE001
            pass
    return gone


def lead_in_line(session_id: object) -> str | None:
    """The line the tool-progress helper writes at the start of the reply, right before the board call: the tag of the
    board reserved for this session's turn, so the board appears (still building) in the reply while it is drawn.
    Handed out once per reservation; None when the turn reserved nothing, the board is no longer building, or the line
    was already used. Runs inside the helper's stream: it never raises.

    lead_in_line("s1") → '\\n::blocks{id="7f3a09bc"}\\n';  again → None;  lead_in_line("other") → None
    """
    try:
        if not isinstance(session_id, str) or not session_id:
            return None
        with _lock:
            ids = list(_held.get(session_id, []))
            taken = _claimed.get(session_id)
        for block_id in reversed(ids):
            if block_id == taken:
                return None  # this turn's line is already out
            if store.is_building(store.load(block_id, root=store.default_root())):
                with _lock:
                    _claimed[session_id] = block_id
                    while len(_claimed) > MAX_SESSIONS:
                        _claimed.pop(next(iter(_claimed)))
                return f'\n::blocks{{id="{block_id}"}}\n'
            return None
        return None
    except Exception:  # noqa: BLE001 - a failing lookup must leave the reply untouched
        return None


def claimed_for(session_id: object) -> str | None:
    """The address whose tag is already in this session's reply and whose board is still waiting for its blocks (so a
    board call that forgot its `target` fills THIS board instead of starting a second one). None otherwise.

    claimed_for("s1") → "7f3a09bc" after lead_in_line("s1"); None once that board is filled or given up
    """
    if not isinstance(session_id, str) or not session_id:
        return None
    with _lock:
        block_id = _claimed.get(session_id)
    if block_id is None:
        return None
    try:
        return block_id if store.is_building(store.load(block_id, root=store.default_root())) else None
    except Exception:  # noqa: BLE001
        return None
