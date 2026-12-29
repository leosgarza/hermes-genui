"""The packaged renderer is bounded, verified and never a request-selected file."""

import hashlib
import importlib
import os

import pytest
from conftest import load_plugin_package

pytestmark = pytest.mark.usefixtures("folder_reads")

RENDERER = b'window.genuiFixture = "<script";'
LIMIT = 4_000_000


@pytest.fixture
def loader(tmp_path, monkeypatch):
    load_plugin_package()
    module = importlib.import_module("hermes_genui.core.board_page_asset")
    root = tmp_path / "assets"
    root.mkdir()
    monkeypatch.setattr(module, "_ASSET_DIR", root)
    return module, root


def install(root, data=RENDERER):
    digest = hashlib.sha256(data).hexdigest()
    (root / "standalone.js").write_bytes(data)
    (root / "standalone.sha256").write_bytes((digest + "\n").encode("ascii"))
    return digest


def test_returns_exact_bytes_and_digest_without_writes(loader):
    module, root = loader
    digest = install(root)
    before = {p.name: (p.read_bytes(), p.stat().st_mtime_ns) for p in root.iterdir()}
    asset = module.load_renderer()
    assert asset.renderer == RENDERER
    assert type(asset.renderer) is bytes
    assert asset.expected_sha256 == digest
    assert module.load_renderer() == asset
    assert {p.name: (p.read_bytes(), p.stat().st_mtime_ns) for p in root.iterdir()} == before


def test_no_stale_success_after_corruption(loader):
    module, root = loader
    install(root)
    module.load_renderer()
    (root / "standalone.js").write_bytes(b"window.changed = true;")
    with pytest.raises(module.AssetUnavailable):
        module.load_renderer()


def test_new_coherent_pair_is_loaded(loader):
    module, root = loader
    install(root)
    module.load_renderer()
    changed = b"window.changed = true;"
    digest = install(root, changed)
    asset = module.load_renderer()
    assert asset.renderer == changed
    assert asset.expected_sha256 == digest


@pytest.mark.parametrize("missing", ["directory", "standalone.js", "standalone.sha256"])
def test_missing_assets(loader, missing):
    module, root = loader
    install(root)
    if missing == "directory":
        for path in root.iterdir():
            path.unlink()
        root.rmdir()
    else:
        (root / missing).unlink()
    with pytest.raises(module.AssetUnavailable):
        module.load_renderer()


@pytest.mark.parametrize("metadata", [
    b"", b"0" * 64, b"0" * 63 + b"\n", b"0" * 65 + b"\n",
    b"A" * 64 + b"\n", b"g" * 64 + b"\n", b"0" * 64 + b"\r\n",
    b"0" * 64 + b"\n\n", b" " + b"0" * 64 + b"\n",
    b"0" * 64 + b"  standalone.js\n", b"\xff" * 64 + b"\n", pytest.param(b"0" * 100_000, id="oversized-metadata"),
])
def test_invalid_digest_metadata(loader, metadata):
    module, root = loader
    install(root)
    (root / "standalone.sha256").write_bytes(metadata)
    with pytest.raises(module.AssetUnavailable):
        module.load_renderer()


def test_validly_formatted_wrong_digest(loader):
    module, root = loader
    install(root)
    (root / "standalone.sha256").write_bytes(b"0" * 64 + b"\n")
    with pytest.raises(module.AssetUnavailable):
        module.load_renderer()


@pytest.mark.parametrize("data", [
    b"", b" \t\n", b"\xff", b"\xef\xbb\xbfwindow.x=1;", b"window.x=1;\r\n",
    b"window.x='\x00';", b"window.x='</script>';", b"window.x='</ScRiPt>';",
    b"window.x='<!--';",
])
def test_matching_digest_does_not_make_unsafe_renderer_acceptable(loader, data):
    module, root = loader
    install(root, data)
    with pytest.raises(module.AssetUnavailable):
        module.load_renderer()


def test_oversized_renderer_even_with_matching_digest(loader):
    module, root = loader
    install(root, b"x" * (LIMIT + 1))
    with pytest.raises(module.AssetUnavailable):
        module.load_renderer()


@pytest.mark.parametrize("name", ["standalone.js", "standalone.sha256"])
@pytest.mark.parametrize("kind", ["symlink", "directory", "fifo"])
def test_non_regular_asset_rejected(loader, name, kind):
    if kind == "fifo" and not hasattr(os, "mkfifo"):
        pytest.skip("no fifo on this system")
    module, root = loader
    install(root)
    path = root / name
    content = path.read_bytes()
    path.unlink()
    if kind == "symlink":
        outside = root.parent / "outside"
        outside.write_bytes(content)
        path.symlink_to(outside)
    elif kind == "directory":
        path.mkdir()
    else:
        os.mkfifo(path)
    with pytest.raises(module.AssetUnavailable):
        module.load_renderer()


def test_symlink_asset_directory_rejected(loader):
    module, root = loader
    install(root)
    outside = root.parent / "outside"
    root.rename(outside)
    root.symlink_to(outside, target_is_directory=True)
    with pytest.raises(module.AssetUnavailable):
        module.load_renderer()


def test_non_directory_asset_root_rejected(loader):
    module, root = loader
    root.rmdir()
    root.write_bytes(b"not a directory")
    with pytest.raises(module.AssetUnavailable):
        module.load_renderer()


@pytest.mark.parametrize("name", ["standalone.js", "standalone.sha256"])
def test_permission_error_fails_closed(loader, monkeypatch, name):
    module, root = loader
    install(root)
    original_open = os.open

    def denied(path, *args, **kwargs):
        if os.fspath(path) == name or os.fspath(path) == str(root / name):
            raise PermissionError("synthetic denied asset")
        return original_open(path, *args, **kwargs)

    monkeypatch.setattr(os, "open", denied)
    with pytest.raises(module.AssetUnavailable):
        module.load_renderer()
