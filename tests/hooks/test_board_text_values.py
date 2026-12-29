"""Boards shown as text (chat apps, the terminal, a phone page that can't be made, the export) keep their facts.

A chart prints every value under its own summary (up to 20 points for each series), above that its summary and the
count; a list cut at 12 says how many items are left; a board cut to fit one message says how many parts are left.
Nothing is dropped without a note, and no fact is printed twice.
"""
import importlib
import re

import pytest

from conftest import load_plugin_package

load_plugin_package()
tf = importlib.import_module("hermes_genui.hooks.text_fallback")
surface = importlib.import_module("hermes_genui.core.surface")
plugin_store = importlib.import_module("hermes_genui.core.store")
check = importlib.import_module("hermes_genui.core.check")

WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
TEMPS = [29, 31, 33, 30, 28, 26, 27]


def week_board() -> list:
    return [{"type": "chart", "kind": "line", "title": "Temperature this week", "unit": "°C", "x": WEEK,
             "series": [{"name": "High", "data": TEMPS}]}]


SEVEN = "High: Mon 29, Tue 31, Wed 33, Thu 30, Fri 28, Sat 26, Sun 27"


@pytest.fixture()
def stored(tmp_path, monkeypatch):
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    return plugin_store.save(week_board(), root=tmp_path)


# --- the week of seven temperatures, in each place a board is shown as text ---

@pytest.mark.parametrize("platform", ["telegram", "discord", "cli"])
def test_a_week_of_temperatures_prints_all_seven_in_chat_apps_and_the_terminal(stored, platform):
    out = tf.text_only(response_text=f'Week:\n::blocks{{id="{stored}"}}', platform=platform, session_id="s")
    assert "**Temperature this week** (°C): High 29 → 27" in out
    assert SEVEN in out and out.count(SEVEN) == 1


def test_a_week_of_temperatures_prints_all_seven_in_the_markdown_export():
    out = tf.blocks_as_text(week_board(), limit=None)
    assert SEVEN in out and out.count(SEVEN) == 1
    assert "Hermes Desktop" not in out  # a file says nothing about where else the chart can be seen


def test_a_phone_board_whose_page_cannot_be_made_prints_all_seven_too(stored, monkeypatch):
    # a phone turn is not a special case: it gets the same text as every other place that can't draw
    monkeypatch.setattr(surface, "phone_turn", lambda *a, **k: True)
    out = tf.text_only(response_text=f'Week:\n::blocks{{id="{stored}"}}', platform="desktop", session_id="s")
    assert SEVEN in out
    assert out == tf.text_only(response_text=f'Week:\n::blocks{{id="{stored}"}}', platform="telegram", session_id="s")


def test_the_boards_own_order_stays():
    board = [{"type": "heading", "text": "H"}, {"type": "text", "text": "first"},
             {"type": "callout", "text": "last"}]
    assert tf.blocks_as_text(board).split("\n\n") == ["**H**", "first", "> last"]
    assert not hasattr(tf, "_watch_first") and "watch_first" not in tf.blocks_as_text.__code__.co_varnames


# --- lists cut at 12 ---

def _list(n: int) -> dict:
    return {"type": "list", "items": [{"label": f"Item {i}"} for i in range(1, n + 1)]}


@pytest.mark.parametrize(("count", "note"), [(15, "_(3 more items)_"), (13, "_(1 more item)_")])
def test_a_list_cut_at_twelve_ends_with_how_many_more(count, note):
    out = tf.blocks_as_text([_list(count)])
    assert out.endswith(note) and out.count("more item") == 1
    assert "Item 12" in out and "Item 13" not in out


def test_a_list_of_twelve_has_no_note():
    assert "more item" not in tf.blocks_as_text([_list(12)])


def test_a_list_of_twelve_blank_rows_still_says_how_many_more():
    block = {"type": "list", "items": [{"label": ""}] * 12 + [{"label": "late"}] * 2}
    assert tf.blocks_as_text([block]) == "_(2 more items)_"


def test_a_list_given_as_rows_says_it_too():
    block = {"type": "list", "rows": [{"label": str(i)} for i in range(14)]}
    assert tf.blocks_as_text([block]).endswith("_(2 more items)_")


# --- every chart kind: 1, 20 and 21 points, an unknown reading, long names ---

def _xs(n: int, long: bool = False) -> list:
    return [(f"Label {i} " + "word " * 30) if long else f"P{i}" for i in range(n)]


def _values(n: int) -> list:
    return [1000 + 3 * i for i in range(n)]  # 1,000 1,003 ...: easy to find, never alike


def _board(kind: str, n: int, long: bool = False, unknown: bool = False) -> dict:
    data = _values(n)
    if unknown and n > 1:
        data[1] = None
    name = ("Series " + "name " * 30) if long else "Sales"
    block = {"type": "chart", "kind": kind, "title": "T", "x": _xs(n, long), "series": [{"name": name, "data": data}]}
    if kind == "scatter":
        points = [{"x": i, "y": data[i]} for i in range(n)]
        return {"type": "chart", "kind": "scatter", "title": "Price against mileage",
                "series": [{"name": name, "points": points}]}
    if kind == "waterfall":
        points = [{"label": f"S{i}" + (" step-name" * 40 if long else ""), "value": data[i]} for i in range(n)]
        return {**block, "x": [], "series": [{"points": points}]}
    if kind == "range":
        low, high = [900] * n, [1100 + 3 * i for i in range(n)]
        if unknown and n > 1:
            low[1] = high[1] = None  # a window with no readings at all: the range's unknown
        return {**block, "series": [{"low": low, "high": high, "now": data}]}
    if kind == "bullet":
        return {**block, "series": [{"name": "Actual", "data": data}, {"name": "Goal", "data": [1500] * n}]}
    if kind == "bubble":
        return {**block, "series": [{"name": name, "data": data}, {"name": "Size", "data": [50 + i for i in range(n)]}]}
    if kind == "gauge":
        return {**block, "x": [], "series": [{"name": name, "data": [data[0]]}]}
    return block


LINE_LIKE = ["line", "bar", "area", "stacked", "hbar", "combo", "pie", "donut"]
OTHER = ["scatter", "histogram", "control", "bubble", "box", "radar", "treemap", "funnel", "pareto", "bullet"]
OWN_LINE = ["waterfall", "range"]  # their own text names every step or window
KINDS = LINE_LIKE + OTHER + OWN_LINE


def _fmt(value: int) -> str:
    return f"{value:,}"


def _says_count(out: str, n: int) -> bool:
    """The text counts all n readings: "21 points", or a split count whose parts add up, "(20 numeric, 1 unknown)"."""
    if re.search(rf"\b{n} (points?|bins?|values?|readings?|parts?)\b", out):
        return True
    split = re.search(r"\((\d+) numeric, (\d+) unknown\)", out)
    return bool(split) and int(split.group(1)) + int(split.group(2)) == n


@pytest.mark.parametrize("kind", KINDS)
@pytest.mark.parametrize("n", [1, 20, 21])
def test_every_chart_kind_prints_each_value_or_says_how_many(kind, n):
    out = tf.blocks_as_text([_board(kind, n)], limit=None)
    assert out, kind
    assert len(set(out.split("\n"))) == len(out.split("\n")), "a line is printed twice"
    shown = [v for v in _values(n) if _fmt(v) in out]
    if n <= 20:
        assert len(shown) == n or kind in ("box",), (kind, n, out)  # a box prints its sorted values
        assert len(shown) == n, (kind, n, out)
    elif len(shown) < n:  # too many to read: a count must say it, never a silent drop
        assert _says_count(out, n), (kind, n, out)


@pytest.mark.parametrize("kind", LINE_LIKE)
def test_a_middle_value_is_printed_once_in_the_line_like_kinds(kind):
    out = tf.blocks_as_text([_board(kind, 7)], limit=None)
    assert out.count(_fmt(_values(7)[3])) == 1  # the summary only gives first, last and shares


@pytest.mark.parametrize("kind", ["line", "bar", "area", "stacked", "hbar", "combo", "scatter", "control", "bubble"])
def test_an_unknown_reading_keeps_its_place(kind):
    out = tf.blocks_as_text([_board(kind, 5, unknown=True)], limit=None)
    assert "–" in out, (kind, out)
    assert _fmt(_values(5)[2]) in out and _fmt(_values(5)[4]) in out


@pytest.mark.parametrize("kind", KINDS)
def test_long_names_never_stop_the_board_or_double_a_fact(kind):
    out = tf.blocks_as_text([_board(kind, 5, long=True)], limit=None)
    assert out and len(set(out.split("\n"))) == len(out.split("\n"))
    assert all(_fmt(v) in out for v in _values(5))


def test_a_line_chart_counts_each_series_on_its_own():
    block = {"type": "chart", "kind": "line", "title": "T", "x": _xs(25),
             "series": [{"name": "Long", "data": _values(25)}, {"name": "Short", "data": [5, 6, 7]}]}
    out = tf.blocks_as_text([block], limit=None)
    assert "Long: 25 points" in out and "Short: P0 5, P1 6, P2 7" in out
    assert "1,003" not in out  # the long series is counted, not listed


def test_the_chart_summary_stays_above_twenty_points():
    out = tf.blocks_as_text([_board("line", 21)], limit=None)
    assert out.startswith("**T**: Sales 1,000 → 1,060") and out.endswith("Sales: 21 points")


def test_a_scatter_counts_the_readings_it_prints():
    block = {"type": "chart", "kind": "scatter", "title": "Price against mileage", "series": [
        {"name": "Cars", "points": [{"x": 1, "y": 5}, {"x": 2, "y": None}, {"x": 3, "y": 7}]}]}
    out = tf.blocks_as_text([block], limit=None)
    assert "3 readings (1 unknown)" in out and "Cars: 1 → 5, 2 → –, 3 → 7" in out


