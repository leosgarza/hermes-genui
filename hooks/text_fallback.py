"""Plain-text boards for chat apps that can't draw blocks.

Hermes Desktop draws a `::blocks{id="..."}` line as a board. Telegram, Discord, the CLI and the rest would show that
line as it is, so the `transform_llm_output` hook (text_only) swaps each tag for a Markdown version of its board.

Everything here is shown in apps that render Markdown, and the blocks came from a model: control characters are
stripped, every string is capped, only http(s) URLs survive, and a block that can't be read is skipped, never raised.
Each type's own text is in blocks/<type>.py (text_<type>), listed in blocks.TYPES; this file walks a board and fits
the result into one message.
"""

import re

from ..blocks import PAGE_TYPES, TYPES
from ..blocks.calculator import arithmetic
from ..blocks.chart import MAX_LABEL, _axis_names, _count, _drawn_points, _named_heatmap, chart_kind
from ..blocks.common import MAX_STRING, fmt_num, is_number, safe_text
from ..blocks.info_text import info_line
from ..blocks.layout import CONTAINERS, LAYOUT_TYPES
from ..blocks.steps import text_steps
from ..blocks.notes import text_notes
from ..blocks.story import text_story
from ..core.check import child_lists
from ..core import drawn, phone_page, store, surface

__all__ = ["CONTAINERS", "RENDERERS", "arithmetic", "blocks_as_text", "replace_tags", "text_only"]

LIMIT = 3500
MORE_NOTE = "… (more in Hermes Desktop)"
MAX_DEPTH = 6

# The renderers that turn one block on its own into text (every type but the layout ones, which hold other blocks).
RENDERERS = {kind: render for kind, (_, render) in {**TYPES, **PAGE_TYPES}.items() if kind not in LAYOUT_TYPES}

LIST_CAP = 12  # blocks/list.py's own cap; the board code is not changed, the notice is added here


def _added(make, fallback, *args):
    """What an addition of this file makes, or `fallback` when it raises: an added line must never cost a block
    the text the base gives it."""
    try:
        return make(*args)
    except Exception:
        return fallback


def _list_more(block: dict) -> str:
    items = next((block[k] for k in ("items", "rows") if isinstance(block.get(k), list)), [])
    left = len(items) - LIST_CAP
    return f"_({left} more item{'s' if left != 1 else ''})_" if left > 0 else ""


def _render(block: object, depth: int, labels: dict, charts: list | None = None, bare: bool = False) -> list[str]:
    """One block as text pieces (a container gives one piece per child). Unknown types and includes give none. A steps
    block names the boxes it changes with `labels` from the flow it is for. `charts` is the board's chart-values
    state [marks, omit, seen]: marks collects each chart piece that carries added values, omit holds the chart
    slots (in board order) whose added values are left out, seen counts them. `bare` is the one switch that turns
    every addition this file makes off (chart values, the rewritten scatter summary, the list notice and anything
    else added here), so the pieces are exactly the pieces the base makes."""
    if not isinstance(block, dict) or depth > MAX_DEPTH:
        return []
    kind = block.get("type")
    if kind in LAYOUT_TYPES:
        _, render = TYPES[kind]
        return render(block, depth, lambda children, deeper: _pieces(children, deeper, labels, charts, bare))
    if kind == "steps":
        text = text_steps(block, labels.get(block.get("for")))
    elif kind == "story":  # its slides can hold blocks, which this walk turns to text
        text = text_story(block, lambda children: _pieces(children, depth + 1, labels, charts, bare))
    elif kind == "notes":  # a section can hold a figure, which this walk turns to text
        text = text_notes(block, lambda children: _pieces(children, depth + 1, labels, charts, bare))
    else:
        renderer = RENDERERS.get(kind)
        text = renderer(block) if renderer else ""
    if not bare and kind == "list" and (more := _added(_list_more, "", block)):  # the list's own cap (12), said out
        text = f"{text}\n{more}" if text else more  # loud like a table's, even when the first 12 rows are all blank
    values = _added(_chart_values, "", block) if kind == "chart" and not bare else ""  # every value, under its summary
    slot = None
    if values and charts is not None:
        slot = charts[2]
        charts[2] += 1
        if slot in charts[1]:  # this chart's added values are the ones left out to fit the board
            values = ""
    if values and text and chart_kind(block.get("kind")) == "scatter":  # the summary's count equals the readings
        text = _added(_scatter_summary, text, block, text)
    if text and (details := info_line(block)):  # the block's own details: the line under its text
        text = f"{text}\n{details}"
    if values:
        text = f"{text}\n{values}" if text else values
    if slot is not None and values and charts[0] is not None:
        charts[0].append(text)
    return [text] if text else []


