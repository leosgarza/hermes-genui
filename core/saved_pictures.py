"""Pictures Hermes itself saved on this computer, drawn from a board by reference.

Off by default (the `saved_pictures` setting). When it is on, a picture can be drawn only if all of these hold:

- Hermes's own `image_generate` reported it in a successful result (hooks/tool_photos.py records it here);
- its real file, with links and ".." resolved, lies inside this profile's image folder, taken from the host's own
  function (`cache_dir`), and has a picture's file extension;
- it is still inside that same folder when it is read, and, for an entry recorded with an identity, its bytes are
  still the same.

A board never holds the path, only an id (`saved-image:<32 hex>`). The ids and their paths are kept in one file per
profile, beside its boards: saved-pictures.jsonl, one `{"id", "path", "identity"}` line each, readable by the owner
only, the newest MAX_KEPT. `identity` is the sha256 of the file's bytes when it was noted: for an entry recorded
with an identity, different bytes at a path stop the old id working, and noting the new file gives a new id (a
replacement with identical bytes still resolves and keeps its id). A line written before identities were kept (no
`identity`) is accepted as it always was. Hermes Desktop and the Webapp ask the plugin for the path of an id when
they draw, and the plugin checks the folder again.

This module imports nothing from the plugin package: dashboard/plugin_api.py loads it by path.
"""

import hashlib
import json
import os
import re
import secrets
import tempfile
import threading
from copy import deepcopy
from pathlib import Path

__all__ = ["MAX_KEPT", "PROMPT_LINE", "REF_PREFIX", "cache_dir", "configure", "enabled", "enabled_in", "is_ref",
           "known_refs", "localize", "ref_for", "remember", "resolve"]

SETTING = "saved_pictures"
PLUGIN = "hermes-genui"
REF_PREFIX = "saved-image:"
_ID = r"[0-9a-f]{32}"
# The file's identity: sha256 of its bytes, in hex. It survives a normal restart (only the list file is read) and
# changes whenever the bytes at the path change, even if the new file keeps the old name, size or timestamp.
_IDENTITY = r"[0-9a-f]{64}"
FILE = "saved-pictures.jsonl"
# Enough for the boards of many conversations. A board older than the newest MAX_KEPT pictures loses its picture
# (it hides, like a dead link); the board itself stays.
MAX_KEPT = 200
MAX_PATH = 500
PICTURE_EXTENSIONS = frozenset({".png", ".jpg", ".jpeg", ".gif", ".webp"})
# What a refused picture says. It names the rule, never the path (or the id) it was given.
NOT_AVAILABLE = ("a saved picture must be a file image_generate just made, from this profile's own image folder; "
                 "otherwise leave the picture out")
# The only words the setting adds to the model's prompt, and only while it is on.
PROMPT_LINE = "Generated file path = images url."

_CONFIG = [None]
_LOCK = threading.Lock()


def configure(get_config) -> None:
    """Read the setting with this (Hermes's ctx.get_config); None goes back to the default, which is off."""
    _CONFIG[0] = get_config


def _switched_on(value: object) -> bool:
    """Only a clear yes is on: True, or the words true / on / yes / 1. Anything else (a missing value too) is off."""
    if isinstance(value, bool):
        return value
    return isinstance(value, str) and value.strip().lower() in ("true", "on", "yes", "1")


def enabled() -> bool:
    """Whether this profile has switched saved pictures on. A reader that is missing or breaks means off."""
    reader = _CONFIG[0]
    if reader is None:
        return False
    try:
        return _switched_on(reader(SETTING, False))
    except Exception:  # noqa: BLE001 - a broken settings reader must never switch a file-reading feature on
        return False


def enabled_in(config: object) -> bool:
    """The same answer from a Hermes config.yaml read as a dict (plugins.entries.hermes-genui.settings.saved_pictures;
    older configs: .config.saved_pictures), for the REST door, which runs outside the plugin's own registration."""
    entry = config
    for key in ("plugins", "entries", PLUGIN):
        entry = entry.get(key) if isinstance(entry, dict) else None
    if not isinstance(entry, dict):
        return False
    for subtree in ("settings", "config"):
        values = entry.get(subtree)
        if isinstance(values, dict) and SETTING in values:
            return _switched_on(values[SETTING])
    return False


def is_ref(value: object) -> bool:
    """Whether this is an id this module wrote: "saved-image:" + 32 hex → True; a path or an https link → False."""
    return isinstance(value, str) and re.fullmatch(re.escape(REF_PREFIX) + _ID, value) is not None


def cache_dir() -> Path | None:
    """This profile's folder for the pictures image_generate saves, from the host's own function (never a fixed path).
    None when the host has no such function, and then nothing is allowed.

    The host puts what its image providers generate in <home>/cache/generated/images. It is not the folder of the
    photos people send in from chat apps (cache/images), which this feature never reads."""
    try:
        from agent.provider_media import GENERATED_SUBDIR
        from agent.provider_media import cache_dir as host_cache_dir

        return Path(host_cache_dir(f"{GENERATED_SUBDIR}/images"))
    except Exception:  # noqa: BLE001 - outside Hermes, or a host without it
        return None


