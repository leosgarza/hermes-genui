"""Plain-text boards for chat apps that can't draw blocks.

Hermes Desktop draws a `::blocks{id="..."}` line as a board. Telegram, Discord, the CLI and the rest would show that
line as it is, so the `transform_llm_output` hook (text_only) swaps each tag for a Markdown version of its board.

Everything here is shown in apps that render Markdown, and the blocks came from a model: control characters are
stripped, every string is capped, only http(s) URLs survive, and a block that can't be read is skipped, never raised.
Each type's own text is in blocks/<type>.py (text_<type>), listed in blocks.TYPES; this file walks a board and fits
the result into one message.
"""

import contextvars
import re

from ..blocks import PAGE_TYPES, TYPES
from ..blocks.calculator import arithmetic
from ..blocks.chart import MAX_LABEL, _axis_names, _count, _drawn_points, chart_kind
from ..blocks.common import fmt_num, is_number, safe_text
from ..blocks.info_text import info_line
from ..blocks.layout import CONTAINERS, LAYOUT_TYPES
from ..blocks.steps import text_steps
from ..blocks.notes import text_notes
from ..blocks.story import text_story
from ..core.check import child_lists
from ..core import drawn, store, surface

__all__ = ["CONTAINERS", "RENDERERS", "arithmetic", "blocks_as_text", "replace_tags", "text_only"]

LIMIT = 3500
MORE_NOTE = "… (more in Hermes Desktop)"
MAX_DEPTH = 6

# The renderers that turn one block on its own into text (every type but the layout ones, which hold other blocks).
RENDERERS = {kind: render for kind, (_, render) in {**TYPES, **PAGE_TYPES}.items() if kind not in LAYOUT_TYPES}


LIST_CAP = 12  # blocks/list.py's own cap; the board code is not changed, the notice is added here


def _list_more(block: dict) -> str:
    items = next((block[k] for k in ("items", "rows") if isinstance(block.get(k), list)), [])
    left = len(items) - LIST_CAP
    return f"_({left} more item{'s' if left != 1 else ''})_" if left > 0 else ""


def _render(block: object, depth: int, labels: dict) -> list[str]:
    """One block as text pieces (a container gives one piece per child). Unknown types and includes give none. A steps
    block names the boxes it changes with `labels` from the flow it is for."""
    if not isinstance(block, dict) or depth > MAX_DEPTH:
        return []
    kind = block.get("type")
    if kind in LAYOUT_TYPES:
        _, render = TYPES[kind]
        return render(block, depth, lambda children, deeper: _pieces(_phone_order(children), deeper, labels))
    if kind == "steps":
        text = text_steps(block, labels.get(block.get("for")))
    elif kind == "story":  # its slides can hold blocks, which this walk turns to text
        text = text_story(block, lambda children: _pieces(children, depth + 1, labels))
    elif kind == "notes":  # a section can hold a figure, which this walk turns to text
        text = text_notes(block, lambda children: _pieces(children, depth + 1, labels))
    else:
        renderer = RENDERERS.get(kind)
        text = renderer(block) if renderer else ""
    if kind == "list" and (more := _list_more(block)):  # the list's own cap (12), said out loud like a table's,
        text = f"{text}\n{more}" if text else more  # even when the first 12 rows are all blank
    if kind == "chart" and _ALL_VALUES.get() and (values := _chart_values(block)):
        if text and chart_kind(block.get("kind")) == "scatter":  # the phone's count equals the readings it prints
            text = _phone_scatter_summary(block, text)
        text = f"{text}\n{values}" if text else values
    if text and (details := info_line(block)):  # the block's own details: the line under its text
        text = f"{text}\n{details}"
    return [text] if text else []


def _render_safely(block: object, depth: int, labels: dict) -> list[str]:
    try:
        return _render(block, depth, labels)
    except Exception:  # a malformed block is skipped: the reply must still go out
        return []


def _pieces(blocks: list, depth: int, labels: dict) -> list[str]:
    out: list[str] = []
    for block in blocks:
        out += _render_safely(block, depth, labels)
    return out