def test_a_histogram_of_many_bins_gives_its_bins_once_each_and_a_long_one_its_count():
    out = tf.blocks_as_text([_board("histogram", 12)], limit=None)
    assert out.count("P3 1,009") == 1 and "most in" in out
    assert "12 counted in" not in out and "counted in 12 bins" in out
    out = tf.blocks_as_text([_board("histogram", 25)], limit=None)
    assert "25 bins" in out and "P3 1,009" not in out


def test_a_funnel_names_a_stage_it_has_no_number_for():
    block = {"type": "chart", "kind": "funnel", "title": "T", "x": ["Visit", "Signup", "Buy"],
             "series": [{"data": [100, None, 20]}]}
    out = tf.blocks_as_text([block], limit=None)
    assert "Visit 100" in out and "(1 unknown: Signup)" in out


def test_a_chart_without_x_labels_still_prints_its_values():
    block = {"type": "chart", "kind": "bar", "title": "T", "series": [{"name": "S", "data": [4, 5, 6]}]}
    out = tf.blocks_as_text([block])
    assert "S: 4, 5, 6" in out


# --- a board over 3,500 characters ---

def test_a_long_board_is_cut_between_blocks_and_names_the_parts_left():
    blocks = [{"type": "text", "text": f"{i:03d} " + "x" * 200} for i in range(40)]
    out = tf.blocks_as_text(blocks)
    assert len(out) <= tf.LIMIT
    kept = len(out.split("\n\n")) - 1
    note = re.search(r"… \((\d+) more parts in Hermes Desktop\)$", out)
    assert note and int(note.group(1)) == 40 - kept and all(len(p) == 204 for p in out.split("\n\n")[:-1])


def test_a_board_left_with_one_part_says_part_not_parts():
    blocks = [{"type": "text", "text": "a" * 250} for _ in range(14)]  # 14 pieces of 250: only the last does not fit
    out = tf.blocks_as_text(blocks)
    assert len(out) <= tf.LIMIT and out.endswith("\n\n… (1 more part in Hermes Desktop)")
    assert len(out.split("\n\n")) == 14  # 13 kept + the note


def test_one_huge_block_is_cut_to_its_first_lines_and_counts_as_left_out():
    rows = [["x" * 80] * 8 for _ in range(12)]
    out = tf.blocks_as_text([{"type": "table", "columns": ["c"] * 8, "rows": rows}])
    assert len(out) <= tf.LIMIT and out.endswith("… (1 more part in Hermes Desktop)")


def test_a_chart_inside_a_tab_reaches_the_message_or_is_counted():
    chart = {"type": "chart", "kind": "line", "title": "Temperature", "x": WEEK,
             "series": [{"name": "High", "data": TEMPS}]}
    tabs = {"type": "tabs", "tabs": [{"label": "Week", "children": [chart]}]}
    assert SEVEN in tf.blocks_as_text([tabs])
    padded = [{"type": "text", "text": "y" * 250} for _ in range(14)] + [tabs]  # the tab is what does not fit
    out = tf.blocks_as_text(padded)
    assert len(out) <= tf.LIMIT and "Mon 29" not in out
    assert re.search(r"\n\n… \(\d+ more parts? in Hermes Desktop\)$", out)
    assert SEVEN in tf.blocks_as_text(padded, limit=None)


def test_the_export_has_no_limit_and_no_cut_note():
    blocks = [{"type": "text", "text": f"{i:03d} " + "x" * 200} for i in range(40)]
    out = tf.blocks_as_text(blocks, limit=None)
    assert len(out) > tf.LIMIT and "more part" not in out and "Hermes Desktop" not in out


# --- a malformed block never stops a reply ---

@pytest.mark.parametrize("bad", [
    {"type": "chart", "kind": "line", "x": 5, "series": "no"},
    {"type": "chart", "kind": "scatter", "series": [{"points": [None, 3, {"x": "a"}]}]},
    {"type": "chart", "kind": "control", "x": [[]], "series": [{"data": [{}, None, "q"]}]},
    {"type": "chart", "kind": "box", "series": [None, {"data": "x"}]},
    {"type": "chart", "kind": "bubble", "x": None, "labels": 3, "series": [{"data": [1]}, 5]},
    {"type": "chart", "kind": "histogram", "x": ["a"], "series": [{"data": None}]},
    {"type": "chart", "kind": "treemap", "x": 3, "series": [{"data": [1]}]},
    {"type": "chart", "kind": "radar", "series": [{"data": [1, "x", None]}]},
    {"type": "list", "items": None}, {"type": "list", "items": [1, None] * 8},
    {"type": "chart", "series": [{"name": 5, "data": [float("inf"), float("nan"), True]}]},
])
def test_a_malformed_block_never_stops_the_board(bad):
    board = [{"type": "text", "text": "before"}, bad, {"type": "text", "text": "after"}]
    out = tf.blocks_as_text(board)
    assert out.startswith("before") and out.endswith("after"), out


def test_a_malformed_board_still_gets_a_reply(tmp_path, monkeypatch):
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    board_id = plugin_store.save([{"type": "text", "text": "ok"}], root=tmp_path)
    monkeypatch.setattr(tf, "_chart_values", lambda block: 1 / 0)  # an error in an added line costs only that line
    board = [{"type": "chart", "kind": "line", "x": ["a"], "series": [{"data": [1]}]}, {"type": "text", "text": "ok"}]
    assert tf.blocks_as_text(board) == "**Chart**: 1 → 1 (▲ 0%)\n\nok"
    out = tf.text_only(response_text=f'x\n::blocks{{id="{board_id}"}}', platform="telegram", session_id="s")
    assert out == "x\nok"


# --- review 1: unknown steps, tiles and bins keep their place or are named; nothing is lost without a note ---

def _chart(kind: str, **fields) -> dict:
    return {"type": "chart", "kind": kind, "title": "T", **fields}


def _alone(out: str, token: str) -> int:
    """How many times a number or word stands on its own in the text (1,006 is not inside 21,006)."""
    return len(re.findall(rf"(?<![\w,.]){re.escape(token)}(?![\w]|,\d)", out))


def _bridge(points: list) -> dict:
    return _chart("waterfall", title="Revenue bridge", x=[], series=[{"points": points}])


def test_a_waterfall_still_names_the_known_steps_after_an_unknown_one():
    out = tf.blocks_as_text([_bridge([
        {"label": "Opening", "value": 100, "total": True}, {"label": "Missing", "value": None},
        {"label": "Sales", "value": 200}, {"label": "Costs", "value": -40}])], limit=None)
    lines = out.split("\n")
    assert lines[0] == "**Revenue bridge**: Opening 100 → Missing, unknown"
    assert lines[1] == "After the unknown step: +200 Sales → -40 Costs (no running balance)"
    assert len(lines) == 2  # no balance is invented


def test_a_waterfall_names_a_later_unknown_step_and_leaves_the_later_total_to_the_summary():
    out = tf.blocks_as_text([_bridge([
        {"label": "Open", "value": 100, "total": True}, {"label": "Gone", "value": None},
        {"label": "Sales", "value": 200}, {"label": "Lost", "value": None},
        {"label": "Close", "value": 0, "total": True}, {"label": "Late", "value": 5}])], limit=None)
    assert out.split("\n") == [
        "**Revenue bridge**: Open 100 → Gone, unknown → Close not stated",
        "After the unknown step: +200 Sales → Lost, unknown → +5 Late (no running balance)"]


@pytest.mark.parametrize("n", [20, 21])
def test_a_waterfall_with_an_unknown_step_lists_up_to_twenty_points_and_counts_above(n):
    out = tf.blocks_as_text([_board("waterfall", n, unknown=True)], limit=None)
    later = [v for v in _values(n)[2:]]
    if n <= 20:
        assert all(_alone(out, _fmt(v)) == 1 for v in later), out
    else:
        assert not any(_fmt(v) in out for v in later[1:-1]) and "21 points" in out and "19 steps" in out, out
        assert _says_count(out, 21)
    assert out.count("S1, unknown") == 1


def _sectors(n: int) -> list:
    return [f"Sector{i}" for i in range(1, n + 1)]


def test_a_treemap_of_ten_names_every_weight_and_every_change_once():
    out = tf.blocks_as_text([_chart("treemap", title="Sectors", x=_sectors(10),
                                    series=[{"name": "Weight", "data": list(range(10, 0, -1))}],
                                    change=[10 + i for i in range(1, 11)])], limit=None)
    for i in range(1, 11):
        assert out.count(f"Sector{i} ") == 1, (i, out)  # a tile is named once: in the summary or after it
        assert _alone(out, f"+{10 + i}%") == 1, (i, out)
        assert _alone(out, str(11 - i)) >= 1, (i, out)
    assert "Sector9 2 · +19%" not in out and "Sector9 2, +19%" in out and "Sector10 1, +20%" in out
    assert out.split("\n")[-1].startswith("Not named above: ")


def test_a_change_only_treemap_names_every_change_including_zero_and_unknown():
    out = tf.blocks_as_text([_chart("treemap", title="Sectors", x=_sectors(10),
                                    change=[1, 2, 3, 4, 5, 6, 7, 8, 0, None])], limit=None)
    assert all(out.count(f"Sector{i} ") == 1 for i in range(1, 11)), out
    assert "Sector9 0%" in out and "Sector10 change unknown" in out and _alone(out, "+1%") == 1
    assert _alone(out, "+8%") == 1


def test_a_treemap_with_no_size_for_a_tile_says_so_without_printing_a_weight_twice():
    out = tf.blocks_as_text([_chart("treemap", title="T", x=["A", "B", "C"], series=[{"data": [101, None, 303]}])],
                            limit=None)
    assert out.split("\n")[1] == "Not named above: B size unknown"
    assert _alone(out, "101") == 1 and _alone(out, "303") == 1


