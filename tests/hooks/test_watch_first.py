"""Phone text keeps every fact; decision first by block type, never by wording.

On a phone turn (surface.phone_turn) blocks_as_text(watch_first=True) orders the blocks by TYPE: the leading
headings, then callouts (where the decision or the one thing to watch lives), then data blocks, then plain text.
Nothing is dropped, merged or edited, and a chart also prints each of its points. Other text platforms keep the
board's own order and text.
"""
import importlib
import re as _re

from conftest import load_plugin_package

load_plugin_package()
tf = importlib.import_module("hermes_genui.hooks.text_fallback")
surface = importlib.import_module("hermes_genui.core.surface")
drawn = importlib.import_module("hermes_genui.core.drawn")
plugin_store = importlib.import_module("hermes_genui.core.store")

WATCH = "One thing to watch: the ice call before 8:00."
LEAD = "Tuesday was the low at 88; Friday peaked at 142."
CHANGE = "Biggest change: Tue 88 → Wed 110, up 22 (+25.0%)"


def status_board() -> list:
    return [
        {"type": "heading", "text": "Sunday market prep"},
        {"type": "stat", "label": "Stalls confirmed", "value": 4, "unit": "of 4"},
        {"type": "stat", "label": "Stock ready", "value": 96, "unit": "%"},
        {"type": "list", "items": [
            {"label": "Bakery", "subtitle": "40 boxes · 7:00 · confirmed"},
            {"label": "Ice", "subtitle": "2 bags · 8:00 · waiting on call"},
        ]},
        {"type": "callout", "text": WATCH},
    ]


def report_board() -> list:
    return [
        {"type": "heading", "text": "Weekly report: what moved"},
        {"type": "text", "text": "Revenue is up 12% on last week."},
        {"type": "stat", "label": "Revenue", "value": 4820, "unit": "$"},
        {"type": "callout", "text": "One thing to watch: support tickets up 2."},
    ]


def trace_board() -> list:
    return [
        {"type": "heading", "text": "Orders by day"},
        {"type": "chart", "kind": "bar", "title": "Orders per day", "x": ["Mon", "Tue", "Wed", "Thu", "Fri"],
         "series": [{"name": "Orders", "data": [96, 88, 110, 124, 142]}]},
        {"type": "text", "text": LEAD},
    ]


def comparison_board() -> list:
    # The table first, the decision (a callout) last: on a phone turn the callout must still lead.
    return [
        {"type": "heading", "text": "Route A vs Route B"},
        {"type": "table", "columns": ["Item", "Route A", "Route B"],
         "rows": [["Cost", "$180", "$240"], ["Round trip", "45 min", "60 min"]]},
        {"type": "callout", "text": "Take Route B only if the extra 15 minutes are worth $60 to you."},
    ]


DECISION = "Take Route B only if the extra 15 minutes are worth $60 to you."


# --- Watch-first order (edcd43d) ---

def test_watch_leads_then_totals_then_rows_on_a_phone_turn():
    lines = tf.blocks_as_text(status_board(), watch_first=True).split("\n\n")
    assert lines[0] == "**Sunday market prep**"
    assert lines[1] == "> " + WATCH  # the first content piece after the heading is the watch item
    assert lines[2].startswith("Stalls confirmed")
    assert lines[3].startswith("Stock ready")
    assert "Bakery" in lines[-1] and "Ice" in lines[-1]  # detail rows last


def test_default_keeps_the_board_order():
    out = tf.blocks_as_text(status_board())
    assert out.index("Stalls confirmed") < out.index(WATCH)  # the board's own order, unchanged
    assert out == tf.blocks_as_text(status_board(), watch_first=False)


def test_a_board_already_in_type_order_is_unchanged():
    board = [
        {"type": "heading", "text": "Plan"},
        {"type": "stat", "label": "Days", "value": 3},
        {"type": "text", "text": "Leaves at 7:10."},
    ]
    assert tf.blocks_as_text(board, watch_first=True) == tf.blocks_as_text(board)


def test_report_orders_callout_then_data_then_text():
    out = tf.blocks_as_text(report_board(), watch_first=True).split("\n\n")
    assert out[0] == "**Weekly report: what moved**"
    assert out[1] == "> One thing to watch: support tickets up 2."
    assert out[2].startswith("Revenue:")  # callout, then data blocks, then plain text in its own order
    assert out[3] == "Revenue is up 12% on last week."


def test_replace_tags_passes_the_order_to_each_board(monkeypatch):
    def fake_load(block_id):
        return {"blocks": status_board()}

    monkeypatch.setattr(tf.store, "blocks_of", lambda envelope: envelope["blocks"])
    out = tf.replace_tags('Board:\n::blocks{id="7f3a09bc"}', load=fake_load, watch_first=True)
    assert out.index(WATCH) < out.index("Stalls confirmed")


