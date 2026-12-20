# Phone picture recipe

A short, readable form for a chat turn answered in text: the Hermes phone app, which can't draw boards,
or a web app in a phone or desktop browser under this proposal's text policy, which chooses text even
where the Webapp can draw. Use it when a picture helps the user understand the same facts a board would
show. It is guidance for the assistant; the plugin does not generate or deliver the picture itself.

## Shape

- One column, phone width. Keep lines short (roughly 35–40 characters where possible) and avoid wide tables.
- Short words first: a headline, then the key facts. Use Markdown (headings, bullets, a table for comparisons).
- Words carry every fact. Say each fact once, with no closing recap that restates what was already said.
- Decision first: if there is a decision or one thing to watch, put it first, then the details.
- A picture is used only for a trend, and it shows the shape only (a climb, a dip): no number labels repeated
  from the words. A picture that only repeats readable text is dropped. Do not use a stock photo as a stand-in
  for the board's facts.
- Same facts as the board would show. If a fact is uncertain, say so.
- No HTML, no `::blocks`, no drawing tools, no code blocks for the answer.

## Common shapes

- **Status snapshot:** text only. The one thing to watch first, then the totals, then the short list of status
  items. No picture.
- **Comparison:** text only. The decision first, then a Markdown table with two or three columns and one row
  per item. No picture and no sentence that restates the table.
- **Checklist plan:** text only. Short steps, each with its state (done, in progress, to do) and owner when
  known. No picture and no closing recap of the steps.
- **Report headline:** text only. One headline, the one thing to watch, then three bullets max. No picture.
- **Chart insight:** the words carry every value (each point once) and the trend in one sentence; one simple
  bar or line picture shows the shape only, with no number labels. Example, orders this week:

  > **Orders by day**
  > Orders: Mon 96, Tue 88, Wed 110, Thu 124, Fri 142
  > Tuesday was the low at 88; Friday peaked at 142.
  >
  > [picture: five bars, Mon–Fri, from zero, shape only, no number labels]

## Honest limit

This recipe is text guidance plus an optional picture. The plugin does not generate or deliver the picture;
live picture generation/delivery is the caller's recipe or tooling. If a picture is not available or not
helpful, send the text and skip the picture.