def test_a_treemap_tile_with_no_change_is_named_without_its_weight_again():
    out = tf.blocks_as_text([_chart("treemap", title="T", x=["A", "B", "C"], series=[{"data": [101, 50, 303]}],
                                    change=[1, None, 3])], limit=None)
    assert out.split("\n")[1] == "Not named above: B change unknown"
    assert _alone(out, "50") == 1


def test_a_treemap_above_twenty_tiles_counts_the_parts_it_does_not_name():
    out = tf.blocks_as_text([_chart("treemap", title="T", x=_sectors(25), series=[{"data": [1 + i for i in range(25)]}],
                                    change=[None] + [1] * 24)], limit=None)
    assert out.split("\n")[1] == "(25 parts, 17 not named above, 1 part with an unknown reading)"


def _visits(days: list, data: list) -> dict:
    return _chart("histogram", title="Visits", x=days, series=[{"data": data}])


def test_a_histogram_names_a_bin_with_no_count():
    out = tf.blocks_as_text([_visits(["Monday", "Tuesday", "Wednesday"], [101, None, 303])], limit=None)
    assert out.split("\n") == ["**Visits**: 404 counted in 2 bins: Monday 101, Wednesday 303",
                                "(1 unknown: Tuesday)"]


def test_a_histogram_of_many_bins_keeps_the_unknown_one_in_its_place():
    data = [1000 + i for i in range(12)]
    data[2] = None
    out = tf.blocks_as_text([_visits(_xs(12), data)], limit=None)
    assert "P1 1,001, P2 –, P3 1,003" in out and out.count("P2 ") == 1


def test_a_histogram_above_twenty_bins_counts_the_unknown_ones_too():
    data = [1000 + i for i in range(25)]
    data[2] = data[7] = None
    out = tf.blocks_as_text([_visits(_xs(25), data)], limit=None)
    assert "23 counted in 23 bins" not in out and "(25 bins, 2 unknown)" in out and "counted in 23 bins" in out


def test_a_histogram_with_no_x_labels_counts_the_unknown_readings():
    out = tf.blocks_as_text([_chart("histogram", title="Visits", x=["a", "b", "c"], series=[{"data": [1, None, 3]}])],
                            limit=None)
    assert "(1 unknown: b)" in out


def test_a_bullet_with_no_actual_reading_is_marked_unknown():
    out = tf.blocks_as_text([_chart("bullet", title="Goals", x=["Sales", "Cost"],
                                    series=[{"data": [None, 5]}, {"data": [10, 10]}])], limit=None)
    assert out.split("\n") == ["**Goals**: Sales/10 · Cost 5/10", "(1 unknown: Sales)"]


def test_a_bullet_with_no_target_reading_says_so_too():
    out = tf.blocks_as_text([_chart("bullet", title="Goals", x=["Sales", "Cost"],
                                    series=[{"data": [8, 5]}, {"data": [None, 10]}])], limit=None)
    assert out.split("\n")[1:] == ["(1 target unknown: Sales)"]


# --- coverage matched to what each kind accepts ---

SIZES = [3, 8, 9, 20, 21]  # the edges: the summary names 8; the values are listed up to 20 and counted above


# A box plot's groups hold raw numbers only (the validator refuses a null), so it has no unknown case; a gauge holds
# exactly one reading (see the gauge test below). Every other kind accepts an unknown reading.
ACCEPT_UNKNOWN = [k for k in KINDS if k != "box"]
# above 20 points, the kinds that count what they leave out say the one unknown reading itself
UNKNOWN_COUNT = {"histogram": r"\(21 bins, 1 unknown\)", "treemap": r"21 parts, .*, 1 part with an unknown reading\)",
                 "bullet": r"\(1 unknown\)", "funnel": r"\(1 unknown: P1\)", "pareto": r"\(1 unknown: P1\)"}


@pytest.mark.parametrize("kind", ACCEPT_UNKNOWN)
@pytest.mark.parametrize("n", SIZES)
def test_an_unknown_reading_at_each_size_edge_is_marked_and_no_known_value_is_silently_absent(kind, n):
    board = _board(kind, n, unknown=True)
    assert check.check_blocks([board]) == [], "the fixture must be a board the validator accepts"
    out = tf.blocks_as_text([board], limit=None)
    assert out
    known = [v for i, v in enumerate(_values(n)) if i != 1]
    missing = [v for v in known if _fmt(v) not in out]
    if missing:  # too many to read: a count says it, never a silent drop
        assert n > 20 and _says_count(out, n), (kind, n, missing, out)
    if n <= 20:  # the unknown reading keeps its place, or is named as unknown
        assert "–" in out or "unknown" in out or "no window" in out or "gap" in out, (kind, n, out)
    elif kind in ("histogram", "treemap", "bullet", "waterfall"):
        assert "unknown" in out or _says_count(out, n), (kind, n, out)
    if n > 20 and kind in UNKNOWN_COUNT:  # the count of unknown readings is said, not only the count of points
        assert re.search(UNKNOWN_COUNT[kind], out), (kind, n, out)


@pytest.mark.parametrize("kind", KINDS)
@pytest.mark.parametrize("n", [20, 21])
def test_long_names_at_the_size_edge_never_stop_the_board_or_double_a_fact(kind, n):
    out = tf.blocks_as_text([_board(kind, n, long=True)], limit=None)
    assert out and len(set(out.split("\n"))) == len(out.split("\n"))
    if n <= 20:
        assert all(_fmt(v) in out for v in _values(n))
    else:
        assert _says_count(out, n) or all(_fmt(v) in out for v in _values(n)), out


# not box (its quartiles are computed numbers that can equal a reading) and not control (its mean of an evenly
# stepped series equals the middle reading): those two print a different fact that happens to have the same digits
@pytest.mark.parametrize("kind", [k for k in KINDS if k not in ("box", "treemap", "control")])
@pytest.mark.parametrize("n", [7, 20])
def test_no_middle_value_is_printed_twice_as_a_fact(kind, n):
    out = tf.blocks_as_text([_board(kind, n)], limit=None)
    for v in _values(n)[1:-1]:  # the first and last are in the summary and the values line (ruled)
        assert _alone(out, _fmt(v)) <= 1, (kind, n, v, out)


@pytest.mark.parametrize("n", [9, 12, 20])
def test_no_treemap_weight_is_printed_twice(n):
    out = tf.blocks_as_text([_board("treemap", n)], limit=None)
    assert all(_alone(out, _fmt(v)) == 1 for v in _values(n)), out


def test_a_gauge_takes_exactly_one_reading_so_it_has_no_twenty_point_case():
    board = _board("gauge", 1)
    assert check.check_blocks([board]) == []
    assert _fmt(_values(1)[0]) in tf.blocks_as_text([board], limit=None)
    two = {**board, "series": [{"name": "Sales", "data": [1000, 1003]}]}
    assert check.check_blocks([two]), "a second reading is refused by the validator, so there is nothing to print"


# --- review 3: a treemap tile with no area, a size series with nothing known, an exact big step ---

def _tm(x: list, data=None, change=None) -> dict:
    fields = {"x": x}
    if data is not None:
        fields["series"] = [{"data": data}]
    if change is not None:
        fields["change"] = change
    return _chart("treemap", title="T", **fields)


def _lines(block: dict) -> list:
    assert check.check_blocks([block]) == [], "the fixture must be a board the validator accepts"
    return tf.blocks_as_text([block], limit=None).split("\n")


def test_a_tile_with_no_area_is_named_once_with_its_size_and_change_when_there_is_a_change_list():
    lines = _lines(_tm(["A", "B", "C"], [10, 0, 5], [1, 19, None]))
    assert lines[1] == "Not named above: B 0, +19% · C change unknown"
    assert _lines(_tm(["A", "B", "C"], [10, 0, 5], [1, None, 2]))[1] == "Not named above: B 0, change unknown"
    assert _lines(_tm(["A", "B", "C"], [10, -4, 5], [1, 19, 2]))[1] == "Not named above: B -4, +19%"
    out = "\n".join(_lines(_tm(["A", "B", "C"], [10, 0, 5], [1, 19, 2])))
    assert out.count("B ") == 1 and _alone(out, "+19%") == 1, out


def test_a_tile_with_no_area_is_not_named_but_counted_when_there_is_no_change_list():
    lines = _lines(_tm(["A", "B", "C", "D"], [10, 0, -1, 5]))
    assert lines[1:] == ["(2 parts with no area not shown)"]
    assert "B" not in lines[0].replace("**T**", "") and "C" not in lines[0].replace("**T**", "")
    assert _lines(_tm(["A", "B", "C"], [10, 0, 5]))[1:] == ["(1 part with no area not shown)"]
    # more tiles with no area than the summary names, and a tile whose size is unknown beside them
    assert _lines(_tm(["A", "B", "C"], [10, None, 0]))[1:] == ["Not named above: B size unknown",
                                                              "(1 part with no area not shown)"]


def test_a_size_series_with_nothing_known_is_noted_and_the_change_text_is_kept_once():
    lines = _lines(_tm(["A", "B", "C"], [None, None, None], [1, 2, 3]))
    assert lines == ["**T**: C +3% · B +2% · A +1%", "(all 3 sizes unknown)"]
    lines = _lines(_tm(["A", "B", "C"], [None, 0, -2], [1, 2, 3]))
    assert lines == ["**T**: C +3% · B +2% · A +1%", "(sizes: 1 unknown, 2 zero or below)"]
    assert _lines(_tm(["A", "B"], [0, -1], [1, 2]))[1] == "(sizes: 2 zero or below)"
    out = "\n".join(_lines(_tm(["A", "B", "C"], [None, None, None], [1, 2, 3])))
    assert all(_alone(out, f"+{v}%") == 1 for v in (1, 2, 3))
    assert "sizes" not in "\n".join(_lines(_tm(["A", "B", "C"], None, [1, 2, 3])))  # no size series: no note


