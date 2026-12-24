"""Failure cleanup and isolation of individual atomic writes."""

import errno
import importlib
import os
import stat
from pathlib import Path

import pytest

from conftest import load_plugin_package

load_plugin_package()

store = importlib.import_module("hermes_genui.core.store")


@pytest.mark.parametrize("existing", [False, True])
def test_failed_publication_cleans_only_its_own_temp(
    tmp_path, monkeypatch, existing
):
    target = tmp_path / "board.json"
    unrelated = tmp_path / "unrelated.tmp"
    unrelated.write_text("Keep me", encoding="utf-8")

    if existing:
        target.write_text("Original", encoding="utf-8")

    original_replace = os.replace
    observed = []

    def refuse(src, dst, *args, **kwargs):
        if Path(dst) != target:
            return original_replace(src, dst, *args, **kwargs)

        temporary = Path(src)
        observed.append(temporary)

        assert temporary.parent == target.parent
        assert temporary != target
        assert temporary.read_text(encoding="utf-8") == "New data"

        if existing:
            assert target.read_text(encoding="utf-8") == "Original"
        else:
            assert not target.exists()

        raise PermissionError(
            errno.EACCES, "Injected publication failure"
        )

    monkeypatch.setattr(os, "replace", refuse)

    with pytest.raises(PermissionError) as caught:
        store._write_whole(target, "New data")

    assert caught.value.errno == errno.EACCES
    assert len(observed) == 1
    assert not observed[0].exists()

    assert unrelated.read_text(encoding="utf-8") == "Keep me"

    if existing:
        assert target.read_text(encoding="utf-8") == "Original"
        assert set(tmp_path.iterdir()) == {target, unrelated}
    else:
        assert not target.exists()
        assert set(tmp_path.iterdir()) == {unrelated}


def test_encoding_failure_preserves_destination_and_cleans_temp(
    tmp_path
):
    target = tmp_path / "board.json"
    target.write_text("Original", encoding="utf-8")

    with pytest.raises(UnicodeEncodeError):
        store._write_whole(target, "\ud800")

    assert target.read_text(encoding="utf-8") == "Original"
    assert set(tmp_path.iterdir()) == {target}


def test_legacy_temporary_symlink_is_not_followed(tmp_path):
    target = tmp_path / "board.json"
    sentinel = tmp_path / "sentinel.txt"

    sentinel.write_text("Unrelated data", encoding="utf-8")

    legacy_temp = tmp_path / "board.json.tmp"
    try:
        legacy_temp.symlink_to(sentinel)
    except NotImplementedError:
        pytest.skip("Symbolic links are unavailable on this platform")
    except OSError as exc:
        if os.name == "nt" and getattr(exc, "winerror", None) in (50, 1314):
            pytest.skip("Symbolic link creation is unavailable or not permitted")
        raise

    store._write_whole(target, "New data")

    assert target.read_text(encoding="utf-8") == "New data"
    assert sentinel.read_text(encoding="utf-8") == "Unrelated data"
    assert legacy_temp.is_symlink()
    assert legacy_temp.readlink() == sentinel

    assert set(tmp_path.iterdir()) == {
        target, sentinel, legacy_temp,
    }


def test_published_file_has_private_permissions(tmp_path):
    target = tmp_path / "board.json"

    store._write_whole(target, "Résumé — 東京")

    assert target.read_text(encoding="utf-8") == "Résumé — 東京"
    if os.name == "posix":
        assert stat.S_IMODE(target.stat().st_mode) == 0o600
    assert set(tmp_path.iterdir()) == {target}
