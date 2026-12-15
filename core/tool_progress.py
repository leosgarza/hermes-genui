"""May this turn prepare a live board? Only when the plugin's master switch is on, the helper is present,
and the helper is not switched off. Anything else is a strict no-op: no reservation, no lead-in, the same
reminder, the same reply as before.

Why no per-route check here: at the moment the board prompt is written, the actual request connection has
not been chosen yet (Hermes picks it afterwards), so asking "will this route feed?" can only guess — and a
wrong guess used to risk a board that never drew. So this plugin never asks. Instead the safety is in the
shape of the turn: the reminder ALWAYS tells the model to repeat the board's tag in its final reply. On a
route whose tap really attached, pieces arrive and the board draws progressively; on every other route
(unsupported, disabled, untappable, late client, mode switched mid-chat) no piece ever arrives, nothing is
drawn early, and the repeated final tag draws the one finished board exactly as before. The helper publishes
pieces only while its tap is attached to the request being written, and this consumer only draws drafts
when pieces actually arrive — no pieces, nothing happens until the final tag.

The plugin's own `streaming_boards` setting is the master switch: off means no reservation, no lead-in
registration, no host argument streaming — the original board display, whatever the helper does.
The `tool_progress` setting ("auto" / true / false) still forces the helper-presence half of the gate.
"""

import sys
import threading
import time
from pathlib import Path

from . import reserved

# The folder names tool-progress may be installed under, in plugins/ or plugins/model-providers/.
PLUGIN_NAMES = ("tool-progress",)

_setting: object = "auto"
_streaming: bool = True


def configure(get_config) -> None:
    """Read the plugin's `tool_progress` and `streaming_boards` settings once, at registration.
    A missing or failing reader means "auto" / on."""
    global _setting, _streaming
    try:
        _setting = get_config("tool_progress", "auto") if callable(get_config) else "auto"
    except Exception:  # noqa: BLE001 - a broken config reader must never stop the plugin loading
        _setting = "auto"
    try:
        _streaming = bool(get_config("streaming_boards", True)) if callable(get_config) else True
    except Exception:  # noqa: BLE001
        _streaming = True


def streaming_enabled() -> bool:
    """The master switch (`streaming_boards`). False turns every streaming path off."""
    return _streaming


def present(home: Path | None = None) -> bool:
    """True when a tool-progress plugin folder (with its plugin.yaml) sits in the Hermes home.

    present(Path("~/.hermes")) → True when ~/.hermes/plugins/tool-progress/plugin.yaml exists
    """
    if home is None:
        from hermes_constants import get_hermes_home  # only importable inside Hermes

        home = get_hermes_home()
    for name in PLUGIN_NAMES:
        for parent in (home / "plugins", home / "plugins" / "model-providers"):
            if (parent / name / "plugin.yaml").is_file():
                return True
    return False


def _setting_allows() -> bool:
    """The folder/setting half of the gate (no master switch, no route): the setting decides;
    "auto" asks the folder; anything unreadable is no."""
    if _setting is True or _setting is False:
        return _setting
    try:
        return present()
    except Exception:  # noqa: BLE001 - outside Hermes, or an unreadable home: behave as before
        return False


def _hub():
    """The helper's hub module, or None when the helper has not loaded (yet). A hub with no lead-in
    registration is still a hub here: pieces may still arrive through it."""
    return sys.modules.get(HUB_MODULE)


def _helper_enabled() -> bool:
    """True unless the helper is demonstrably switched off RIGHT NOW. Read fresh from the loaded hub on
    every call (the hub states its own enabled flag; no hub, no flag, or any doubt means... no hub means
    "not loaded", which the presence gate handles; a loaded hub that says disabled means off). Fails closed
    only in the sense that reservation is skipped whenever this is False; it never guesses a route feeds."""
    hub = _hub()
    if hub is None:
        return False
    enabled = getattr(hub, "enabled", None)
    if callable(enabled):
        try:
            return bool(enabled())
        except Exception:  # noqa: BLE001 - a doubt is a no
            return False
    if isinstance(enabled, bool):
        return enabled
    # A loaded hub that does not state its enabled flag (older helper): it registers lead-ins and feeds
    # pieces only while its taps attached, so reserving is safe (the repeated final tag is the fallback).
    return True