def _flow_labels(blocks: list, depth: int = 0) -> dict[str, dict[str, str]]:
    """Each flow's node labels by flow id, from anywhere on the board (containers and tabs too), so a steps block can
    name the boxes it changes. [{"type": "flow", "id": "tf", "nodes": [{"id": "emb", "label": "Embeddings"}]}]
    → {"tf": {"emb": "Embeddings"}}"""
    found: dict[str, dict[str, str]] = {}
    for block in blocks if depth <= MAX_DEPTH else []:
        if not isinstance(block, dict):
            continue
        if block.get("type") == "flow" and isinstance(block.get("id"), str) and isinstance(block.get("nodes"), list):
            nodes = [n for n in block["nodes"] if isinstance(n, dict)]
            found[block["id"]] = {n["id"]: n["label"] for n in nodes
                                  if isinstance(n.get("id"), str) and isinstance(n.get("label"), str)}
        for _, children in child_lists(block):
            found = {**_flow_labels(children, depth + 1), **found}
    return found


def _more_note(parts: int) -> str:
    """The cut's note, saying how much was left out: "… (3 more parts in Hermes Desktop)"."""
    return f"… ({parts} more part{'' if parts == 1 else 's'} in Hermes Desktop)"


def _fit(pieces: list[str], limit: int | None) -> str:
    """The pieces joined by blank lines, kept under `limit` characters by cutting between blocks and adding a note.
    limit None is the export's ask: keep everything — a file is not one chat message."""
    whole = "\n\n".join(pieces)
    if limit is None or len(whole) <= limit:
        return whole
    room = limit - len(_more_note(len(pieces))) - 2  # the widest the note can be
    if room < 0:
        # The ask cannot even hold the note: pack whole pieces into the limit WITHOUT one, and when the
        # first piece does not fit either, say nothing. The result never passes the caller's limit.
        bare: list[str] = []
        taken = 0
        for piece in pieces:
            if taken + len(piece) + 2 > limit:
                break
            bare.append(piece)
            taken += len(piece) + 2
        return "\n\n".join(bare)
    kept: list[str] = []
    size = 0
    for piece in pieces:
        if size + len(piece) + 2 > room:
            break
        kept.append(piece)
        size += len(piece) + 2
    whole_kept = len(kept)
    if not kept:  # one huge block: keep its first lines
        lines = []
        for line in pieces[0].split("\n"):
            if size + len(line) + 1 > room:
                break
            lines.append(line)
            size += len(line) + 1
        kept = ["\n".join(lines)] if lines else []
    left = len(pieces) - whole_kept  # a block cut to its first lines still counts as left out
    return "\n\n".join(kept + [_more_note(left)])


# Phone order (phone turns only, see text_only), by block TYPE and never by wording: the leading headings, then every
# callout (the decision / the one thing to watch lives in a callout), then the data blocks (table, chart, kpis, list,
# checklist, ... anything that is not a callout or plain text), then the plain text blocks. Within each group the
# board's own order is kept. Nothing is dropped, merged or edited: only the order moves.
# The same order applies to the children of a section, a tab or a column: a section title or a tab label always
# stays with its own content, because layout.py prints it above the pieces this order gives it.
def _kind(block: object) -> object:
    return block.get("type") if isinstance(block, dict) else None


def _watch_first(blocks: list) -> list:
    """The blocks in phone order (see above). Stable and deterministic: the same blocks, only reordered."""
    rest = list(blocks)
    lead: list = []
    while rest and _kind(rest[0]) == "heading":
        lead.append(rest.pop(0))
    callouts = [b for b in rest if _kind(b) == "callout"]
    texts = [b for b in rest if _kind(b) == "text"]
    data = [b for b in rest if _kind(b) not in ("callout", "text")]
    return lead + callouts + data + texts


def _phone_order(blocks: list) -> list:
    """A child list inside a section, tab or column in the same phone order as the top level, but only on a
    phone turn; everywhere else the board's own order. The section title / tab label is not a block in the
    list, so it stays with its own content (layout.py prints it above these pieces)."""
    if not _ALL_VALUES.get():
        return list(blocks)
    return _watch_first(list(blocks))


