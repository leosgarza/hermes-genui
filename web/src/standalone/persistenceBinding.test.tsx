import { StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";

import { StandaloneBoard } from "./StandaloneBoard";
import {
  StateSaveCoordinator,
  type BoardState,
  type SaveResult,
} from "./stateSaveCoordinator";

afterEach(cleanup);

function fixture(label: string) {
  return [
    {
      type: "checklist",
      items: [label, "Second item"],
    },
  ];
}

function expectTick(
  container: HTMLElement,
  name: string,
  value: boolean,
) {
  expect(
    within(container)
      .getByRole("checkbox", { name })
      .getAttribute("aria-checked"),
  ).toBe(String(value));
}

describe("exclusive standalone persistence binding", () => {
  it("survives StrictMode effect replay without losing hydration or write authority", async () => {
    const saveState = vi.fn(
      async (_state: BoardState): Promise<SaveResult> =>
        "saved",
    );

    const store = new StateSaveCoordinator(
      { "0": [0] },
      saveState,
    );

    const data = fixture("Original item");

    const view = render(
      <StrictMode>
        <StandaloneBoard
          data={data}
          persistence={store}
        />
      </StrictMode>,
    );

    expectTick(view.container, "Original item", true);

    expect(saveState).not.toHaveBeenCalled();

    // Allow any development-mode release microtask to run.
    await act(async () => {
      await Promise.resolve();
    });

    expect(store.getStatus()).toBe("idle");

    await act(async () => {
      fireEvent.click(screen.getByRole("checkbox", {
        name: "Second item",
      }));
    });

    expect(saveState.mock.calls).toEqual([
      [{ "0": [0, 1] }],
    ]);

    expect(
      screen.queryByText("Board state: Saved"),
    ).not.toBeNull();

    view.unmount();

    await Promise.resolve();

    expect(store.getStatus()).toBe("unavailable");
  });

  it("refuses a concurrent second renderer using an already claimed coordinator", async () => {
    const saveState = vi.fn(
      async (_state: BoardState): Promise<SaveResult> =>
        "saved",
    );

    const store = new StateSaveCoordinator(
      { "0": [0] },
      saveState,
    );

    const first = render(
      <StandaloneBoard
        data={fixture("First owner")}
        persistence={store}
      />,
    );

    const second = render(
      <StandaloneBoard
        data={fixture("Second owner")}
        persistence={store}
      />,
    );

    expectTick(first.container, "First owner", true);
    expectTick(second.container, "Second owner", false);

    fireEvent.click(
      within(second.container).getByRole("checkbox", {
        name: "Second owner",
      }),
    );

    expectTick(second.container, "Second owner", true);

    expect(saveState).not.toHaveBeenCalled();

    // Removing a refused owner cannot revoke the real owner.
    second.unmount();

    await act(async () => {
      fireEvent.click(
        within(first.container).getByRole("checkbox", {
          name: "Second item",
        }),
      );
    });

    expect(saveState.mock.calls).toEqual([
      [{ "0": [0, 1] }],
    ]);

    first.unmount();

    await Promise.resolve();

    expect(store.getStatus()).toBe("unavailable");
  });

  it("suspends queued dispatch immediately and rejects reuse after owner exit", async () => {
    let finish!: (result: SaveResult) => void;

    const saveState = vi.fn(
      (_state: BoardState) =>
        new Promise<SaveResult>((resolve) => {
          finish = resolve;
        }),
    );

    const store = new StateSaveCoordinator({}, saveState);

    const firstOwner = {};
    const replacementOwner = {};

    expect(store.claimOwner(firstOwner)).not.toBeNull();

    expect(store.edit("0", [0])).toBe(true);
    expect(store.edit("0", [0, 1])).toBe(true);

    expect(saveState).toHaveBeenCalledTimes(1);

    // Queue the original acknowledgement before the release
    // microtask, so the immediate suspension must protect it.
    finish("saved");

    store.releaseOwner(firstOwner);

    expect(store.edit("1", [0])).toBe(false);

    expect(store.claimOwner(replacementOwner)).toBeNull();

    for (let i = 0; i < 10; i++) {
      await Promise.resolve();
    }

    expect(saveState).toHaveBeenCalledTimes(1);
    expect(store.getStatus()).toBe("unavailable");

    expect(store.claimOwner(firstOwner)).toBeNull();
    expect(store.claimOwner(replacementOwner)).toBeNull();
  });

  it("retains defensive initial reads independently of explicit write revocation", async () => {
    const saveState = vi.fn(
      async (_state: BoardState): Promise<SaveResult> =>
        "saved",
    );

    const initial = {
      "0": [0],
      historical: { values: [1, 2, 3] },
    };

    const store = new StateSaveCoordinator(
      initial,
      saveState,
    );

    const owner = {};
    const read = store.claimOwner(owner);

    expect(read).not.toBeNull();

    initial["0"].push(1);

    const copy = read!("0") as number[];

    copy.push(2);

    expect(read!("0")).toEqual([0]);

    expect(store.edit("0", [1])).toBe(true);

    for (let i = 0; i < 10; i++) {
      await Promise.resolve();
    }

    expect(store.read("0")).toEqual([1]);

    // The immutable hydration baseline is separate from
    // the coordinator's latest desired remote state.
    expect(read!("0")).toEqual([0]);

    store.dispose();

    expect(store.read("0")).toBeUndefined();
    expect(store.edit("0", [])).toBe(false);

    expect(read!("0")).toEqual([0]);

    expect(read!("historical")).toEqual({
      values: [1, 2, 3],
    });

    expect(read!("constructor")).toBeUndefined();

    expect(store.claimOwner({})).toBeNull();

    expect(saveState).toHaveBeenCalledTimes(1);
  });
});