def _render_safely(block: object, depth: int, labels: dict, charts: list | None = None,
                   bare: bool = False) -> list[str]:
    try:
        return _render(block, depth, labels, charts, bare)
    except Exception:  # a malformed block is skipped: the reply must still go out
        return []


def _pieces(blocks: list, depth: int, labels: dict, charts: list | None = None, bare: bool = False) -> list[str]:
    out: list[str] = []
    for block in blocks:
        out += _render_safely(block, depth, labels, charts, bare)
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


def _values_note(charts: int) -> str:
    """What was left out of a long board: the added values of `charts` charts."""
    return f"… (values of {charts} chart{'' if charts == 1 else 's'} in Hermes Desktop)"


def _fit(pieces: list[str], limit: int | None) -> str:
    """The pieces joined by blank lines, kept under `limit` characters by cutting between blocks and adding a note.
    limit None is the export's ask: keep everything — a file is not one chat message."""
    whole = "\n\n".join(pieces)
    if limit is None or len(whole) <= limit:
        return whole
    room = limit - len(MORE_NOTE) - 2  # the base's room: the note it reserves is the short one, counted or not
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
    counted = _more_note(left)
    if len("\n\n".join(kept)) + 2 + len(counted) <= limit:  # the counted note beside everything kept
        return "\n\n".join(kept + [counted])
    # The counted note is longer than the base's and would push out a piece the base keeps:
    # keep the piece, say it shortly.
    return "\n\n".join(kept + [MORE_NOTE])


# A chart's own text is a short summary (first → last and the change). Text boards print every value under it, so a
# week of seven temperatures reads as seven values, not "29 → 27". Only the kinds whose own text is that summary
# need it.
_OWN_LINE_KINDS = {"histogram", "range", "scatter", "waterfall", "gauge", "bullet", "radar", "control", "bubble",
                   "box", "treemap"}
TREEMAP_NAMED = 8  # the parts blocks/chart.py's own treemap text names


# A chart prints its points when there are few enough to read (POINT_LIMIT or fewer, counted for each series for the
# line-like kinds); above that, or for a histogram (binned data, the summary is the meaning), the chart's own summary
# stays and a note says how many points there are. Never a silent drop.
POINT_LIMIT = 20
HISTOGRAM_NAMED = 8  # the bins blocks/chart.py's own histogram text names one by one
_POINT_KINDS = {"scatter", "control", "histogram", "bubble", "box"}


def _point_note(count: int) -> str:
    return f"({count} point{'' if count == 1 else 's'})"


def _exact_num(value: object) -> str:
    """A supplied reading exactly as written, with thousands commas: 1.234567 → "1.234567", 0.004567 →
    "0.004567", 1234.5678 → "1,234.5678". The summaries keep fmt_num's rounding (the block's own text, untouched), but a
    value this file adds must not read back as a different number, so nothing here is rounded: the shortest
    text that reads back to the same number. A whole float loses its ".0", as fmt_num prints it (7200.0 →
    "7,200"); a non-finite one prints blank, as fmt_num does. Anything else is "–", the unknown reading."""
    if not is_number(value):
        return "–"
    if isinstance(value, int):
        return f"{value:,}"
    if value != value or value in (float("inf"), float("-inf")):
        return ""
    if value.is_integer():
        return f"{int(value):,}"
    text = repr(value)
    if "e" in text:
        return text
    sign, digits = ("-", text[1:]) if text.startswith("-") else ("", text)
    whole, _, frac = digits.partition(".")
    return f"{sign}{int(whole):,}.{frac}"


def _num(value: object) -> str:
    return _exact_num(value)


def _exact_signed(value: float) -> str:
    """A supplied step with its sign, exactly ("+1.234567"): _signed without the rounding, for the steps after
    an unknown waterfall step, which no summary line has printed yet."""
    return f"+{_exact_num(value)}" if value > 0 else _exact_num(value)


def _exact_move(value: float, unit: str) -> str:
    """A supplied change with its sign, exactly ("+1.234567%"): _move without the rounding, for a treemap tile
    the summary did not name."""
    word = _exact_num(abs(value)) + unit
    return f"+{word}" if value > 0 else f"-{word}" if value < 0 else word


def _label_text(value: object, limit: int = 40) -> str:
    """A label as text: a number keeps its exact form, other values go through safe_text."""
    return _exact_num(value) if is_number(value) else safe_text(value, limit)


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