def test_only_a_phone_turn_asks_for_the_phone_order(monkeypatch):
    calls: list = []

    def fake_replace(text, load=None, watch_first=False):
        calls.append(watch_first)
        return text + " (replaced)"

    monkeypatch.setattr(tf, "replace_tags", fake_replace)
    reply = 'Plan:\n::blocks{id="7f3a09bc"}'

    monkeypatch.setattr(surface, "phone_turn", lambda *a, **k: True)
    assert tf.text_only(reply, platform="desktop", session_id="s1") is not None
    monkeypatch.setattr(surface, "phone_turn", lambda *a, **k: False)
    assert tf.text_only(reply, platform="telegram", session_id="s2") is not None
    assert calls == [True, False]


# --- Round 2 finding 2: comparisons are decision-first (watch_first) ---

def test_comparison_leads_with_the_decision_when_it_is_last_in_the_input():
    out = tf.blocks_as_text(comparison_board(), watch_first=True)
    lines = out.split("\n\n")
    assert lines[0] == "**Route A vs Route B**"
    assert lines[1] == "> " + DECISION  # the decision leads, then the differences once
    assert "| Item | Route A | Route B |" in out
    assert out.count(DECISION) == 1


def test_comparison_phone_text_repeats_no_fact_twice():
    out = tf.blocks_as_text(comparison_board(), watch_first=True)
    # The decision line already says "15 minutes" and "$60"; nothing after it may restate them.
    assert out.count("$60") == 1
    assert out.count("15 minutes") == 1
    assert out.split("\n\n")[-1] != "> " + DECISION  # no closing recap restating the decision/differences


def test_comparison_decision_first_via_replace_tags_on_a_phone_turn(monkeypatch):
    def fake_load(block_id):
        return {"blocks": comparison_board()}

    monkeypatch.setattr(tf.store, "blocks_of", lambda envelope: envelope["blocks"])
    out = tf.replace_tags('Board:\n::blocks{id="7f3a09bc"}', load=fake_load, watch_first=True)
    assert out.index(DECISION) < out.index("| Item |")
    assert out.count("$60") == 1 and out.count("15 minutes") == 1


def test_comparison_default_keeps_the_board_order_decision_last():
    out = tf.blocks_as_text(comparison_board())  # desktop / default: unchanged
    assert out.index("| Item |") < out.index(DECISION)


# --- Round 2 finding 1: the phone text always carries every fact ---

def test_a_drawn_mark_never_hides_facts_on_a_phone_turn(monkeypatch, tmp_path):
    """A status board with a drawn.note mark and no picture still prints
    all totals/rows — the mark is not proof a picture reached the phone."""
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    board_id = plugin_store.save(status_board(), root=tmp_path)
    monkeypatch.setattr(surface, "phone_turn", lambda *a, **k: True)
    drawn.forget("ice-session")
    drawn.note("ice-session", board_id)  # a mark only: NO picture is delivered in this test
    reply = f"Prep:\n::blocks{{id=\"{board_id}\"}}"
    out = tf.text_only(response_text=reply, platform="local", session_id="ice-session")
    assert out is not None
    assert out.index(WATCH) < out.index("Stalls confirmed")  # watch-first, full words
    for fact in ("Stalls confirmed: 4 of 4", "Stock ready: 96%", "Bakery", "Ice"):
        assert fact in out, fact
    assert out.count(WATCH) == 1


def test_a_drawn_mark_never_shortens_a_chart_board_on_a_phone_turn(monkeypatch, tmp_path):
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    board_id = plugin_store.save(trace_board(), root=tmp_path)
    monkeypatch.setattr(surface, "phone_turn", lambda *a, **k: True)
    drawn.forget("chart-session")
    drawn.note("chart-session", board_id)  # a mark only: no picture delivered
    reply = f"Orders climbed this week.\n\n::blocks{{id=\"{board_id}\"}}"
    out = tf.text_only(response_text=reply, platform="local", session_id="chart-session")
    assert out is not None
    assert LEAD in out
    assert "**Orders by day**" in out  # the full board, not only a short lead
    assert "Orders per day" in out


def test_composed_reply_on_a_phone_turn_carries_the_full_board_once(monkeypatch, tmp_path):
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    board_id = plugin_store.save(trace_board(), root=tmp_path)
    monkeypatch.setattr(surface, "phone_turn", lambda *a, **k: True)
    drawn.forget("pic-session")
    drawn.note("pic-session", board_id)  # formerly "picture on the phone": now still full words
    reply = f"Orders climbed this week.\n\n::blocks{{id=\"{board_id}\"}}"
    out = tf.text_only(response_text=reply, platform="local", session_id="pic-session")
    assert out is not None
    assert "**Orders by day**" in out and LEAD in out
    assert out.count(LEAD) == 1


def test_watch_first_full_words_on_a_phone_turn_without_a_picture(monkeypatch, tmp_path):
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    board_id = plugin_store.save(status_board(), root=tmp_path)
    monkeypatch.setattr(surface, "phone_turn", lambda *a, **k: True)
    drawn.forget("watch-session")
    reply = f"Prep:\n::blocks{{id=\"{board_id}\"}}"
    out = tf.text_only(response_text=reply, platform="local", session_id="watch-session")
    assert out.index(WATCH) < out.index("Stalls confirmed")  # watch item leads the full words


