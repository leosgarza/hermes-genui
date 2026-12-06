"""Optional nested details on non-chart items, validated and retained in text-only boards."""

import importlib

import pytest

from conftest import load_plugin_package

load_plugin_package()
blocks = importlib.import_module("hermes_genui.blocks")
check = importlib.import_module("hermes_genui.core.check")


def text_of(kind: str, block: dict) -> str:
    return blocks.TYPES[kind][1](block)


def test_kpi_item_details_are_validated_and_survive_the_text_fallback():
    block = {
        "type": "kpis",
        "items": [{
            "label": "Revenue",
            "value": 42,
            "details": ["Invoice 42", {"label": "Receipts", "note": "settled"}],
        }],
    }
    assert check.check_blocks([block]) == []
    assert text_of("kpis", block) == "Revenue: 42\nDetails: Invoice 42; Receipts (settled)"


DETAILS = [{"label": "Budget receipt", "note": "Matched", "run": "Explain this receipt"}]


@pytest.mark.parametrize(("kind", "block"), [
    ("stat", {"type": "stat", "label": "Saved", "value": 120, "details": DETAILS}),
    ("progress", {"type": "progress", "title": "Sprint", "value": 5, "goal": 10, "details": DETAILS}),
    ("cards", {"type": "cards", "items": [{"title": "Project North", "details": DETAILS}]}),
    ("list", {"type": "list", "items": [{"title": "Hotel", "details": DETAILS}]}),
    ("table", {"type": "table", "columns": ["Name"], "rows": [{"Name": "Alpha", "details": DETAILS}]}),
    ("table", {"type": "table", "columns": [{"id": "name", "label": "Name"}],
                "rows": [{"cells": {"name": {"text": "Alpha"}}, "details": DETAILS}]}),
    ("timeline", {"type": "timeline", "groups": [{"label": "Today", "items": [
        {"time": "09:00", "title": "Review", "details": DETAILS}]}]}),
    ("steps", {"type": "steps", "items": [
        {"title": "Review", "details": DETAILS}, {"title": "Approve"}]}),
])
def test_non_chart_item_details_survive_the_text_fallback(kind, block):
    text = text_of(kind, block)
    assert "Budget receipt (Matched)" in text
    assert "Explain this receipt" not in text


@pytest.mark.parametrize(("kind", "block"), [
    ("progress", {"type": "progress", "title": "Sprint", "value": 5, "goal": 10,
                   "details": [{"label": "Source", "run": "/reset"}]}),
    ("cards", {"type": "cards", "items": [{"title": "Project North",
                                                "details": [{"label": "Source", "run": "/reset"}]}]}),
    ("list", {"type": "list", "items": [{"title": "Hotel",
                                              "details": [{"label": "Source", "run": "/reset"}]}]}),
    ("table", {"type": "table", "columns": ["Name"], "rows": [{
        "Name": "Alpha", "details": [{"label": "Source", "run": "/reset"}]}]}),
    ("timeline", {"type": "timeline", "groups": [{"items": [
        {"title": "Review", "details": [{"label": "Source", "run": "/reset"}]}]}]}),
    ("steps", {"type": "steps", "items": [
        {"title": "Review", "details": [{"label": "Source", "run": "/reset"}]}, {"title": "Approve"}]}),
])
def test_non_chart_item_details_reuse_action_safety_validation(kind, block):
    problems = check.check_blocks([block])
    assert any("can't start with / @ or !" in problem for problem in problems)


@pytest.mark.parametrize(("kind", "block", "expected"), [
    ("kpis", {"type": "kpis", "items": [{"label": "Revenue", "value": 42}]}, "Revenue: 42"),
    ("stat", {"type": "stat", "label": "Saved", "value": 120}, "Saved: 120"),
    ("progress", {"type": "progress", "title": "Sprint", "value": 5, "goal": 10}, "Sprint: 5 / 10"),
    ("cards", {"type": "cards", "items": [{"title": "Project North"}]}, "**Project North**"),
    ("list", {"type": "list", "items": [{"title": "Hotel"}]}, "- Hotel"),
    ("table", {"type": "table", "columns": ["Name"], "rows": [["Alpha"]]},
     "| Name |\n| --- |\n| Alpha |"),
    ("table", {"type": "table", "caption": "Registry", "columns": [{"id": "name", "label": "Name"}],
                "rows": [{"cells": {"name": {"text": "Alpha"}}}]},
     "**Registry**\n| Name |\n| --- |\n| Alpha |"),
    ("timeline", {"type": "timeline", "groups": [{"items": [{"title": "Review"}]}]}, "- Review"),
    ("steps", {"type": "steps", "items": [{"title": "Review"}, {"title": "Approve"}]},
     "**Step 1 of 2 · Review**\n\n**Step 2 of 2 · Approve**"),
])
def test_absent_details_keep_existing_text_output(kind, block, expected):
    assert text_of(kind, block) == expected


def test_details_keep_the_shared_200_item_block_cap():
    block = {"type": "cards", "items": [
        {"title": f"Project {i}", "details": [f"Source {i}-{j}" for j in range(20)]}
        for i in range(11)
    ]}
    problems = check.check_blocks([block])
    assert any("details takes at most 200 items" in problem for problem in problems)
