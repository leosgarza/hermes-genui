// Keys a block shares with what is drawn inside it.

/** Whether what has the focus uses the arrow keys itself, so a story or a note must leave them alone: a field to type in,
 *  a slider, a list to pick from.
 *    a calculator's number field on a slide → true (the caret moves, the slide stays)
 *    a video's own player → true (it goes forward and back)
 *    a film's time slider → true;  the row of slides, or a button on a slide → false (the slide changes)
 *    a wide table's scroller, once Tab has reached it → true for Left and Right only (the table moves, the slide
 *    stays); every other key is the slide's or the page's, as anywhere else */
export function usesArrowKeys(focused: Element, key: string): boolean {
  const tag = focused.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "VIDEO") return true;
  // The scroller is a tab stop only while its table is wider than its box (StructuredTable), so a table that fits
  // keeps no arrow keys of its own.
  if ((key === "ArrowLeft" || key === "ArrowRight") && isTableScroller(focused)) return true;
  return (focused as HTMLElement).isContentEditable === true;
}

/** Whether this is a wide table's own sideways scroller: the box a table gets while it is wider than its card. */
export function isTableScroller(el: Element): boolean {
  return el.matches(".hb-table-x[role=region]");
}