def feed_kind(session_id: object = None) -> str | None:
    """Kept for older callers/tests. Deliberately always None: this plugin never guesses whether a route
    will feed — the repeated final board tag is the fallback on every route (see the module docstring)."""
    return None


def active(session_id: object = None) -> bool:
    """Should this turn reserve its board address up front? ALL must hold, decided fresh from this turn's
    own switches and the helper's live state — nothing is cached between turns or modes, and no route is
    ever inspected or guessed at:

    * the `streaming_boards` master switch is on,
    * the `tool_progress` setting allows it (explicit true/false, or "auto" + the helper folder present),
    * the helper has loaded and is not switched off right now.

    Reserving is safe even when no piece ever arrives: the reminder always repeats the tag in the final
    reply, and an unfilled reservation is settled (hidden) at the turn's end. With no session named this
    still answers about the switches; callers pass the session for clarity, never for a route guess.
    """
    if not streaming_enabled() or not _setting_allows():
        return False
    return _helper_enabled()


# --- the lead-in: the board's tag, put at the start of the reply by the helper -------------------------------------
# A model almost never writes the board's tag before it calls the board tool, so the helper writes it: tool-progress
# (v0.4+) lets a plugin register ONE short line per tool, put into the streamed reply right before that tool's call.
# The line must match LEAD_IN_REGEX in full (the helper checks), so it can only ever be a board tag.
# Registration is process-wide and harmless on its own: the line is only ever handed out for sessions that
# reserved a board (core/reserved.py), and reservation itself is gated per turn by active(session_id) above.
LEAD_IN_TOOL = "show_blocks"
LEAD_IN_REGEX = r'^\n?::blocks\{id="[0-9a-f]{8}"\}\n$'
HUB_MODULE = "hermes_tool_progress_hub"  # the name the helper's provider plugin publishes its hub under
_WAIT_FOR_HUB_S = 120.0  # the helper's provider may load after this plugin: look for it quickly for this long...
_SLOW_PAUSE_S = 5.0  # ...then keep looking at this pace, for as long as the process lives (Hermes finds provider
# plugins lazily, at the first chat, which can be many minutes after the gateway starts)

_registered = False
_lock = threading.Lock()
_starter: threading.Thread | None = None


def lead_in_registered() -> bool:
    """True once the helper has accepted this plugin's lead-in (so the model need not write the tag first)."""
    return _registered


def _try_register() -> bool:
    with _lock:  # the background look and a board turn may both try: the helper is told exactly once
        return _register_locked()


def ensure_registered() -> bool:
    """Called on each board turn: if the helper's hub has appeared since startup, register now (cheap when it has not).
    No helper, master switch off, or this plugin not reserving boards: nothing happens.

    ensure_registered() → True when the lead-in is registered (already, or just now)
    """
    if _registered:
        return True
    if not streaming_enabled() or not _setting_allows():
        return False
    return _try_register()


def _register_locked() -> bool:
    global _registered
    if _registered:
        return True
    hub = sys.modules.get(HUB_MODULE)
    register = getattr(hub, "register_lead_in", None)
    if not callable(register):
        return False
    try:
        register(LEAD_IN_TOOL, reserved.lead_in_line, regex=LEAD_IN_REGEX)
    except Exception:  # noqa: BLE001 - an older helper (no lead-in), or one that refuses: boards draw as before
        return False
    _registered = True
    return True


def start_lead_in(wait_s: float = _WAIT_FOR_HUB_S, pause_s: float = 0.2) -> None:
    """Register the lead-in with the helper now if it is loaded, else keep looking in the background (every `pause_s`
    for `wait_s`, then every few seconds with no end; each board turn also looks, see ensure_registered).
    Only when live boards are switched on and the helper-presence gate passes; no helper = nothing happens, ever.

    start_lead_in() → returns at once; lead_in_registered() turns True when the helper takes the line
    """
    global _starter
    if _registered or not streaming_enabled() or not _setting_allows():
        return
    if _try_register():
        return
    if _starter is not None and _starter.is_alive():
        return

    def look() -> None:
        me = threading.current_thread()
        deadline = time.monotonic() + wait_s
        while _starter is me and not _registered and streaming_enabled():
            if _try_register():
                return
            time.sleep(pause_s if time.monotonic() < deadline else max(pause_s, _SLOW_PAUSE_S))

    _starter = threading.Thread(target=look, name="genui-lead-in", daemon=True)
    _starter.start()
