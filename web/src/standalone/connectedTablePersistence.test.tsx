import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen } from "@testing-library/react";
import type { Root } from "react-dom/client";
import { mountStandalonePage } from "./mount";
import type { HostSendResult } from "./actions";
import type {
  BoardState,
  SaveResult,
} from "./stateSaveCoordinator";

function tableFixture(first = "Alpha") {
  return {
    type: "table",
    caption: "Destinations",
    interactive: true,
    columns: [
      { id: "name", label: "Destination", kind: "text" },
      { id: "acres", label: "Acres", kind: "number" },
    ],
    rows: [
      { name: first, acres: 10 },
      { name: "Beta", acres: 8 },
      { name: "Gamma", acres: 12 },
    ],
  };
}

const data = [tableFixture()];

const tabbedData = [
  {
    type: "tabs",
    tabs: [
      {
        label: "Plan",
        children: [tableFixture()],
      },
      {
        label: "Other",
        children: [
          { type: "heading", text: "Other details" },
        ],
      },
    ],
  },
];

let mounted: Root | null = null;

const originalCapability =
  Object.getOwnPropertyDescriptor(window, "hermes");

function appendJson(id: string, value: unknown) {
  const script = document.createElement("script");

  script.id = id;
  script.type = "application/json";
  script.textContent = JSON.stringify(value);

  document.body.append(script);
}