def _scatter_summary(block: dict, text: str) -> str:
    """The chart's own summary counts the plotted points ("2 points") while the values line under it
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

    def said(points: list, unknown: int) -> str:
        return f"{len(points) + unknown} readings ({unknown} unknown)" if unknown else _count(len(points))

    def only_unknown(name: str, unknown: int) -> str:
        return f"{name or 'Series'} {unknown} reading{'' if unknown == 1 else 's'} ({unknown} unknown)"

    plotted = [g for g in groups if g[1]]
    if len(plotted) == 1:  # the chart's single-series summary, highest point and its label kept, then the rest
        _, points, unknown = plotted[0]
        xs, ys = [p["x"] for p in points], [p["y"] for p in points]
        top = max(points, key=lambda p: (p["y"], -p["x"]))
        body = (f"{said(points, unknown)}; {across} {fmt_num(min(xs))} to {fmt_num(max(xs))}, "
                f"{up} {fmt_num(min(ys))} to {fmt_num(max(ys))}; "
                f"highest {fmt_num(top['y'])} at {fmt_num(top['x'])}")
        if label := safe_text(top.get("label"), MAX_LABEL):
            body += f" ({label})"
        body = "; ".join([body, *(only_unknown(name, unknown) for name, points, unknown in groups if not points)])
    else:
        parts = []
        for name, points, unknown in groups:
            if points:
                xs = [p["x"] for p in points]
                parts.append(
                    f"{name or 'Series'} {said(points, unknown)}, {across} {fmt_num(min(xs))} to {fmt_num(max(xs))}"
                )
            else:
                parts.append(only_unknown(name, unknown))
        body = "; ".join(parts)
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
    """One line: each bubble's x, y and size, with the point's name when labels or a
    non-numeric x gives it one: "10 → 4 (size 100), 20 → 7 (size 400)". Above POINT_LIMIT, the count notice."""
    series = [s for s in (block.get("series") or []) if isinstance(s, dict)]
    if not series:
        return ""
    x = block.get("x") if isinstance(block.get("x"), list) else []
    ys = series[0].get("data") if isinstance(series[0].get("data"), list) else []
    sizes = series[1].get("data") if len(series) > 1 and isinstance(series[1].get("data"), list) else []
    has_sizes = len(series) > 1 and isinstance(series[1].get("data"), list)  # a size series was supplied
    labels = block.get("labels") if isinstance(block.get("labels"), list) else []
    numeric_x = bool(x) and all(_looks_numeric_text(v) for v in x)
    has_names = any(safe_text(v, 40) for v in labels) or (bool(x) and not numeric_x)
    cells = []
    for i, y in enumerate(ys):
        if not (is_number(y) or y is None):
            continue
        size = sizes[i] if i < len(sizes) else None
        name = _label_text(labels[i]) if i < len(labels) else ""
        if not name and not numeric_x and i < len(x):
            name = _label_text(x[i])
        if numeric_x and i < len(x):
            head = _label_text(x[i])
        elif i < len(x):
            head = _label_text(x[i]) or str(i + 1)
        else:
            head = str(i + 1)
        cell = f"{head} → {_num(y)}"
        if is_number(size):
            cell += f" (size {_exact_num(size)})"
        elif has_sizes:  # a supplied size that is unknown or missing is said, not dropped silently
            cell += " (size –)"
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
    frac = pos - base
    low = sorted_vals[base]
    value = low + (nxt - low) * frac
    if value != value or value in (float("inf"), float("-inf")):  # the gap overflowed (-1e308 to 1e308): weigh instead
        value = low * (1 - frac) + nxt * frac
    return value


def _box_values(block: dict) -> str:
    """Each group lists its values up to POINT_LIMIT; above that, the spread the desktop box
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
        x_label = _label_text(xs[i], MAX_STRING) if i < len(xs) else ""
        label = x_label or series_name or f"Group {i + 1}"
        if series_name and series_name != label:
            label = f"{label} ({series_name})"
        if len(vals) <= POINT_LIMIT:
            lines.append(f"{label}: " + ", ".join(_exact_num(v) for v in vals))
        else:
            try:
                lines.append(
                    f"{label}: low {_exact_num(vals[0])}, lower quartile {fmt_num(_quantile(vals, 0.25))}, "
                    f"median {fmt_num(_quantile(vals, 0.5))}, upper quartile {fmt_num(_quantile(vals, 0.75))}, "
                    f"high {_exact_num(vals[-1])} ({len(vals)} values)")
            except OverflowError:  # a whole number too big for a float: the count only
                lines.append(f"{label}: ({len(vals)} values)")
    return "\n".join(lines)


