"""phases: a project's steps as a path — what's done, what's happening, what's next, with a "you are here"."""

from .common import first_list, has_text, safe_text, short_text

# The five states a step can be in, and what the model may not outgrow.
STATES = ("done", "doing", "next", "waiting", "blocked")
TITLE, LABEL, NOTE, DATE = 80, 40, 140, 20
MIN_STEPS, MAX_STEPS = 2, 16

# The marks the drawing uses per state; the text line leads with the same one.
STATE_MARKS = {"done": "✓", "doing": "●", "next": "→", "waiting": "⏸", "blocked": "⛔"}


def state_ways() -> str:
    """The five state words, listed the way the other checkers list their words."""
    return f"{', '.join(STATES[:-1])} or {STATES[-1]}"


def check_phases(block: dict, path: str) -> list[tuple[str, str]]:
    """2-16 steps, each with a short label and one of the five state words, plus optional note and date; an
    optional title and an optional `here` (a step's label or its 0-based number) that must name a real step.

    steps = [{}, {...}] → the step's own problem at ("0.steps.0", ...)
    steps = [{"label": "A", "state": "shipped"}, ...] → state is done, doing, next, waiting or blocked
    here = "Ghost" → ("0", 'here names no step: "Ghost"')
    """
    problems = []
    if not short_text(block.get("title"), TITLE):
        problems.append((path, f"title is text of at most {TITLE} characters"))
    steps = block.get("steps")
    if not isinstance(steps, list) or not MIN_STEPS <= len(steps) <= MAX_STEPS:
        return [*problems, (path, f"phases needs {MIN_STEPS}-{MAX_STEPS} steps")]
    for i, item in enumerate(steps):
        why = _step_problem(item)
        if why:
            problems.append((f"{path}.steps.{i}", why))
    here_problem = _here_problem(block.get("here"), steps)
    if here_problem:
        problems.append((path, here_problem))
    return problems


def _step_problem(item: object) -> str | None:
    """What stops one step being drawn, or None.

    {"label": "Plan", "state": "done"} → None;  {"state": "done"} → "step needs a label ..."
    """
    if not isinstance(item, dict):
        return "step is not an object"
    if not has_text(item.get("label")) or not short_text(item["label"], LABEL):
        return f"step needs a label of at most {LABEL} characters"
    if item.get("state") not in STATES:
        return f"state is {state_ways()}"
    if not short_text(item.get("note"), NOTE):
        return f"note is text of at most {NOTE} characters"
    if not short_text(item.get("date"), DATE):
        return f"date is text of at most {DATE} characters"
    return None


def _here_problem(here: object, steps: list) -> str | None:
    """What is wrong with the "you are here" ask, or None: it is absent, a real step's label, or its index.

    "Build" (a label) → None;  9 (past the end) → "here names no step: 9 (steps are numbered 0-5)"
    True → "here is a step's label or its 0-based number"
    """
    if here is None:
        return None
    if isinstance(here, bool) or not isinstance(here, (str, int)):
        return "here is a step's label or its 0-based number"
    last = len(steps) - 1
    if isinstance(here, int):
        return None if 0 <= here <= last else f"here names no step: {here} (steps are numbered 0-{last})"
    labels = [s.get("label") for s in steps if isinstance(s, dict)]
    wanted = here.strip()
    if any(isinstance(label, str) and label.strip() == wanted for label in labels):
        return None
    return f'here names no step: "{here}"'


def text_phases(block: dict) -> str:
    """The title (if any), then one line per readable step:
    "✓ Plan — done (2026-11-28) — note", with "← you are here" appended to the marked step.

    The marker sits on the step `here` names (label or number); with no ask, on the first "doing" step;
    with neither, there is no marker.
    {"title": "Rebuild", "steps": [{"label": "Plan", "state": "done"}, {"label": "Cut", "state": "doing"}]}
    → "**Rebuild**\\n✓ Plan — done\\n● Cut — doing ← you are here"
    """
    steps = first_list(block, "steps")
    lines = []
    marked = mark_of(block, steps)
    for i, item in enumerate(steps[:MAX_STEPS]):
        line = _step_line(item, i == marked)
        if line:
            lines.append(line)
    if not lines:
        return ""
    title = safe_text(block.get("title"), TITLE)
    return "\n".join(([f"**{title}**"] if title else []) + lines)


def mark_of(block: dict, steps: list) -> int | None:
    """Which step carries the marker: the one `here` names, else the first "doing", else none.

    ({"here": 1}, [a, b]) → 1;  ({}, [{"state": "done"}, {"state": "doing"}]) → 1;  ({}, [a done]) → None
    """
    here = block.get("here")
    if isinstance(here, int) and not isinstance(here, bool) and 0 <= here < len(steps):
        return here
    if isinstance(here, str):
        wanted = here.strip()
        for i, item in enumerate(steps):
            if isinstance(item, dict) and isinstance(item.get("label"), str) and item["label"].strip() == wanted:
                return i
        return None
    for i, item in enumerate(steps):
        if isinstance(item, dict) and item.get("state") == "doing":
            return i
    return None


def _step_line(item: object, marked: bool) -> str:
    """One step as a line, or "" when it has no readable label: {"label": "Plan", "state": "done"} → "✓ Plan — done".
    """
    if not isinstance(item, dict):
        return ""
    label = safe_text(item.get("label"), LABEL)
    if not label:
        return ""
    state = safe_text(item.get("state"), 12)
    mark = STATE_MARKS.get(state, "○")
    line = f"{mark} {label}"
    if state:
        line += f" — {state}"
    date = safe_text(item.get("date"), DATE)
    if date:
        line += f" ({date})"
    note = safe_text(item.get("note"), NOTE)
    if note:
        line += f" — {note}"
    return line + (" ← you are here" if marked else "")
