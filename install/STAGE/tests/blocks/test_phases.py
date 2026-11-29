"""phases: a project's steps as a path — what's done, what's happening, what's next, with a "you are here".

The checker is the store gate (2-16 steps, the five state words, the four length caps, and an optional `here`
that must name a real step); the text renderer is what chat apps that cannot draw blocks get: one line per step,
"✓ Plan — done (2026-11-28) — note", with "← you are here" on the marked step.
"""

import importlib
import json

from conftest import ROOT, load_plugin_package

load_plugin_package()
blocks = importlib.import_module("hermes_genui.blocks")
check = importlib.import_module("hermes_genui.core.check")
tf = importlib.import_module("hermes_genui.hooks.text_fallback")
catalog_text = importlib.import_module("hermes_genui.core.catalog_text")

check_blocks = check.check_blocks


def path(*steps):
    return {"type": "phases", "steps": list(steps)}


TWO = path({"label": "Plan", "state": "done"}, {"label": "Build", "state": "doing"})

PROJECT = {
    "type": "phases",
    "title": "Website rebuild",
    "steps": [
        {"label": "Audit", "state": "done", "date": "2026-11-03", "note": "Old pages inventoried"},
        {"label": "Design", "state": "done", "date": "2026-11-14"},
        {"label": "Build", "state": "doing", "date": "Nov 28", "note": "Forms ported, CMS left"},
        {"label": "Content", "state": "next"},
        {"label": "Launch", "state": "waiting", "note": "Awaiting DNS owner"},
        {"label": "Retro", "state": "blocked", "note": "Needs vendor contract"},
    ],
    "here": "Build",
}


# --- the checker ------------------------------------------------------------------------------------------------


def test_a_two_step_path_is_the_smallest():
    assert check_blocks([TWO]) == []


def test_sixteen_steps_is_the_most():
    block = path(*[{"label": f"S{i}", "state": "next"} for i in range(16)])
    assert check_blocks([block]) == []


def test_seventeen_steps_is_refused():
    block = path(*[{"label": f"S{i}", "state": "next"} for i in range(17)])
    assert check_blocks([block]) == ["0: phases needs 2-16 steps"]


def test_one_step_is_refused():
    assert check_blocks([path({"label": "Only", "state": "done"})]) == ["0: phases needs 2-16 steps"]


def test_steps_must_be_a_list():
    assert check_blocks([{"type": "phases", "steps": "Plan, then Build"}]) == ["0: phases needs 2-16 steps"]
    assert check_blocks([{"type": "phases"}]) == ["0: phases needs 2-16 steps"]


def test_every_state_word_is_accepted():
    for state in ("done", "doing", "next", "waiting", "blocked"):
        assert check_blocks([path({"label": "A", "state": state}, {"label": "B", "state": state})]) == [], state


def test_an_unknown_state_is_refused_naming_the_five():
    problems = check_blocks([path({"label": "A", "state": "done"}, {"label": "B", "state": "shipped"})])
    assert problems == ["0.steps.1: state is done, doing, next, waiting or blocked"]


def test_state_is_required():
    assert check_blocks([path({"label": "A", "state": "done"}, {"label": "B"})]) == [
        "0.steps.1: state is done, doing, next, waiting or blocked"]


def test_a_step_must_be_an_object():
    assert check_blocks([path({"label": "A", "state": "done"}, "Build")]) == ["0.steps.1: step is not an object"]


def test_label_is_required_and_capped():
    assert check_blocks([path({"state": "done"}, {"label": "B", "state": "done"})]) == [
        "0.steps.0: step needs a label of at most 40 characters"]
    assert check_blocks([path({"label": " ", "state": "done"}, {"label": "B", "state": "done"})]) == [
        "0.steps.0: step needs a label of at most 40 characters"]
    assert check_blocks([path({"label": "L" * 40, "state": "done"}, {"label": "B", "state": "done"})]) == []
    assert check_blocks([path({"label": "L" * 41, "state": "done"}, {"label": "B", "state": "done"})]) == [
        "0.steps.0: step needs a label of at most 40 characters"]


def test_title_length_cap():
    assert check_blocks([{**TWO, "title": "T" * 80}]) == []
    assert check_blocks([{**TWO, "title": "T" * 81}]) == ["0: title is text of at most 80 characters"]


