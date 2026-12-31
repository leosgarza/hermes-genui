"""Saved pictures: which file a stored board may point at, and how the plugin proves it again at the moment of reading.

The plugin keeps a private list of reference id -> real path. A board only ever holds the id."""

import hashlib
import importlib
import json
from pathlib import Path

import pytest

from conftest import load_plugin_package

load_plugin_package()
sp = importlib.import_module("hermes_genui.core.saved_pictures")

PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 16


class Home:
    """One profile's Hermes home: its image cache and the folder where the plugin keeps its boards."""

    def __init__(self, base):
        self.cache = base / "cache" / "generated" / "images"
        self.cache.mkdir(parents=True)
        self.root = base / "plugin-data" / "hermes-genui" / "blocks"
        self.root.mkdir(parents=True)
        self.base = base

    def picture(self, name="one.png", data=PNG):
        path = self.cache / name
        path.write_bytes(data)
        return path

    def registry_text(self):
        return "".join(p.read_text(encoding="utf-8") for p in self.root.glob("saved-pictures*"))


@pytest.fixture
def home(tmp_path, monkeypatch):
    here = Home(tmp_path / "home")
    monkeypatch.setattr(sp, "cache_dir", lambda: here.cache)
    sp.configure(lambda key, default=None: True)
    yield here
    sp.configure(lambda key, default=None: default)


@pytest.fixture
def outside(tmp_path):
    folder = tmp_path / "elsewhere"
    folder.mkdir()
    (folder / "secret.png").write_bytes(PNG)
    return folder


def test_a_picture_in_the_cache_gets_an_unguessable_id_and_resolves_to_its_real_path(home):
    path = home.picture()
    ref = sp.remember(str(path), home.root)
    assert sp.is_ref(ref) and ref.startswith("saved-image:")
    assert len(ref.split(":", 1)[1]) == 32, "128 bits of randomness, not a counter or a hash of the path"
    assert str(path.name) not in ref
    assert sp.resolve(ref, home.root) == str(path.resolve())
    other = sp.remember(str(home.picture("two.png")), home.root)
    assert other != ref


def test_ids_are_random_not_counted(home):
    ids = [sp.remember(str(home.picture(f"p{n}.png")), home.root) for n in range(40)]
    assert len(set(ids)) == 40
    assert len({one.split(":", 1)[1][:8] for one in ids}) == 40, "the front of an id carries randomness too"


def test_the_same_picture_keeps_its_id(home):
    path = home.picture()
    assert sp.remember(str(path), home.root) == sp.remember(str(path), home.root)
    assert home.registry_text().count("one.png") == 1


def test_a_path_outside_the_cache_is_refused(home, outside):
    assert sp.remember(str(outside / "secret.png"), home.root) is None
    assert home.registry_text() == ""


def test_a_link_inside_the_cache_that_points_outside_is_refused(home, outside):
    (home.cache / "link.png").symlink_to(outside / "secret.png")
    assert sp.remember(str(home.cache / "link.png"), home.root) is None
    (home.cache / "folder").symlink_to(outside)
    assert sp.remember(str(home.cache / "folder" / "secret.png"), home.root) is None


def test_dot_dot_cannot_climb_out_of_the_cache(home, outside):
    climbing = f"{home.cache}/../../../../elsewhere/secret.png"
    assert Path(climbing).exists()
    assert sp.remember(climbing, home.root) is None
    # A ".." that stays inside is only another spelling of the same file: it is judged by where it really lands.
    (home.cache / "sub").mkdir()
    deep = home.picture("deep.png")
    assert sp.remember(f"{home.cache}/sub/../deep.png", home.root) == sp.remember(str(deep), home.root)


def test_a_folder_whose_name_only_begins_like_the_cache_is_refused(home):
    twin = home.cache.parent / (home.cache.name + "-old")
    twin.mkdir()
    (twin / "x.png").write_bytes(PNG)
    assert sp.remember(str(twin / "x.png"), home.root) is None
    twin_two = home.cache.parent / (home.cache.name + "2")
    twin_two.mkdir()
    (twin_two / "x.png").write_bytes(PNG)
    assert sp.remember(str(twin_two / "x.png"), home.root) is None