def test_above_twenty_parts_the_count_says_what_it_counts_and_tiles_with_no_area_are_in_it():
    x = _sectors(25)
    size = [None, 0] + [5 + i for i in range(23)]
    assert _lines(_tm(x, size, [1] * 25))[1] == (
        "(25 parts, 17 not named above, 1 with no area, 1 part with an unknown reading)")
    assert _lines(_tm(x, size))[1] == "(25 parts, 17 not named above, 1 with no area, 1 part with an unknown reading)"
    assert _lines(_tm(x, [None, None] + [5 + i for i in range(23)], [1] * 25))[1].endswith(
        "2 parts with an unknown reading)")
    assert _lines(_tm(x, [None] * 25, [1] * 25))[1].endswith("25 parts with an unknown reading)")


def test_a_whole_number_after_an_unknown_waterfall_step_is_printed_exactly():
    big = 9007199254740993  # 2**53 + 1: a float cannot hold it
    out = "\n".join(_lines(_bridge([
        {"label": "Open", "value": 100, "total": True}, {"label": "Gone", "value": None},
        {"label": "Big", "value": big}, {"label": "Back", "value": -big}])))
    assert "+9,007,199,254,740,993 Big → -9,007,199,254,740,993 Back" in out, out
    assert "992" not in out


# The grid: every size (known, zero, negative, unknown, none) against every change (known, zero, unknown, none) at
# 3, 20 and 21 parts. Each supplied value is shown, marked unknown, or counted.
SIZE_MODES = ["known", "zero", "negative", "unknown", "all unknown", "unknown and no area", "no size series"]
CHANGE_MODES = ["known", "zero", "unknown", "no change list"]


def _grid_block(n: int, size_mode: str, change_mode: str) -> tuple:
    names = [f"P{i}" for i in range(n)]
    size = [1000 + 7 * i for i in range(n)]
    if size_mode == "zero":
        size[1] = size[2] = 0
    elif size_mode == "negative":
        size[1] = -5
        size[2] = -6
    elif size_mode == "unknown":
        size[1] = None
        size[2] = None
    elif size_mode == "all unknown":
        size = [None] * n
    elif size_mode == "unknown and no area":
        size = [(None, 0, -2)[i % 3] for i in range(n)]
    change = [11 + 3 * i for i in range(n)]
    if change_mode == "zero":
        change[1] = change[2] = 0
    elif change_mode == "unknown":
        change[1] = change[2] = None
    block = _tm(names, None if size_mode == "no size series" else size,
                None if change_mode == "no change list" else change)
    return block, size, change


def _grid_problems(n: int, size_mode: str, change_mode: str) -> list:
    block, size, change = _grid_block(n, size_mode, change_mode)
    if check.check_blocks([block]):
        return []  # a board the validator refuses is not a case
    out = tf.blocks_as_text([block], limit=None)
    sized = size_mode != "no size series"
    weighted = sized and any(is_pos for is_pos in (v is not None and v > 0 for v in size))
    no_area = [i for i, v in enumerate(size) if sized and v is not None and v <= 0]
    unknown_size = [i for i, v in enumerate(size) if sized and v is None]
    has_change = change_mode != "no change list"
    unknown = len(set(unknown_size) | {i for i, v in enumerate(change) if has_change and v is None})
    bad = []
    if n > 20:  # counted: all the parts, the ones with no area, the unknown readings
        if f"{n} parts" not in out:
            bad.append("no count of all parts")
        found = re.search(r"(\d+) parts? with an unknown reading", out)
        if (int(found.group(1)) if found else 0) != unknown:
            bad.append(f"unknown count should be {unknown}")
        found = re.search(r"(\d+) with (?:no area|a size of zero or below)", out)
        if (int(found.group(1)) if found else 0) != len(no_area):
            bad.append(f"no-area count should be {len(no_area)}")
        return bad
    for i in range(n):
        if sized and size[i] is not None and size[i] > 0 and _alone(out, _fmt(size[i])) != 1:
            bad.append(f"P{i} size {size[i]} not printed once")
        if has_change and change[i] is not None and change[i] != 0:
            if _alone(out, f"+{change[i]}%") != 1:
                bad.append(f"P{i} change not printed once")
        if has_change and change[i] == 0 and not re.search(rf"\bP{i}\b[^·\n]*\b0%", out):
            bad.append(f"P{i} zero change not shown")
        if has_change and change[i] is None and not re.search(rf"\bP{i} (?:[^·\n]*, )?change unknown", out):
            bad.append(f"P{i} unknown change not marked")
        if weighted and i in unknown_size and not re.search(rf"\bP{i} size unknown", out):
            bad.append(f"P{i} unknown size not marked")
        if weighted and i in no_area:
            if has_change and not re.search(rf"\bP{i} {re.escape(_fmt(size[i]))}, ", out):
                bad.append(f"P{i} no-area tile not named with its size and change")
            if not has_change and re.search(rf"\bP{i}\b", out):
                bad.append(f"P{i} no-area tile named without a change list")
    if weighted and no_area and not has_change and f"({len(no_area)} part" not in out:
        bad.append("no-area tiles not counted")
    if sized and not weighted:
        note = (f"(all {n} sizes unknown)" if len(unknown_size) == n else "(sizes: " + ", ".join(
            [f"{len(unknown_size)} unknown"] * bool(unknown_size) + [f"{len(no_area)} zero or below"] * bool(no_area)
        ) + ")")
        if out.count(note) != 1:
            bad.append(f"note {note} missing or repeated")
    if not sized and "size" in out:
        bad.append("a note about sizes with no size series")
    return bad


def test_a_treemap_shows_marks_or_counts_every_supplied_value_across_the_whole_grid():
    problems = {}
    for n in (3, 20, 21):
        for size_mode in SIZE_MODES:
            for change_mode in CHANGE_MODES:
                bad = _grid_problems(n, size_mode, change_mode)
                if bad:
                    problems[(n, size_mode, change_mode)] = bad
    assert not problems, "\n".join(f"{k}: {v}" for k, v in problems.items())
    ran = sum(1 for n in (3, 20, 21) for s in SIZE_MODES for c in CHANGE_MODES
              if not check.check_blocks([_grid_block(n, s, c)[0]]))
    assert ran >= 60, ran  # the grid really ran: most of its 84 cells are boards the validator accepts
# --- round 2: long boards keep their end, scatter counts each series, bubble sizes, treemap unit ---

def _sagar_chart(k: int) -> dict:
    xs = [f"2026-11-{d:02d}" for d in range(1, 21)]
    return {"type": "chart", "kind": "line", "title": f"Chart {k}", "x": xs,
            "series": [{"name": name, "data": [base + 3 * i for i in range(20)]}
                       for name, base in (("Region A", k * 1000 + 100), ("Region B", k * 1000 + 200),
                                          ("Region C", k * 1000 + 300))]}


def _bare(board: list) -> str:
    """The board as the base shows it: every addition of ours off (the bare switch in _pieces), so the
    pieces are exactly the pieces the base makes. Joined whole (limit=None)."""
    return "\n\n".join(tf._pieces(board, 0, tf._flow_labels(board), bare=True))


def _shown_pieces(out: str) -> list:
    return out.split("\n\n")


def _dev_pieces(board: list) -> list:
    """The pieces the base keeps: whole pieces up to the room the note needs, else the first lines of one
    huge piece. The pieces themselves are the real base pieces (bare=True, see _bare), never split on
    blank lines; only the packing mirrors the base _fit."""
    pieces = tf._pieces(board, 0, tf._flow_labels(board), bare=True)
    whole = "\n\n".join(pieces)
    if len(whole) <= tf.LIMIT:
        return pieces
    room = tf.LIMIT - len("… (more in Hermes Desktop)") - 2
    kept, size = [], 0
    for piece in pieces:
        if size + len(piece) + 2 > room:
            break
        kept.append(piece)
        size += len(piece) + 2
    if not kept:
        lines = []
        for line in pieces[0].split("\n"):
            if size + len(line) + 1 > room:
                break
            lines.append(line)
            size += len(line) + 1
        kept = ["\n".join(lines)] if lines else []
    return kept


def _assert_dev_blocks_still_shown(board: list) -> str:
    out = tf.blocks_as_text(board)
    assert len(out) <= tf.LIMIT, (len(out), out[-200:])
    shown = _shown_pieces(out)
    notes = [p for p in shown if "in Hermes Desktop" in p and "values of" not in p]
    values_notes = [p for p in shown if "values of" in p]
    body = [p for p in shown if p not in notes + values_notes]
    dev = _dev_pieces(board)
    # Every piece the base shows whole must still be shown whole here (a chart piece may have lost only its
    # added values lines, so its first line -- the summary -- is what is compared).
    starts = [p.split("\n")[0] for p in body]
    for piece in dev:
        if "\n".join(piece.split("\n")[:1]) == piece and "→" not in piece:
            assert piece in body, ("a block dev shows whole is lost", piece[:120], out[:400])
        else:
            # first line (summary) of a dev-shown piece; for a huge block cut to lines, its first lines
            if piece.count("\n") and len(piece) < 500:
                assert piece.split("\n")[0] in starts or piece in body, (piece[:120], out[:400])
            else:
                assert piece.split("\n")[0] in starts, (piece[:120], out[:400])
    # order: the summaries/pieces appear in board order
    positions = [out.find(p.split("\n")[0]) for p in dev if p.split("\n")[0] in out]
    assert positions == sorted(positions), "blocks out of order"
    return out