def test_a_noted_desktop_turn_never_gets_phone_treatment(monkeypatch, tmp_path):
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    board_id = plugin_store.save(status_board(), root=tmp_path)
    monkeypatch.setattr(surface, "phone_turn", lambda *a, **k: False)
    drawn.forget("desk-session")
    drawn.note("desk-session", board_id)
    reply = f"Plan:\n\n::blocks{{id=\"{board_id}\"}}"
    assert tf.text_only(response_text=reply, platform="local", session_id="desk-session") is None  # Desktop draws it


# --- Round 3: every value is printed; decision-first by block type, never by wording ---

def five_day_chart_board(with_text: bool = False) -> list:
    board = [
        {"type": "heading", "text": "Orders by day"},
        {"type": "chart", "kind": "bar", "title": "Orders per day", "x": ["Mon", "Tue", "Wed", "Thu", "Fri"],
         "series": [{"name": "Orders", "data": [96, 88, 110, 124, 142]}]},
    ]
    return board


def test_a_five_day_chart_with_no_picture_prints_every_days_value():
    out = tf.blocks_as_text(five_day_chart_board(), watch_first=True)
    for day, value in (("Mon", "96"), ("Tue", "88"), ("Wed", "110"), ("Thu", "124"), ("Fri", "142")):
        assert f"{day} {value}" in out, (day, value, out)
    assert "▲" in out  # a short trend summary may lead, but the values stay


def test_chart_values_are_phone_only_desktop_text_is_unchanged():
    out = tf.blocks_as_text(five_day_chart_board())  # not a phone turn: the chart's own short text
    assert "Wed 110" not in out and "Orders 96 → 142" in out


COMPARISON_LAST = [
    {"type": "heading", "text": "Route A vs Route B"},
    {"type": "table", "columns": ["Item", "Route A", "Route B"],
     "rows": [["Cost", "$180", "$240"], ["Round trip", "45 min", "60 min"]]},
    {"type": "text", "text": "I recommend Route B for the quicker trip."},
    {"type": "callout", "text": "Take Route B only if the extra 15 minutes are worth $60 to you."},
]


def test_callout_decision_placed_last_leads_and_nothing_is_lost():
    # The trailing unlabelled sentence is plain text: it is never guessed to be a decision.
    pieces = tf.blocks_as_text(COMPARISON_LAST, watch_first=True).split("\n\n")
    assert pieces[0] == "**Route A vs Route B**"
    assert pieces[1] == "> Take Route B only if the extra 15 minutes are worth $60 to you."  # callout first
    out = "\n\n".join(pieces)
    for content in ("| Item | Route A | Route B |", "| Cost | $180 | $240 |", "| Round trip | 45 min | 60 min |",
                    "I recommend Route B for the quicker trip."):
        assert content in out, content
    assert out.index("| Item |") < out.index("I recommend Route B")  # the table before the trailing text
    assert pieces[-1] == "I recommend Route B for the quicker trip."


def test_a_recommend_sentence_in_text_is_not_promoted_by_its_wording():
    board = [{"type": "heading", "text": "H"}, {"type": "stat", "label": "Cost", "value": 5},
             {"type": "text", "text": "I recommend Route B."}]
    assert tf.blocks_as_text(board, watch_first=True) == tf.blocks_as_text(board)  # same order as the board


def mixed_board(chart: bool = True) -> list:
    board = [
        {"type": "heading", "text": "Mixed"},
        {"type": "text", "text": "First note."},
        {"type": "stat", "label": "Open", "value": 3},
        {"type": "list", "items": [{"label": "A", "subtitle": "x"}, {"label": "B", "subtitle": "y"}]},
        {"type": "text", "text": "Second note."},
        {"type": "callout", "text": "Watch the ice call."},
        {"type": "table", "columns": ["K", "V"], "rows": [["a", "1"], ["b", "2"]]},
        {"type": "callout", "text": "Second callout."},
    ]
    if chart:
        board.insert(7, {"type": "chart", "kind": "line", "title": "T", "x": ["Mon", "Tue", "Wed"],
                         "series": [{"name": "S", "data": [1, 2, 3]}]})
    return board


def test_order_is_stable_callouts_then_data_then_text_and_nothing_is_lost():
    first = tf.blocks_as_text(mixed_board(), watch_first=True)
    assert first == tf.blocks_as_text(mixed_board(), watch_first=True)  # deterministic
    pieces = first.split("\n\n")
    assert pieces[0] == "**Mixed**"
    assert pieces[1:3] == ["> Watch the ice call.", "> Second callout."]  # callouts, in their own order
    assert pieces[-2:] == ["First note.", "Second note."]  # plain text last, in its own order
    assert first.index("Open") < first.index("| K | V |") < first.index("First note.")  # data between


def test_watch_first_only_reorders_never_loses_a_line():
    plain = tf.blocks_as_text(mixed_board(chart=False), limit=None)
    moved = tf.blocks_as_text(mixed_board(chart=False), limit=None, watch_first=True)
    assert moved != plain  # the order did change...
    assert sorted(moved.split("\n")) == sorted(plain.split("\n"))  # ...the multiset of lines did not