def _point_values(block: dict, kind: str) -> str:
    series = [s for s in (block.get("series") or []) if isinstance(s, dict)]
    x = block.get("x") if isinstance(block.get("x"), list) else []
    if kind == "histogram":
        return _histogram_values(block, series, x)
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
                return f"({len(vals)} numeric, {unknown} unknown)"
            return _point_note(len(vals))
        has_labels = bool(x) and any(safe_text(v, 40) for v in x[: len(data)])
        if has_labels or unknown:
            # a missing reading keeps its place: "W1 10, W2 –, W3 30" (the position number when there is no label)
            cells = []
            for i, v in enumerate(data):
                label = (_label_text(x[i]) if i < len(x) else "") or str(i + 1)
                cells.append(f"{label} {_num(v)}")
            return "Values: " + ", ".join(cells)
        return "Values: " + ", ".join(_exact_num(v) for v in data)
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
            texts = [f"{_exact_num(p['x'])} → {_num(p.get('y'))}" for p in s["points"]
                     if isinstance(p, dict) and is_number(p.get("x")) and (p.get("y") is None or is_number(p.get("y")))]
        elif isinstance(s.get("data"), list):  # dots over x labels; an unknown reading keeps its place
            texts = [f"{_label_text(x[i]) if i < len(x) else i + 1} → {_num(v)}"
                     for i, v in enumerate(s["data"]) if v is None or is_number(v)]
        else:
            texts = []
        if texts:
            groups.append((name, texts))
    total = sum(len(t) for _, t in groups)
    if not total:
        return ""
    # the 20-point limit counts for each series: a series over it is counted, a short one beside it still lists
    lines = []
    for name, texts in groups:
        if len(texts) > POINT_LIMIT:
            lines.append((f"{name}: " if name else "") + _count(len(texts)))
        else:
            lines.append((f"{name}: " if name else "Points: ") + ", ".join(texts))
    return "\n".join(lines)


def _series_values(block: dict) -> str:
    """Every point of every series, one line per series: "Orders: Mon 96, Tue 88, Wed 110". A series of more than
    POINT_LIMIT points is only counted ("Orders: 25 points"); the chart's own summary stays above it. An unknown
    reading shows as "–"."""
    x = block.get("x") if isinstance(block.get("x"), list) else []
    lines = []
    for series in block.get("series") or []:
        data = series.get("data") if isinstance(series, dict) else None
        if not isinstance(data, list) or not data:
            continue
        name = safe_text(series.get("name"))
        if len(data) > POINT_LIMIT:
            lines.append((f"{name}: " if name else "") + _count(len(data)))
            continue
        points = []
        for i, value in enumerate(data):
            label = _label_text(x[i]) if i < len(x) else ""
            shown = _exact_num(value) if is_number(value) else "–"
            points.append(f"{label} {shown}".strip())
        lines.append((f"{name}: " if name else "") + ", ".join(points))
    return "\n".join(lines)


def _unknown_stages(block: dict) -> str:
    """A funnel's or pareto's own text names every stage that has a number, so only the ones without are added:
    "(1 unknown: Signup)"."""
    series = [s for s in (block.get("series") or []) if isinstance(s, dict)]
    data = series[0].get("data") if series and isinstance(series[0].get("data"), list) else []
    x = block.get("x") if isinstance(block.get("x"), list) else []
    names = [(_label_text(x[i]) if i < len(x) else "") or str(i + 1) for i, v in enumerate(data) if not is_number(v)]
    return f"({len(names)} unknown: {', '.join(names)})" if names else ""


def _position_names(labels: list, entries: list[int]) -> list[str]:
    """The names of the entries at these positions: the label, else the position number (1, 2, …)."""
    return [(_label_text(labels[i]) if i < len(labels) else "") or str(i + 1) for i in entries]


