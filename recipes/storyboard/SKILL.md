---
name: storyboard
description: "Explain a vision or a process change to a team as one story: how we work today, how we want to work, who does what, the path and how we will know. Use for explain how I want X to work in the future, a proposal, a change, a handoff."
version: 0.1.0
platforms: [linux, macos, windows]
---
# Storyboard

Use this when someone wants to show other people **how they want something to work in the future** (a changed
process, a handoff, a proposal, a plan for the team). The reader should get the point in one glance, then be able to
go deeper. For how an existing mechanism works, use `explain`; for choosing between options, use `compare`.

## Steps

1. **Don't ask first** when the person already described today, tomorrow and the people involved; draw. If the
   purpose, reader or data is unclear, use `board-discovery` first.
2. **Pull the story out of what they wrote**, using only their words and numbers:
   - the vision, in one sentence;
   - the zoom levels: the same idea from far to near (the goal, the process, the day-to-day), 2-5 of them;
   - today and tomorrow, each as a short chain of 3-6 stages;
   - each role and what it does or stops doing;
   - the path: the steps or phases, in order, with how long if they said;
   - the signals that show it is working;
   - the one decision or help they want from the reader.
3. **Lay it out** with one `show_blocks` call, in this order:
   - a `heading`, then a one-line `text` with the vision;
   - `layers`: the zoom levels, one level each;
   - `columns` holding two `flow`s, today on the left and the future on the right, same direction, each with a
     title;
   - a `table`: one row per role, columns for what changes for them;
   - a `checklist` for the path, one `group` per phase, the first phase `active`, the rest `pending`;
   - a `list` of the signals to watch, each with a one-line subtitle;
   - a `callout` that says what you want from the reader.
4. **Reply** with one sentence, then the tag on its own line.

## Layout example (a made-up handoff change)

```json
[
  {"type": "heading", "text": "Handoffs: from rework to a clean first pass"},
  {"type": "text", "text": "**Vision:** every handoff arrives complete, so nobody has to chase the missing piece."},
  {"type": "layers", "title": "From far to near", "layers": [
    {"id": "goal", "label": "The goal", "tone": "blue", "note": "A complete handoff every time."},
    {"id": "process", "label": "The process", "tone": "green", "note": "One checklist both sides sign."},
    {"id": "day", "label": "Day to day", "tone": "amber", "note": "The sender ticks it, the receiver confirms."}
  ]},
  {"type": "columns", "children": [
    {"type": "flow", "title": "Today", "direction": "down", "nodes": [
      {"id": "t1", "label": "Sender writes notes"},
      {"id": "t2", "label": "Receiver finds gaps"},
      {"id": "t3", "label": "Chase by message"}
    ]},
    {"type": "flow", "title": "Tomorrow", "direction": "down", "nodes": [
      {"id": "f1", "label": "Sender fills the checklist"},
      {"id": "f2", "label": "Receiver confirms"},
      {"id": "f3", "label": "Handoff closed"}
    ]}
  ]},
  {"type": "table", "caption": "Who does what", "columns": ["Role", "Today", "Tomorrow"], "rows": [
    ["Sender", "Writes free-form notes", "Fills the shared checklist"],
    ["Receiver", "Hunts for gaps", "Confirms or returns it"]
  ]},
  {"type": "checklist", "title": "The path", "numbered": true, "items": [
    {"text": "Agree the checklist", "group": "Phase 1 · Weeks 1-2", "state": "active"},
    {"text": "Pilot on one team", "group": "Phase 2 · Weeks 3-6", "state": "pending"},
    {"text": "Roll out to everyone", "group": "Phase 3 · Weeks 7-12", "state": "pending"}
  ]},
  {"type": "list", "title": "Signals to watch", "items": [
    {"title": "Handoffs returned", "subtitle": "Should fall each month"},
    {"title": "Time to close", "subtitle": "Should shorten"}
  ]},
  {"type": "callout", "tone": "tip", "title": "What I need from you", "text": "Agree to pilot the checklist on one team next month."}
]
```

## Rules

- Blocks only: never write HTML or use `::preview` for the story.
- Use only the numbers, dates and names the person gave. Never add percentages, owners, deadlines or targets they did
  not say; if something is missing, leave it out or write "to be agreed".
- If the person called their data an example, say "example data" on the board (a `badge` or the `text` line).
- Today and tomorrow are two `flow`s side by side inside one `columns`, 3-6 nodes each, a chip at most 16 characters
  and a node label at most 40. `columns` never holds `columns` or a `section`.
- `layers` has 2-12 levels (aim for 3-5), a label up to 24 characters.
- One `callout` only, the ask, last.