def test_note_and_date_caps():
    assert check_blocks([path({"label": "A", "state": "done", "note": "n" * 140, "date": "d" * 20},
                              {"label": "B", "state": "done"})]) == []
    assert check_blocks([path({"label": "A", "state": "done", "note": "n" * 141},
                              {"label": "B", "state": "done"})]) == [
        "0.steps.0: note is text of at most 140 characters"]
    assert check_blocks([path({"label": "A", "state": "done", "date": "d" * 21},
                              {"label": "B", "state": "done"})]) == [
        "0.steps.0: date is text of at most 20 characters"]


def test_here_may_name_a_step_by_label():
    assert check_blocks([{**TWO, "here": "Build"}]) == []
    assert check_blocks([{**TWO, "here": " Plan "}]) == []   # spaces around the ask are the same label


def test_here_may_name_a_step_by_number():
    assert check_blocks([{**TWO, "here": 0}]) == []
    assert check_blocks([{**TWO, "here": 1}]) == []


def test_here_naming_an_unknown_label_is_refused():
    assert check_blocks([{**TWO, "here": "Ghost"}]) == ['0: here names no step: "Ghost"']


def test_here_number_outside_the_steps_is_refused():
    assert check_blocks([{**TWO, "here": 2}]) == ["0: here names no step: 2 (steps are numbered 0-1)"]
    assert check_blocks([{**TWO, "here": -1}]) == ["0: here names no step: -1 (steps are numbered 0-1)"]


def test_here_must_be_a_label_or_a_whole_number():
    for wrong in (True, 1.5, {"n": 1}, ["Build"]):
        assert check_blocks([{**TWO, "here": wrong}]) == ["0: here is a step's label or its 0-based number"], wrong
    assert check_blocks([{**TWO, "here": None}]) == []   # absent is fine: the marker falls to the first doing


def test_here_is_not_judged_when_there_are_no_steps_to_name():
    assert check_blocks([{"type": "phases", "steps": [], "here": "Ghost"}]) == ["0: phases needs 2-16 steps"]


def test_the_catalog_example_validates():
    catalog = json.loads((ROOT / "core" / "catalog.json").read_text(encoding="utf-8"))
    entry = next(e for e in catalog["blocks"] if e["kind"] == "phases")
    assert check_blocks([entry["example"]]) == []


# --- the text fallback ------------------------------------------------------------------------------------------


def text_of(block: dict) -> str:
    return blocks.TYPES["phases"][1](block)


def test_the_text_carries_every_field_of_every_step():
    assert text_of(PROJECT) == (
        "**Website rebuild**\n"
        "✓ Audit — done (2026-11-03) — Old pages inventoried\n"
        "✓ Design — done (2026-11-14)\n"
        "● Build — doing (Nov 28) — Forms ported, CMS left ← you are here\n"
        "→ Content — next\n"
        "⏸ Launch — waiting — Awaiting DNS owner\n"
        "⛔ Retro — blocked — Needs vendor contract"
    )


def test_the_text_goes_through_the_board_fallback_too():
    rendered = tf.blocks_as_text([PROJECT])
    assert "● Build — doing (Nov 28) — Forms ported, CMS left ← you are here" in rendered
    assert "**Website rebuild**" in rendered


def test_the_marker_without_an_ask_sits_on_the_first_doing():
    block = path({"label": "A", "state": "doing"}, {"label": "B", "state": "doing"})
    lines = text_of(block).splitlines()
    assert lines[0].endswith("← you are here")
    assert "← you are here" not in lines[1]


def test_with_no_doing_step_and_no_ask_there_is_no_marker():
    block = path({"label": "A", "state": "done"}, {"label": "B", "state": "next"})
    assert "you are here" not in text_of(block)


def test_here_as_a_number_marks_that_line_in_the_text():
    block = {**TWO, "here": 1}
    assert text_of(block).splitlines()[1].endswith("← you are here")


def test_a_path_without_a_title_is_just_its_lines():
    assert text_of(TWO).splitlines()[0].startswith("✓ Plan — done")


def test_markdown_marks_in_a_note_cannot_break_out():
    block = path({"label": "A", "state": "done", "note": "[x](javascript:alert(1))"},
                 {"label": "B", "state": "next"})
    out = text_of(block)
    assert "\\[x\\](javascript:alert(1))" in out


def test_an_unreadable_path_says_nothing():
    assert text_of({"type": "phases"}) == ""
    assert text_of({"type": "phases", "steps": [{"state": "done"}]}) == ""


# --- the model must find the block ------------------------------------------------------------------------------


def test_describe_names_the_phases_block_with_its_use():
    text = catalog_text.describe()
    assert "phases:" in text
    assert "a project's steps as a path: what's done, what's happening, what's next" in text
