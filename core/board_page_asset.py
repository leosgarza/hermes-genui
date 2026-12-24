"""Read the trusted, packaged standalone renderer without runtime compilation."""

import os
import re
import stat
from pathlib import Path
from typing import NamedTuple

from .board_page_html import MAX_PAGE_BYTES, PageUnavailable, _verified_renderer

_ASSET_DIR = Path(__file__).resolve().parent / "assets"


class AssetUnavailable(RuntimeError):
    """The installed standalone asset pair is missing, unsafe or inconsistent."""


class RendererAsset(NamedTuple):
    renderer: bytes
    expected_sha256: str


def _read_asset(directory: int, name: str, limit: int) -> bytes:
    # The directory descriptor anchors both reads to the same package folder.
    flags = os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK | os.O_CLOEXEC
    fd = os.open(name, flags, dir_fd=directory)
    try:
        before = os.fstat(fd)
        if not stat.S_ISREG(before.st_mode) or before.st_size > limit:
            raise AssetUnavailable("Standalone renderer unavailable")
        # Keep descriptor ownership here; the stream does not close it.
        with os.fdopen(fd, "rb", closefd=False) as stream:
            data = stream.read(limit + 1)
        after = os.fstat(fd)
        if (
            len(data) > limit or len(data) != before.st_size
            or (before.st_size, before.st_mtime_ns, before.st_ctime_ns)
            != (after.st_size, after.st_mtime_ns, after.st_ctime_ns)
        ):
            raise AssetUnavailable("Standalone renderer unavailable")
        return data
    finally:
        os.close(fd)


def load_renderer() -> RendererAsset:
    """Load a fresh, verified pair from fixed package-relative paths."""
    try:
        flags = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW | os.O_CLOEXEC
        directory = os.open(_ASSET_DIR, flags)
        try:
            metadata = _read_asset(directory, "standalone.sha256", 65)
            if re.fullmatch(rb"[0-9a-f]{64}\n", metadata) is None:
                raise AssetUnavailable("Standalone renderer unavailable")
            expected = metadata[:-1].decode("ascii")
            renderer = _read_asset(directory, "standalone.js", MAX_PAGE_BYTES)
            _verified_renderer(renderer, expected)
            return RendererAsset(renderer, expected)
        finally:
            os.close(directory)
    except (OSError, PageUnavailable, AttributeError, NotImplementedError) as exc:
        raise AssetUnavailable("Standalone renderer unavailable") from exc