def _filler(i: int, n: int = 250) -> dict:
    head = f"FILL{i:02d} "
    return {"type": "text", "text": head + "x" * (n - len(head))}


def _sagar_board() -> list:
    table = {"type": "table", "columns": ["Name", "Value"],
             "rows": [["Alpha", "111"], ["Beta", "222"], ["Gamma", "333"]]}
    warn = {"type": "callout", "title": "Watch out", "text": "WARNING MARKER"}
    return [_sagar_chart(k) for k in range(1, 5)] + [table, warn]


def test_sagars_long_board_keeps_its_table_and_warning_and_as_many_values_as_fit():
    board = _sagar_board()
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board)
    assert len(out) <= tf.LIMIT
    assert "Alpha" in out and "Beta" in out and "WARNING MARKER" in out
    # the values of the first charts stay, from the top; later charts lose theirs first
    assert "Region A: 2026-11-01 1,100" in out and "Region A: 2026-11-01 2,100" in out
    assert "Region A: 2026-11-01 3,100" not in out and "Region A: 2026-11-01 4,100" not in out
    assert "… (values of 2 charts in Hermes Desktop)" in out
    assert "more parts" not in out  # nothing was cut, so only the one values note


def test_a_board_that_fits_keeps_everything_and_has_no_note():
    board = [_sagar_chart(1)]
    out = tf.blocks_as_text(board)
    assert len(out) <= tf.LIMIT and "Region A: 2026-11-01 1,100" in out and "Hermes Desktop" not in out


def test_values_are_left_out_one_chart_at_a_time_from_the_last_upwards():
    # one chart's values must go, not every chart's, when that is enough
    board = [_sagar_chart(k) for k in range(1, 4)]
    whole = len(tf.blocks_as_text(board, limit=None))
    assert whole > tf.LIMIT  # three charts' values together are too much (3 x 1,217 + joins)
    out = tf.blocks_as_text(board)
    assert len(out) <= tf.LIMIT
    assert "Region A: 2026-11-01 1,100" in out and "Region A: 2026-11-01 2,100" in out  # the first charts keep theirs
    assert "Region A: 2026-11-01 3,100" not in out  # the last chart loses its values first, and that is enough
    assert "… (values of 1 chart in Hermes Desktop)" in out


def test_the_values_note_never_pushes_out_a_block_or_a_value():
    # the board without values fits with only a few characters to spare: the note must be left out,
    # never bought by dropping a value or a block
    board = [_sagar_chart(1)] + [_filler(i, 237) for i in range(13)] + [_filler(13, 234),
                                                                         {"type": "text", "text": "ENDMARKER"}]
    assert check.check_blocks(board) == []
    bare = _bare(board)
    assert len(bare) <= tf.LIMIT < len(bare) + len("… (values of 1 chart in Hermes Desktop)") + 2
    out = tf.blocks_as_text(board)
    assert len(out) <= tf.LIMIT
    assert "ENDMARKER" in out and "**Chart 1**" in out
    assert "values of" not in out  # no room for the note beside a fitting board: it is left out


def test_when_blocks_are_cut_too_the_more_parts_note_is_the_only_note():
    board = _sagar_board() + [_filler(i) for i in range(12)] + [{"type": "text", "text": "ENDMARKER"}]
    out = tf.blocks_as_text(board)
    assert len(out) <= tf.LIMIT
    assert re.search(r"\n\n… \(\d+ more parts? in Hermes Desktop\)$", out)
    assert "values of" not in out  # one note is enough


def test_no_block_dev_shows_is_lost_on_a_board_just_under_the_limit_on_dev():
    board = [_sagar_chart(k) for k in range(1, 5)] + [_filler(i) for i in range(12)] + [{"type": "text",
                                                                                            "text": "ENDMARKER"}]
    assert check.check_blocks(board) == []
    assert len(_bare(board)) <= tf.LIMIT  # just under in the base (measured on the final commit below)
    out = _assert_dev_blocks_still_shown(board)
    assert "ENDMARKER" in out and "FILL11" in out and "FILL00" in out


def test_no_block_dev_shows_is_lost_with_a_chart_inside_a_tab():
    tabs = {"type": "tabs", "tabs": [{"label": "Week", "children": [_sagar_chart(4)]},
                                     {"label": "Later", "children": [{"type": "text", "text": "later"}]}]}
    table = {"type": "table", "columns": ["Name", "Value"], "rows": [["Alpha", "111"]]}
    warn = {"type": "callout", "title": "Watch out", "text": "WARNING MARKER"}
    board = [_sagar_chart(k) for k in range(1, 4)] + [tabs, table, warn]
    assert check.check_blocks(board) == []
    out = _assert_dev_blocks_still_shown(board)
    assert "Alpha" in out and "WARNING MARKER" in out and "later" in out
    assert "values of" in out  # the tab chart is last, so its values go first


def test_no_block_dev_shows_is_lost_with_one_huge_block():
    huge = {"type": "table", "columns": ["c"] * 8, "rows": [["x" * 80] * 8 for _ in range(12)]}
    board = [huge, _sagar_chart(1), {"type": "text", "text": "ENDMARKER"}]
    out = _assert_dev_blocks_still_shown(board)
    assert len(out) <= tf.LIMIT
    # dev keeps the huge block's first lines and cuts the rest; leaving values out first changes none of that
    assert "| c |" in out and "**Chart 1**" not in out


def test_no_block_dev_shows_is_lost_with_a_chart_as_the_very_last_block():
    board = [_sagar_chart(1)] + [_filler(i) for i in range(8)] + [_sagar_chart(2)]
    assert check.check_blocks(board) == []
    out = _assert_dev_blocks_still_shown(board)
    assert "**Chart 2**" in out  # the last chart's summary stays even though its values go
    assert "Region A: 2026-11-01 2,100" not in out
    assert "Region A: 2026-11-01 1,100" in out


def test_no_block_dev_shows_is_lost_when_too_long_even_with_no_added_values():
    board = [_filler(i) for i in range(16)] + [{"type": "text", "text": "ENDMARKER"}]
    out = tf.blocks_as_text(board)
    assert len(out) <= tf.LIMIT
    assert "ENDMARKER" not in out  # the base cuts it too: this only checks nothing extra is lost
    # the kept pieces are exactly a prefix of the board, in order, with dev's note
    kept = _shown_pieces(out)[:-1]
    assert kept == [f"FILL{i:02d} " + "x" * 243 for i in range(len(kept))]
    assert re.search(r"\n\n… \(\d+ more parts in Hermes Desktop\)$", out)


def test_no_block_dev_shows_is_lost_with_a_chart_inside_a_story_slide():
    story = {"type": "story", "title": "Deck",
             "slides": [{"title": "Slide one", "children": [_sagar_chart(1)]}, {"title": "Slide two"}]}
    board = [story] + [_filler(i) for i in range(12)] + [{"type": "text", "text": "ENDMARKER"}]
    assert check.check_blocks(board) == []
    out = _assert_dev_blocks_still_shown(board)
    assert "ENDMARKER" in out and "Slide two" in out and "values of 1 chart" in out


def test_the_export_still_keeps_everything_and_gets_no_note():
    board = _sagar_board()
    out = tf.blocks_as_text(board, limit=None)
    assert "\n\n".join(_shown_pieces(out)[-2:]) .startswith("| Name |")
    assert "WARNING MARKER" in out and "Region A: 2026-11-01 4,100" in out and "Hermes Desktop" not in out


def _scatter_board(counts: list, named: bool = True) -> dict:
    series = []
    for idx, n in enumerate(counts):
        points = [{"x": i + 1, "y": (100 if idx == 0 else 200) + i} for i in range(n)]
        series.append({"name": f"S{idx + 1}", "points": points} if named else {"points": points})
    return {"type": "chart", "kind": "scatter", "title": "Price against mileage", "series": series}


@pytest.mark.parametrize(("counts", "named"), [((11, 11), True), ((11, 11), False), ((20, 21), True),
                                                ((20, 21), False), ((25, 3), True), ((25, 3), False)])
def test_a_scatter_counts_its_twenty_point_limit_for_each_series(counts, named):
    board = _scatter_board(list(counts), named)
    assert check.check_blocks([board]) == []
    out = tf.blocks_as_text([board], limit=None)
    first, second = counts
    if first <= 20:
        assert f"{1} → 100" in out  # first series' points are listed, not just counted
    else:
        assert "25 points" in out and "1 → 100," not in out  # the long series is counted, not listed
    if second <= 20:
        assert "1 → 200" in out  # the short series is still listed beside a long one
    else:
        assert "21 points" in out
    assert f"({first + second} points)" not in out  # never one count for the whole chart
    if named and first > 20:
        assert "S1: 25 points" in out
    if named and second > 20:
        assert "S2: 21 points" in out


def _bubble_board(sizes, ys: list, xs: list) -> dict:
    series = [{"name": "S", "data": ys}]
    if sizes is not None:
        series.append({"name": "Size", "data": sizes})
    return {"type": "chart", "kind": "bubble", "title": "T", "x": xs, "series": series}


def test_a_bubble_says_when_a_size_is_unknown_or_missing():
    board = _bubble_board([None, 10], [4, 5], [1, 2])
    assert check.check_blocks([board]) == []
    out = tf.blocks_as_text([board], limit=None)
    assert "1 → 4 (size –), 2 → 5 (size 10)" in out, out


def test_a_bubble_with_every_size_unknown_says_so_for_each_point():
    board = _bubble_board([None, None], [4, 5], [1, 2])
    assert check.check_blocks([board]) == []
    out = tf.blocks_as_text([board], limit=None)
    assert "1 → 4 (size –), 2 → 5 (size –)" in out, out


