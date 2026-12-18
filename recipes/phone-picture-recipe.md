# Phone picture recipe

A short, readable form for a chat turn answered in text: the Hermes phone app, which can't draw boards,
or a web app in a phone or desktop browser under this proposal's text policy, which chooses text even
where the Webapp can draw. Use it when a picture helps the user understand the same facts a board would
show. It is guidance for the assistant; the plugin does not generate or deliver the picture itself.

## Shape

- One column, phone width. Keep lines short (roughly 35–40 characters where possible) and avoid wide tables.
- Short words first: a headline, then the key facts. Use Markdown (headings, bullets, a table for comparisons).
- One simple picture if it helps: a small diagram, a simple chart, or a labeled example. Do not use a stock
  photo as a stand-in for the board's facts.
- Same facts as the board would show, in the same order when the order matters. If a fact is uncertain, say so.
- No HTML, no `::blocks`, no drawing tools, no code blocks for the answer.

## Common shapes

- **Status snapshot:** headline number or state, one line of context, then a short list of status items.
- **Comparison:** a Markdown table with two or three columns and one row per item; if a picture helps, a
  simple bar or dot chart.
- **Chart insight:** the trend in one sentence (start, end, change), then one simple line or bar image and
  the takeaway.
- **Checklist plan:** numbered short steps, with owner or time only when known; keep each step one line.
- **Report headline:** one headline, three bullets max, and one simple picture of the main point.

## Honest limit

This recipe is text guidance plus an optional picture. The plugin does not generate or deliver the picture;
live picture generation/delivery is the caller's recipe or tooling. If a picture is not available or not
helpful, send the text and skip the picture.