def test_with_a_chart_the_phone_text_only_adds_the_values_line():
    plain = tf.blocks_as_text(mixed_board(), limit=None).split("\n")
    moved = tf.blocks_as_text(mixed_board(), limit=None, watch_first=True).split("\n")
    assert sorted(moved) == sorted(plain + ["S: Mon 1, Tue 2, Wed 3"])


# --- no silent drops: every cut says so (scatter/control points, capped lists, the message limit) ---

list_block = importlib.import_module("hermes_genui.blocks.list")


def phone(blocks):
    return tf.blocks_as_text(blocks, watch_first=True)


def scatter(n, series=1):
    pts = [{"x": i, "y": (37 if i == 2 else 25 if i == 3 else 10 + i)} for i in range(1, n + 1)]
    return {"type": "chart", "kind": "scatter", "title": "Price against mileage",
            "series": [{"name": "Cars", "points": pts}]}


def test_scatter_up_to_20_points_prints_every_pair():
    out = phone([scatter(5)])
    assert "2 → 37" in out and "3 → 25" in out
    assert "1 → 11" in out and "5 → 15" in out
    big = phone([scatter(20)])
    assert big.count(" → ") >= 20 and "20 → 30" in big


def test_scatter_over_20_points_says_how_many_and_points_to_desktop():
    out = phone([scatter(21)])
    assert "(21 points; full chart in Hermes Desktop)" in out
    assert "2 → 37" not in out


def test_scatter_desktop_text_is_unchanged():
    assert " → 37" not in tf.blocks_as_text([scatter(5)])
    assert "points; full chart" not in tf.blocks_as_text([scatter(25)])


def test_control_chart_prints_values_in_order_up_to_20():
    block = {"type": "chart", "kind": "control", "title": "Weights",
             "x": [f"W{i}" for i in range(1, 7)], "series": [{"name": "g", "data": [10, 12, 11, 13, 9, 12]}]}
    out = phone([block])
    assert "Values: W1 10, W2 12, W3 11, W4 13, W5 9, W6 12" in out and "mean" in out
    assert "Values:" not in tf.blocks_as_text([block])


def test_control_chart_over_20_says_how_many():
    data = [10 + (i % 3) for i in range(25)]
    block = {"type": "chart", "kind": "control", "title": "Weights",
             "x": [f"W{i}" for i in range(25)], "series": [{"name": "g", "data": data}]}
    out = phone([block])
    assert "(25 points; full chart in Hermes Desktop)" in out and "Values:" not in out


def test_histogram_keeps_its_summary_and_adds_the_point_count():
    block = {"type": "chart", "kind": "histogram", "title": "Sizes", "x": ["0-10", "10-20", "20-30"],
             "series": [{"name": "n", "data": [3, 40, 1]}]}
    out = phone([block])
    assert "44 counted in 3 bins" in out and "(44 points)" in out
    assert "(44 points)" not in tf.blocks_as_text([block])


def test_a_capped_list_shows_the_more_items_notice():
    items = [{"label": f"Item {i}"} for i in range(1, 15)]
    out = tf.blocks_as_text([{"type": "list", "items": items}])
    assert "Item 12" in out and "Item 13" not in out
    assert "_(2 more items)_" in out


def test_a_list_within_the_cap_has_no_notice():
    items = [{"label": f"Item {i}"} for i in range(1, 13)]
    assert "more items" not in tf.blocks_as_text([{"type": "list", "items": items}])


def test_the_long_board_note_states_how_many_parts_were_left_out():
    blocks = [{"type": "text", "text": f"{i:03d} " + "x" * 200} for i in range(40)]
    out = tf.blocks_as_text(blocks)
    assert len(out) <= tf.LIMIT
    kept = len(out.split("\n\n")) - 1
    m = _re.search(r"… \((\d+) more parts in Hermes Desktop\)$", out)
    assert m and int(m.group(1)) == 40 - kept


def test_one_huge_block_note_counts_it_as_left_out():
    rows = [["x" * 80] * 8 for _ in range(12)]
    out = tf.blocks_as_text([{"type": "table", "columns": ["c"] * 8, "rows": rows}])
    assert len(out) <= tf.LIMIT and out.endswith("… (1 more part in Hermes Desktop)")


def scatter2(n):
    # A scatter takes one or two series; every series counts, not just the first.
    return {"type": "chart", "kind": "scatter", "title": "Two groups",
            "series": [{"name": nm, "points": [{"x": i, "y": 10 * j + i} for i in range(1, n + 1)]}
                       for j, nm in enumerate("AB", 1)]}


def test_scatter_two_series_prints_every_pair_of_every_series():
    out = phone([scatter2(2)])
    assert "A: 1 → 11, 2 → 12" in out and "B: 1 → 21, 2 → 22" in out


