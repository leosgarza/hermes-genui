"""Read a bounded, profile-scoped snapshot for a standalone board page.

The caller must supply the already authorized profile's store. This
module neither resolves authorization nor searches other profiles.

Repeated observations detect changes during retrieval, but are not
a transaction across the existing independent board/state writers.
"""

import errno
import json
import math
import os
import re
import stat
from pathlib import Path
from typing import NamedTuple

from .store import BOARD_LIMIT, HISTORY_SUFFIX, ID_PATTERN, STATE_LIMIT

MAX_ATTEMPTS = 3
MAX_JSON_DEPTH = 128
MAX_SAFE_INTEGER = (1 << 53) - 1


class SnapshotNotFound(LookupError):
    """The requested board is missing, malformed or not readable as a board."""


class SnapshotConflict(ValueError):
    """The board version or stored state is unsupported or ambiguous."""


class SnapshotUnavailable(RuntimeError):
    """A stable snapshot could not be obtained safely."""


class BoardSnapshot(NamedTuple):
    board: list | dict
    state: dict
    board_version: int


class _Changed(Exception):
    """An observed file or store changed during retrieval."""


class _File(NamedTuple):
    kind: str
    stamp: tuple[int, ...] | None = None
    data: bytes | None = None


def _stamp(info: os.stat_result) -> tuple[int, ...]:
    # Access times are intentionally excluded: reading may change them.
    return (
        info.st_dev,
        info.st_ino,
        info.st_mode,
        info.st_size,
        info.st_mtime_ns,
        info.st_ctime_ns,
    )


def _identity(info: os.stat_result) -> tuple[int, ...]:
    return info.st_dev, info.st_ino, info.st_mode


def _stat_at(directory: int, name: str) -> os.stat_result | None:
    try:
        return os.stat(
            name,
            dir_fd=directory,
            follow_symlinks=False,
        )
    except FileNotFoundError:
        return None


def _observe(
    directory: int,
    name: str,
    limit: int,
) -> _File:
    """Read at most limit + 1 bytes from a regular, non-symlink file."""

    before = _stat_at(directory, name)

    if before is None:
        return _File("missing")

    expected = _stamp(before)

    if not stat.S_ISREG(before.st_mode):
        return _File("invalid", expected)

    if before.st_size > limit:
        return _File("oversized", expected)

    flags = (
        os.O_RDONLY
        | os.O_NOFOLLOW
        | os.O_NONBLOCK
        | os.O_CLOEXEC
    )

    try:
        fd = os.open(name, flags, dir_fd=directory)
    except OSError as exc:
        if exc.errno in (
            errno.ENOENT,
            errno.ELOOP,
            errno.ENOTDIR,
        ):
            raise _Changed from None
        raise

    with os.fdopen(fd, "rb") as handle:
        opened = os.fstat(handle.fileno())

        if (
            not stat.S_ISREG(opened.st_mode)
            or _stamp(opened) != expected
        ):
            raise _Changed

        data = handle.read(limit + 1)
        after = os.fstat(handle.fileno())

        if _stamp(after) != expected:
            raise _Changed

        if len(data) != before.st_size:
            raise _Changed

    current = _stat_at(directory, name)

    if current is None or _stamp(current) != expected:
        raise _Changed

    if len(data) > limit:
        return _File("oversized", expected)

    return _File("regular", expected, data)


def _history_stamp(
    directory: int,
    name: str,
) -> tuple[int, ...] | None:
    # Observe history metadata only; never follow or read its contents.
    info = _stat_at(directory, name)
    return _stamp(info) if info is not None else None


def _unique_object(pairs: list[tuple[str, object]]) -> dict:
    result = {}

    for key, value in pairs:
        if key in result:
            raise ValueError("Duplicate JSON key")
        result[key] = value

    return result


def _reject_constant(value: str):
    raise ValueError("Nonfinite JSON constant")


def _validate_json(
    value: object,
    *,
    state: bool,
    depth: int = 0,
) -> None:
    if depth > MAX_JSON_DEPTH:
        raise ValueError("JSON nesting limit exceeded")

    if isinstance(value, str):
        # Also rejects surrogate code points produced by JSON
        # escape sequences, not only malformed UTF-8 on disk.
        value.encode("utf-8", errors="strict")

    elif isinstance(value, dict):
        for key, item in value.items():
            key.encode("utf-8", errors="strict")
            _validate_json(
                item,
                state=state,
                depth=depth + 1,
            )

    elif isinstance(value, list):
        for item in value:
            _validate_json(
                item,
                state=state,
                depth=depth + 1,
            )

    elif isinstance(value, float):
        if not math.isfinite(value):
            raise ValueError("Nonfinite JSON number")

        if (
            state
            and value.is_integer()
            and abs(value) > MAX_SAFE_INTEGER
        ):
            raise ValueError("Unsafe state integer")

    elif type(value) is int:
        if state and abs(value) > MAX_SAFE_INTEGER:
            raise ValueError("Unsafe state integer")


def _decode_json(data: bytes, *, state: bool):
    value = json.loads(
        data.decode("utf-8", errors="strict"),
        object_pairs_hook=_unique_object,
        parse_constant=_reject_constant,
    )

    _validate_json(value, state=state)

    return value


