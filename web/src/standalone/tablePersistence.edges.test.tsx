import { afterEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

import { StandaloneBoard } from "./StandaloneBoard";
import { createActionCoordinator } from "./actionCoordinator";
import { StateSaveCoordinator } from "./stateSaveCoordinator";
import type { HostSendResult } from "./actions";
import type {
  BoardState,
  SaveResult,
} from "./stateSaveCoordinator";

const disposers: (() => void)[] = [];

afterEach(() => {
  cleanup();

  for (const dispose of disposers.splice(0)) {
    dispose();
  }
});

function tableFixture(
  rows = [
    { name: "Alpha", acres: 10 },
    { name: "Beta", acres: 8 },
    { name: "Gamma", acres: 12 },
  ],
) {
  return {
    type: "table",
    caption: "Destinations",
    interactive: true,
    columns: [
      { id: "name", label: "Destination", kind: "text" },
      { id: "acres", label: "Acres", kind: "number" },
    ],
    rows,
  };
}

function hostFixture(
  initial: BoardState = {},
  saveResult: SaveResult = "saved",
) {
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

  const coordinator = createActionCoordinator({
    send,
    draft,
  });

  const persistence = new StateSaveCoordinator(
    initial,
    saveState,
  );

  disposers.push(() => {
    coordinator.dispose();
    persistence.dispose();
  });

  return {
    send,
    draft,
    saveState,
    requests,
    coordinator,
    persistence,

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

function restore(data: unknown, state: BoardState) {
  const persistence = new StateSaveCoordinator(state);

  disposers.push(() => persistence.dispose());

  return render(
    <StandaloneBoard
      data={data}
      persistence={persistence}
    />,
  );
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
  fireEvent.click(
    screen.getByRole("tab", { name }),
  );
}

function filter(value: string) {
  fireEvent.change(
    screen.getByRole("searchbox", {
      name: "Filter rows",
    }),
    { target: { value } },
  );
}

function expectRows(value: unknown, rows: number[]) {
  expect(value).toEqual(
    expect.objectContaining({
      kind: "sentRows",
      version: 1,
      table: expect.stringMatching(
        /^sha256:[0-9a-f]{64}$/,
      ),
      rows,
    }),
  );
}

describe("standalone table persistence edge cases", () => {
  it("records and restores every identical selected row", async () => {
    const data = [
      tableFixture([
        { name: "Alpha", acres: 10 },
        { name: "Beta", acres: 8 },
        { name: "Alpha", acres: 10 },
      ]),
    ];

    const host = hostFixture();

    const view = render(
      <StandaloneBoard
        data={data}
        coordinator={host.coordinator}
        persistence={host.persistence}
      />,
    );

    const identical = screen.getAllByRole("checkbox", {
      name: "Select row Alpha",
    }) as HTMLInputElement[];

    expect(identical).toHaveLength(2);

    fireEvent.click(identical[0]);

    expect(identical.every((box) => box.checked))
      .toBe(true);

    fireEvent.click(sendButton(2));

    expect(host.send).toHaveBeenCalledTimes(1);

    expect(host.requests[0].text).toBe(
      "Destinations:\n" +
      "Destination | Acres\n" +
      "Alpha | 10\n" +
      "Alpha | 10",
    );

    await host.finish(0, "sent");

    expect(host.saveState).toHaveBeenCalledTimes(1);

    const saved = host.saveState.mock.calls[0][0];

    expectRows(saved["0"], [0, 2]);

    expect(
      screen.getAllByLabelText(
        "Previously sent row Alpha",
      ),
    ).toHaveLength(2);

    expect(previouslySent("Beta")).toBeNull();

    view.unmount();

    restore(data, saved);

    expect(
      screen.getAllByLabelText(
        "Previously sent row Alpha",
      ),
    ).toHaveLength(2);

    const restored = screen.getAllByRole("checkbox", {
      name: "Select row Alpha",
    }) as HTMLInputElement[];

    expect(restored.every((box) => !box.checked))
      .toBe(true);

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.saveState).toHaveBeenCalledTimes(1);
  });

  it("uses original row positions across filters and pages", async () => {
    const data = [
      tableFixture(
        Array.from({ length: 12 }, (_, index) => ({
          name: `Place ${String(index).padStart(2, "0")}`,
          acres: index + 1,
        })),
      ),
    ];

    const host = hostFixture();

    const view = render(
      <StandaloneBoard
        data={data}
        coordinator={host.coordinator}
        persistence={host.persistence}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Next page",
      }),
    );

    fireEvent.click(tick("Place 11"));

    filter("Place 03");

    fireEvent.click(tick("Place 03"));

    expect(host.saveState).not.toHaveBeenCalled();

    fireEvent.click(sendButton(2));

    expect(host.requests[0].text).toBe(
      "Destinations:\n" +
      "Destination | Acres\n" +
      "Place 03 | 4\n" +
      "Place 11 | 12",
    );

    await host.finish(0, "sent");

    expect(host.saveState).toHaveBeenCalledTimes(1);

    const saved = host.saveState.mock.calls[0][0];

    expectRows(saved["0"], [3, 11]);

    view.unmount();

    restore(data, saved);

    expect(previouslySent("Place 03")).not.toBeNull();

    expect(tick("Place 03").checked).toBe(false);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Next page",
      }),
    );

    expect(previouslySent("Place 11")).not.toBeNull();

    expect(tick("Place 11").checked).toBe(false);

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.saveState).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["failed", "Board state: Not saved"],
    ["unknown", "Board state: Save unconfirmed"],
  ] as const)(
    "retains confirmed rows after a %s persistence outcome",
    async (outcome, status) => {
      const host = hostFixture({}, outcome);

      const data = [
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

      render(
        <StandaloneBoard
          data={data}
          coordinator={host.coordinator}
          persistence={host.persistence}
        />,
      );

      fireEvent.click(tick("Alpha"));
      fireEvent.click(sendButton());

      await host.finish(0, "sent");

      expect(host.saveState).toHaveBeenCalledTimes(1);

      expect(previouslySent("Alpha")).not.toBeNull();
      expect(screen.queryByText(status)).not.toBeNull();

      expect(
        screen.queryByText("Board state: Saved"),
      ).toBeNull();

      selectTab("Other");
      selectTab("Plan");

      // Local confirmation must survive a remount even
      // though the save did not succeed.
      expect(previouslySent("Alpha")).not.toBeNull();
      expect(tick("Alpha").checked).toBe(false);

      expect(host.saveState).toHaveBeenCalledTimes(1);

      fireEvent.click(tick("Beta"));
      fireEvent.click(sendButton());

      await host.finish(1, "sent");

      // Chat delivery and persistence are independent.
      expect(host.send).toHaveBeenCalledTimes(2);

      expect(previouslySent("Alpha")).toBeNull();
      expect(previouslySent("Beta")).not.toBeNull();

      // The suspended writer must not silently resume.
      expect(host.saveState).toHaveBeenCalledTimes(1);
      expect(screen.queryByText(status)).not.toBeNull();
    },
  );

  it("keeps identical tables in separate tabs independently persisted", async () => {
    const data = [
      {
        type: "tabs",
        tabs: [
          {
            label: "First",
            children: [tableFixture()],
          },
          {
            label: "Second",
            children: [tableFixture()],
          },
        ],
      },
    ];

    const host = hostFixture({
      historical: 42,
    });

    const view = render(
      <StandaloneBoard
        data={data}
        coordinator={host.coordinator}
        persistence={host.persistence}
      />,
    );

    fireEvent.click(tick("Alpha"));
    fireEvent.click(sendButton());

    await host.finish(0, "sent");

    expect(host.saveState).toHaveBeenCalledTimes(1);

    const first = host.saveState.mock.calls[0][0];

    const firstKeys = Object.keys(first)
      .filter((key) => key !== "historical");

    expect(firstKeys).toHaveLength(1);

    const firstKey = firstKeys[0];

    expectRows(first[firstKey], [0]);

    selectTab("Second");

    expect(previouslySent("Alpha")).toBeNull();

    fireEvent.click(tick("Beta"));
    fireEvent.click(sendButton());

    await host.finish(1, "sent");

    expect(host.saveState).toHaveBeenCalledTimes(2);

    const saved = host.saveState.mock.calls[1][0];

    expect(saved.historical).toBe(42);

    const secondKeys = Object.keys(saved)
      .filter((key) =>
        key !== "historical" &&
        key !== firstKey,
      );

    expect(secondKeys).toHaveLength(1);

    const secondKey = secondKeys[0];

    expectRows(saved[firstKey], [0]);
    expectRows(saved[secondKey], [1]);

    expect(
      (saved[firstKey] as { table: string }).table,
    ).toBe(
      (saved[secondKey] as { table: string }).table,
    );

    view.unmount();

    restore(data, saved);

    expect(previouslySent("Alpha")).not.toBeNull();
    expect(previouslySent("Beta")).toBeNull();

    selectTab("Second");

    expect(previouslySent("Alpha")).toBeNull();
    expect(previouslySent("Beta")).not.toBeNull();

    expect(tick("Beta").checked).toBe(false);

    expect(host.saveState).toHaveBeenCalledTimes(2);
  });

  it("ignores an expired acknowledgement after complete board-owner replacement", async () => {
    const oldHost = hostFixture();
    const newHost = hostFixture();

    const oldData = [tableFixture()];
    const newData = [tableFixture()];

    const view = render(
      <StandaloneBoard
        data={oldData}
        coordinator={oldHost.coordinator}
        persistence={oldHost.persistence}
      />,
    );

    fireEvent.click(tick("Alpha"));
    fireEvent.click(sendButton());

    expect(oldHost.send).toHaveBeenCalledTimes(1);
    expect(oldHost.saveState).not.toHaveBeenCalled();

    view.rerender(
      <StandaloneBoard
        data={newData}
        coordinator={newHost.coordinator}
        persistence={newHost.persistence}
      />,
    );

    expect(tick("Alpha").checked).toBe(false);

    fireEvent.click(tick("Gamma"));
    fireEvent.click(sendButton());

    expect(newHost.send).toHaveBeenCalledTimes(1);

    await oldHost.finish(0, "sent");

    expect(oldHost.saveState).not.toHaveBeenCalled();
    expect(newHost.saveState).not.toHaveBeenCalled();

    expect(previouslySent("Alpha")).toBeNull();
    expect(previouslySent("Gamma")).toBeNull();

    await newHost.finish(0, "sent");

    expect(oldHost.saveState).not.toHaveBeenCalled();

    expect(newHost.saveState).toHaveBeenCalledTimes(1);

    expectRows(
      newHost.saveState.mock.calls[0][0]["0"],
      [2],
    );

    expect(previouslySent("Alpha")).toBeNull();
    expect(previouslySent("Gamma")).not.toBeNull();
  });
});