def test_scatter_two_series_counts_every_series_over_the_limit():
    assert "(22 points; full chart in Hermes Desktop)" in phone([scatter2(11)])
    assert "(20 points" not in phone([scatter2(11)]) and " → 21" in phone([scatter2(10)])


def test_list_with_twelve_blank_rows_still_says_more_items():
    items = [{} for _ in range(12)] + [{"label": "Critical item"}]
    block = {"type": "list", "items": items}
    assert list_block.check_list(block, "0") == []  # the validator accepts it
    out = tf.blocks_as_text([block])
    assert "_(1 more item)_" in out and "Critical item" not in out
    assert "_(1 more item)_" in phone([block])


def test_control_chart_keeps_the_place_of_a_missing_reading():
    block = {"type": "chart", "kind": "control", "title": "Weights", "x": ["W1", "W2", "W3"],
             "series": [{"name": "g", "data": [10, None, 30]}]}
    out = phone([block])
    assert "Values: W1 10, W2 –, W3 30" in out

# --- Round 6: a scatter reading with an unknown y is kept, shown as "x → –" ---

def _unknown_y_pts():
    return [{"x": 1, "y": 10}, {"x": 2, "y": None}, {"x": 3, "y": 30}]


def _unknown_y_block(**over):
    block = {"type": "chart", "kind": "scatter", "title": "Readings",
             "series": [{"name": "Cars", "points": _unknown_y_pts()}]}
    block.update(over)
    return block


def test_scatter_unknown_y_keeps_the_reading_and_counts_it():
    out = phone([_unknown_y_block()])
    assert "1 → 10, 2 → –, 3 → 30" in out


def test_scatter_unknown_y_counts_every_accepted_point_over_the_limit():
    pts = [{"x": i, "y": None if i % 2 else i} for i in range(1, 22)]  # 21 points, 11 unknown
    out = phone([{"type": "chart", "kind": "scatter", "title": "Many", "series": [{"points": pts}]}])
    assert "(21 points; full chart in Hermes Desktop)" in out
    twenty = [{"x": i, "y": None if i == 5 else i} for i in range(1, 21)]
    out20 = phone([{"type": "chart", "kind": "scatter", "title": "Twenty", "series": [{"points": twenty}]}])
    assert "5 → –" in out20 and "20 → 20" in out20 and "full chart in Hermes Desktop" not in out20


def test_scatter_unknown_y_in_points_form_data_form_and_second_series():
    top = {"type": "chart", "kind": "scatter", "title": "Top points", "points": _unknown_y_pts()}
    assert "Points: 1 → 10, 2 → –, 3 → 30" in phone([top])
    data = {"type": "chart", "kind": "scatter", "title": "Dots", "x": ["a", "b", "c"],
            "series": [{"name": "D", "data": [10, None, 30]}]}
    assert tf._point_values(data, "scatter") == "D: a → 10, b → –, c → 30"  # the helper reads the data form too
    two = _unknown_y_block(series=[{"name": "A", "points": [{"x": 1, "y": 1}, {"x": 2, "y": 2}]},
                                   {"name": "B", "points": _unknown_y_pts()}])
    out = phone([two])
    assert "A: 1 → 1, 2 → 2" in out and "B: 1 → 10, 2 → –, 3 → 30" in out


def test_scatter_unknown_y_survives_the_saved_board_to_phone_text_only_path(monkeypatch, tmp_path):
    board = [{"type": "heading", "text": "Readings"}, _unknown_y_block()]
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    board_id = plugin_store.save(board, root=tmp_path)
    monkeypatch.setattr(surface, "phone_turn", lambda *a, **k: True)
    reply = f"Here:\n\n::blocks{{id=\"{board_id}\"}}"
    out = tf.text_only(response_text=reply, platform="local", session_id="r6-session")
    assert out is not None
    assert "1 → 10, 2 → –, 3 → 30" in out

# --- Round 7: the phone's summary count equals the readings printed under it ---

def _r7_board(block):
    return [{"type": "heading", "text": "R"}, block]


def _r7_text_only(block, monkeypatch, tmp_path):
    """The saved board → the phone's text_only reply, the COMPLETE output."""
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    board_id = plugin_store.save(_r7_board(block), root=tmp_path)
    monkeypatch.setattr(surface, "phone_turn", lambda *a, **k: True)
    reply = f"Here:\n\n::blocks{{id=\"{board_id}\"}}"
    return tf.text_only(response_text=reply, platform="local", session_id="r7-session")


def test_phone_scatter_summary_count_equals_the_readings_mixed_null(monkeypatch, tmp_path):
    block = {"type": "chart", "kind": "scatter", "title": "Readings",
             "series": [{"name": "Cars", "points": [{"x": 1, "y": 10}, {"x": 2, "y": None}, {"x": 3, "y": 30}]}]}
    out = _r7_text_only(block, monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**Readings**: 3 readings (1 unknown); x 1 to 3, y 10 to 30; highest 30 at 3\n"
                   "Cars: 1 → 10, 2 → –, 3 → 30")