# Phone turns print every value of a chart too (the chart's own text gives first → last and the change; the values
# line adds each point). Only the kinds whose own text is that short summary need it.
_ALL_VALUES: contextvars.ContextVar[bool] = contextvars.ContextVar("all_chart_values", default=False)
_OWN_LINE_KINDS = {"histogram", "range", "scatter", "waterfall", "gauge", "bullet", "radar", "control", "bubble",
                   "box", "treemap"}


# Scatter, control and histogram: the chart's own text is a summary. A phone turn prints the points too when there
# are few enough to read (POINT_LIMIT or fewer); above that, or for a histogram (binned data, the summary is the
# meaning), it says how many points there are and where the full chart lives. Never a silent drop.
POINT_LIMIT = 20
_POINT_KINDS = {"scatter", "control", "histogram", "bubble", "box"}


def _point_note(count: int, full: bool = True) -> str:
    return f"({count} point{'' if count == 1 else 's'}; full chart in Hermes Desktop)" if full else \
        f"({count} point{'' if count == 1 else 's'})"


def _num(value: object) -> str:
    return fmt_num(value) if is_number(value) else "–"


def _scatter_series(block: dict) -> list[dict]:
    """A scatter's series, with a chart-level points list taken as the first series' points."""
    series = [s for s in (block.get("series") or []) if isinstance(s, dict)]
    if isinstance(block.get("points"), list) and not (series and isinstance(series[0].get("points"), list)):
        series = [{**(series[0] if series else {}), "points": block["points"]}, *series[1:]]
    return series


def _scatter_counts(series: dict) -> tuple[int, int]:
    """(plotted, unknown) readings of one scatter series: plotted have a number on both scales, an unknown one has
    a number for x and null for y (dots over x labels: a null value)."""
    if isinstance(series.get("points"), list):
        pts = [p for p in series["points"] if isinstance(p, dict) and is_number(p.get("x"))]
        return sum(is_number(p.get("y")) for p in pts), sum(p.get("y") is None for p in pts)
    data = series.get("data") if isinstance(series.get("data"), list) else []
    return sum(is_number(v) for v in data), sum(v is None for v in data)


def _phone_scatter_summary(block: dict, text: str) -> str:
    """Phone text only. The chart's own summary counts the plotted points ("2 points") while the values line under it
    prints every accepted reading; so the count must say them all: "3 readings (1 unknown)". The line is built from
    the block's series (name as the chart writes it, count, x range), never by searching or rewriting the summary
    words, so a series name is never touched. A series with only unknown readings is named too ("B 1 reading
    (1 unknown)"), with no range. A scatter with no unknown reading keeps the chart's own text.
    Desktop text never goes through here."""
    series = _scatter_series(block)[:2]
    counts = [_scatter_counts(s) for s in series]
    if not any(unknown for _, unknown in counts):
        return text
    across, up = _axis_names(safe_text(block.get("title"), 80))
    groups = [(safe_text(s.get("name"), MAX_LABEL), _drawn_points(s), unknown)
              for s, (_, unknown) in zip(series, counts)]
    groups = [g for g in groups if g[1] or g[2]]  # name a series with only unknown readings too
    if not groups:
        return text
    if len(groups) == 1 and not groups[0][1]:
        name, _, unknown = groups[0]
        body = f"{name or 'Series'} {unknown} reading{'' if unknown == 1 else 's'} ({unknown} unknown)"
    else:
        def said(points: list, unknown: int) -> str:
            return f"{len(points) + unknown} readings ({unknown} unknown)" if unknown else _count(len(points))

        if len(groups) > 1:
            parts = []
            for name, points, unknown in groups:
                if points:
                    xs = [p["x"] for p in points]
                    parts.append(
                        f"{name or 'Series'} {said(points, unknown)}, {across} {fmt_num(min(xs))} to {fmt_num(max(xs))}"
                    )
                else:
                    parts.append(
                        f"{name or 'Series'} {unknown} reading{'' if unknown == 1 else 's'} ({unknown} unknown)"
                    )
            body = "; ".join(parts)
        else:
            _, points, unknown = groups[0]
            xs, ys = [p["x"] for p in points], [p["y"] for p in points]
            top = max(points, key=lambda p: (p["y"], -p["x"]))
            body = (f"{said(points, unknown)}; {across} {fmt_num(min(xs))} to {fmt_num(max(xs))}, "
                    f"{up} {fmt_num(min(ys))} to {fmt_num(max(ys))}; "
                    f"highest {fmt_num(top['y'])} at {fmt_num(top['x'])}")
            if label := safe_text(top.get("label"), MAX_LABEL):
                body += f" ({label})"
    unit = safe_text(block.get("unit"), 20)
    head = f"**{safe_text(block.get('title'), 80) or 'Chart'}**" + (f" ({unit})" if unit else "")
    return f"{head}: {body}" + text.partition("\n")[1] + text.partition("\n")[2]  # only the first line is the summary


