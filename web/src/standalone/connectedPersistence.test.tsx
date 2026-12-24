import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  act,
  fireEvent,
  screen,
} from "@testing-library/react";
import type { Root } from "react-dom/client";
import { mountStandalonePage } from "./mount";
import type {
  BoardState,
  SaveResult,
} from "./stateSaveCoordinator";

const data = [
  {
    type: "checklist",
    items: ["Pack a coat", "Pack boots"],
  },
];

let mounted: Root | null = null;

const originalCapability =
  Object.getOwnPropertyDescriptor(window, "hermes");

function appendJson(id: string, value: unknown) {
  const element = document.createElement("script");

  element.id = id;
  element.type = "application/json";
  element.textContent = JSON.stringify(value);

  document.body.append(element);
}

function openBoard(
  snapshot: unknown,
  capability?: unknown,
) {
  document.body.replaceChildren();

  const root = document.createElement("div");
  root.id = "hb-standalone-root";
  document.body.append(root);

  appendJson("hb-standalone-data", data);

  if (snapshot !== undefined) {
    appendJson("hb-standalone-state", snapshot);
  }

  Object.defineProperty(window, "hermes", {
    configurable: true,
    writable: true,
    value: capability,
  });

  act(() => {
    mounted = mountStandalonePage(document);
  });

  expect(mounted).not.toBeNull();
}

function closeBoard() {
  act(() => {
    mounted?.unmount();
  });

  mounted = null;
}

afterEach(() => {
  closeBoard();

  document.body.replaceChildren();

  if (originalCapability) {
    Object.defineProperty(
      window,
      "hermes",
      originalCapability,
    );
  } else {
    Reflect.deleteProperty(window, "hermes");
  }
});

function metadata(state: unknown) {
  return {
    current: true,
    boardVersion: 1,
    state,
  };
}

function hostFixture() {
  const requests: {
    state: BoardState;
    resolve: (result: SaveResult) => void;
  }[] = [];

  const saveState = vi.fn(
    (state: BoardState) =>
      new Promise<SaveResult>((resolve) => {
        requests.push({ state, resolve });
      }),
  );

  return {
    requests,
    saveState,
    capability: { saveState },

    async finish(index: number, result: SaveResult) {
      await act(async () => {
        requests[index].resolve(result);

        for (let i = 0; i < 10; i++) {
          await Promise.resolve();
        }
      });
    },
  };
}

function coat() {
  return screen.getByRole("checkbox", {
    name: "Pack a coat",
  });
}

function boots() {
  return screen.getByRole("checkbox", {
    name: "Pack boots",
  });
}

function checked(element: HTMLElement) {
  return element.getAttribute("aria-checked");
}

function expectTicks(
  coatTicked: boolean,
  bootsTicked: boolean,
) {
  expect(checked(coat())).toBe(String(coatTicked));
  expect(checked(boots())).toBe(String(bootsTicked));
}

function expectSaveStatus(text: string) {
  expect(
    screen.queryByText(text, { exact: true }),
  ).not.toBeNull();
}

describe("connected standalone checklist persistence", () => {
  it("restores saved ticks without a write on mount", () => {
    const host = hostFixture();

    openBoard(
      metadata({ "0": [0] }),
      host.capability,
    );

    expectTicks(true, false);
    expect(host.saveState).not.toHaveBeenCalled();
  });

  it("allows local ticks when the snapshot is missing", () => {
    const host = hostFixture();

    openBoard(undefined, host.capability);

    expectTicks(false, false);

    fireEvent.click(coat());

    expectTicks(true, false);
    expect(host.saveState).not.toHaveBeenCalled();
  });

  it("rejects malformed snapshot state without writing defaults", () => {
    const host = hostFixture();

    openBoard(metadata([]), host.capability);

    fireEvent.click(coat());

    expectTicks(true, false);
    expect(host.saveState).not.toHaveBeenCalled();
  });

  it("restores valid ticks even without a save capability", () => {
    openBoard(metadata({ "0": [1] }));

    expectTicks(false, true);

    fireEvent.click(coat());

    expectTicks(true, true);
  });

  it("saves whole state and preserves unrelated historical keys", async () => {
    const host = hostFixture();

    const original = {
      "0": [],
      "k:legacy": { budget: 42 },
      future: "preserve",
    };

    openBoard(metadata(original), host.capability);

    fireEvent.click(coat());

    expectTicks(true, false);

    expect(host.saveState).toHaveBeenCalledTimes(1);

    expect(host.requests[0].state).toEqual({
      ...original,
      "0": [0],
    });

    expectSaveStatus("Board state: Saving…");

    await host.finish(0, "saved");

    expectSaveStatus("Board state: Saved");
  });

  it("serializes rapid changes and restores the final state on reopen", async () => {
    const host = hostFixture();

    openBoard(metadata({}), host.capability);

    fireEvent.click(coat());
    fireEvent.click(boots());
    fireEvent.click(coat());

    expectTicks(false, true);

    expect(host.saveState).toHaveBeenCalledTimes(1);
    expect(host.requests[0].state).toEqual({
      "0": [0],
    });

    await host.finish(0, "saved");

    expect(host.saveState).toHaveBeenCalledTimes(2);

    expect(host.requests[1].state).toEqual({
      "0": [1],
    });

    expectSaveStatus("Board state: Saving…");

    await host.finish(1, "saved");

    expectSaveStatus("Board state: Saved");

    const confirmed = host.requests[1].state;

    closeBoard();

    openBoard(
      metadata(confirmed),
      host.capability,
    );

    expectTicks(false, true);
    expect(host.saveState).toHaveBeenCalledTimes(2);
  });

  it("retains local ticks after a failed save without sending again", async () => {
    const host = hostFixture();

    openBoard(metadata({}), host.capability);

    fireEvent.click(coat());

    expect(host.saveState).toHaveBeenCalledTimes(1);

    await host.finish(0, "failed");

    expectSaveStatus("Board state: Not saved");
    expectTicks(true, false);

    fireEvent.click(boots());

    expectTicks(true, true);
    expect(host.saveState).toHaveBeenCalledTimes(1);
  });

  it("retains local ticks after an uncertain save", async () => {
    const host = hostFixture();

    openBoard(metadata({}), host.capability);

    fireEvent.click(coat());

    expect(host.saveState).toHaveBeenCalledTimes(1);

    await host.finish(0, "unknown");

    expectSaveStatus("Board state: Save unconfirmed");

    fireEvent.click(boots());

    expectTicks(true, true);
    expect(host.saveState).toHaveBeenCalledTimes(1);
  });

  it("revokes pending and queued saves on pagehide without reacquiring on pageshow", async () => {
    const host = hostFixture();

    openBoard(metadata({}), host.capability);

    fireEvent.click(coat());
    fireEvent.click(boots());

    expect(host.saveState).toHaveBeenCalledTimes(1);

    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });

    await host.finish(0, "saved");

    expect(host.saveState).toHaveBeenCalledTimes(1);

    act(() => {
      window.dispatchEvent(new Event("pageshow"));
    });

    fireEvent.click(coat());

    expectTicks(false, true);

    expect(host.saveState).toHaveBeenCalledTimes(1);
  });
});
