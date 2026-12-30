"""Read files of one folder without following a link: by an open folder where the system has one, by path on Windows.

macOS and Linux can keep a folder open and read "this name inside it", so nobody can swap the folder halfway. Python
has none of that on Windows (no os.O_DIRECTORY, no dir_fd). There the folder is its path, links and junctions are
refused before each read, and a file is compared by size and time around it. That is a little weaker: a file could be
swapped between the check and the read, and is then noticed by its size, time or content, not by its identity.
"""

import errno
import os
import stat
from pathlib import Path
from typing import NamedTuple

# What Windows calls a link to another place: a symbolic link, or a junction (a folder link, which Python's own
# is_symlink() doesn't count). Other marked files, such as OneDrive's, are ordinary files.
LINK_TAGS = (0xA000000C, 0xA0000003)


class ByPath(NamedTuple):
    """A folder that can't be held open: where it is, and which one it was when first looked at."""

    path: Path
    which: tuple[int, int, int]


def by_path() -> bool:
    """Whether this system can't hold a folder open (Windows)."""
    return not hasattr(os, "O_DIRECTORY")


def is_link(info: os.stat_result) -> bool:
    """Whether an lstat result is a symbolic link or a Windows junction."""
    return stat.S_ISLNK(info.st_mode) or getattr(info, "st_reparse_tag", 0) in LINK_TAGS


def _which(info: os.stat_result) -> tuple[int, int, int]:
    return info.st_dev, info.st_ino, info.st_mode


def open_folder(folder: Path) -> int | ByPath:
    """A real folder, held open; by its path on Windows. OSError for a link or anything that isn't a folder."""
    if not by_path():
        return os.open(folder, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW | os.O_CLOEXEC)
    info = os.lstat(folder)
    if is_link(info) or not stat.S_ISDIR(info.st_mode):
        raise NotADirectoryError(errno.ENOTDIR, "Not a real folder")
    return ByPath(Path(folder), _which(info))


def close_folder(folder: int | ByPath) -> None:
    if isinstance(folder, int):
        os.close(folder)


def stat_in(folder: int | ByPath, name: str) -> os.stat_result:
    """A file's facts, never those of what it links to."""
    if isinstance(folder, int):
        return os.stat(name, dir_fd=folder, follow_symlinks=False)
    return os.lstat(folder.path / name)


def open_in(folder: int | ByPath, name: str) -> int:
    """A file of the folder, open for reading bytes. OSError for a link."""
    if isinstance(folder, int):
        return os.open(name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK | os.O_CLOEXEC, dir_fd=folder)
    info = os.lstat(folder.path / name)
    if is_link(info) or not stat.S_ISREG(info.st_mode):
        raise OSError(errno.ELOOP, "Not a regular file")
    # Without O_BINARY, Windows turns \r\n into \n and stops at a Ctrl-Z byte.
    return os.open(folder.path / name, os.O_RDONLY | getattr(os, "O_BINARY", 0) | getattr(os, "O_NOINHERIT", 0))


def stamp(info: os.stat_result) -> tuple[int, ...]:
    """What tells that a file changed. Access times are left out: reading may change them. On Windows the same file can
    have another device, number, mode or creation time by path than when open, so only its kind, size and time count."""
    if by_path():
        return stat.S_IFMT(info.st_mode), int(is_link(info)), info.st_size, info.st_mtime_ns
    return info.st_dev, info.st_ino, info.st_mode, info.st_size, info.st_mtime_ns, info.st_ctime_ns


def still_there(folder: int | ByPath, root: Path) -> bool:
    """Whether the path still names the folder that was opened. FileNotFoundError when it names nothing."""
    now = Path(root).stat(follow_symlinks=False)
    if isinstance(folder, int):
        return _which(now) == _which(os.fstat(folder))
    return _which(now) == folder.which and not is_link(now)