def _looks_numeric_text(value: object) -> bool:
    """Whether an x slot reads as a number (a number, or number-like text), as the bubble summary reads it."""
    if is_number(value):
        return True
    if isinstance(value, str):
        try:
            float(value)
        except ValueError:
            return False
        return True
    return False


def _bubble_values(block: dict) -> str:
    """Phone text only. One line: each bubble's x, y and size, with the point's name when labels or a
    non-numeric x gives it one: "10 → 4 (size 100), 20 → 7 (size 400)". Above POINT_LIMIT, the count notice."""
    series = [s for s in (block.get("series") or []) if isinstance(s, dict)]
    if not series:
        return ""
    x = block.get("x") if isinstance(block.get("x"), list) else []
    ys = series[0].get("data") if isinstance(series[0].get("data"), list) else []
    sizes = series[1].get("data") if len(series) > 1 and isinstance(series[1].get("data"), list) else []
    labels = block.get("labels") if isinstance(block.get("labels"), list) else []
    numeric_x = bool(x) and all(_looks_numeric_text(v) for v in x)
    has_names = any(safe_text(v, 40) for v in labels) or (bool(x) and not numeric_x)
    cells = []
    for i, y in enumerate(ys):
        if not (is_number(y) or y is None):
            continue
        size = sizes[i] if i < len(sizes) else None
        name = safe_text(labels[i], 40) if i < len(labels) else ""
        if not name and not numeric_x and i < len(x):
            name = safe_text(x[i], 40)
        if numeric_x and i < len(x):
            head = fmt_num(x[i]) if is_number(x[i]) else safe_text(x[i], 40)
        elif i < len(x):
            head = safe_text(x[i], 40) or str(i + 1)
        else:
            head = str(i + 1)
        cell = f"{head} → {_num(y)}"
        if is_number(size):
            cell += f" (size {fmt_num(size)})"
        if name and has_names:
            cell = f"{name}: {cell}" if name != head else cell
        cells.append(cell)
    if not cells:
        return ""
    if len(cells) > POINT_LIMIT:
        return _point_note(len(cells))
    return "Bubbles: " + ", ".join(cells)


def _quantile(sorted_vals: list, q: float) -> float:
    """The linear-interpolated quantile, as the web box draws it: ([1,2,3,4], .5) → 2.5."""
    if not sorted_vals:
        return 0.0
    pos = (len(sorted_vals) - 1) * q
    base = int(pos)
    nxt = sorted_vals[min(base + 1, len(sorted_vals) - 1)]
    return sorted_vals[base] + (nxt - sorted_vals[base]) * (pos - base)


