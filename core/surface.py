"""Which chat surface a tool is running for, so tools only build boards where they can be drawn.

Hermes tells a tool only its session id. The plugin's pre_llm_call hook (hooks/visual_nudge.py) is told the session's
platform each turn and notes it here, so tools can look it up. Without a note, Hermes's session variables are consulted.
A reader on a phone app gets each board as a page the app draws (see phone_reader and core/phone_page.py). Which app it
is comes only from what the app told Hermes, asked through the plugin's ctx.
"""

import os
from collections.abc import Callable

# Surfaces that draw blocks: the Desktop app's local chat.
DRAWING = frozenset({"local", "desktop"})
MAX_SESSIONS = 500
# Client kinds that can't draw blocks themselves. The Hermes phone apps run sessions labelled like Desktop's ("desktop",
# "gui") but announce themselves on each turn as kind "mobile" (#4).
TEXT_CLIENTS = frozenset({"mobile"})

# Client kinds that draw a board from its tag.
TAG_CLIENTS = frozenset({"desktop", "webapp"})
# A client that tells Hermes no kind. Desktop, the Webapp and the Hermes phone app all name theirs; the phone apps
# Conduit and Hermex don't. It gets a page: that draws in those apps and in Desktop, while a tag is only text on a
# phone.
UNSAID = "unsaid"
PAGE_READERS = TEXT_CLIENTS | {UNSAID}
# Turns Hermes starts by itself, a background job's result: no client sent them (ctx.turn_origin).
STARTED_BY_HERMES = frozenset({"process_notification", "delegation_result", "kanban_wake"})

_seen: dict[str, str] = {}
_clients: dict[str, str] = {}  # session id → the kind of client that last sent it a message
_host: object = None  # the ctx Hermes registered this plugin with: its calls are the only place clients are read from

CANT_DRAW = ("This chat surface can't draw blocks, so nothing was drawn. Write the answer as plain text and Markdown "
             "instead (a Markdown table works well for comparisons).")


def note_platform(session_id: str, platform: str) -> None:
    """Remember a session's platform (newest kept; the oldest dropped past MAX_SESSIONS)."""
    if not session_id or not platform:
        return
    _seen.pop(session_id, None)
    _seen[session_id] = platform.strip().lower()
    while len(_seen) > MAX_SESSIONS:
        _seen.pop(next(iter(_seen)))


def _session_env(name: str) -> str:
    """A Hermes session variable (set per turn by the gateway, CLI and Desktop), or the process environment."""
    try:
        from gateway.session_context import get_session_env  # only importable inside Hermes

        return get_session_env(name, "")
    except Exception:
        return os.environ.get(name, "")


def set_host(ctx: object) -> None:
    """Keep the ctx given to register(): who sent a turn and who has the chat open are asked there."""
    global _host
    _host = ctx


def _ask(call: str) -> object:
    """What one of ctx's calls answers; None outside Hermes, or on an older Hermes without that call."""
    try:
        return getattr(_host, call)()
    except Exception:
        return None


def _turn_client() -> dict:
    """The client that sent this turn, as it announced itself to Hermes; {} outside Hermes or when it said nothing."""
    client = _ask("turn_client")
    return client if isinstance(client, dict) else {}


def session_cwd() -> str:
    """The working folder of the chat this turn is in; "" when Hermes names none."""
    return str(_ask("session_cwd") or "")


def phone_turn(client: Callable[[], dict] | None = None) -> bool:
    """Whether this turn was sent from a client that can't draw blocks, such as the Hermes phone apps.

    {"kind": "mobile", "name": "hermes-mobile-ios"} → True;  {"kind": "desktop"} → False;  {} → False
    """
    try:
        found = (client or _turn_client)() or {}
    except Exception:
        return False
    return isinstance(found, dict) and str(found.get("kind") or "").strip().lower() in TEXT_CLIENTS


def _connections(source: str) -> list[dict]:
    """The clients Hermes lists under `source`, each as {"kind", "idle"}: "session_viewers" (this chat is open there) or
    "active_clients" (connected at all). `kind` is UNSAID for one that told Hermes none, `idle` the seconds since it was
    last used in this chat, or None. Empty outside Hermes, or when it has no such list."""
    listed = _ask(source)
    return [{"kind": str(c.get("kind") or "").strip().lower() or UNSAID, "idle": c.get("idle_seconds")}
            for c in (listed if isinstance(listed, list) else []) if isinstance(c, dict)]


def _started_by_hermes() -> bool:
    """Whether Hermes itself started this turn (a background job's result), so no client sent it."""
    return _ask("turn_origin") in STARTED_BY_HERMES


def note_client(session_id: str, client: Callable[[], dict] | None = None,
                connections: Callable[[str], list[dict]] | None = None) -> None:
    """Remember what kind of client a session's message came from. A turn no client sent changes nothing.

    A message with no kind on it came from a client that names none, if one has this chat open and has been used in it.
    Without one it may be a turn that nobody typed (a loop, a goal carried on), so what was known stays.
    """
    try:
        kind = str(((client or _turn_client)() or {}).get("kind") or "").strip().lower()
        if not kind and not _started_by_hermes():
            open_on = (connections or _connections)("session_viewers")
            kind = UNSAID if any(c["kind"] == UNSAID and c["idle"] is not None for c in open_on) else ""
    except Exception:
        return
    if not session_id or not kind:
        return
    _clients.pop(session_id, None)
    _clients[session_id] = kind
    while len(_clients) > MAX_SESSIONS:
        _clients.pop(next(iter(_clients)))


def phone_reader(session_id: str = "", client: Callable[[], dict] | None = None,
                 connections: Callable[[str], list[dict]] | None = None) -> bool:
    """Whether this turn's reply carries a board as a page and not as a tag: for a phone app, or for a client that
    doesn't say what it is.

    The client that sent the message decides. A background job's result is sent by no client, and some clients name no
    kind, so then: the client the chat was last used from (note_client); else who has the chat open; else who is
    connected at all. Desktop or the Webapp among those means a tag.

    sent from a phone → True;  sent from Desktop → False;  no client, chat last used from a phone → True
    no client, chat open on a phone and in Desktop → False;  open only in an app that names no kind → True
    nothing known → False
    """
    if phone_turn(client):
        return True
    try:
        if ((client or _turn_client)() or {}).get("kind"):
            return False
    except Exception:
        return False
    if session_id in _clients:
        return _clients[session_id] in PAGE_READERS
    for source in ("session_viewers", "active_clients"):
        found = {c["kind"] for c in (connections or _connections)(source)}
        if found & TAG_CLIENTS:
            return False
        if found & PAGE_READERS:
            return True
    return False


def can_draw(getenv: Callable[[str], str] | None = None, session_id: str = "",
             client: Callable[[], dict] | None = None) -> bool:
    """Whether this turn's surface draws blocks. An unknown surface keeps drawing (the behaviour before this check).

    sent from a phone app → True (as a page);  noted "cli" → False;  noted "local" → True;
    else platform "telegram" → False;  source "desktop" → True;  nothing known → True
    """
    if phone_turn(client):
        return True
    if session_id in _seen:
        return _seen[session_id] in DRAWING
    get = getenv or _session_env
    known = [v.strip().lower() for v in (get("HERMES_PLATFORM"), get("HERMES_SESSION_PLATFORM"),
                                          get("HERMES_SESSION_SOURCE")) if v and v.strip()]
    if not known:
        return True
    return any(v in DRAWING for v in known)
