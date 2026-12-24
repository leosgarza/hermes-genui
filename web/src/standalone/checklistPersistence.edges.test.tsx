import { afterEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { StandaloneBoard } from "./StandaloneBoard";
import {
  StateSaveCoordinator,
  type BoardState,
  type SaveResult,
} from "./stateSaveCoordinator";

afterEach(cleanup);

const data = [
  {
    type: "checklist",
    items: ["Pack a coat", "Pack boots"],
  },
];

describe("standalone checklist persistence edge cases", () => {
  it("provides defensive state reads without granting writes", () => {
    const initial = { "0": [0] };
    const store = new StateSaveCoordinator(initial);

    initial["0"].push(1);

    const answer = store.read("0") as number[];

    expect(answer).toEqual([0]);

    answer.push(1);

    expect(store.read("0")).toEqual([0]);
    expect(store.read("missing")).toBeUndefined();
    expect(store.read("constructor")).toBeUndefined();
    expect(store.edit("0", [1])).toBe(false);

    store.dispose();

    expect(store.read("0")).toBeUndefined();
  });

  it("does not label a rejected edit as saved after an earlier success", async () => {
    const saveState = vi.fn(
      async (_state: BoardState): Promise<SaveResult> =>
        "saved",
    );

    // A single tick fits exactly at the estimated stored-state
    // limit. Adding the second tick exceeds that limit.
    const base = { "0": [0], future: "" };

    const bytes = JSON.stringify(base).length + 3;

    const initial = {
      "0": [],
      future: "a".repeat(20 * 1024 - bytes),
    };

    const store = new StateSaveCoordinator(
      initial,
      saveState,
    );

    render(
      <StandaloneBoard
        data={data}
        persistence={store}
      />,
    );

    const coat = screen.getByRole("checkbox", {
      name: "Pack a coat",
    });

    const boots = screen.getByRole("checkbox", {
      name: "Pack boots",
    });

    await act(async () => {
      fireEvent.click(coat);
    });

    expect(saveState).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByText("Board state: Saved"),
    ).not.toBeNull();

    fireEvent.click(boots);

    expect(boots.getAttribute("aria-checked")).toBe("true");
    expect(saveState).toHaveBeenCalledTimes(1);

    expect(
      screen.queryByText("Board state: Saved"),
    ).toBeNull();

    expect(
      screen.queryByText("Board state: Not saved"),
    ).not.toBeNull();

    // Returning the same key to an acceptable value
    // allows the rejected-edit marker to clear.
    await act(async () => {
      fireEvent.click(boots);
    });

    expect(saveState).toHaveBeenCalledTimes(2);
    expect(boots.getAttribute("aria-checked")).toBe("false");

    expect(
      screen.queryByText("Board state: Saved"),
    ).not.toBeNull();

    expect(
      screen.queryByText("Board state: Not saved"),
    ).toBeNull();

    act(() => store.dispose());
  });
});
