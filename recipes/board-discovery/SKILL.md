---
name: board-discovery
description: "Ask first when a board's purpose, reader or data is unclear: one multiple-choice question round, then draw. Use for vague asks such as show me a dashboard, a board for my team, how are things going."
version: 0.1.0
platforms: [linux, macos, windows]
---

# Board Discovery

Ask only the questions needed before drawing a board, so every board has a reason to exist. Boards should never be built just to have a board. The skill decides **whether** to ask, then asks in **one** multiple-choice round, then writes a one-line board brief and draws.
It does not choose the look: the block guide and the drawing rules own styling.

## When to Use

- Someone asks for a board, dashboard, tracker or "show me" view, and the purpose, reader or data is not clear from the ask, memory or context.
- Someone wants to **explore** ("I want to see how X is going"), where what they are noticing or suspecting decides the board's shape.
- Hermes is about to draw a board on its own initiative and does not know which question the board should answer.

Don't use for:
- One-line answers and ordinary chat.
- Asks whose purpose, reader and data are already clear. Draw them, and state any assumption in one line.
- Living-board refreshes (the brief is already set) and follow-up edits to an existing board.
- Style, colour, layout or density choices. Decide those; never ask.

## The Gate: should I ask at all?

Before drawing, try to fill the **board brief** from the ask, recalled memory, earlier boards and the conversation:

| Slot | The question it answers |
|---|---|
| Purpose | What decision or question does this board serve? |
| Pattern | Which work pattern: track progress, watch stability, test an idea, manage risk & rules, or decide? |
| Noticing | What is the person seeing or suspecting that made them ask? (exploration boards) |
| Reader | Who looks at it, and how (a quick glance, a deep dive, a wall display)? |
| Data | Where do the facts come from, and are they real, sample or not yet available? |
| Life | A one-time snapshot, or a living board that keeps updating? |

- **Draw without asking** when every slot that would change the board's *shape* can be filled with confidence. Wrong guesses on other slots are cheap to fix later.
- **Ask** only for slots where a wrong guess would mean building the wrong board: a different pattern, a different reader, or data that does not exist.
- Completion: you can name the slots you will ask about and why each one changes the board. If you can't name any, don't ask.

## Procedure

1. **Recall first.** Check memory for this reader's preferences, past boards and context. Never ask what is already known. Completion: no question repeats a known fact.
2. **Ask in one round with `clarify`.** Rules:
   - 1 to 3 questions in a **single** call, only for the slots the gate selected.
   - Multiple choice: 2 to 4 short choices, with the most likely one **first** (the UI marks it Recommended; "Other" is added automatically).
   - Plain everyday words with no jargon, and each question fits on one line.
   - Ask about *their work*, never about blocks or chart types.
   - Completion: one `clarify` call was sent, with no follow-up round unless an answer contradicts the ask.
3. **Write the board brief** in one line before drawing, e.g. *"Board: is the assay drifting · watch stability · for her weekly review · sample data · snapshot."* Completion: every slot is filled, either from an answer or as a labelled assumption.
4. **Draw** with `show_blocks` (or the matching hermes-genui recipe), building every block from the brief. Completion: the first thing the eye lands on answers the Purpose slot.
5. **Quality check before sending:**
   - Does every block serve the purpose? Cut any block that doesn't.
   - Are all numbers from tools, the user or real data? If the data is sample data, say so on the board.
   - Are unknowns shown as unknown, not hidden or guessed?
   - Regulated work (GxP, medical, safety): the board itself says **"view only, not the official record"**.
   - Completion: all four checks pass.
6. **Learn.** If the person corrects the board's purpose or says a question was unnecessary, and you can save notes, save one short preference line ("skip the reader question for personal boards") so the next gate asks less. Completion: the correction is stored once and not duplicated.

## Question Bank (pick, then adapt the words)

- **Purpose:** "What should this board help you do?" Choices: decide something · keep an eye on something · see progress · test an idea.
- **Noticing:** "What made you want to look?" Choices: something seems off or drifting · results don't match what I expected · not sure where things stand · I want to show someone.
- **Reader:** "Who will look at it?" Choices: just me, quick glance · me, digging in · my team or manager · a wall or shared screen.
- **Data:** "What do we have to work with?" Choices: I'll paste or attach it · it's in a system you can reach · nothing yet, use sample data.
- **Life:** "How long should it live?" Choices: one-time look · keep it updated.
- **Test-an-idea boards:** "Where is the idea now?" Choices: just a hunch · planning the test · results are in · deciding what's next.

## Pitfalls

- **Asking by habit.** People are irritated by routine questions. If the ask is clear, draw. The gate is the default filter, not a formality.
- **More than one round** turns discovery into an interview. For a real interview, hold a longer conversation instead.
- **Asking and then ignoring the answers.** The brief and the board must visibly reflect what was chosen.
- **Questions about the machinery** ("bar or line chart?", "compact or comfortable?") hand the person decisions Hermes owns.
- **Inventing data to fill a board.** When the data slot is empty, show sample data clearly labelled as sample, or draw the board's frame with a placeholder.

## Verification

- The gate decision (ask or draw) can be explained in one sentence.
- At most one `clarify` call, with 3 or fewer questions, each multiple choice with the recommended choice first.
- A one-line board brief came before the board.
- The board's first glance answers the purpose, and the quality check passed.

## Rules

- Blocks only: never write HTML or use `::preview` for a board.
- Numbers and photo URLs only from tools, the person or real data; sample data is labelled "example data" on the board.