function openBoard(
  state: BoardState,
  capability?: unknown,
  board: unknown = data,
) {
  document.body.replaceChildren();

  const root = document.createElement("div");
  root.id = "hb-standalone-root";
  document.body.append(root);

  appendJson("hb-standalone-data", board);

  appendJson("hb-standalone-state", {
    current: true,
    boardVersion: 1,
    state,
  });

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
  act(() => mounted?.unmount());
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

function hostFixture(saveResult: SaveResult = "saved") {
  const requests: {
    text: string;
    resolve: (result: HostSendResult) => void;
  }[] = [];

  const send = vi.fn((text: string) =>
    new Promise<HostSendResult>((resolve) => {
      requests.push({ text, resolve });
    }),
  );

  const draft = vi.fn(async () => "drafted" as const);

  const saveState = vi.fn(
    async (_state: BoardState): Promise<SaveResult> =>
      saveResult,
  );

  return {
    requests,
    send,
    draft,
    saveState,
    capability: { send, draft, saveState },

    async finish(index: number, result: HostSendResult) {
      await act(async () => {
        requests[index].resolve(result);

        for (let i = 0; i < 20; i++) {
          await Promise.resolve();
        }
      });
    },
  };
}

function tick(name: string) {
  return screen.getByRole("checkbox", {
    name: `Select row ${name}`,
  }) as HTMLInputElement;
}

function sendButton(count = 1) {
  return screen.getByRole("button", {
    name:
      `Send ${count} selected ` +
      `${count === 1 ? "row" : "rows"} to the chat`,
  }) as HTMLButtonElement;
}

function previouslySent(name: string) {
  return screen.queryByLabelText(
    `Previously sent row ${name}`,
  );
}

function selectTab(name: string) {
  fireEvent.click(screen.getByRole("tab", { name }));
}

function expectRecord(value: unknown, rows: number[]) {
  expect(value).toEqual(expect.objectContaining({
    kind: "sentRows",
    version: 1,
    table: expect.any(String),
    rows,
  }));

  expect(
    (value as { table: string }).table.length,
  ).toBeGreaterThan(0);
}

describe("connected standalone table persistence", () => {
  it("does not persist ticks or filters before submission", () => {
    const host = hostFixture();

    openBoard({}, host.capability);

    fireEvent.click(tick("Alpha"));

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Filter rows",
      }),
      { target: { value: "Beta" } },
    );

    expect(host.send).not.toHaveBeenCalled();
    expect(host.saveState).not.toHaveBeenCalled();

    closeBoard();

    openBoard({}, host.capability);

    expect(tick("Alpha").checked).toBe(false);
    expect(tick("Beta").checked).toBe(false);

    expect(host.saveState).not.toHaveBeenCalled();
  });

  it.each([
    "drafted",
    "blocked",
    "failed",
    "closed",
    "unknown",
  ] as const)(
    "does not persist rows for %s delivery",
    async (result) => {
      const host = hostFixture();

      openBoard({}, host.capability);

      fireEvent.click(tick("Alpha"));
      fireEvent.click(sendButton());

      expect(host.send).toHaveBeenCalledTimes(1);
      expect(host.saveState).not.toHaveBeenCalled();

      await host.finish(0, result);

      expect(host.saveState).not.toHaveBeenCalled();
    },
  );

  it("persists confirmed rows and restores them without arming a send", async () => {
    const host = hostFixture();

    const initial = {
      historical: { value: 42 },
    };

    openBoard(initial, host.capability);

    // Click in reverse order. The actual message and record
    // must nevertheless follow board order.
    fireEvent.click(tick("Gamma"));
    fireEvent.click(tick("Alpha"));
    fireEvent.click(sendButton(2));

    expect(host.send).toHaveBeenCalledTimes(1);

    expect(host.requests[0].text).toBe(
      "Destinations:\n" +
      "Destination | Acres\n" +
      "Alpha | 10\n" +
      "Gamma | 12",
    );

    expect(host.saveState).not.toHaveBeenCalled();

    await host.finish(0, "sent");

    expect(host.saveState).toHaveBeenCalledTimes(1);

    const saved = host.saveState.mock.calls[0][0];

    expect(saved.historical).toEqual(initial.historical);
    expectRecord(saved["0"], [0, 2]);

    expect(
      screen.queryByText("Board state: Saved"),
    ).not.toBeNull();

    closeBoard();

    // Restoration does not need chat or a writer.
    openBoard(saved);

    expect(previouslySent("Alpha")).not.toBeNull();
    expect(previouslySent("Gamma")).not.toBeNull();
    expect(previouslySent("Beta")).toBeNull();

    expect(tick("Alpha").checked).toBe(false);
    expect(tick("Beta").checked).toBe(false);
    expect(tick("Gamma").checked).toBe(false);

    const select = screen.getByRole("button", {
      name: "Select a row to send to the chat",
    }) as HTMLButtonElement;

    expect(select.disabled).toBe(true);

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.saveState).toHaveBeenCalledTimes(1);

    closeBoard();

    // Changed table content must not inherit old row indices.
    openBoard(saved, host.capability, [
      tableFixture("Replacement"),
    ]);

    expect(previouslySent("Replacement")).toBeNull();
    expect(previouslySent("Gamma")).toBeNull();
    expect(tick("Replacement").checked).toBe(false);

    expect(host.saveState).toHaveBeenCalledTimes(1);
  });

  it("persists the dispatched selection rather than later edits", async () => {
    const host = hostFixture();

    openBoard({}, host.capability);

    fireEvent.click(tick("Alpha"));
    fireEvent.click(sendButton());

    fireEvent.click(tick("Alpha"));
    fireEvent.click(tick("Beta"));

    expect(tick("Beta").checked).toBe(true);

    await host.finish(0, "sent");

    expect(host.saveState).toHaveBeenCalledTimes(1);

    expectRecord(
      host.saveState.mock.calls[0][0]["0"],
      [0],
    );

    expect(previouslySent("Alpha")).not.toBeNull();
    expect(previouslySent("Beta")).toBeNull();
    expect(tick("Beta").checked).toBe(true);
  });

  it("retains an earlier confirmed send despite an overlapping refused tap", async () => {
    const host = hostFixture();

    openBoard({}, host.capability);

    fireEvent.click(tick("Alpha"));
    fireEvent.click(sendButton());

    fireEvent.click(tick("Alpha"));
    fireEvent.click(tick("Beta"));
    fireEvent.click(sendButton());

    // The accepted document action coordinator refuses overlap.
    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.saveState).not.toHaveBeenCalled();

    await host.finish(0, "sent");

    expect(host.saveState).toHaveBeenCalledTimes(1);

    expectRecord(
      host.saveState.mock.calls[0][0]["0"],
      [0],
    );

    expect(previouslySent("Beta")).toBeNull();
  });

  it("persists a confirmed selection while its tab is hidden", async () => {
    const host = hostFixture();

    openBoard(
      { historical: 42 },
      host.capability,
      tabbedData,
    );

    fireEvent.click(tick("Alpha"));
    fireEvent.click(sendButton());

    selectTab("Other");

    expect(
      screen.queryByRole("checkbox", {
        name: "Select row Alpha",
      }),
    ).toBeNull();

    expect(host.saveState).not.toHaveBeenCalled();

    await host.finish(0, "sent");

    expect(host.saveState).toHaveBeenCalledTimes(1);

    const saved = host.saveState.mock.calls[0][0];

    expect(saved.historical).toBe(42);

    const records = Object.entries(saved)
      .filter(([key]) => key !== "historical");

    expect(records).toHaveLength(1);
    expectRecord(records[0][1], [0]);

    selectTab("Plan");

    expect(previouslySent("Alpha")).not.toBeNull();

    expect(host.saveState).toHaveBeenCalledTimes(1);
  });

  it("replaces the previous record only after another confirmed send", async () => {
    const host = hostFixture();

    openBoard({}, host.capability);

    fireEvent.click(tick("Alpha"));
    fireEvent.click(sendButton());

    await host.finish(0, "sent");

    expect(host.saveState).toHaveBeenCalledTimes(1);

    expectRecord(
      host.saveState.mock.calls[0][0]["0"],
      [0],
    );

    // Explicitly start a new selection; the implementation
    // may clear a submitted selection or retain it locally.
    if (tick("Alpha").checked) {
      fireEvent.click(tick("Alpha"));
    }

    fireEvent.click(tick("Beta"));
    fireEvent.click(sendButton());

    expect(host.send).toHaveBeenCalledTimes(2);

    await host.finish(1, "failed");

    expect(host.saveState).toHaveBeenCalledTimes(1);
    expect(previouslySent("Alpha")).not.toBeNull();

    fireEvent.click(sendButton());

    expect(host.send).toHaveBeenCalledTimes(3);

    await host.finish(2, "sent");

    expect(host.saveState).toHaveBeenCalledTimes(2);

    expectRecord(
      host.saveState.mock.calls[1][0]["0"],
      [1],
    );

    expect(previouslySent("Alpha")).toBeNull();
    expect(previouslySent("Beta")).not.toBeNull();
  });

  it("cannot persist a late acknowledgement after pagehide", async () => {
    const host = hostFixture();

    openBoard({}, host.capability, tabbedData);

    fireEvent.click(tick("Alpha"));
    fireEvent.click(sendButton());

    selectTab("Other");

    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });

    await host.finish(0, "sent");

    expect(host.saveState).not.toHaveBeenCalled();

    act(() => {
      window.dispatchEvent(new Event("pageshow"));
    });

    selectTab("Plan");

    expect(previouslySent("Alpha")).toBeNull();

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.saveState).not.toHaveBeenCalled();
  });
});