def test_a_bubble_with_a_size_list_shorter_than_the_points_marks_the_missing_ones():
    # the validator refuses a short size list, but the text must still not drop the size silently
    board = _bubble_board([10], [4, 5, 6], [1, 2, 3])
    out = tf.blocks_as_text([board], limit=None)
    assert "1 → 4 (size 10), 2 → 5 (size –), 3 → 6 (size –)" in out, out


def test_a_bubble_with_no_size_series_says_nothing_about_size():
    board = _bubble_board(None, [4, 5], [1, 2])
    assert check.check_blocks([board]) == []
    out = tf.blocks_as_text([board], limit=None)
    assert "1 → 4, 2 → 5" in out and "size" not in out.split("\n")[-1], out


def test_a_treemap_unit_with_markdown_is_escaped_and_a_plain_unit_is_unchanged():
    base = {"series": [{"data": list(range(10, 0, -1))}], "change": [10 + i for i in range(1, 11)],
            "x": [f"Sector{i}" for i in range(1, 11)]}
    linked = _chart("treemap", title="T", changeUnit="[link](https://example.com)", **base)
    out = tf.blocks_as_text([linked], limit=None)
    added = out.split("\n")[-1]  # the values line in our code; the summary is blocks/chart.py's own text
    assert "\\[link\\](https://exam…" in added and "[link](https" not in added, out
    plain = _chart("treemap", title="T", changeUnit="%", **base)
    out = tf.blocks_as_text([plain], limit=None)
    assert "+19%" in out and "+20%" in out and "\\%" not in out, out

# --- review round 2 (check 2): real piece boundaries, the counted note, exact readings ---

_DEV_MORE = "… (more in Hermes Desktop)"


def _base_pieces(board: list) -> list:
    """The real base pieces for this board, recorded from the base renderer (2cdf9de) and checked equal to
    ours with every addition off (bare=True). The recorded cases below were made by running 2cdf9de's
    _pieces on exactly these boards; they are never rebuilt by splitting rendered text on blank lines, and
    never by this file's own renderer with only chart values omitted."""
    return tf._pieces(board, 0, tf._flow_labels(board), bare=True)


def _dev_fit(pieces: list, limit: int = tf.LIMIT) -> tuple:
    """The base _fit (2cdf9de), copied for the packing only: room for its one note, whole pieces in order,
    else the first lines of one huge piece. The pieces fed in are the real base pieces (_base_pieces).
    Returns the text and the pieces it keeps whole (a cut piece counts as kept only as its first lines,
    returned as the single kept string)."""
    whole = "\n\n".join(pieces)
    if len(whole) <= limit:
        return whole, list(pieces)
    room = limit - len(_DEV_MORE) - 2
    if room < 0:
        kept, taken = [], 0
        for piece in pieces:
            if taken + len(piece) + 2 > limit:
                break
            kept.append(piece)
            taken += len(piece) + 2
        return "\n\n".join(kept), kept
    kept, size = [], 0
    for piece in pieces:
        if size + len(piece) + 2 > room:
            break
        kept.append(piece)
        size += len(piece) + 2
    if not kept:
        lines = []
        for line in pieces[0].split("\n"):
            if size + len(line) + 1 > room:
                break
            lines.append(line)
            size += len(line) + 1
        kept = ["\n".join(lines)] if lines else []
    return "\n\n".join(kept + [_DEV_MORE]), kept


def _assert_dev_content_kept(board: list) -> str:
    """The board as the base shows it, against the real base pieces and their packing: every non-blank line
    the base keeps is still here, in order, and nothing runs over the limit. Chart pieces the base keeps may
    lose only their added values lines, so a kept piece is compared line by line, skipping added lines."""
    out = tf.blocks_as_text(board)
    assert len(out) <= tf.LIMIT, (len(out), out[-200:])
    _, kept = _dev_fit(_base_pieces(board))
    values_lines = set()
    marks: list = []
    charts: list = [marks, set(), 0]
    tf._pieces(board, 0, tf._flow_labels(board), charts)
    for piece in marks:
        first = piece.split("\n")[0]
        for line in piece.split("\n")[1:]:
            if line not in first:
                values_lines.add(line)
    summary_lines = set()
    for piece in _base_pieces(board):
        summary_lines.update(piece.split("\n"))
    pos = 0
    for piece in kept:
        for line in piece.split("\n"):
            if not line.strip() or (line in values_lines and line not in summary_lines):
                continue
            at = out.find(line, pos)
            assert at >= 0, ("a line dev shows is lost", line[:120], out[-300:])
            pos = at + len(line)
    return out


def _notes_board(sections: int = 8, words: int = 150) -> list:
    return [{"type": "notes", "title": "A study note", "sections": [
        {"title": f"Section {i}", "text": "word " * words} for i in range(sections)]}]


def test_a_multiline_notes_block_keeps_every_line_dev_shows_and_counts_one_piece():
    board = _notes_board()
    assert check.check_blocks(board) == []
    out = _assert_dev_content_kept(board)
    assert "**5. Section 4**" in out  # the base's last kept line
    assert "… (1 more part in Hermes Desktop)" in out  # one notes piece, cut to its first lines
    assert "more parts" not in out.replace("1 more part", "")


def test_a_multiline_story_keeps_every_line_dev_shows_when_its_note_must_be_shortened():
    slides = [{"title": f"Slide {i}", "children": [{"type": "text", "text": "alpha\n\nbeta " + "x" * 285}]}
              for i in range(12)]
    board = [{"type": "story", "title": "Deck", "slides": slides}]
    assert check.check_blocks(board) == []
    out = _assert_dev_content_kept(board)
    assert "12. **Slide 11**" in out  # the base keeps this heading; the counted note alone would push it out
    assert out.endswith(_DEV_MORE)


def test_multiline_text_pieces_keep_their_whole_pieces_and_count_true_pieces():
    board = [{"type": "text", "text": "alpha\n\nbeta " + "x" * 275} for _ in range(20)]
    assert check.check_blocks(board) == []
    out = _assert_dev_content_kept(board)
    piece = "alpha\n\nbeta " + "x" * 275
    assert out.count(piece) == 12  # dev keeps twelve whole pieces; none is cut in half at a blank line
    # twelve kept pieces plus the counted note would run 2 characters over: the shorter note keeps them all
    assert out.endswith(_DEV_MORE)


def test_multiline_pieces_with_a_chart_figure_keep_dev_lines_after_values_go():
    chart = {"type": "chart", "kind": "line", "title": "Reading chart", "x": ["before", "measured", "after"],
             "series": [{"name": "Reading", "data": [1, 2, 3]}]}
    sections = [{"title": f"Section {i}", "text": "word " * 30} for i in range(3)]
    sections[2]["children"] = [chart]
    board = ([{"type": "notes", "title": "A study note", "sections": sections}]
             + [_filler(i, 240) for i in range(14)])
    assert check.check_blocks(board) == []
    out = _assert_dev_content_kept(board)
    assert "**Reading chart**" in out and "FILL11" in out  # the figure's summary and dev's last filler stay
    assert "before 1, measured 2, after 3" not in out  # its added values went first, as they should


def test_the_counted_note_never_pushes_out_a_piece_dev_keeps_at_the_boundary():
    board = ([_filler(i) for i in range(13)] + [{"type": "text", "text": "IMPORTANT " + "y" * 176},
                                                 {"type": "text", "text": "END " + "z" * 200}])
    assert check.check_blocks(board) == []
    out = _assert_dev_content_kept(board)
    assert "IMPORTANT " + "y" * 176 in out  # dev keeps it (3,490 characters), note or no note
    assert "END " not in out  # the base cuts this one too: one part left, counted exactly
    assert out.endswith("… (1 more part in Hermes Desktop)")


def test_when_the_counted_note_would_overflow_the_shorter_note_keeps_the_piece():
    board = ([_filler(i) for i in range(13)] + [{"type": "text", "text": "IMPORTANT " + "y" * 183},
                                                 {"type": "text", "text": "END " + "z" * 200}])
    assert check.check_blocks(board) == []
    out = _assert_dev_content_kept(board)
    assert "IMPORTANT " + "y" * 183 in out  # kept with the shorter note: the counted one cannot fit beside it
    assert out.endswith(_DEV_MORE)


def test_a_supplied_decimal_reading_is_printed_exactly_in_the_added_values():
    board = [{"type": "chart", "kind": "line", "title": "T", "x": ["before", "measured", "after"],
              "series": [{"name": "Reading", "data": [1, 1.234567, 2]}]}]
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board, limit=None)
    assert "Reading: before 1, measured 1.234567, after 2" in out, out


def test_a_small_supplied_reading_is_not_rounded_in_the_added_values():
    board = [{"type": "chart", "kind": "line", "title": "T", "x": ["tiny", "small"],
              "series": [{"name": "Reading", "data": [0.004567, 1234.5678]}]}]
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board, limit=None)
    assert "Reading: tiny 0.004567, small 1,234.5678" in out, out


def test_exact_readings_in_a_scatter_values_line():
    board = [{"type": "chart", "kind": "scatter", "title": "Price against mileage", "series": [
        {"name": "Cars", "points": [{"x": 1.234567, "y": 0.004567}, {"x": 9, "y": 24.6}]}]}]
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board, limit=None)
    assert "Cars: 1.234567 → 0.004567, 9 → 24.6" in out, out


def test_exact_readings_in_a_bubble_values_line():
    board = [{"type": "chart", "kind": "bubble", "title": "T", "x": [1.234567, 2],
              "series": [{"name": "S", "data": [0.004567, 5]}, {"name": "Size", "data": [9.876543, 10]}]}]
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board, limit=None)
    assert "Bubbles: 1.234567 → 0.004567 (size 9.876543), 2 → 5 (size 10)" in out, out