def _box_values(block: dict) -> str:
    """Phone text only. Each group lists its values up to POINT_LIMIT; above that, the spread the desktop box
    draws (low, quartiles, median, high) plus the count: "Alpha: 1, 2, 3, 4, 5". Each line is headed by the
    label the desktop draws under the box (its x label, else the series name, else "Group k"), with a differing
    series name in brackets ("Alpha (Growth): 1, 2, 3"), so the line matches the summary line."""
    series = [s for s in (block.get("series") or []) if isinstance(s, dict)]
    xs = block.get("x") if isinstance(block.get("x"), list) else []
    lines = []
    for i, s in enumerate(series[:8]):
        data = s.get("data") if isinstance(s.get("data"), list) else []
        vals = sorted(v for v in data if is_number(v))
        if not vals:
            continue
        series_name = safe_text(s.get("name"))
        x_label = safe_text(xs[i]) if i < len(xs) else ""
        label = x_label or series_name or f"Group {i + 1}"
        if series_name and series_name != label:
            label = f"{label} ({series_name})"
        if len(vals) <= POINT_LIMIT:
            lines.append(f"{label}: " + ", ".join(fmt_num(v) for v in vals))
        else:
            lines.append(
                f"{label}: low {fmt_num(vals[0])}, lower quartile {fmt_num(_quantile(vals, 0.25))}, "
                f"median {fmt_num(_quantile(vals, 0.5))}, upper quartile {fmt_num(_quantile(vals, 0.75))}, "
                f"high {fmt_num(vals[-1])} ({len(vals)} values)")
    return "\n".join(lines)


def _point_values(block: dict, kind: str) -> str:
    series = [s for s in (block.get("series") or []) if isinstance(s, dict)]
    x = block.get("x") if isinstance(block.get("x"), list) else []
    if kind == "histogram":
        data = series[0].get("data") if series else None
        if not isinstance(data, list):
            return ""
        if x:
            total = sum(v for v in data if is_number(v) and v >= 0)
            return f"({fmt_num(total)} points)" if total else ""
        count = len([v for v in data if is_number(v)])
        return _point_note(count, full=False) if count else ""
    if kind == "control":
        data = series[0].get("data") if series else None
        if not isinstance(data, list):
            return ""
        vals = [v for v in data if is_number(v)]
        if not vals:
            unknown = sum(v is None for v in data)
            if not unknown:
                return ""
            return f"({unknown} unknown)" if len(data) <= POINT_LIMIT else _point_note(len(data))
        unknown = len(data) - len(vals)
        if len(data) > POINT_LIMIT:
            if unknown:
                return f"({len(vals)} numeric, {unknown} unknown; full chart in Hermes Desktop)"
            return _point_note(len(vals))
        has_labels = bool(x) and any(safe_text(v, 40) for v in x[: len(data)])
        if has_labels or unknown:
            # a missing reading keeps its place: "W1 10, W2 –, W3 30" (the position number when there is no label)
            cells = []
            for i, v in enumerate(data):
                label = safe_text(x[i], 40) if i < len(x) and safe_text(x[i], 40) else str(i + 1)
                cells.append(f"{label} {_num(v)}")
            return "Values: " + ", ".join(cells)
        return "Values: " + ", ".join(fmt_num(v) for v in data)
    if kind == "bubble":
        return _bubble_values(block)
    if kind == "box":
        return _box_values(block)
    # scatter: every series the validator accepts, as x → y pairs
    series = _scatter_series(block)
    groups = []
    for s in series:
        name = safe_text(s.get("name"), MAX_LABEL)
        if isinstance(s.get("points"), list):
            # every point the validator accepts: a number for x, and a number or null (unknown) for y
            texts = [f"{fmt_num(p['x'])} → {_num(p.get('y'))}" for p in s["points"]
                     if isinstance(p, dict) and is_number(p.get("x")) and (p.get("y") is None or is_number(p.get("y")))]
        elif isinstance(s.get("data"), list):  # dots over x labels; an unknown reading keeps its place
            texts = [f"{safe_text(x[i], 40) if i < len(x) else i + 1} → {_num(v)}"
                     for i, v in enumerate(s["data"]) if v is None or is_number(v)]
        else:
            texts = []
        if texts:
            groups.append((name, texts))
    total = sum(len(t) for _, t in groups)
    if not total:
        return ""
    if total > POINT_LIMIT:
        return _point_note(total)
    return "\n".join((f"{name}: " if name else "Points: ") + ", ".join(texts) for name, texts in groups)