def _histogram_values(block: dict, series: list, x: list) -> str:
    """What the histogram's own text leaves out. It names up to HISTOGRAM_NAMED counted bins, and for more only where
    the most fell; a bin with no count is in neither. So: 8 or fewer counted bins → the unknown ones are named,
    "(1 unknown: Tuesday)"; more, up to POINT_LIMIT bins in all → the bins follow with an unknown one as "–" in its
    place; above that → the count of bins and how many are unknown, "(25 bins, 2 unknown)". Without x labels the
    own text says nothing, so the count of readings does, with the unknown ones counted too."""
    data = series[0].get("data") if series else None
    if not isinstance(data, list):
        return ""
    if not x:
        counted = len([v for v in data if is_number(v)])
        unknown = sum(v is None for v in data)
        if unknown:
            return f"({counted + unknown} points, {unknown} unknown)" if counted else f"({unknown} unknown)"
        return _point_note(counted) if counted else ""
    entries = list(zip(x, data, strict=False))
    known = [i for i, (_, v) in enumerate(entries) if is_number(v) and v >= 0]
    unknown = [i for i, (_, v) in enumerate(entries) if not is_number(v)]
    if not unknown:  # the summary names every bin up to 8 and says the count above 20; in between, the bins follow
        if HISTOGRAM_NAMED < len(known) <= POINT_LIMIT:
            return "Bins: " + ", ".join(
                f"{_label_text(entries[i][0])} {_exact_num(entries[i][1])}".strip() for i in known)
        return ""
    if len(entries) > POINT_LIMIT:
        return f"({len(entries)} bins, {len(unknown)} unknown)"
    if len(known) <= HISTOGRAM_NAMED:  # the summary named every counted bin; the unknown ones are added
        return f"({len(unknown)} unknown: {', '.join(_position_names(x, unknown))})"
    cells = [f"{_label_text(label)} {_num(v) if is_number(v) and v >= 0 else '–'}".strip() for label, v in entries]
    return "Bins: " + ", ".join(cells)


def _waterfall_values(block: dict) -> str:
    """The steps after an unknown one. The waterfall's own text follows the running balance, which an unknown step
    breaks, and stops there; the later steps are named with their own signs (no balance is invented, and a later total
    stays "not stated" in the summary): "After the unknown step: +200 Sales → -40 Costs (no running balance)".
    Above POINT_LIMIT points only the count is said."""
    series = [s for s in (block.get("series") or []) if isinstance(s, dict)]
    first = series[0] if series else {}
    points = first.get("points") if isinstance(first.get("points"), list) else block.get("points")
    points = [p for p in points if isinstance(p, dict)] if isinstance(points, list) else []
    broken = next((i for i, p in enumerate(points) if p.get("total") is not True and not is_number(p.get("value"))),
                  None)
    if broken is None:
        return ""
    later = [p for p in points[broken + 1:] if p.get("total") is not True]
    if not later:
        return ""
    if len(points) > POINT_LIMIT:
        return f"({len(points)} points, {len(later)} steps after the unknown one not listed)"
    cells = []
    for p in later:
        label = safe_text(p.get("label"), MAX_LABEL)
        cells.append(f"{_exact_signed(p['value'])} {label}".strip() if is_number(p.get("value"))
                     else (f"{label}, unknown" if label else "unknown"))
    return "After the unknown step: " + " → ".join(cells) + " (no running balance)"


def _plural(n: int, noun: str = "part") -> str:
    return f"{n} {noun}{'' if n == 1 else 's'}"