def test_a_file_that_is_not_a_picture_is_refused(home):
    for name in ("notes.txt", "run.sh", "key.pem", "noextension"):
        (home.cache / name).write_text("hello")
        assert sp.remember(str(home.cache / name), home.root) is None, name
    (home.cache / "folder.png").mkdir()
    assert sp.remember(str(home.cache / "folder.png"), home.root) is None, "a folder is not a picture"


def test_odd_spellings_are_refused(home):
    path = home.picture()
    for text in (path.name, "file://" + str(path), "https://x.example/a.png", "data:image/png;base64,AAAA", "",
                 str(path) + "\n", str(path) + "\x00", "/" + "a" * 600 + ".png", 12, None, ["x"],
                 str(home.cache / "missing.png")):
        assert sp.remember(text, home.root) is None, repr(text)


def test_an_unknown_or_made_up_id_resolves_to_nothing(home):
    home.picture()
    sp.remember(str(home.cache / "one.png"), home.root)
    for ref in ("saved-image:" + "0" * 32, "saved-image:abc", "saved-image:../../etc/passwd", "saved-image:" + "A" * 32,
                "", None, 7, str(home.cache / "one.png")):
        assert sp.resolve(ref, home.root) is None, repr(ref)


def test_an_id_from_another_profile_is_no_use_here(home, tmp_path, monkeypatch):
    ref = sp.remember(str(home.picture()), home.root)
    other = Home(tmp_path / "other-profile")
    monkeypatch.setattr(sp, "cache_dir", lambda: other.cache)
    assert sp.resolve(ref, other.root) is None, "the other profile's list never heard of it"
    # Even a list that was copied across: the file is not in this profile's cache.
    (other.root / "saved-pictures.jsonl").write_text(home.registry_text(), encoding="utf-8")
    assert sp.resolve(ref, other.root) is None


def test_a_file_replaced_by_a_link_after_the_board_was_made_is_refused(home, outside):
    path = home.picture()
    ref = sp.remember(str(path), home.root)
    assert sp.resolve(ref, home.root)
    path.unlink()
    path.symlink_to(outside / "secret.png")
    assert sp.resolve(ref, home.root) is None
    # A link to another picture inside the cache is a different file, so it is refused too.
    path.unlink()
    path.symlink_to(home.picture("other.png"))
    assert sp.resolve(ref, home.root) is None


def test_a_file_that_is_gone_or_became_a_folder_resolves_to_nothing(home):
    path = home.picture()
    ref = sp.remember(str(path), home.root)
    path.unlink()
    assert sp.resolve(ref, home.root) is None
    path.mkdir()
    assert sp.resolve(ref, home.root) is None


def test_the_folder_is_checked_again_when_the_cache_moves(home, tmp_path, monkeypatch):
    ref = sp.remember(str(home.picture()), home.root)
    monkeypatch.setattr(sp, "cache_dir", lambda: tmp_path / "somewhere-else")
    assert sp.resolve(ref, home.root) is None
    monkeypatch.setattr(sp, "cache_dir", lambda: None)
    assert sp.resolve(ref, home.root) is None, "a host without the function allows nothing"


def test_a_picture_added_to_the_list_by_hand_with_a_path_outside_the_cache_is_refused_at_reading(home, outside):
    secret = outside / "secret.png"
    line = {"id": "a" * 32, "path": str(secret.resolve()), "identity": hashlib.sha256(secret.read_bytes()).hexdigest()}
    (home.root / "saved-pictures.jsonl").write_text(json.dumps(line) + "\n", encoding="utf-8")
    assert sp.resolve("saved-image:" + "a" * 32, home.root) is None


def test_the_list_keeps_only_the_newest_pictures(home):
    refs = []
    for number in range(sp.MAX_KEPT + 5):
        refs.append(sp.remember(str(home.picture(f"p{number}.png")), home.root))
    assert sp.resolve(refs[0], home.root) is None, "pushed out by newer ones"
    assert sp.resolve(refs[-1], home.root)
    assert len(home.registry_text().splitlines()) == sp.MAX_KEPT


def test_the_list_survives_a_restart_and_is_private(home):
    ref = sp.remember(str(home.picture()), home.root)
    # The list is a file: nothing is held in memory between calls, so a new process finds the same answer.
    assert sp.resolve(ref, home.root)
    mode = (home.root / "saved-pictures.jsonl").stat().st_mode & 0o777
    assert mode & 0o077 == 0, "only the owner may read the list of paths"