def _chart_values(block: dict) -> str:
    """Every point of every series, one line per series: "Orders: Mon 96, Tue 88, Wed 110". "" for other kinds."""
    kind = chart_kind(block.get("kind"))
    x = block.get("x")
    if kind in _POINT_KINDS:
        return _point_values(block, kind)
    if kind in _OWN_LINE_KINDS or not isinstance(x, list):
        return ""
    lines = []
    for series in block.get("series") or []:
        data = series.get("data") if isinstance(series, dict) else None
        if not isinstance(data, list):
            continue
        points = []
        for i, value in enumerate(data):
            label = safe_text(x[i], 40) if i < len(x) else ""
            shown = fmt_num(value) if is_number(value) else "–"
            points.append(f"{label} {shown}".strip())
        name = safe_text(series.get("name"))
        if points:
            lines.append((f"{name}: " if name else "") + ", ".join(points))
    return "\n".join(lines)


def blocks_as_text(blocks: list, limit: int | None = LIMIT, watch_first: bool = False) -> str:
    """A board as readable Markdown, at most `limit` characters (None: whole); "" when nothing in it can be
    shown as text. The default is the chat contract: one message. A board saved to a FILE asks for limit=None,
    because an export that silently drops blocks is a different board than the one drawn.

    [{"type": "heading", "text": "Day 1"}, {"type": "stat", "label": "Saved", "value": 12500, "unit": "₹"}]
    → "**Day 1**\\n\\nSaved: 12,500 ₹"
    """
    if not isinstance(blocks, list):
        return ""
    if watch_first:  # phone turns: callouts lead (see _watch_first); other turns keep the board's order
        blocks = _watch_first(blocks)
    try:
        labels = _flow_labels(blocks)
    except Exception:  # odd ids (unhashable, say) only cost the labels
        labels = {}
    token = _ALL_VALUES.set(bool(watch_first))  # a phone turn also prints every chart point
    try:
        return _fit(_pieces(blocks, 0, labels), limit)
    finally:
        _ALL_VALUES.reset(token)


# A tag alone on its line (spaces around it allowed), the way the model pastes it: ::blocks{id="7f3a09bc"}
TAG = re.compile(r'^[ \t]*::blocks\{id="([^"\n]*)"\}[ \t]*(?=\r?$)', re.MULTILINE)
NOT_SHOWN = "(a visual that only shows in Hermes Desktop)"
# A Markdown code fence: up to 3 spaces, then 3+ backticks or tildes, then the rest of the line (an info string).
FENCE = re.compile(r"^ {0,3}(`{3,}|~{3,})(.*)$")
# Platforms that draw the tag themselves: Hermes Desktop and its local session.
DRAWS_BLOCKS = ("local", "desktop")


def _board_text(block_id: str, load, watch_first: bool = False) -> str:
    """The text for one tag: its board as Markdown, or NOT_SHOWN when the id is malformed, nothing is stored under it,
    or nothing in it reads as text."""
    if not re.fullmatch(store.ID_PATTERN, block_id):
        return NOT_SHOWN
    try:
        blocks = store.blocks_of(load(block_id))  # an updated board answers its envelope: the blocks inside;
                                                  # placement is a drawing concern, and text is just blocks
    except Exception:  # an unreadable file must not stop the reply
        return NOT_SHOWN
    return blocks_as_text(blocks, watch_first=watch_first) or NOT_SHOWN


def replace_tags(text: str, load=store.load, watch_first: bool = False) -> str:
    """The reply with each tag line swapped for its board as text. The swapped-in text is not searched again.

    'Plan:\n::blocks{id="7f3a09bc"}' → "Plan:\n**Kyoto**\n\nDays: 3"
    'Plan:\n::blocks{id="0badc0de"}' (nothing stored) → "Plan:\n(a visual that only shows in Hermes Desktop)"
    "No tags." → "No tags."
    """
    return TAG.sub(lambda match: _board_text(match.group(1), load, watch_first), text)