def _treemap_values(block: dict) -> str:
    """The parts the treemap's own text leaves out, each once. Its text names the TREEMAP_NAMED biggest by weight, each
    with its share and signed change (a tile with no weight is dropped); with no weights it names the biggest moves,
    and drops a move of zero or none. Every other tile follows, once:
    "Not named above: Sector9 2, +19% · B size unknown · C 0, change unknown"; a named tile whose change is unknown is
    named without its weight again ("A change unknown"). A tile whose size is zero or below has no area: with a change
    list it is named with its size and change ("B 0, +19%"), without one it is counted ("(2 parts with no area not
    shown)"). A size series with no size above zero is one note ("(all 3 sizes unknown)"). Above POINT_LIMIT parts,
    only the counts, every part among them."""
    x = block.get("x") if isinstance(block.get("x"), list) else []
    if not x:
        return ""
    series = [s for s in (block.get("series") or []) if isinstance(s, dict)]
    data = series[0].get("data") if series and isinstance(series[0].get("data"), list) else []
    change = block.get("change") if isinstance(block.get("change"), list) else None
    if change is None and _named_heatmap(block) and any(is_number(v) and v < 0 for v in data):
        change, data = data, []  # a signed series under the heatmap name is the change itself
    unit = safe_text(block.get("changeUnit"), 20) if isinstance(block.get("changeUnit"), str) else "%"
    size = [data[i] if i < len(data) and is_number(data[i]) else None for i in range(len(x))]
    weight = [v if v is not None and v > 0 else None for v in size]
    move = [change[i] if change and i < len(change) and is_number(change[i]) else None for i in range(len(x))]
    sized = bool(data)  # a size series was supplied (it may hold nothing known)
    weighted = any(w is not None for w in weight)
    if weighted:  # the own text's rule, as written there
        named = sorted((i for i in range(len(x)) if weight[i] is not None), key=lambda i: weight[i], reverse=True)
    else:
        named = sorted((i for i in range(len(x)) if move[i] is not None and move[i] != 0),
                       key=lambda i: abs(move[i]), reverse=True)
    named = set(named[:TREEMAP_NAMED])
    no_area = {i for i in range(len(x)) if sized and size[i] is not None and size[i] <= 0}
    unknown_size = {i for i in range(len(x)) if sized and size[i] is None}
    hidden = set() if change is not None or not weighted else no_area  # not drawn, not named: only counted
    rest = [i for i in range(len(x)) if i not in named and i not in hidden]
    no_change = [i for i in named if change is not None and move[i] is None]
    if len(x) > POINT_LIMIT:
        unknown = sum(1 for i in range(len(x)) if i in unknown_size or (change is not None and move[i] is None))
        counts = [f"{len(x)} parts", f"{len(rest) + len(hidden)} not named above"]
        if no_area:
            counts.append(f"{len(no_area)} with " + ("no area" if weighted else "a size of zero or below"))
        if unknown:
            counts.append(f"{_plural(unknown)} with an unknown reading")
        return "(" + ", ".join(counts) + ")"
    names = _position_names(x, list(range(len(x))))
    cells = []
    for i in sorted(rest + no_change):
        if i in named:  # named above with its weight, but its change is not known
            cells.append(f"{names[i]} change unknown")
            continue
        parts = []
        if weighted:
            parts.append(_exact_num(size[i]) if size[i] is not None else "size unknown")
        if change is not None:
            parts.append(_exact_move(move[i], unit) if move[i] is not None else "change unknown")
        cells.append(f"{names[i]} {', '.join(parts)}".strip())
    lines = ["Not named above: " + " · ".join(cells)] if cells else []
    if hidden:
        lines.append(f"({_plural(len(hidden))} with no area not shown)")
    if sized and not weighted:  # sizes were supplied but none is above zero: the tiles are drawn by their change
        if len(unknown_size) == len(x):
            lines.append(f"(all {len(x)} sizes unknown)")
        else:
            lines.append("(sizes: " + ", ".join(
                [f"{len(unknown_size)} unknown"] * bool(unknown_size)
                + [f"{len(no_area)} zero or below"] * bool(no_area)) + ")")
    return "\n".join(lines)


def _bullet_values(block: dict) -> str:
    """A bullet's own text leaves a row with no actual reading as just "Label/target". Name those rows, and the rows
    whose target is unknown when a target series was given: "(1 unknown: Sales)", "(1 target unknown: Cost)"."""
    series = [s for s in (block.get("series") or []) if isinstance(s, dict)]
    x = block.get("x") if isinstance(block.get("x"), list) else []
    actual = series[0].get("data") if series and isinstance(series[0].get("data"), list) else []
    targets = series[1].get("data") if len(series) > 1 and isinstance(series[1].get("data"), list) else None
    no_actual = [i for i in range(len(x)) if not (i < len(actual) and is_number(actual[i]))]
    no_target = [] if targets is None else [
        i for i in range(len(x)) if not (i < len(targets) and is_number(targets[i]))]
    notes = []
    for word, rows in (("unknown", no_actual), ("target unknown", no_target)):
        if rows and len(x) > POINT_LIMIT:
            notes.append(f"({len(rows)} {word})")
        elif rows:
            notes.append(f"({len(rows)} {word}: {', '.join(_position_names(x, rows))})")
    return "\n".join(notes)


def _chart_values(block: dict) -> str:
    """The values a chart's own text leaves out. "" when its own text already says them all (a range, a gauge, and
    a waterfall, a bullet, a radar or a treemap with nothing unknown or cut)."""
    kind = chart_kind(block.get("kind"))
    series = [s for s in (block.get("series") or []) if isinstance(s, dict)]
    if kind in _POINT_KINDS:
        return _point_values(block, kind)
    if kind in ("funnel", "pareto"):
        return _unknown_stages(block)
    if kind == "radar":  # its text names three series and skips a reading with no number
        data = [v for s in series for v in (s.get("data") if isinstance(s.get("data"), list) else [])]
        return _series_values(block) if len(series) > 3 or not all(is_number(v) for v in data) else ""
    if kind == "treemap":  # its text names the eight biggest parts
        return _treemap_values(block)
    if kind == "waterfall":  # its text stops at the first unknown step
        return _waterfall_values(block)
    if kind == "bullet":  # its text leaves out a row with no actual reading
        return _bullet_values(block)
    if kind in _OWN_LINE_KINDS:
        return ""
    return _series_values(block)