def _decode_board(observed: _File) -> list | dict:
    if observed.kind != "regular" or observed.data is None:
        raise SnapshotNotFound("Board not found")

    try:
        board = _decode_json(observed.data, state=False)
    except (ValueError, RecursionError):
        raise SnapshotNotFound("Board not found") from None

    if isinstance(board, dict):
        blocks = board.get("blocks")
    elif isinstance(board, list):
        blocks = board
    else:
        blocks = None

    if not isinstance(blocks, list) or not blocks:
        raise SnapshotNotFound("Board not found")

    for block in blocks:
        if not isinstance(block, dict):
            raise SnapshotNotFound("Board not found")

        kind = block.get("type")

        if not isinstance(kind, str) or not kind.strip():
            raise SnapshotNotFound("Board not found")

    _current_version(board)
    return board


def _current_version(board: list | dict) -> int:
    """Accept only a positive, exactly representable stored version."""
    if not isinstance(board, dict):
        return 1
    version = board.get("version", 1)
    if type(version) is not int or not 1 <= version <= MAX_SAFE_INTEGER:
        raise SnapshotConflict("Unsupported board version")
    if "updated_at" in board:
        stamp = board["updated_at"]
        if version == 1 or not isinstance(stamp, str) or not stamp.strip():
            raise SnapshotConflict("Invalid update metadata")
    return version


def _decode_state(observed: _File) -> dict:
    if observed.kind == "missing":
        return {}

    if observed.kind != "regular" or observed.data is None:
        raise SnapshotConflict("Invalid stored state")

    try:
        state = _decode_json(observed.data, state=True)
    except (ValueError, RecursionError):
        raise SnapshotConflict("Invalid stored state") from None

    if not isinstance(state, dict):
        raise SnapshotConflict("Invalid stored state")

    return state


def _verify_store(
    root: Path,
    directory: int,
) -> None:
    try:
        current = root.stat(follow_symlinks=False)
    except FileNotFoundError:
        raise _Changed from None

    if _identity(current) != _identity(os.fstat(directory)):
        raise _Changed


def _read_attempt(block_id: str, root: Path) -> BoardSnapshot:
    board_name = f"{block_id}.json"
    state_name = f"{block_id}.state.json"
    history_name = f"{block_id}{HISTORY_SUFFIX}"

    # Hold an open directory descriptor so file operations do not
    # independently resolve the store path on every read.
    flags = (
        os.O_RDONLY
        | os.O_DIRECTORY
        | os.O_NOFOLLOW
        | os.O_CLOEXEC
    )

    try:
        directory = os.open(root, flags)
    except FileNotFoundError:
        raise SnapshotNotFound("Board not found") from None

    try:
        first_board = _observe(
            directory, board_name, BOARD_LIMIT,
        )

        try:
            board = _decode_board(first_board)
        except (SnapshotNotFound, SnapshotConflict):
            # Classify only after confirming the observation.
            # An invalid or missing board never requires a state read.
            again = _observe(
                directory, board_name, BOARD_LIMIT,
            )

            _verify_store(root, directory)

            if again != first_board:
                raise _Changed

            raise

        version = _current_version(board)
        first_history = _history_stamp(directory, history_name)

        if version > 1:
            # Preview the current content only. Saved answers need identity
            # migration before they can safely accompany an edited board.
            # Never read the saved-state or archived-board contents here.
            second_history = _history_stamp(directory, history_name)
            second_board = _observe(directory, board_name, BOARD_LIMIT)
            _verify_store(root, directory)
            if first_board != second_board or first_history != second_history:
                raise _Changed
            return BoardSnapshot(board=board, state={}, board_version=version)

        if first_history is not None:
            # Unsupported history is sufficient reason to refuse.
            second_history = _history_stamp(
                directory, history_name,
            )

            second_board = _observe(
                directory, board_name, BOARD_LIMIT,
            )

            _verify_store(root, directory)

            if (
                first_history != second_history
                or first_board != second_board
            ):
                raise _Changed

            raise SnapshotConflict("Board history is unsupported")

        first_state = _observe(
            directory, state_name, STATE_LIMIT,
        )

        second_state = _observe(
            directory, state_name, STATE_LIMIT,
        )

        second_history = _history_stamp(
            directory, history_name,
        )

        second_board = _observe(
            directory, board_name, BOARD_LIMIT,
        )

        _verify_store(root, directory)

        if (
            first_board != second_board
            or first_state != second_state
            or first_history != second_history
        ):
            raise _Changed

        state = _decode_state(first_state)

        return BoardSnapshot(
            board=board,
            state=state,
            board_version=1,
        )

    finally:
        os.close(directory)


def read_snapshot(
    block_id: str,
    *,
    root: Path,
) -> BoardSnapshot:
    """Read a current board from one explicitly supplied store.

    No default root, cross-profile search, history retrieval, or
    mutation is permitted here.
    """

    if (
        not isinstance(block_id, str)
        or not re.fullmatch(ID_PATTERN, block_id)
    ):
        raise SnapshotNotFound("Board not found")

    folder = Path(root)

    for _ in range(MAX_ATTEMPTS):
        try:
            return _read_attempt(block_id, folder)
        except _Changed:
            continue
        except OSError:
            raise SnapshotUnavailable(
                "Board snapshot unavailable"
            ) from None

    raise SnapshotUnavailable("Board snapshot did not stabilize")