def test_a_damaged_list_gives_nothing_and_does_not_raise(home):
    (home.root / "saved-pictures.jsonl").write_text("not json\n{\"id\": 3}\n[]\n", encoding="utf-8")
    assert sp.resolve("saved-image:" + "b" * 32, home.root) is None
    assert sp.remember(str(home.picture()), home.root)


def test_with_the_setting_off_nothing_is_recorded_read_or_asked(home, monkeypatch):
    sp.configure(lambda key, default=None: False)

    def never():
        raise AssertionError("the cache folder must not even be asked for")

    monkeypatch.setattr(sp, "cache_dir", never)
    path = home.picture()
    assert sp.enabled() is False
    assert sp.remember(str(path), home.root) is None
    assert sp.resolve("saved-image:" + "c" * 32, home.root) is None
    blocks = [{"type": "images", "images": [{"url": str(path)}]}]
    assert sp.localize(blocks, home.root) == (blocks, [])
    assert sp.known_refs([{"type": "images", "images": [{"url": "saved-image:" + "c" * 32}]}], home.root) == frozenset()
    assert list(home.root.iterdir()) == []


def test_an_id_stops_working_the_moment_the_setting_goes_off(home):
    ref = sp.remember(str(home.picture()), home.root)
    assert sp.resolve(ref, home.root)
    sp.configure(lambda key, default=None: False)
    assert sp.resolve(ref, home.root) is None
    assert sp.resolve(ref, home.root, on=True), "the REST door reads the setting itself and says so"
    assert sp.ref_for(str(home.cache / "one.png"), home.root) is None


def test_the_setting_is_off_unless_it_is_clearly_on():
    def config(value):
        return {"plugins": {"entries": {"hermes-genui": {"settings": {"saved_pictures": value}}}}}

    for value in (None, False, "false", "off", "", "0", "maybe", 0, [], {}):
        assert sp.enabled_in(config(value)) is False
    for value in (True, "true", "on", "yes", "1", " TRUE "):
        assert sp.enabled_in(config(value)) is True
    assert sp.enabled_in({}) is False and sp.enabled_in(None) is False
    sp.configure(lambda key, default=None: "on")
    try:
        assert sp.enabled() is True
        sp.configure(lambda key, default=None: 1 / 0)
        assert sp.enabled() is False, "a settings reader that breaks means off"
    finally:
        sp.configure(lambda key, default=None: default)
    assert sp.enabled() is False, "nothing configured is off"


def test_localize_swaps_a_recorded_path_for_its_id_and_never_echoes_a_path(home, outside):
    path = home.picture()
    ref = sp.remember(str(path), home.root)
    blocks = [{"type": "tabs", "tabs": [{"label": "A", "children": [
        {"type": "images", "images": [{"url": str(path), "caption": "x"}, {"url": "https://a.example/b.jpg"}]}]}]}]
    swapped, problems = sp.localize(blocks, home.root)
    assert problems == [] and sp.known_refs(swapped, home.root) == frozenset({ref})
    photos = swapped[0]["tabs"][0]["children"][0]["images"]
    assert photos[0] == {"url": ref, "caption": "x"} and photos[1] == {"url": "https://a.example/b.jpg"}
    assert str(path) in json.dumps(blocks), "the caller's own blocks are not changed"

    bad = [{"type": "images", "images": [{"url": str(outside / "secret.png")}, {"url": str(home.cache / "nope.png")},
                                         {"url": "saved-image:" + "d" * 32}]}]
    _, problems = sp.localize(bad, home.root)
    assert len(problems) == 3 and sp.known_refs(bad, home.root) == frozenset()
    assert all(str(outside) not in p and "secret" not in p and "nope" not in p and str(home.cache) not in p
               for p in problems)


# --- the file's identity: an id stops working when the file at its path is replaced ----------------------------------

OTHER_PNG = b"\x89PNG\r\n\x1a\n" + b"\x01" * 16