def blocks_as_text(blocks: list, limit: int | None = LIMIT) -> str:
    """A board as readable Markdown, at most `limit` characters (None: whole); "" when nothing in it can be
    shown as text. The default is the chat contract: one message. A board saved to a FILE asks for limit=None,
    because an export that silently drops blocks is a different board than the one drawn.

    [{"type": "heading", "text": "Day 1"}, {"type": "stat", "label": "Saved", "value": 12500, "unit": "₹"}]
    → "**Day 1**\\n\\nSaved: 12,500 ₹"
    """
    if not isinstance(blocks, list):
        return ""
    try:
        labels = _flow_labels(blocks)
    except Exception:  # odd ids (unhashable, say) only cost the labels
        labels = {}
    if limit is None:
        return _fit(_pieces(blocks, 0, labels), None)
    marks: list[str] = []
    charts: list = [marks, set(), 0]
    pieces = _pieces(blocks, 0, labels, charts)
    whole = "\n\n".join(pieces)
    if len(whole) <= limit:
        return whole
    # Render once with every addition of ours switched off, so the pieces are exactly the pieces the base makes.
    # Our additions only add text, so a board too long like this cannot be saved by leaving values out: it goes
    # straight to _fit, and no added notice can take the place of a block the base shows.
    charts[0] = None  # only the first render collects chart pieces; the rounds below need just their count
    plain = _pieces(blocks, 0, labels, charts, bare=True)
    plain_text = "\n\n".join(plain)  # kept as pieces too: a piece may hold blank lines of its own
    if len(plain_text) > limit:
        return _fit(plain, limit)
    # A long board loses its added values first, one chart at a time from the last chart upwards, keeping
    # every chart's own summary (and every other block).
    omitted: set[int] = set()
    for slot in range(len(marks) - 1, -1, -1):
        omitted.add(slot)
        charts[1] = set(omitted)
        charts[2] = 0
        current = "\n\n".join(_pieces(blocks, 0, labels, charts))
        if len(current) <= limit:
            note = _values_note(len(omitted))
            return current + "\n\n" + note if len(current) + 2 + len(note) <= limit else current
    # Even with every chart's values gone the list notices keep it over: the pieces with no addition at all fit.
    # The values note stands only if it fits beside them.
    if not omitted:
        return plain_text
    note = _values_note(len(omitted))
    return plain_text + "\n\n" + note if len(plain_text) + 2 + len(note) <= limit else plain_text


# A tag alone on its line (spaces around it allowed), the way the model pastes it: ::blocks{id="7f3a09bc"}
TAG = re.compile(r'^[ \t]*::blocks\{id="([^"\n]*)"\}[ \t]*(?=\r?$)', re.MULTILINE)
# The line a phone reader's reply carries instead (core/phone_page.py). It stays in the chat's history, so the model
# sometimes copies it for its next board.
PAGE_LINE = re.compile(
    rf'^[ \t]*::preview\{{file="[^"\n]*[\\/]{phone_page.FOLDER}[\\/]({store.ID_PATTERN.strip("^$")})(?:-\d+)?\.html"\}}'
    r'[ \t]*(?=\r?$)', re.MULTILINE)
NOT_SHOWN = "(a visual that only shows in Hermes Desktop)"
# A Markdown code fence: up to 3 spaces, then 3+ backticks or tildes, then the rest of the line (an info string).
# After backticks that string holds no backtick: "```x```" on one line is code inside a sentence, not a block.
FENCE = re.compile(r"^ {0,3}(`{3,}(?=[^`]*$)|~{3,})(.*)$")
# Platforms that draw the tag themselves: Hermes Desktop and its local session.
DRAWS_BLOCKS = ("local", "desktop")


def _board_text(block_id: str, load) -> str:
    """The text for one tag: its board as Markdown, or NOT_SHOWN when the id is malformed, nothing is stored under it,
    or nothing in it reads as text."""
    if not re.fullmatch(store.ID_PATTERN, block_id):
        return NOT_SHOWN
    try:
        blocks = store.blocks_of(load(block_id))  # an updated board answers its envelope: the blocks inside;
                                                  # placement is a drawing concern, and text is just blocks
    except Exception:  # an unreadable file must not stop the reply
        return NOT_SHOWN
    return blocks_as_text(blocks) or NOT_SHOWN