def test_exact_readings_in_a_box_values_line_but_computed_quartiles_stay_rounded():
    board = [{"type": "chart", "kind": "box", "title": "T", "x": ["Alpha"],
              "series": [{"name": "S", "data": [0.004567, 1.234567, 2]}]}]
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board, limit=None)
    assert "Alpha (S): 0.004567, 1.234567, 2" in out, out
    assert out.startswith("**T**: S median 1.23")  # the summary's median is computed text: unchanged


def test_exact_readings_in_a_control_values_line():
    board = [{"type": "chart", "kind": "control", "title": "T", "x": ["W1", "W2", "W3"],
              "series": [{"data": [1.234567, 0.004567, 2]}]}]
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board, limit=None)
    assert "Values: W1 1.234567, W2 0.004567, W3 2" in out, out


def test_exact_readings_in_a_histogram_bins_line():
    board = [{"type": "chart", "kind": "histogram", "title": "T",
              "x": [f"B{i}" for i in range(12)], "series": [{"data": [1.234567] + [1] * 10 + [0.004567]}]}]
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board, limit=None)
    assert "Bins: B0 1.234567" in out and "B11 0.004567" in out, out


def test_exact_readings_after_an_unknown_waterfall_step():
    board = [{"type": "chart", "kind": "waterfall", "title": "T", "series": [{"points": [
        {"label": "Open", "value": 100, "total": True}, {"label": "Gone", "value": None},
        {"label": "Sales", "value": 1.234567}, {"label": "Tiny", "value": 0.004567}]}]}]
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board, limit=None)
    assert "After the unknown step: +1.234567 Sales → +0.004567 Tiny (no running balance)" in out, out


def test_exact_size_and_change_in_a_treemap_values_line():
    board = [{"type": "chart", "kind": "treemap", "title": "T",
              "x": ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
              "series": [{"data": [10, 9, 8, 7, 6, 5, 4, 3, 1.234567, 0.004567]}],
              "change": [1.234567] * 10}]
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board, limit=None)
    assert "Not named above: I 1.234567, +1.234567% · J 0.004567, +1.234567%" in out, out


def test_exact_readings_in_a_radar_values_line_when_a_reading_is_unknown():
    board = [{"type": "chart", "kind": "radar", "title": "T2", "x": ["A", "B"],
              "series": [{"name": "S", "data": [1.234567, None]}]}]
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board, limit=None)
    assert "S: A 1.234567, B –" in out, out


# --- last round: every addition off recovers the real base text; a list notice never takes a block's place ---

def _fifteen_item_list() -> dict:
    return {"type": "list", "title": "Items", "items": [{"label": f"Item {i}"} for i in range(15)]}


# Recorded from the base renderer (2cdf9de, hooks/text_fallback.py _pieces) by running 2cdf9de on exactly
# these boards. The lists below must equal ours with every addition off (bare=True) — see _base_pieces.
RECORDED_LIST_PIECE = ("**Items**\n- Item 0\n- Item 1\n- Item 2\n- Item 3\n- Item 4\n- Item 5\n- Item 6\n"
                      "- Item 7\n- Item 8\n- Item 9\n- Item 10\n- Item 11")
RECORDED_SCATTER_PIECE = "**Price against mileage**: 2 points; mileage 1.23 to 2, price 0.00457 to 3; highest 3 at 2"


def test_the_bare_pieces_equal_the_recorded_base_pieces():
    # the recorded pieces were made by running 2cdf9de; ours with every addition off must match them exactly
    board = [_fifteen_item_list()]
    assert tf._pieces(board, 0, tf._flow_labels(board), bare=True) == [RECORDED_LIST_PIECE]
    scatter = {"type": "chart", "kind": "scatter", "title": "Price against mileage", "series": [
        {"name": "Cars", "points": [{"x": 1.234567, "y": 0.004567}, {"x": 2, "y": 3}, {"x": 3, "y": None}]}]}
    assert tf._pieces([scatter], 0, tf._flow_labels([scatter]), bare=True) == [RECORDED_SCATTER_PIECE]
    assert _base_pieces([_fifteen_item_list()]) == [RECORDED_LIST_PIECE]


def test_the_reviewers_board_keeps_every_block_the_base_shows():
    # 15-item list, 13 fillers, IMPORTANT, END: the base shows IMPORTANT; the list notice must not take its place
    board = ([_fifteen_item_list()]
             + [{"type": "text", "text": f"FILL{i:02d} " + "x" * 243} for i in range(13)]
             + [{"type": "text", "text": "IMPORTANT " + "y" * 57}, {"type": "text", "text": "END " + "z" * 200}])
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board)
    assert len(out) <= tf.LIMIT
    assert "IMPORTANT " + "y" * 57 in out
    assert "END " not in out  # the base cuts END too: exactly this block is left, counted in the note
    assert out.endswith("… (1 more part in Hermes Desktop)")
    assert "_(3 more items)_" not in out  # with every addition off the board fits the base's pieces whole
    assert _base_pieces(board)[0] == RECORDED_LIST_PIECE


def test_a_long_list_inside_a_tab_keeps_every_block_the_base_shows():
    tab = {"type": "tabs", "tabs": [{"label": "Week", "children": [_fifteen_item_list()]},
                                    {"label": "Later", "children": [{"type": "text", "text": "later"}]}]}
    board = ([tab] + [{"type": "text", "text": f"FILL{i:02d} " + "x" * 243} for i in range(12)]
             + [{"type": "text", "text": "IMPORTANT " + "y" * 57}, {"type": "text", "text": "END " + "z" * 200}])
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board)
    assert len(out) <= tf.LIMIT
    assert "IMPORTANT " + "y" * 57 in out and "later" in out
    assert _assert_dev_content_kept(board) == out
    assert RECORDED_LIST_PIECE in _base_pieces(board)


def test_a_long_list_inside_a_section_keeps_every_block_the_base_shows():
    section = {"type": "section", "title": "Week", "children": [_fifteen_item_list()]}
    board = ([section] + [{"type": "text", "text": f"FILL{i:02d} " + "x" * 243} for i in range(12)]
             + [{"type": "text", "text": "IMPORTANT " + "y" * 57}, {"type": "text", "text": "END " + "z" * 200}])
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board)
    assert len(out) <= tf.LIMIT
    assert "IMPORTANT " + "y" * 57 in out
    assert _assert_dev_content_kept(board) == out
    assert RECORDED_LIST_PIECE in _base_pieces(board)


def test_a_scatter_with_an_unknown_reading_on_a_board_that_must_be_cut_keeps_the_base_blocks():
    scatter = {"type": "chart", "kind": "scatter", "title": "Price against mileage", "series": [
        {"name": "Cars", "points": [{"x": 1.234567, "y": 0.004567}, {"x": 2, "y": 3}, {"x": 3, "y": None}]}]}
    board = [scatter] + [{"type": "text", "text": f"FILL{i:02d} " + "x" * 300} for i in range(14)]
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board)
    assert len(out) <= tf.LIMIT
    assert _assert_dev_content_kept(board) == out
    assert RECORDED_SCATTER_PIECE in _base_pieces(board)
    # this board must be cut, so the kept scatter piece is the base piece (usual rounding, base count)
    assert out.split("\n\n")[0] == RECORDED_SCATTER_PIECE


def test_the_scatter_summary_keeps_the_usual_rounding_and_the_values_line_is_exact():
    board = [{"type": "chart", "kind": "scatter", "title": "Price against mileage", "series": [
        {"name": "Cars", "points": [{"x": 1.234567, "y": 0.004567}, {"x": 2, "y": 3}, {"x": 3, "y": None}]}]}]
    assert check.check_blocks(board) == []
    out = tf.blocks_as_text(board, limit=None)
    assert out.split("\n")[0] == ("**Price against mileage**: 3 readings (1 unknown); mileage 1.23 to 2, "
                                   "price 0.00457 to 3; highest 3 at 2")
    assert "Cars: 1.234567 → 0.004567, 2 → 3, 3 → –" in out


# --- the highest point stays, big numbers and extreme readings keep the chart, one plain render ---

def _winner_scatter(first: list, second: list) -> dict:
    return {"type": "chart", "kind": "scatter", "title": "Cars",
            "series": [{"name": "A", "points": first}, {"name": "B", "points": second}]}


def test_a_scatter_with_one_plotted_series_keeps_the_highest_point_and_its_label():
    board = [_winner_scatter([{"x": 1, "y": 5, "label": "Winner"}], [{"x": 2, "y": None}])]
    assert check.check_blocks(board) == []
    base = _bare(board)
    assert base == "**Cars**: 1 point; x 1 to 1, y 5 to 5; highest 5 at 1 (Winner)"
    for limit in (tf.LIMIT, None):
        out = tf.blocks_as_text(board, limit=limit)
        assert out.split("\n")[0] == base + "; B 1 reading (1 unknown)"
        assert out.split("\n")[1:] == ["A: 1 → 5", "B: 2 → –"]


def test_the_unknown_only_series_may_come_first_and_the_plotted_one_may_have_unknown_readings_too():
    board = [_winner_scatter([{"x": 2, "y": None}, {"x": 3, "y": None}],
                             [{"x": 1, "y": 5, "label": "Winner"}, {"x": 4, "y": None}])]
    assert check.check_blocks(board) == []
    assert _bare(board) == "**Cars**: 1 point; x 1 to 1, y 5 to 5; highest 5 at 1 (Winner)"
    assert tf.blocks_as_text(board).split("\n")[0] == (
        "**Cars**: 2 readings (1 unknown); x 1 to 1, y 5 to 5; highest 5 at 1 (Winner); A 2 readings (2 unknown)")


