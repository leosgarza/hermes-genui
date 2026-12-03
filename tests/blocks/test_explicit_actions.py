"""Draft-only and tab actions are optional and exclusive of older routes."""

import importlib

import pytest

from conftest import load_plugin_package

load_plugin_package()
check = importlib.import_module("hermes_genui.core.check")


def problems(action):
    return [
        check.check_blocks([{"type": "button", "label": "Go", **action}]),
        check.check_blocks([{"type": "actions", "items": [{"label": "Go", **action}]}]),
        check.check_blocks([{"type": "list", "items": [{"title": "Go", **action}]}]),
    ]


@pytest.mark.parametrize("action", [
    {"draft": {"text": "New idea: "}},
    {"draft": {"text": "Draft ", "project": "PJ-20261203-001"}},
    {"tab": "loose"},
    {"run": "Ordinary message"},
])
def test_drawable_actions(action):
    assert problems(action) == [[], [], []]


@pytest.mark.parametrize("action", [
    {"draft": None},
    {"draft": {"text": "  "}},
    {"draft": {"text": "Hello", "project": "bad"}},
    {"draft": {"text": "Hello"}, "run": "Never send this"},
    {"tab": ""},
    {"tab": "loose", "draft": {"text": "Hello"}},
    {"tab": "loose", "run": "Never send this"},
])
def test_malformed_or_mixed_routes_fail_closed(action):
    assert all(problems(action))