def text_only(response_text: str = "", platform: str = "", **kwargs) -> str | None:
    """The transform_llm_output hook: on platforms that can't draw blocks, and for a message sent from a Hermes phone
    app or a web app (any device/browser width), the reply with its tags as text.

    On Hermes Desktop ("local", "desktop") it only puts back a lost tag (see _with_lost_tag) and gives each tag its own
    paragraph (see _own_paragraphs). None (leave the reply as it is) for a reply with no tag, or if anything goes
    wrong; Hermes then sends the reply unchanged.
    """
    session_drawn = drawn.take_marked(str(kwargs.get("session_id") or ""))
    if not isinstance(response_text, str):
        return None
    # A Hermes phone app or web app (any device/browser width) gets text like Telegram, though its session says
    # "desktop" (#4).
    if str(platform or "").strip().lower() in DRAWS_BLOCKS and not surface.phone_turn():
        try:
            reply = _with_lost_tag(response_text, session_drawn) or response_text
            spaced = _own_paragraphs(reply)
        except Exception:  # the hook must never break a reply
            return None
        return spaced if spaced != response_text else None
    if not TAG.search(response_text):
        return None
    try:
        # A phone turn (Hermes phone app or web app) gets the phone order: callouts first, and every chart point. The
        # words always carry every fact. Other text platforms (Telegram, Discord, CLI) keep the board's own order.
        replaced = replace_tags(response_text, watch_first=surface.phone_turn())
    except Exception:  # the hook must never break a reply
        return None
    return replaced if replaced and replaced != response_text else None


def _with_lost_tag(reply: str, drawn_boards: list[tuple[str, bool]]) -> str | None:
    """The reply with a board drawn this turn added, when its tag never reached the reply; else None.
    Small models sometimes draw a board and then answer without its tag, and the user sees nothing.
    The boards the model drew itself (show_blocks) come first, as before: the last of them is added when none of
    their tags is in the reply. A ready-made board from find_photos or market_history (marked ready) is added only
    when the model drew none of its own this turn and no ready-made tag reached the reply either.

    ("Here is your plan.", [("7f3a09bc", False)]) → 'Here is your plan.\n\n::blocks{id="7f3a09bc"}'
    ('Plan:\n::blocks{id="7f3a09bc"}', [("7f3a09bc", False)]) → None;  ("Hi", []) → None
    ('Price:\n::blocks{id="0badc0de"}', [("7f3a09bc", False), ("0badc0de", True)]) → the 7f3a09bc tag added
    ("Photos found.", [("0badc0de", True)]) → the 0badc0de tag added
    """
    def shown(ids: list[str]) -> bool:
        return any(f'::blocks{{id="{block_id}"}}' in reply for block_id in ids)

    own = [block_id for block_id, ready in drawn_boards if not ready]
    made = [block_id for block_id, ready in drawn_boards if ready]
    if own:
        missing = None if shown(own) else own[-1]
    else:
        missing = made[-1] if made and not shown(made) else None
    return None if missing is None else reply.rstrip() + f'\n\n::blocks{{id="{missing}"}}'


def _own_paragraphs(reply: str) -> str:
    """The reply with every tag line standing as its own paragraph. Markdown joins neighbouring lines into one
    paragraph, and a tag inside a paragraph shows as text: two boards' tags on adjacent lines drew neither board.
    Lines inside a code block (``` or ~~~, closed only by a matching fence) are left as they are.

    'Here:\n::blocks{id="aaaa1111"}\n::blocks{id="bbbb2222"}'
      → 'Here:\n\n::blocks{id="aaaa1111"}\n\n::blocks{id="bbbb2222"}'
    'Here:\n\n::blocks{id="aaaa1111"}\n\nDone.' → unchanged
    """
    out: list[str] = []
    fence = ""  # the opening fence's marker run ("```", "~~~~"), or "" outside a code block
    after_tag = False
    for line in reply.split("\n"):
        mark = FENCE.match(line)
        if mark and not fence:
            fence = mark.group(1)
        elif (mark and fence and mark.group(1)[0] == fence[0] and len(mark.group(1)) >= len(fence)
              and not mark.group(2).strip()):  # a closing fence: same marker, at least as long, nothing after it
            fence = ""
            out.append(line)
            after_tag = False
            continue
        is_tag = not fence and TAG.match(line) is not None
        if (is_tag or after_tag) and line.strip() and out and out[-1].strip():
            out.append("")
        out.append(line)
        after_tag = is_tag
    return "\n".join(out)

