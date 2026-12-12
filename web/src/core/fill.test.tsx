// A board hosted on a wide page can fill it (the host lever data-hb-fill), while chat keeps the 1100px reading
// measure. jsdom resolves the real stylesheet; the real-browser widths are measured in e2e/fill-width.mjs.
import { cleanup, render } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { Blocks } from "./Blocks";
import { readBlocksNoted } from "./readBlocks";
import { withStyles } from "./testing";
import tokens from "../styles/tokens.css?raw";
import chartCss from "../blocks/chart/chart.css?raw";

let unstyle: () => void;
beforeAll(() => (unstyle = withStyles(tokens + chartCss)));
afterAll(() => unstyle());
afterEach(cleanup);

const board = () => {
  const noted = readBlocksNoted({ blocks: [{ type: "text", text: "Hi" }] });
  return <Blocks blocks={noted.blocks} />;
};
const cap = (el: Element) => getComputedStyle(el).maxWidth;

describe("board width lever", () => {
  it("chat default: no host mark, the board stops at the 1100px reading width", () => {
    const { container } = render(<div>{board()}</div>);
    expect(cap(container.querySelector(".hb-blocks")!)).toBe("1100px");
  });

  it("data-hb-fill on any ancestor lifts the cap, so the board fills its container", () => {
    const { container } = render(<div><div data-hb-fill="">{board()}</div></div>);
    expect(cap(container.querySelector(".hb-blocks")!)).toBe("none");
  });

  it("a nearer ancestor deep in the page still counts; a sibling mark does not", () => {
    const { container } = render(
      <div><div data-hb-fill=""><section><div>{board()}</div></section></div><div id="other">{board()}</div></div>);
    const boards = container.querySelectorAll(".hb-blocks");
    expect(cap(boards[0])).toBe("none");
    expect(cap(boards[1])).toBe("1100px");
  });

  it("the blocks keep their own caps inside a filled board (charts and forms stay 720px)", () => {
    const x = ["a", "b", "c"];
    const noted = readBlocksNoted({ blocks: [{ type: "chart", kind: "line", x, series: [{ data: [1, 2, 3] }] }] });
    const { container } = render(<div data-hb-fill=""><Blocks blocks={noted.blocks} /></div>);
    expect(cap(container.querySelector(".hb-blocks")!)).toBe("none");
    expect(cap(container.querySelector(".hb-chart")!)).toBe("720px");
  });
});