def _real_picture(text: object) -> Path | None:
    """The real file a path names, or None unless it is a picture file inside this profile's image folder.

    The path is resolved first (every link, every ".."), and only then compared with the folder, which is resolved the
    same way, one name at a time: "…/images-old/a.png" is not inside "…/images".
    """
    if not isinstance(text, str) or not text or len(text) > MAX_PATH or not Path(text).is_absolute():
        return None
    if any(ord(char) < 32 or ord(char) == 127 for char in text):
        return None
    folder = cache_dir()
    if folder is None:
        return None
    try:
        real = Path(os.path.realpath(text))
        root = Path(os.path.realpath(folder))
        real.relative_to(root)
        if real == root or real.suffix.lower() not in PICTURE_EXTENSIONS or not real.is_file():
            return None
    except (OSError, ValueError):
        return None
    return real


def _entries(root: Path) -> list[dict]:
    """The list, oldest first. A line that is damaged or the wrong shape is skipped.

    A line from before identities were kept has no "identity": it is accepted as it always was (a file at that path
    is accepted without a replacement check). A damaged identity value is treated the same way as a missing one.
    """
    try:
        lines = (root / FILE).read_text(encoding="utf-8").splitlines()
    except (OSError, UnicodeDecodeError):
        return []
    found = []
    for line in lines:
        try:
            item = json.loads(line)
        except ValueError:
            continue
        if isinstance(item, dict) and isinstance(item.get("path"), str) and re.fullmatch(_ID, str(item.get("id"))):
            entry = {"id": item["id"], "path": item["path"]}
            identity = item.get("identity")
            if isinstance(identity, str) and re.fullmatch(_IDENTITY, identity):
                entry["identity"] = identity
            found.append(entry)
    return found


def _identity_of(real: Path) -> str | None:
    """The bytes-hash identity of the picture now at `real`, or None when it cannot be read."""
    digest = hashlib.sha256()
    try:
        with real.open("rb") as handle:
            for chunk in iter(lambda: handle.read(1 << 20), b""):
                digest.update(chunk)
    except OSError:
        return None
    return digest.hexdigest()


def _still_the_same(entry: dict, real: Path) -> bool:
    """Whether the file now at the entry's path is the one that was noted. An entry without an identity (a line
    written before identities were kept) is accepted as before; one with an identity must match the bytes now."""
    noted = entry.get("identity")
    if noted is None:
        return True
    return _identity_of(real) == noted


def _write(root: Path, entries: list[dict]) -> None:
    """Replace the list whole, atomically, readable by the owner only (the temporary file starts private)."""
    root.mkdir(parents=True, exist_ok=True)
    text = "".join(json.dumps(item, ensure_ascii=False) + "\n" for item in entries)
    temporary = None
    try:
        with tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=root, prefix=FILE + ".", suffix=".tmp",
                                         delete=False) as handle:
            temporary = Path(handle.name)
            handle.write(text)
        temporary.replace(root / FILE)
        temporary = None
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)


def remember(path: object, root: Path) -> str | None:
    """Note a picture image_generate saved and give back its id, or None when it may not be drawn: the setting is off,
    it is not inside the image folder, or it is no picture file. Noting the same file again gives the same id; noting
    a different file standing at a noted path gives a NEW id (the old id stops working). A list line written before
    identities were kept keeps its id and has the identity recorded from then on.

    remember("<home>/cache/generated/images/a.png", root) → "saved-image:3f9a…" (32 hex);  "/etc/passwd" → None
    """
    if not enabled():
        return None
    real = _real_picture(path)
    if real is None:
        return None
    identity = _identity_of(real)
    if identity is None:
        return None
    try:
        with _LOCK:
            entries = _entries(root)
            kept = next((item for item in entries if item["path"] == str(real)), None)
            if kept is None:
                item = {"id": secrets.token_hex(16), "path": str(real), "identity": identity}
            elif "identity" not in kept:
                item = {**kept, "identity": identity}  # an older list line: same id, identity recorded now
            elif kept["identity"] == identity:
                item = kept
            else:
                item = {"id": secrets.token_hex(16), "path": str(real), "identity": identity}  # a replaced file
            others = [e for e in entries if e is not kept]
            _write(root, others[-(MAX_KEPT - 1):] + [item])
    except OSError:
        return None
    return REF_PREFIX + item["id"]


def resolve(ref: object, root: Path, on: bool | None = None) -> str | None:
    """The real path behind an id, checked again now, or None. It must be in this profile's list, and its file must
    still be exactly the file noted: in the profile's image folder, a picture, reached through no link, and with the
    same bytes as when it was noted (a list line without an identity is accepted as before).

    `on` is the setting where the caller read it itself (the REST door); None asks `enabled()`.
    """
    if not (enabled() if on is None else on) or not is_ref(ref):
        return None
    key = str(ref)[len(REF_PREFIX):]
    entry = next((item for item in _entries(root) if item["id"] == key), None)
    if entry is None:
        return None
    real = _real_picture(entry["path"])
    if real is None or str(real) != entry["path"] or not _still_the_same(entry, real):
        return None
    return str(real)