def test_two_plotted_series_and_all_unknown_series_are_counted_as_before():
    two = [_winner_scatter([{"x": 1, "y": 5}, {"x": 2, "y": None}], [{"x": 3, "y": 4}])]
    assert tf.blocks_as_text(two).split("\n")[0] == "**Cars**: A 2 readings (1 unknown), x 1 to 1; B 1 point, x 3 to 3"
    none = [_winner_scatter([{"x": 1, "y": None}], [{"x": 2, "y": None}])]  # the base has no summary to keep
    assert tf.blocks_as_text(none) == "A: 1 → –\nB: 2 → –"


def _box(data: list, name: str = "S") -> list:
    return [{"type": "chart", "kind": "box", "title": "Box", "x": ["G"], "series": [{"name": name, "data": data}]}]


def test_a_box_of_whole_numbers_too_big_for_a_float_keeps_the_chart_and_says_the_count():
    board = _box([10**400] * 21)
    assert check.check_blocks(board) == []
    base = _bare(board)
    assert base.startswith("**Box**: S median 10,000") and "\n" not in base
    out = tf.blocks_as_text(board, limit=None)
    assert out == base + "\nG (S): (21 values)"
    assert tf.blocks_as_text(board).startswith(base)


def test_a_box_of_nineteen_big_whole_numbers_is_still_listed():
    board = _box([10**400] * 19)
    assert tf.blocks_as_text(board, limit=None).split("\n")[1] == "G (S): " + ", ".join([f"{10**400:,}"] * 19)


def test_a_box_with_extreme_finite_readings_prints_every_quartile_and_no_blank_median():
    big = 1.7e308
    for low, high, median in ((11, 10, -big), (10, 11, big), (11, 11, 0)):
        board = _box([-big] * low + [big] * high)
        assert check.check_blocks(board) == []
        line = tf.blocks_as_text(board, limit=None).split("\n")[1]
        assert "median ," not in line and "median  " not in line
        assert f"median {tf.fmt_num(median)}," in line
        assert line.endswith(f"({low + high} values)")


def test_ordinary_box_quartiles_print_as_they_did():
    assert tf.blocks_as_text(_box(list(range(1, 26))), limit=None).split("\n")[1] == (
        "G (S): low 1, lower quartile 7, median 13, upper quartile 19, high 25 (25 values)")
    # a reading pair whose weighted sum rounds one digit differently from the plain interpolation
    data = [-47.76, -47.33, -44.89, -44.81, -44.03, -40.57, -37.61, -33.52, -28.11, -22.49, -15.36, -10.34, -9.67,
            -9.23, -5.2, -3.46, -2.54, 12.25, 20.34, 22.77, 28.78, 43.29, 46.55]
    assert "upper quartile 4.85," in tf.blocks_as_text(_box(data), limit=None)


def _long_chart_board(charts: int = 12) -> list:
    return [_sagar_chart(k) for k in range(charts)] + [{"type": "text", "text": f"B{i:02d} " + "x" * 400}
                                                         for i in range(8)]


def test_a_board_too_long_with_every_addition_off_is_rendered_twice_and_cut_at_once(monkeypatch):
    board = _long_chart_board()
    assert check.check_blocks(board) == []
    assert len(_bare(board)) > tf.LIMIT
    calls = []
    real = tf._pieces

    def counting(blocks, depth, labels, charts=None, bare=False):
        if depth == 0:
            calls.append((bare, None if charts is None else charts[0]))
        return real(blocks, depth, labels, charts, bare)

    monkeypatch.setattr(tf, "_pieces", counting)
    out = tf.blocks_as_text(board)
    assert [bare for bare, _ in calls] == [False, True]  # the board once as asked, once plain; then the cut
    assert out == tf._fit(real(board, 0, tf._flow_labels(board), bare=True), tf.LIMIT)
    assert len(out) <= tf.LIMIT


def test_only_the_first_render_collects_chart_pieces(monkeypatch):
    board = _long_chart_board(6)[:6] + [{"type": "text", "text": "t " * 800}]
    seen = []
    real = tf._pieces

    def watching(blocks, depth, labels, charts=None, bare=False):
        if depth == 0 and not bare:
            seen.append(charts[0] is not None)
        return real(blocks, depth, labels, charts, bare)

    monkeypatch.setattr(tf, "_pieces", watching)
    tf.blocks_as_text(board)
    assert seen[0] and len(seen) > 2 and not any(seen[1:])


@pytest.mark.parametrize("name", ["_chart_values", "_scatter_summary", "_list_more"])
def test_an_added_line_that_raises_never_removes_a_block_the_base_shows(monkeypatch, name):
    def boom(*args):
        raise OverflowError("boom")

    board = [{"type": "chart", "kind": "scatter", "title": "Cars", "series": [
                 {"name": "A", "points": [{"x": 1, "y": 5}, {"x": 2, "y": None}]}]},
             {"type": "chart", "kind": "line", "title": "Line", "x": ["a", "b"],
              "series": [{"name": "S", "data": [1, 2]}]},
             _list(14)]
    monkeypatch.setattr(tf, name, boom)
    out = tf.blocks_as_text(board, limit=None)
    pieces = out.split("\n\n")
    assert len(pieces) == 3 and [p.split("\n")[0][:8] for p in pieces] == ["**Cars**", "**Line**", "- Item 1"]
    if name == "_list_more":
        assert "more item" not in out and "Item 12" in out
    if name == "_chart_values":
        assert "S: a 1, b 2" not in out and "**Line**" in out


# --- a number used as a label keeps its exact form in every line this change adds ---

CLOSE = [1.234567, 1.234568]


def _chart(kind: str, **fields) -> dict:
    return {"type": "chart", "kind": kind, "title": "T", **fields}


def _values_lines(block: dict) -> list[str]:
    return tf._chart_values(block).split("\n")


@pytest.mark.parametrize("block, expected", [
    (_chart("line", x=CLOSE, series=[{"name": "S", "data": [10, 20]}]), "S: 1.234567 10, 1.234568 20"),
    (_chart("control", x=CLOSE, series=[{"name": "S", "data": [10, 20]}]), "Values: 1.234567 10, 1.234568 20"),
    (_chart("scatter", x=CLOSE, series=[{"name": "S", "data": [10, 20]}]), "S: 1.234567 → 10, 1.234568 → 20"),
    (_chart("box", x=CLOSE, series=[{"name": "a", "data": [1, 2]}, {"name": "b", "data": [3, 4]}]),
     "1.234567 (a): 1, 2"),
    (_chart("funnel", x=CLOSE, series=[{"name": "S", "data": [None, 5]}]), "(1 unknown: 1.234567)"),
    (_chart("histogram", x=CLOSE, series=[{"name": "S", "data": [None, 5]}]), "(1 unknown: 1.234567)"),
    (_chart("bubble", x=[1.234567, "b"], series=[{"name": "S", "data": [1, 2]}, {"name": "Z", "data": [3, 4]}]),
     "Bubbles: 1.234567 → 1 (size 3), b → 2 (size 4)"),
])
def test_a_numeric_label_keeps_its_exact_form(block, expected):
    assert expected in _values_lines(block)


def test_two_close_numeric_labels_do_not_read_alike():
    line = _chart("line", x=CLOSE, series=[{"name": "S", "data": [10, 20]}])
    out = tf.blocks_as_text([line], limit=None)
    assert "S: 1.234567 10, 1.234568 20" in out
    assert "1.23 10" not in out.split("\n", 1)[1]  # only the summary line keeps its rounding


def test_numeric_histogram_bins_and_unknown_treemap_tiles_keep_their_exact_labels():
    bins = [1.234567 + i * 0.000001 for i in range(10)]
    hist = _chart("histogram", x=bins, series=[{"name": "S", "data": list(range(1, 11))}])
    line = _values_lines(hist)[0]
    assert line.startswith("Bins: 1.234567 1, ") and len(set(re.findall(r"[\d.]+(?= \d+(?:,|$))", line))) == 10
    cut = _chart("histogram", x=bins, series=[{"name": "S", "data": [None] + list(range(1, 10))}])
    assert _values_lines(cut)[0].startswith("Bins: 1.234567 –, ")
    tiles = [1.234567 + i * 0.000001 for i in range(10)]
    tree = _chart("treemap", x=tiles, series=[{"name": "S", "data": list(range(10, 0, -1))}])
    assert tf._chart_values(tree) == "Not named above: 1.234575 2 · 1.234576 1"


def test_text_labels_keep_their_escaping_and_cap():
    line = _chart("line", x=["[a](b)", "c" * 60], series=[{"name": "S", "data": [1, 2]}])
    out = tf._chart_values(line)
    assert out.startswith("S: \\[a\\](b) 1, ") and "c" * 39 + "…" in out


# --- counting the parts of a big treemap stays linear ---

def _big_treemap(tiles: int) -> dict:
    # every kind of tile the counts name: sized, unknown, zero; no change list
    return _chart("treemap", x=[f"T{i}" for i in range(tiles)],
                  series=[{"name": "S", "data": [i + 1 if i % 3 == 0 else (None if i % 3 == 1 else 0)
                                                 for i in range(tiles)]}])


def _best_time(block: dict) -> float:
    import time

    best = 9.0
    for _ in range(3):
        start = time.perf_counter()
        tf._treemap_values(block)
        best = min(best, time.perf_counter() - start)
    return best


def test_a_big_treemap_costs_the_same_for_each_tile():
    small, big = _best_time(_big_treemap(4000)), _best_time(_big_treemap(16000))
    assert big < max(small, 0.002) * 8  # four times the tiles: about four times the work, not sixteen


def test_a_treemap_over_the_limit_names_its_counts():
    out = tf._treemap_values(_big_treemap(30))
    assert out == "(30 parts, 22 not named above, 10 with no area, 10 parts with an unknown reading)"