def test_phone_scatter_summary_count_equals_the_readings_over_the_limit(monkeypatch, tmp_path):
    pts = [{"x": i, "y": None if i % 2 else i} for i in range(1, 22)]  # 21 readings, 11 unknown
    block = {"type": "chart", "kind": "scatter", "title": "Readings", "series": [{"name": "Cars", "points": pts}]}
    out = _r7_text_only(block, monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**Readings**: 21 readings (11 unknown); x 2 to 20, y 2 to 20; highest 20 at 20\n"
                   "(21 points; full chart in Hermes Desktop)")


def test_phone_scatter_summary_count_equals_the_readings_two_series(monkeypatch, tmp_path):
    block = {"type": "chart", "kind": "scatter", "title": "Readings",
             "series": [{"name": "A", "points": [{"x": 1, "y": 1}, {"x": 2, "y": 2}]},
                        {"name": "B", "points": [{"x": 1, "y": 10}, {"x": 2, "y": None}, {"x": 3, "y": 30}]}]}
    out = _r7_text_only(block, monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**Readings**: A 2 points, x 1 to 2; B 3 readings (1 unknown), x 1 to 3\n"
                   "A: 1 → 1, 2 → 2\n"
                   "B: 1 → 10, 2 → –, 3 → 30")


def test_desktop_scatter_summary_is_unchanged_by_the_phone_count():
    block = {"type": "chart", "kind": "scatter", "title": "Readings",
             "series": [{"name": "Cars", "points": [{"x": 1, "y": 10}, {"x": 2, "y": None}, {"x": 3, "y": 30}]}]}
    assert tf.blocks_as_text([block], limit=None) == \
        "**Readings**: 2 points; x 1 to 3, y 10 to 30; highest 30 at 3"


def _r8_two(name_a):
    return {"type": "chart", "kind": "scatter", "title": "Readings",
            "series": [{"name": name_a, "points": [{"x": 1, "y": 10}, {"x": 2, "y": None}, {"x": 3, "y": 30}]},
                       {"name": "B", "points": [{"x": 1, "y": 5}, {"x": 2, "y": 6}]}]}


def test_phone_scatter_summary_keeps_a_series_name_that_looks_like_a_count(monkeypatch, tmp_path):
    out = _r7_text_only(_r8_two("2 points east"), monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**Readings**: 2 points east 3 readings (1 unknown), x 1 to 3; B 2 points, x 1 to 2\n"
                   "2 points east: 1 → 10, 2 → –, 3 → 30\n"
                   "B: 1 → 5, 2 → 6")


def test_phone_scatter_summary_keeps_a_series_name_holding_the_count_phrase(monkeypatch, tmp_path):
    out = _r7_text_only(_r8_two("3 readings (1 unknown)"), monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**Readings**: 3 readings (1 unknown) 3 readings (1 unknown), x 1 to 3; B 2 points, x 1 to 2\n"
                   "3 readings (1 unknown): 1 → 10, 2 → –, 3 → 30\n"
                   "B: 1 → 5, 2 → 6")


# --- Round 9: phone text keeps every fact ---

def _r9_text_only(board, monkeypatch, tmp_path):
    """The saved board -> the phone's text_only reply, the COMPLETE output."""
    monkeypatch.setattr(plugin_store, "default_root", lambda: tmp_path)
    board_id = plugin_store.save(board, root=tmp_path)
    monkeypatch.setattr(surface, "phone_turn", lambda *a, **k: True)
    reply = f"Here:\n\n::blocks{{id=\"{board_id}\"}}"
    return tf.text_only(response_text=reply, platform="local", session_id="r9-session")


def test_phone_bubble_keeps_every_pair_and_size(monkeypatch, tmp_path):
    block = {"type": "chart", "title": "T", "kind": "bubble", "x": [10, 20, 30],
             "series": [{"name": "Growth", "data": [4, 7, 2]}, {"name": "Size", "data": [100, 400, 50]}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, block], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**T**: Growth 3 points, y 2 → 7\n"
                   "Bubbles: 10 → 4 (size 100), 20 → 7 (size 400), 30 → 2 (size 50)")


def test_phone_bubble_over_the_limit_says_how_many(monkeypatch, tmp_path):
    block = {"type": "chart", "title": "T", "kind": "bubble", "x": list(range(21)),
             "series": [{"name": "G", "data": [1] * 21}, {"name": "S", "data": [1] * 21}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, block], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**T**: G 21 points, y 1 → 1\n"
                   "(21 points; full chart in Hermes Desktop)")


def test_phone_box_keeps_every_value_in_each_group(monkeypatch, tmp_path):
    block = {"type": "chart", "title": "T", "kind": "box", "x": ["Alpha", "Beta"],
             "series": [{"name": "Alpha", "data": [1, 2, 3, 4, 5]}, {"name": "Beta", "data": [2, 3, 3, 9]}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, block], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**T**: Alpha median 3 · Beta median 3\n"
                   "Alpha: 1, 2, 3, 4, 5\n"
                   "Beta: 2, 3, 3, 9")


