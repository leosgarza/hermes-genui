// While a reply streams, Hermes can remount a directive on every token (the model keeps writing on the very next
// line, so the paragraph never settles). The streaming fetch therefore waits a short beat and is cancelled on
// unmount: a tag remounted on every token asks the server ONCE, after it settles. A finished reply asks at once.
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BlockTag } from "./BlockTag";

const ID = "7f3a09bc";
const SETTLE_MS = 300;
const board = { blocks: [{ type: "text", text: "SETTLED BOARD" }] };

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const tick = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

describe("BlockTag streaming fetch settles first", () => {
  it("a tag remounted on every token asks the server once, after it settles", async () => {
    const load = vi.fn(async () => board);
    for (let i = 0; i < 6; i++) {
      const view = render(<BlockTag id={ID} streaming={true} load={load} />);
      await tick(50);  // the next token lands well inside the beat
      if (i < 5) view.unmount();
    }
    expect(load).not.toHaveBeenCalled();
    await tick(SETTLE_MS);
    expect(load).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledWith(ID);
  });

  it("asks nothing when the tag goes away before the beat is over", async () => {
    const load = vi.fn(async () => board);
    const view = render(<BlockTag id={ID} streaming={true} load={load} />);
    await tick(SETTLE_MS - 50);
    view.unmount();
    await tick(SETTLE_MS * 3);
    expect(load).not.toHaveBeenCalled();
  });

  it("draws the board once the beat has passed", async () => {
    const load = vi.fn(async () => board);
    const view = render(<BlockTag id={ID} streaming={true} load={load} />);
    await tick(SETTLE_MS + 10);
    expect(view.container.textContent).toContain("SETTLED BOARD");
  });

  it("a finished reply (or a reopened chat) asks at once, with no beat", async () => {
    const load = vi.fn(async () => board);
    render(<BlockTag id={ID} streaming={false} load={load} />);
    await tick(0);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("the reply finishing during the beat does not ask a second time", async () => {
    const load = vi.fn(async () => board);
    const view = render(<BlockTag id={ID} streaming={true} load={load} />);
    await tick(100);
    view.rerender(<BlockTag id={ID} streaming={false} load={load} />);
    await tick(SETTLE_MS * 2);
    expect(load).toHaveBeenCalledTimes(1);
  });
});
