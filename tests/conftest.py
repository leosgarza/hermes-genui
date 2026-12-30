"""Load the plugin the way Hermes does: its folder imported as one package (`hermes_genui`), so core/, tools/, hooks/
and blocks/ keep their relative imports. Tests then import its modules by name, e.g.
importlib.import_module("hermes_genui.core.store"). The plugin folder itself is not put on sys.path, so its
package names (tools, core, ...) can't shadow Hermes's own."""

import os
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent


def load_plugin_package():
    """Import this folder as the package `hermes_genui`, the way Hermes loads a plugin."""
    import importlib.util

    if "hermes_genui" in sys.modules:
        return sys.modules["hermes_genui"]
    spec = importlib.util.spec_from_file_location(
        "hermes_genui", ROOT / "__init__.py", submodule_search_locations=[str(ROOT)]
    )
    package = importlib.util.module_from_spec(spec)
    sys.modules["hermes_genui"] = package
    spec.loader.exec_module(package)
    return package


@pytest.fixture(autouse=True)
def videos_are_not_asked_about(monkeypatch):
    """No test asks YouTube or Vimeo anything: neither answers here, so a video is kept as it was written. A test about
    the answers gives videos.new_client one of its own."""
    import importlib

    import httpx

    load_plugin_package()
    videos = importlib.import_module("hermes_genui.tools.videos")

    def down(request):
        raise httpx.ConnectError("no network in tests")

    monkeypatch.setattr(videos, "new_client", lambda: httpx.Client(transport=httpx.MockTransport(down)))


FOLDER_FLAGS = ("O_DIRECTORY", "O_NOFOLLOW", "O_NONBLOCK", "O_CLOEXEC")


@pytest.fixture(params=["held open", "by path"])
def folder_reads(request, monkeypatch):
    """Runs a test twice: with the folder held open (macOS, Linux) and by path, with everything Python lacks on Windows
    taken away (core/held_folder.py)."""
    if request.param == "held open":
        if not hasattr(os, "O_DIRECTORY"):
            pytest.skip("this system can't hold a folder open")
        return request.param

    def without_dir_fd(call):
        def windows(*args, dir_fd=None, **kwargs):
            if dir_fd is not None:
                raise NotImplementedError("dir_fd unavailable on this platform")
            return call(*args, **kwargs)
        return windows

    for flag in FOLDER_FLAGS:
        monkeypatch.delattr(os, flag, raising=False)
    monkeypatch.setattr(os, "open", without_dir_fd(os.open))
    monkeypatch.setattr(os, "stat", without_dir_fd(os.stat))
    return request.param