def test_phone_box_over_the_limit_gives_the_spread(monkeypatch, tmp_path):
    block = {"type": "chart", "title": "T", "kind": "box",
             "series": [{"name": "Big", "data": list(range(1, 26))}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, block], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**T**: Big median 13\n"
                   "Big: low 1, lower quartile 7, median 13, upper quartile 19, high 25 (25 values)")


def test_phone_control_with_labels_keeps_each_label(monkeypatch, tmp_path):
    block = {"type": "chart", "title": "T", "kind": "control", "x": ["W1", "W2", "W3", "W4", "W5", "W6"],
             "series": [{"name": "Defects", "data": [10, 12, 11, 13, 9, 12]}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, block], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**T**: mean 11.17, n 6, within the limits\n"
                   "Values: W1 10, W2 12, W3 11, W4 13, W5 9, W6 12")


def test_phone_control_unknown_readings_count_toward_the_limit(monkeypatch, tmp_path):
    block = {"type": "chart", "title": "T", "kind": "control", "x": [f"D{i}" for i in range(28)],
             "series": [{"name": "Rate", "data": [5, 6, 7] + [None] * 25}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, block], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**T**: mean 6, n 3, within the limits\n"
                   "(3 numeric, 25 unknown; full chart in Hermes Desktop)")


def test_phone_histogram_fractional_total_is_never_truncated(monkeypatch, tmp_path):
    block = {"type": "chart", "title": "T", "kind": "histogram", "x": ["A", "B"],
             "series": [{"name": "n", "data": [0.25, 0.25]}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, block], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**T**: 0.5 counted in 2 bins: A 0.25, B 0.25\n"
                   "(0.5 points)")


def test_phone_scatter_names_a_series_with_only_unknown_readings(monkeypatch, tmp_path):
    block = {"type": "chart", "title": "T", "kind": "scatter",
             "series": [{"name": "A", "points": [{"x": 1, "y": 1}]},
                        {"name": "B", "points": [{"x": 2, "y": None}]}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, block], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**T**: A 1 point, x 1 to 1; B 1 reading (1 unknown)\n"
                   "A: 1 → 1\n"
                   "B: 2 → –")


def test_phone_scatter_keeps_the_unknown_series_named_over_the_limit(monkeypatch, tmp_path):
    block = {"type": "chart", "title": "T", "kind": "scatter",
             "series": [{"name": "A", "points": [{"x": i, "y": i} for i in range(1, 22)]},
                        {"name": "B", "points": [{"x": 2, "y": None}]}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, block], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**T**: A 21 points, x 1 to 21; B 1 reading (1 unknown)\n"
                   "(22 points; full chart in Hermes Desktop)")


def test_phone_orders_children_inside_a_section_tab_and_column(monkeypatch, tmp_path):
    table = {"type": "table", "columns": ["k", "v"], "rows": [["a", "1"]]}
    callout = {"type": "callout", "tone": "warning", "title": "Key point", "text": "Read me first"}
    section = {"type": "section", "title": "Inside a section", "children": [table, callout]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, section], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**Inside a section**\n\n"
                   "> **Key point**\n> Read me first\n\n"
                   "| k | v |\n| --- | --- |\n| a | 1 |")
    tabs = {"type": "tabs", "tabs": [
        {"label": "One", "children": [table, callout]},
        {"label": "Two", "children": [{"type": "text", "text": "second tab text"}]}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, tabs], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**One**\n\n"
                   "> **Key point**\n> Read me first\n\n"
                   "| k | v |\n| --- | --- |\n| a | 1 |\n\n"
                   "**Two**\n\n"
                   "second tab text")
    columns = {"type": "columns", "children": [table, callout]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, columns], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "> **Key point**\n> Read me first\n\n"
                   "| k | v |\n| --- | --- |\n| a | 1 |")
    assert tf.blocks_as_text([section], watch_first=False) == (
        "**Inside a section**\n\n"
        "| k | v |\n| --- | --- |\n| a | 1 |\n\n"
        "> **Key point**\n> Read me first")


def test_phone_list_of_thirteen_says_one_more_item(monkeypatch, tmp_path):
    block = {"type": "list", "items": [f"item {i}" for i in range(13)]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, block], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "- item 0\n- item 1\n- item 2\n- item 3\n- item 4\n- item 5\n"
                   "- item 6\n- item 7\n- item 8\n- item 9\n- item 10\n- item 11\n"
                   "_(1 more item)_")


def test_desktop_text_is_unchanged_for_these_boards():
    bubble = {"type": "chart", "title": "T", "kind": "bubble", "x": [10, 20, 30],
              "series": [{"name": "Growth", "data": [4, 7, 2]}, {"name": "Size", "data": [100, 400, 50]}]}
    assert tf.blocks_as_text([bubble]) == "**T**: Growth 3 points, y 2 → 7"
    box = {"type": "chart", "title": "T", "kind": "box",
           "series": [{"name": "Alpha", "data": [1, 2, 3, 4, 5]}, {"name": "Beta", "data": [2, 3, 3, 9]}]}
    assert tf.blocks_as_text([box]) == "**T**: Alpha median 3 · Beta median 3"
    control = {"type": "chart", "title": "T", "kind": "control", "x": ["W1", "W2"],
               "series": [{"name": "R", "data": [10, 12]}]}
    assert tf.blocks_as_text([control]) == "**T**: mean 11, n 2, within the limits"
    scatter = {"type": "chart", "title": "T", "kind": "scatter",
               "series": [{"name": "A", "points": [{"x": 1, "y": 1}]},
                          {"name": "B", "points": [{"x": 2, "y": None}]}]}
    assert tf.blocks_as_text([scatter]) == "**T**: 1 point; x 1 to 1, y 1 to 1; highest 1 at 1"