def ref_for(path: object, root: Path) -> str | None:
    """The id of a picture already noted, for the path as image_generate returned it; None when it was never noted or
    no longer qualifies (for a line with an identity, its bytes changed, so only a fresh remember() gives an id
    again)."""
    if not enabled():
        return None
    real = _real_picture(path)
    if real is None:
        return None
    entry = next((item for item in _entries(root) if item["path"] == str(real)), None)
    if entry is None or not _still_the_same(entry, real):
        return None
    ref = REF_PREFIX + entry["id"]
    return ref if resolve(ref, root) == str(real) else None


def _path_like(url: str) -> bool:
    """A local path in any spelling a model might send, or an id: what this module handles instead of leaving to the
    https rules. A scheme (https:, file:, data:) is no path."""
    drive = re.match(r"[A-Za-z]:[\\/]", url) is not None
    return url.startswith((REF_PREFIX, "\\\\")) or Path(url).is_absolute() or drive


# How far into a board the images walk goes. A board deeper than this is refused before it is copied: copying it
# recurses once per level and would run out of stack on a board nested a few hundred deep (RecursionError).
_WALK_DEPTH = 40


def _images_blocks(node: object, where: str = "", depth: int = 0):
    """Every images block in a board, at any depth, as (where, block) with `where` the way problems name a place."""
    if depth > _WALK_DEPTH:
        return
    if isinstance(node, list):
        for i, item in enumerate(node):
            yield from _images_blocks(item, f"{where}{i}.", depth + 1)
    elif isinstance(node, dict):
        if node.get("type") == "images" and isinstance(node.get("images"), list):
            yield where, node
        for key, value in node.items():
            yield from _images_blocks(value, f"{where}{key}.", depth + 1)


def _nested_too_deep(blocks: object) -> str | None:
    """The first place a board goes deeper than the images walk can look, or None. Walked with a list, never
    recursion, so a board nested hundreds deep gives an answer instead of a RecursionError.

    The words are the block checker's own ("nested too deep"); show_blocks refuses first with core/check.py's
    too_deep message (which names the place and the limit), so this is for a direct caller of localize.
    """
    stack = [(f"{i}", block, 1) for i, block in reversed(list(enumerate(blocks if isinstance(blocks, list) else [])))]
    while stack:
        here, block, depth = stack.pop()
        if isinstance(block, list):
            if depth > _WALK_DEPTH:
                return f"{here}: nested too deep"
            stack += [(f"{here}.{j}", item, depth + 1) for j, item in reversed(list(enumerate(block)))]
        elif isinstance(block, dict):
            if depth > _WALK_DEPTH:
                return f"{here}: nested too deep"
            stack += [(f"{here}.{key}", value, depth + 1) for key, value in reversed(list(block.items()))]
    return None


def localize(blocks: list, root: Path) -> tuple[list, list[str]]:
    """The blocks with each images photo whose url is a saved picture's path swapped for its id, and the problems. A
    path, or an id, that does not pass is a problem that does not repeat it. A copy is returned when anything was
    swapped; with the setting off the blocks come back as they are, and nothing is read. A board nested too deep
    is refused before it is copied (the copy walks the board by recursion).

    [{"type": "images", "images": [{"url": "<home>/cache/generated/images/a.png"}]}]
    → ([{"type": "images", "images": [{"url": "saved-image:3f9a…"}]}], [])
    """
    if not enabled():
        return blocks, []
    deep = _nested_too_deep(blocks)
    if deep:
        return blocks, [deep]
    copy = deepcopy(blocks)
    problems: list[str] = []
    swapped = False
    for where, block in _images_blocks(copy):
        for j, photo in enumerate(block["images"]):
            url = photo.get("url") if isinstance(photo, dict) else None
            if not isinstance(url, str) or not _path_like(url):
                continue
            ref = url if is_ref(url) and resolve(url, root) else ref_for(url, root)
            if ref is None:
                problems.append(f"{where}images.{j}: {NOT_AVAILABLE}")
            else:
                swapped = swapped or ref != url
                photo["url"] = ref
    return (copy if swapped else blocks), problems


def known_refs(blocks: list, root: Path) -> frozenset[str]:
    """The ids on a board that are good right now: the ones show_blocks may keep, besides the photo URLs a tool
    returned. A board an include brought in holds ids too; they are good only while they still pass. Off: none.

    a board with one saved picture whose file is still in the folder → {"saved-image:3f9a…"};  the file gone → set()
    """
    if not enabled():
        return frozenset()
    found = set()
    for _, block in _images_blocks(blocks):
        for photo in block["images"]:
            url = photo.get("url") if isinstance(photo, dict) else None
            if is_ref(url) and resolve(url, root):
                found.add(url)
    return frozenset(found)
