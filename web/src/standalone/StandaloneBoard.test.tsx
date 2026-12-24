import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import catalog from "../../../core/catalog.json";
import { BlockActions } from "../host/actions";
import { StandaloneBoard } from "./StandaloneBoard";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const example = (kind: string) =>
  catalog.blocks.find((block) => block.kind === kind)!.example;

describe("StandaloneBoard", () => {
  it("draws existing blocks through the shared renderer", () => {
    const { container } = render(
      <StandaloneBoard data={[
        { type: "text", text: "Standalone **fixture**" },
        example("timeline"),
      ]} />,
    );

    expect(screen.getByText("fixture").tagName).toBe("STRONG");
    expect(screen.getByText("Fushimi Inari")).toBeTruthy();
    expect(container.querySelector(".hb-blocks")).not.toBeNull();
  });

  it("preserves board-wide placement and text alignment", () => {
    const { container } = render(
      <StandaloneBoard data={{
        align: "center",
        text_align: "right",
        blocks: [{ type: "text", text: "Aligned text" }],
      }} />,
    );

    expect(
      container.querySelector(".hb-place-center.hb-ta-right")
        ?.textContent,
    ).toContain("Aligned text");
  });

  it("keeps nested layout controls interactive", () => {
    render(<StandaloneBoard data={[example("section")]} />);

    expect(screen.queryByText(/Fly to Coimbatore/)).toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: /Getting there/ }),
    );

    expect(screen.getByText(/Fly to Coimbatore/)).toBeTruthy();
  });

  it("draws the existing widget catalog example", () => {
    const { container } = render(
      <StandaloneBoard data={[example("widget")]} />,
    );

    expect(container.querySelector(".hb-widget")).not.toBeNull();
    expect(container.querySelector(".hb-block-failed")).toBeNull();
  });

  it("keeps valid content beside an unknown block", () => {
    render(
      <StandaloneBoard data={[
        { type: "unknown-example" },
        { type: "text", text: "Still visible" },
      ]} />,
    );

    expect(screen.getByText("Still visible")).toBeTruthy();
  });

  it("reports a board with nothing drawable", () => {
    render(<StandaloneBoard data={null} />);

    expect(screen.getByRole("note").textContent)
      .toBe("This board couldn't be drawn.");
  });

  it("keeps checklist edits local to this opening", () => {
    const data = [example("checklist")];
    const first = render(<StandaloneBoard data={data} />);

    const tick = screen.getAllByRole("checkbox")[0];
    const initial = tick.getAttribute("aria-checked");

    fireEvent.click(tick);

    expect(tick.getAttribute("aria-checked")).not.toBe(initial);

    first.unmount();

    render(<StandaloneBoard data={data} />);

    expect(
      screen.getAllByRole("checkbox")[0]
        .getAttribute("aria-checked"),
    ).toBe(initial);
  });

  it("does not inherit an enclosing host's privileged actions", () => {
    const send = vi.fn(async () => "sent" as const);
    const fill = vi.fn();
    const rest = vi.fn(async () => ({}));

    render(
      <BlockActions.Provider value={{
        send,
        fill,
        rest,
        blockId: "7f3a09bc",
        sessionScope: "native-session",
      }}>
        <StandaloneBoard data={{
          blocks: [example("checklist")],
          follow_ups: [{
            label: "Continue",
            run: "Continue planning",
          }],
        }} />
      </BlockActions.Provider>,
    );

    fireEvent.click(screen.getAllByRole("checkbox")[0]);
    const follow = screen.getByRole("button", { name: "Continue" }) as HTMLButtonElement;
    expect(follow.disabled).toBe(true);
    fireEvent.click(follow);

    expect(screen.getByText("No chat here.")).toBeTruthy();
    expect(send).not.toHaveBeenCalled();
    expect(fill).not.toHaveBeenCalled();
    expect(rest).not.toHaveBeenCalled();
  });
});