# --- Round 2: phone box groups keep the desktop names ---

_LONG_A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnop-Alpha"
_LONG_B = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnop-Beta"
_TRUNC40 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklm\u2026"


def test_phone_box_groups_use_the_desktop_x_labels_with_the_series_names(monkeypatch, tmp_path):
    block = {"type": "chart", "title": "T", "kind": "box", "x": ["Alpha", "Beta"],
             "series": [{"name": "Growth", "data": [1, 2, 3]}, {"name": "Sales", "data": [4, 5, 6]}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, block], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**T**: Growth median 2 \u00b7 Sales median 5\n"
                   "Alpha (Growth): 1, 2, 3\n"
                   "Beta (Sales): 4, 5, 6")


def test_phone_box_long_series_names_print_in_full(monkeypatch, tmp_path):
    block = {"type": "chart", "title": "T", "kind": "box",
             "series": [{"name": _LONG_A, "data": [1, 2, 3]}, {"name": _LONG_B, "data": [4, 5, 6]}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, block], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   f"**T**: {_LONG_A} median 2 \u00b7 {_LONG_B} median 5\n"
                   f"{_LONG_A}: 1, 2, 3\n"
                   f"{_LONG_B}: 4, 5, 6")


def test_phone_box_without_x_or_names_numbers_its_groups(monkeypatch, tmp_path):
    block = {"type": "chart", "title": "T", "kind": "box",
             "series": [{"data": [1, 2, 3]}, {"data": [4, 5, 6]}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, block], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**T**: Group median 2 \u00b7 Group median 5\n"
                   "Group 1: 1, 2, 3\n"
                   "Group 2: 4, 5, 6")


def test_phone_box_over_the_limit_is_headed_by_its_x_labels(monkeypatch, tmp_path):
    block = {"type": "chart", "title": "T", "kind": "box", "x": ["Alpha", "Beta"],
             "series": [{"name": "Growth", "data": list(range(1, 26))},
                        {"name": "Sales", "data": list(range(1, 26))}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, block], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   "**T**: Growth median 13 \u00b7 Sales median 13\n"
                   "Alpha (Growth): low 1, lower quartile 7, median 13, upper quartile 19, high 25 (25 values)\n"
                   "Beta (Sales): low 1, lower quartile 7, median 13, upper quartile 19, high 25 (25 values)")


def test_phone_scatter_and_line_long_series_names_match_their_summaries(monkeypatch, tmp_path):
    scatter = {"type": "chart", "title": "T", "kind": "scatter",
               "series": [{"name": _LONG_A, "points": [{"x": 1, "y": 1}, {"x": 2, "y": 2}]},
                          {"name": _LONG_B, "points": [{"x": 3, "y": 3}, {"x": 4, "y": 4}]}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, scatter], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   f"**T**: {_TRUNC40} 2 points, x 1 to 2; {_TRUNC40} 2 points, x 3 to 4\n"
                   f"{_TRUNC40}: 1 \u2192 1, 2 \u2192 2\n"
                   f"{_TRUNC40}: 3 \u2192 3, 4 \u2192 4")
    line = {"type": "chart", "title": "T", "kind": "line", "x": ["Mon", "Tue", "Wed"],
            "series": [{"name": _LONG_A, "data": [1, 2, 3]}, {"name": _LONG_B, "data": [4, 5, 6]}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, line], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   f"**T**: {_LONG_A} 1 \u2192 3 (\u25b2 200%); {_LONG_B} 4 \u2192 6 (\u25b2 50%)\n"
                   f"{_LONG_A}: Mon 1, Tue 2, Wed 3\n"
                   f"{_LONG_B}: Mon 4, Tue 5, Wed 6")
    bar = {"type": "chart", "title": "T", "kind": "bar", "x": ["Mon", "Tue", "Wed"],
           "series": [{"name": _LONG_A, "data": [1, 2, 3]}, {"name": _LONG_B, "data": [4, 5, 6]}]}
    out = _r9_text_only([{"type": "heading", "text": "R"}, bar], monkeypatch, tmp_path)
    assert out == ("Here:\n\n**R**\n\n"
                   f"**T**: {_LONG_A} 1 \u2192 3 (\u25b2 200%); {_LONG_B} 4 \u2192 6 (\u25b2 50%)\n"
                   f"{_LONG_A}: Mon 1, Tue 2, Wed 3\n"
                   f"{_LONG_B}: Mon 4, Tue 5, Wed 6")
