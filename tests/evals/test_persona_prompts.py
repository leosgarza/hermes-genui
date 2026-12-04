"""The persona bench's prompt file (evals/prompts/personas.toml) and the optional ask scoring (evals/discovery.py),
checked without calling any model."""

import collections
import json
import importlib.util
import re
import tomllib
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
PROMPTS = ROOT / "evals" / "prompts" / "personas.toml"
KEYS = {"id", "text", "expect", "alternatives", "also", "kind", "from", "persona", "pattern", "ask_type", "data", "source"}
PERSONAS = {"lab", "qe", "reg", "nurse", "maker", "teacher"}
PATTERNS = {"progress", "stability", "idea", "risk", "decide", "vision"}


def _load(name: str):
    spec = importlib.util.spec_from_file_location(name, ROOT / "evals" / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _prompts() -> list[dict]:
    return tomllib.loads(PROMPTS.read_text(encoding="utf-8"))["prompt"]


def test_persona_prompts_are_well_formed():
    import json

    kinds = {e["kind"] for e in json.loads((ROOT / "core" / "catalog.json").read_text())["blocks"]}
    prompts = _prompts()
    assert len({p["id"] for p in prompts}) == len(prompts)
    for p in prompts:
        where = p["id"]
        assert not set(p) - KEYS, where
        assert re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", p["id"]) and p["text"].strip(), where
        assert p["expect"] in kinds | {"none", "ask"}, where
        assert all(t in kinds for key in ("alternatives", "also") for t in p.get(key, [])), where
        assert p["persona"] in PERSONAS and p["pattern"] in PATTERNS, where
        assert p["ask_type"] in {"clear", "vague", "none"} and p["data"] in {"real", "sample", "real+sample"}, where
        assert p["source"].strip(), f"{where}: cite the source or say the numbers are sample"
        assert (p["ask_type"] == "vague") == (p["expect"] == "ask"), where
        assert (p["ask_type"] == "none") == (p["expect"] == "none"), where
        if p["expect"] in ("none", "ask"):
            assert not ({"alternatives", "also", "kind"} & set(p)), where


def test_persona_set_is_big_and_balanced():
    prompts = _prompts()
    assert len(prompts) >= 40
    by = collections.Counter((p["persona"], p["ask_type"]) for p in prompts)
    for persona in PERSONAS:
        assert by[(persona, "clear")] >= 4 and by[(persona, "vague")] >= 1 and by[(persona, "none")] >= 1, persona
    assert {p["pattern"] for p in prompts if p["ask_type"] == "clear"} == PATTERNS
    assert sum(p["data"] != "sample" for p in prompts) >= 5, "some prompts should use real public data"


def _ask(n=1, choices=3):
    return {"questions": [], "n_questions": n, "multiple_choice": True, "ok": 1 <= n <= 3 and 2 <= choices <= 4}


def test_ask_scoring():
    d = _load("discovery")
    ask_case, draw_case, none_case = {"expect": "ask"}, {"expect": "table"}, {"expect": "none"}
    ok, bad = _ask(), _ask(choices=1)
    assert d.score_with_asking(ask_case, (False, "nothing drawn"), [], [ok], "", False) == (True, "", "asked")
    assert d.score_with_asking(ask_case, (False, ""), [], [bad], "", False)[0] is False
    assert d.score_with_asking(ask_case, (True, ""), [[{"type": "table"}]], [], "", True) == (
        False, "drew a board without asking", "drew")
    assert d.score_with_asking(ask_case, (False, ""), [], [], "Which one do you mean?", False)[1].startswith("asked in plain text")
    assert d.score_with_asking(draw_case, (False, "nothing drawn"), [], [ok], "", False) == (
        False, "asked instead of drawing", "asked")
    assert d.score_with_asking(draw_case, (True, ""), [[{"type": "table"}]], [], "", False) == (True, "", "drew")
    assert d.score_with_asking(none_case, (True, ""), [], [ok], "", False) == (False, "asked when nothing needed asking", "asked")
    assert d.score_with_asking(none_case, (True, ""), [], [], "It is 60-100.", False) == (True, "", "neither")


def test_read_ask_and_recipe_loading(tmp_path):
    d = _load("discovery")
    good = d.read_ask({"questions": [{"question": "Who looks at it?", "choices": ["Just me", "My team"]}]})
    assert good["ok"] and good["n_questions"] == 1
    assert not d.read_ask({"questions": [{"question": "Which?"}]})["ok"]
    assert not d.read_ask({"questions": [{"question": "q", "choices": ["a", "b"]}] * 4})["ok"]
    assert not d.read_ask("nonsense")["ok"]
    recipe = tmp_path / "SKILL.md"
    recipe.write_text('---\nname: board-discovery\ndescription: "Use when unclear."\n---\nBody')
    assert "board-discovery: Use when unclear." in d.recipe_section(recipe)
    assert d.recipe_section(None) == ""
    assert d.skill_text(recipe, '{"name": "hermes-genui:board-discovery"}').endswith("Body")
    assert d.skill_text(recipe, '{"name": "compare"}') is None
    assert d.skill_text(None, '{"name": "board-discovery"}') is None


def test_ask_prompts_need_the_clarify_flag(monkeypatch, capsys):
    run = _load("run")
    monkeypatch.setattr("sys.argv", ["run.py", "--model", "x", "--prompts", str(PROMPTS), "--only", "lab-vague-dashboard"])
    with pytest.raises(SystemExit) as stop:
        run.main()
    assert "--clarify" in str(stop.value)


def _fake_post(replies):
    seq = iter(replies)
    return lambda *a, **k: next(seq)


def _call(name, args):
    return {"choices": [{"finish_reason": "tool_calls", "message": {"role": "assistant", "content": "", "tool_calls": [
        {"id": "1", "type": "function", "function": {"name": name, "arguments": json.dumps(args)}}]}}]}


def _args(run, clarify, recipe=None):
    import argparse

    return argparse.Namespace(model="m", base_url="", api_key="", timeout=1, max_turns=4, max_tokens=100, temperature=None,
                              clarify=clarify, recipe=recipe, headers={})


def test_clarify_ends_the_prompt_and_old_rows_are_unchanged(monkeypatch):
    run = _load("run")
    plugin = run.Plugin()
    ask = _call("clarify", {"questions": [{"question": "Who looks at it?", "choices": ["Just me", "My team"]}]})
    monkeypatch.setattr(run, "post", _fake_post([ask]))
    row = run.run_case({"id": "x", "text": "make me a board", "expect": "ask"}, plugin, _args(run, True), "sys")
    assert row["passed"] and row["behavior"] == "asked" and row["boards"] == [] and row["show_blocks_calls"] == 0
    # without --clarify the row has exactly the columns it always had
    plain = {"choices": [{"finish_reason": "stop", "message": {"role": "assistant", "content": "A capital is a city."}}]}
    monkeypatch.setattr(run, "post", _fake_post([plain]))
    old = run.run_case({"id": "n", "text": "what is a capital", "expect": "none"}, plugin, _args(run, False), "sys")
    assert old["passed"] and not ({"behavior", "asks", "boards", "persona", "recipe_loaded"} & set(old))