def replace_tags(text: str, load=store.load) -> str:
    """The reply with each tag line swapped for its board as text. The swapped-in text is not searched again.

    'Plan:\n::blocks{id="7f3a09bc"}' → "Plan:\n**Kyoto**\n\nDays: 3"
    'Plan:\n::blocks{id="0badc0de"}' (nothing stored) → "Plan:\n(a visual that only shows in Hermes Desktop)"
    "No tags." → "No tags."
    """
    return TAG.sub(lambda match: _board_text(match.group(1), load), text)


def _code_spans(text: str) -> list[tuple[int, int]]:
    """Where the fenced code blocks of a reply start and end; one left open runs to the end.

    "Hi\n```\nx\n```\nBye" → [(3, 13)]
    """
    spans: list[tuple[int, int]] = []
    fence, start, at = "", 0, 0
    for line in text.split("\n"):
        mark = FENCE.match(line.rstrip("\r"))
        after = at + len(line) + 1
        if mark and not fence:
            fence, start = mark.group(1), at
        elif mark and mark.group(1).startswith(fence) and not mark.group(2).strip():
            spans.append((start, after))
            fence = ""
        at = after
    return spans + [(start, at)] if fence else spans


def _pages_as_tags(text: str) -> str:
    """The reply with each page line the model wrote itself as its board's tag, so that every reader gets the board in
    their own form. A board already in the reply isn't repeated.

    'Up 2%.\n::preview{file="/home/me/genui-boards/7f3a09bc.html"}' → 'Up 2%.\n::blocks{id="7f3a09bc"}'
    '::blocks{id="7f3a09bc"}\n::preview{file="/home/me/genui-boards/7f3a09bc.html"}' → '::blocks{id="7f3a09bc"}\n'
    '::preview{file="/home/me/site/index.html"}' → unchanged;  a line inside a code block → unchanged
    """
    code = _code_spans(text)

    def in_code(match: re.Match) -> bool:
        return any(start <= match.start() < end for start, end in code)

    there = {match.group(1) for match in TAG.finditer(text) if not in_code(match)}

    def swap(match: re.Match) -> str:
        if in_code(match):
            return match.group(0)
        if match.group(1) in there:
            return ""
        there.add(match.group(1))
        return f'::blocks{{id="{match.group(1)}"}}'
    return PAGE_LINE.sub(swap, text)


def _with_pages(text: str) -> str:
    """The reply for a Hermes phone app: each tag as the line that makes the app draw the board's page
    (core/phone_page.py). A board with no page comes as text."""
    code = _code_spans(text)

    def swap(match: re.Match) -> str:
        if any(start <= match.start() < end for start, end in code):  # an example of the line, not a board
            return match.group(0)
        line = phone_page.preview_line(match.group(1)) if re.fullmatch(store.ID_PATTERN, match.group(1)) else ""
        return f"\n{line}\n" if line else _board_text(match.group(1), store.load)
    return TAG.sub(swap, text)


def text_only(response_text: str = "", platform: str = "", **kwargs) -> str | None:
    """The transform_llm_output hook: on platforms that can't draw blocks, the reply with its tags as text; for a
    reader on a Hermes phone app, with each board as a page the app draws.

    On Hermes Desktop ("local", "desktop") it only puts back a lost tag (see _with_lost_tag) and gives each tag its own
    paragraph (see _own_paragraphs). None (leave the reply as it is) for a reply with no tag, or if anything goes
    wrong; Hermes then sends the reply unchanged.
    """
    session_drawn = drawn.take_marked(str(kwargs.get("session_id") or ""))
    if not isinstance(response_text, str):
        return None
    written, response_text = response_text, _pages_as_tags(response_text)
    # A Hermes phone app's session says "desktop" too, but the app shows a tag as text (#4): it gets a page.
    draws = str(platform or "").strip().lower() in DRAWS_BLOCKS
    on_phone = draws and surface.phone_reader(str(kwargs.get("session_id") or ""))
    if draws and not on_phone:
        try:
            reply = _with_lost_tag(response_text, session_drawn) or response_text
            spaced = _own_paragraphs(reply)
        except Exception:  # the hook must never break a reply
            return None
        return spaced if spaced != written else None
    if on_phone:
        response_text = _with_lost_tag(response_text, session_drawn) or response_text
    if not TAG.search(response_text):
        return None
    try:
        replaced = _with_pages(response_text) if on_phone else replace_tags(response_text)
    except Exception:  # the hook must never break a reply
        return None
    return replaced if replaced and replaced != written else None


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

