"""timeline: a plan, day by day: groups of stops, each with a time and a title."""

from .common import check_item_details, has_text, safe_text, text_details


def check_timeline(block: dict, path: str) -> list[tuple[str, str]]:
    """At least one stop with a title, in day groups or one flat list.

    groups = [{"label": "Day 1", "items": [{"time": "09:00"}]}]
    → [("0", "timeline needs at least one stop with a title")]
    """
    groups = block.get("groups")
    has_title = False
    problems = []
    detail_items, detail_paths = [], []
    if isinstance(groups, list):
        for gi, group in enumerate(groups):
            items = group.get("items") if isinstance(group, dict) else None
            if not isinstance(items, list):
                continue
            has_title |= any(isinstance(it, dict) and has_text(it.get("title")) for it in items)
            detail_items.extend(items)
            detail_paths.extend(f"{path}.groups.{gi}.items.{i}" for i in range(len(items)))
    else:
        key = next((k for k in ("items", "events", "stops", "steps") if isinstance(block.get(k), list)), "items")
        raw_items = block.get(key)
        items = raw_items if isinstance(raw_items, list) else []
        has_title = any(isinstance(it, dict) and has_text(it.get("title")) for it in items)
        detail_items = items
        detail_paths = [f"{path}.{key}.{i}" for i in range(len(items))]
    problems += check_item_details(detail_items, detail_paths, path)
    return problems if has_title else [*problems, (path, "timeline needs at least one stop with a title")]


def _stops(block: dict) -> list:
    """A timeline's groups; a flat list of stops (items, events, stops or steps) is one group without a label."""
    if isinstance(block.get("groups"), list):
        return block["groups"]
    flat = next((block[k] for k in ("items", "events", "stops", "steps") if isinstance(block.get(k), list)), [])
    return [{"items": flat}]


def text_timeline(block: dict) -> str:
    """The title, then each day's label in bold and its stops: "- 07:00 · Fushimi Inari (Inari)"."""
    title = safe_text(block.get("title"))
    lines = [f"**{title}**"] if title else []
    for group in _stops(block)[:14]:
        if not isinstance(group, dict) or not isinstance(group.get("items"), list):
            continue
        label = safe_text(group.get("label"))
        stops = []
        for item in group["items"][:12]:
            name = safe_text(item.get("title")) if isinstance(item, dict) else ""
            if not name:
                continue
            time, place = safe_text(item.get("time"), 40), safe_text(item.get("place"))
            details = text_details(item.get("details")) if isinstance(item, dict) else ""
            stops.append("- " + (f"{time} · " if time else "") + name + (f" ({place})" if place else "")
                         + (f" · Details: {details}" if details else ""))
        if stops:
            lines += ([f"**{label}**"] if label else []) + stops
    return "\n".join(lines) if len(lines) > bool(title) else ""
