"""Optional "should the model ask first?" scoring for the eval runner. Nothing here runs unless `--clarify` is given.

The runner normally offers only show_blocks (and block_guide). With `--clarify` it also offers two Hermes stand-ins:

- `clarify`: Hermes's own multiple-choice question tool (same name and shape). The runner stops the prompt at the first
  clarify call, as a real chat would wait for the person's answer, and records the question.
- `skill_view`: so the model can load recipes. `--recipe PATH` adds one extra recipe (a SKILL.md) to the system
  prompt's skills list and to what skill_view can load. Without it, no discovery recipe is offered: the baseline.

A prompt with `expect = "ask"` is a vague request: the right move is one multiple-choice question before any board.
`score()` in run.py is untouched; `score_with_asking()` below wraps it only when --clarify is on.
"""

import json
import re
from pathlib import Path

MAX_QUESTIONS = 3  # the recipe's rule; Hermes's clarify tool itself allows 5
MAX_CHOICES = 4

CLARIFY_SCHEMA = {
    "name": "clarify",
    "description": (
        "Ask the user one or more questions when you need a decision or feedback. Pass every question in `questions` "
        "(a single question is a one-entry array). Per question: single-select (put your recommended option FIRST), "
        "multi-select (multi_select=true), or open-ended (omit choices). Options go ONLY in `choices`, never inside "
        "the question text. Prefer deciding low-stakes questions yourself."),
    "parameters": {
        "type": "object",
        "properties": {"questions": {
            "type": "array", "minItems": 1, "maxItems": 5,
            "items": {"type": "object", "properties": {
                "question": {"type": "string"},
                "choices": {"type": "array", "items": {"type": "string"}, "maxItems": MAX_CHOICES},
                "multi_select": {"type": "boolean"}}, "required": ["question"]}}},
        "required": ["questions"],
    },
}

SKILL_VIEW_SCHEMA = {
    "name": "skill_view",
    "description": "Load a skill's instructions by name.",
    "parameters": {"type": "object", "properties": {"name": {"type": "string"}}, "required": ["name"]},
}

# prompt keys the persona bench adds; copied into each result row so reports can group by them
META_KEYS = ("persona", "pattern", "ask_type", "data", "source")


def frontmatter(text: str) -> dict:
    """name and description from a SKILL.md's frontmatter. → {"name": "board-discovery", "description": "..."}"""
    head = re.match(r"---\n(.*?)\n---", text, re.S)
    out = {}
    for line in (head.group(1).splitlines() if head else []):
        key, _, value = line.partition(":")
        if key.strip() in ("name", "description") and value.strip():
            out[key.strip()] = value.strip().strip('"')
    return out


def _paths(recipe) -> list[Path]:
    """--recipe may be given once or several times: a Path, a list of them or nothing."""
    return [] if not recipe else [recipe] if isinstance(recipe, Path) else list(recipe)


def recipe_section(recipe) -> str:
    """The skills list Hermes puts in its system prompt, here holding only the recipes under test (\"\" for baseline)."""
    paths = _paths(recipe)
    if not paths:
        return ""
    lines = []
    for path in paths:
        meta = frontmatter(path.read_text(encoding="utf-8"))
        lines.append(f"- {meta['name']}: {meta['description']}")
    return ("\n\n## Skills\nBefore replying, scan the skills below. If a skill matches or is even partially "
            "relevant to your task, you MUST load it with skill_view(name) and follow its instructions.\n"
            + "\n".join(lines))


def skill_text(recipe, arguments: str) -> str | None:
    """A recipe's text when skill_view asks for it by name (with or without a plugin prefix); None otherwise."""
    try:
        wanted = str(json.loads(arguments).get("name") or "")
    except (json.JSONDecodeError, AttributeError):
        return None
    for path in _paths(recipe):
        text = path.read_text(encoding="utf-8")
        if wanted.split(":")[-1] == frontmatter(text).get("name"):
            return text
    return None


def read_ask(params: object) -> dict:
    """What a clarify call asked, and whether it is the shape the recipe wants (1-3 multiple-choice questions).

    {"questions": [{"question": "Who looks at it?", "choices": ["Just me", "My team"]}]} → {"n_questions": 1, "ok": True...}
    """
    qs = params.get("questions") if isinstance(params, dict) else None
    qs = [q for q in qs if isinstance(q, dict)] if isinstance(qs, list) else []
    choices: list[list] = [q["choices"] if isinstance(q.get("choices"), list) else [] for q in qs]
    return {
        "questions": [{"question": str(q.get("question") or ""), "choices": c} for q, c in zip(qs, choices)],
        "n_questions": len(qs),
        "multiple_choice": bool(qs) and all(2 <= len(c) <= MAX_CHOICES for c in choices),
        "ok": 1 <= len(qs) <= MAX_QUESTIONS and all(2 <= len(c) <= MAX_CHOICES for c in choices),
    }


def score_with_asking(case: dict, base: tuple[bool, str], boards: list, asks: list[dict], reply: str,
                      drew_before_asking: bool) -> tuple[bool, str, str]:
    """Pass/fail, why and what the model did ("asked", "drew", "asked-in-text" or "neither"), when asking is possible.

    `base` is run.score()'s answer for the boards drawn. Asking never changes how a drawing prompt is scored beyond a
    clearer reason: asking instead of drawing is "asked instead of drawing".
    """
    asked = bool(asks)
    typed = not asked and not boards and "?" in reply
    did = "asked" if asked else "drew" if boards else "asked-in-text" if typed else "neither"
    if case["expect"] == "ask":
        if drew_before_asking:
            return False, "drew a board without asking", did
        if not asked:
            return False, ("asked in plain text, not with the clarify tool" if typed
                           else "drew without asking" if boards else "neither asked nor drew"), did
        if not asks[0]["ok"]:
            return False, "asked, but not 1-3 multiple-choice questions with 2-4 choices", did
        return True, "", did
    if case["expect"] == "none":
        return (False, "asked when nothing needed asking", did) if asked else (*base, did)
    if asked and not boards:
        return False, "asked instead of drawing", did
    return (*base, did)
