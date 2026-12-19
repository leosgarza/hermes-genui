"""Which chat surface a tool is running for, so tools only build boards where they can be drawn.

Hermes tells a tool only its session id. The plugin's pre_llm_call hook (hooks/visual_nudge.py) is told the session's
platform each turn and notes it here, so tools can look it up. Without a note, Hermes's session variables are consulted.
A turn sent from the Hermes phone apps never draws, and a web app turn is answered in text on
this turn by policy, whatever its session's platform says (see phone_turn). The decision uses the
announced client kind, not the device or browser width.
"""

import os
from collections.abc import Callable

# Surfaces that draw blocks: the Desktop app's local chat.
DRAWING = frozenset({"local", "desktop"})
MAX_SESSIONS = 500
# Client kinds answered in text on this turn. The Hermes phone apps run sessions labelled like Desktop's
# ("desktop", "gui") but announce themselves on each turn as kind "mobile" (#4) and genuinely can't draw
# boards; a web app also reports "local", and this policy answers it in text on this turn even where the
# Webapp can draw boards, whatever the device or browser width (a phone browser or a desktop browser).
TEXT_CLIENTS = frozenset({"mobile", "webapp"})

_seen: dict[str, str] = {}

CANT_DRAW = ("This chat surface can't draw blocks, so nothing was drawn. Write the answer as plain text and Markdown "
             "instead (a Markdown table works well for comparisons).")
# The refusal for a web app turn: a policy choice, not an inability (the Webapp can draw boards).
TEXT_POLICY = ("This chat surface is answered in text by policy on this turn (even where it can draw boards), so "
               "nothing was drawn. Write the answer as plain text and Markdown instead (a Markdown table works well "
               "for comparisons).")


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


def _turn_client() -> dict:
    """The client that sent this turn, as it announced itself to Hermes; {} outside Hermes or when it said nothing."""
    try:
        from hermes_cli.plugin_session import turn_client  # only importable inside Hermes; older Hermes lacks it

        client = turn_client()
    except Exception:
        return {}
    return client if isinstance(client, dict) else {}


def phone_turn(client: Callable[[], dict] | None = None) -> bool:
    """Whether this turn should be answered in text rather than drawn: the Hermes phone apps (which can't
    draw blocks) or, by this policy, a web app on any device or browser width.

    {"kind": "mobile", "name": "hermes-mobile-ios"} → True;  {"kind": "webapp"} → True;
    {"kind": "desktop"} → False;  {} → False
    """
    try:
        found = (client or _turn_client)() or {}
    except Exception:
        return False
    return isinstance(found, dict) and str(found.get("kind") or "").strip().lower() in TEXT_CLIENTS


def refusal(client: Callable[[], dict] | None = None) -> str:
    """The text a refused show_blocks call returns: the text policy on a web app turn, else CANT_DRAW.

    Any failure to read the turn's client kind falls back to CANT_DRAW, so this never raises.
    """
    try:
        found = (client or _turn_client)() or {}
    except Exception:
        return CANT_DRAW
    if isinstance(found, dict) and str(found.get("kind") or "").strip().lower() == "webapp":
        return TEXT_POLICY
    return CANT_DRAW


def can_draw(getenv: Callable[[str], str] | None = None, session_id: str = "",
             client: Callable[[], dict] | None = None) -> bool:
    """Whether this turn's surface draws blocks. An unknown surface keeps drawing (the behaviour before this check).

    sent from a phone app or web app → False (any device/browser width);  noted "cli" → False;
    noted "local" → True;  else platform "telegram" → False;  source "desktop" → True;  nothing known → True
    """
    if phone_turn(client):
        return False
    if session_id in _seen:
        return _seen[session_id] in DRAWING
    get = getenv or _session_env
    known = [v.strip().lower() for v in (get("HERMES_PLATFORM"), get("HERMES_SESSION_PLATFORM"),
                                          get("HERMES_SESSION_SOURCE")) if v and v.strip()]
    if not known:
        return True
    return any(v in DRAWING for v in known)
