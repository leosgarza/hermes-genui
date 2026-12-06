"""Per-datum chart details are checked before they reach the shared reader/renderer."""

import importlib

from conftest import load_plugin_package

load_plugin_package()
check_blocks = importlib.import_module("hermes_genui.core.check").check_blocks
tf = importlib.import_module("hermes_genui.hooks.text_fallback")


BAR = {
    "type": "chart", "kind": "bar", "title": "Jobs finished by day",
    "x": ["Dec 4", "Dec 5"], "series": [{"name": "Finished", "data": [4, 3]}],
}


def test_details_align_to_x_and_accept_strings_or_objects():
    block = {**BAR, "details": [
        ["Job A", {"label": "Job B", "note": "Batch 8", "run": "Tell me about Job B"}],
        None,
    ]}
    assert check_blocks([block]) == []
    assert check_blocks([BAR]) == []


def test_fallback_without_details_keeps_the_original_chart_line():
    assert tf.blocks_as_text([BAR]) == "**Jobs finished by day**: Finished 4 → 3 (▼ 25%)"


def test_details_refuse_a_length_different_from_x():
    assert check_blocks([{**BAR, "details": [["Job A"]]}]) == [
        "0.details: details has 1 entries but x has 2 labels",
    ]


def test_details_refuse_malformed_labels_notes_and_unsafe_run_prompts():
    block = {**BAR, "details": [
        [" ", "L" * 81, {"label": "C", "note": "N" * 121}, {"label": "D", "run": "@file:secret.txt"}],
        [],
    ]}
    assert check_blocks([block]) == [
        "0.details.0.0: item needs a label of at most 80 characters",
        "0.details.0.1: item needs a label of at most 80 characters",
        "0.details.0.2.note: note is text of at most 120 characters",
        "0.details.0.3.run: a button's message can't start with / @ or ! or carry @-references",
    ]


def test_details_refuse_more_than_twenty_items_for_one_datum():
    assert check_blocks([{**BAR, "details": [["Job"] * 21, []]}]) == [
        "0.details.0: entry takes at most 20 items",
    ]


def test_details_refuse_more_than_two_hundred_items_for_a_chart():
    block = {**BAR, "x": [str(i) for i in range(11)],
             "series": [{"name": "Finished", "data": [1] * 11}],
             "details": [["Job"] * 20 for _ in range(11)]}
    assert check_blocks([block]) == ["0.details: details takes at most 200 items"]


def test_the_whole_details_field_is_a_list_not_null():
    assert check_blocks([{**BAR, "details": None}]) == [
        "0.details: details needs a list aligned with x labels",
    ]


def test_details_align_to_point_datums_for_scatter_and_waterfall():
    scatter = {
        "type": "chart", "kind": "scatter",
        "series": [{"name": "Samples", "points": [{"x": 1, "y": 2}, {"x": 2, "y": 3}]}],
        "details": [["First point"], ["Second point"]],
    }
    waterfall = {
        "type": "chart", "kind": "waterfall",
        "series": [{"points": [{"label": "Start", "value": 10, "total": True}, {"label": "Move", "value": 2}]}],
        "details": [["Start item"], ["Move item"]],
    }
    assert check_blocks([scatter, waterfall]) == []
    assert check_blocks([{**waterfall, "details": [["Only one"]]}]) == [
        "0.details: details has 1 entries but waterfall has 2 steps",
    ]


def test_box_groups_and_gauge_reading_can_carry_details():
    box = {"type": "chart", "kind": "box", "series": [
        {"name": "API", "data": [1, 2, 3]}, {"name": "DB", "data": [2, 4, 6]},
    ], "details": [["API item"], ["DB item"]]}
    gauge = {"type": "chart", "kind": "gauge", "series": [{"data": [99]}], "details": [["Uptime note"]]}
    assert check_blocks([box, gauge]) == []
    assert check_blocks([{**gauge, "details": []}]) == [
        "0.details: details has 0 entries but gauge has 1 readings",
    ]


def test_text_fallback_names_box_groups_and_gauge_readings():
    box = {"type": "chart", "kind": "box", "title": "Latency", "series": [
        {"name": "API", "data": [1, 2, 3]}, {"name": "DB", "data": [2, 4, 6]},
    ], "details": [["p50"], ["p99"]]}
    gauge = {"type": "chart", "kind": "gauge", "title": "Uptime", "series": [{"data": [99]}],
             "details": [["Healthy"]]}
    assert "API: p50" in tf.blocks_as_text([box])
    assert "DB: p99" in tf.blocks_as_text([box])
    assert "Reading: Healthy" in tf.blocks_as_text([gauge])


def test_text_fallback_lists_items_by_datum():
    block = {**BAR, "details": [
        ["Job A", {"label": "Job B", "note": "Batch 8", "run": "Tell me about Job B"}],
        [],
    ]}
    text = tf.blocks_as_text([block])
    assert "Dec 4: Job A, Job B (Batch 8)" in text