def test_a_file_replaced_at_the_same_path_stops_resolving_and_remember_gives_a_new_id(home):
    path = home.picture("one.png")
    ref = sp.remember(str(path), home.root)
    assert sp.resolve(ref, home.root) == str(path.resolve())
    path.write_bytes(OTHER_PNG)  # the file at the id's path is replaced (same name, same size, new bytes)
    assert sp.resolve(ref, home.root) is None, "an id must not follow a file that is no longer the same one"
    assert sp.ref_for(str(path), home.root) is None
    blocks = [{"type": "images", "images": [{"url": str(path)}]}]
    swapped, problems = sp.localize(blocks, home.root)
    assert swapped == blocks and len(problems) == 1, "a replaced file is refused, not swapped for the old id"
    new_ref = sp.remember(str(path), home.root)
    assert new_ref and new_ref != ref
    assert sp.resolve(new_ref, home.root) == str(path.resolve())
    assert sp.resolve(ref, home.root) is None, "the old id stays refused"


def test_a_replacement_through_a_rename_is_caught_too(home):
    path = home.picture("one.png")
    ref = sp.remember(str(path), home.root)
    (home.cache / "two.png").write_bytes(OTHER_PNG)
    (home.cache / "two.png").replace(path)  # a new file now stands at the old path
    assert sp.resolve(ref, home.root) is None
    assert sp.ref_for(str(path), home.root) is None


def test_the_list_records_the_file_identity_so_a_restart_still_catches_a_replacement(home):
    path = home.picture("one.png")
    ref = sp.remember(str(path), home.root)
    line = json.loads(home.registry_text().splitlines()[0])
    assert set(line) == {"id", "path", "identity"} and len(line["identity"]) == 64
    path.write_bytes(OTHER_PNG)
    assert sp.resolve(ref, home.root) is None, "nothing is held in memory: the list line alone decides"


@pytest.mark.parametrize("identity", [None, "A" * 64], ids=["no identity", "damaged identity"])
def test_a_list_line_without_a_valid_identity_is_ignored(home, identity):
    path = home.picture("one.png")
    old = {"id": "a" * 32, "path": str(path.resolve())}
    if identity is not None:
        old["identity"] = identity
    list_file = home.root / "saved-pictures.jsonl"
    list_file.write_text(json.dumps(old) + "\n", encoding="utf-8")
    ref = "saved-image:" + "a" * 32
    assert sp.resolve(ref, home.root) is None
    assert sp.ref_for(str(path), home.root) is None
    board = [{"type": "images", "images": [{"url": ref}]}]
    assert sp.known_refs(board, home.root) == frozenset(), "a board holding the id is refused"
    assert sp.localize(board, home.root)[1], "a board holding the id is refused"
    new_ref = sp.remember(str(path), home.root)
    assert new_ref and new_ref != ref
    assert sp.resolve(new_ref, home.root) == str(path.resolve())
    lines = [json.loads(line) for line in list_file.read_text(encoding="utf-8").splitlines()]
    assert all(entry["id"] != "a" * 32 for entry in lines), "the old line leaves the list at the next write"


def test_a_good_line_beside_an_old_line_keeps_its_id(home):
    good_path = home.picture("good.png")
    good_ref = sp.remember(str(good_path), home.root)
    old_path = home.picture("old.png")
    old = {"id": "a" * 32, "path": str(old_path.resolve())}
    list_file = home.root / "saved-pictures.jsonl"
    list_file.write_text(list_file.read_text(encoding="utf-8") + json.dumps(old) + "\n", encoding="utf-8")
    assert sp.resolve(good_ref, home.root) == str(good_path.resolve())
    assert sp.resolve("saved-image:" + "a" * 32, home.root) is None
    new_ref = sp.remember(str(old_path), home.root)
    assert new_ref and new_ref != "saved-image:" + "a" * 32
    assert sp.resolve(good_ref, home.root) == str(good_path.resolve()), "the good line keeps its id unchanged"
    assert sp.resolve(new_ref, home.root) == str(old_path.resolve())
    assert all(json.loads(line)["id"] != "a" * 32 for line in list_file.read_text(encoding="utf-8").splitlines())


def test_a_board_holding_an_id_whose_file_was_replaced_is_refused_when_checked(home):
    path = home.picture("one.png")
    ref = sp.remember(str(path), home.root)
    path.write_bytes(OTHER_PNG)
    assert sp.known_refs([{"type": "images", "images": [{"url": ref}]}], home.root) == frozenset()
