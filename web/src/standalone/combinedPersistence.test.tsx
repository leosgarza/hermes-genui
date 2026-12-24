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

function checklistFixture(
  items = ["Pack a coat", "Pack boots"],
) {
  return {
    type: "checklist",
    items,
  };
}

function formFixture() {
  return {
    type: "form",
    id: "trip",
    title: "Trip details",
    fields: [
      {
        id: "destination",
        kind: "text",
        label: "Destination",
        required: true,
      },
    ],
  };
}

function tableFixture() {
  return {
    type: "table",
    caption: "Destinations",
    interactive: true,
    columns: [
      { id: "name", label: "Destination", kind: "text" },
      { id: "acres", label: "Acres", kind: "number" },
    ],
    rows: [
      { name: "Alpha", acres: 10 },
      { name: "Beta", acres: 8 },
      { name: "Gamma", acres: 12 },
    ],
  };
}

function hostFixture(initial: BoardState = {}) {
  const chatRequests: {
    text: string;
    resolve: (result: HostSendResult) => void;
  }[] = [];

  const stateRequests: {
    state: BoardState;
    resolve: (result: SaveResult) => void;
  }[] = [];

  const send = vi.fn((text: string) =>
    new Promise<HostSendResult>((resolve) => {
      chatRequests.push({ text, resolve });
    }),
  );

  const draft = vi.fn(async () => "drafted" as const);

  const saveState = vi.fn((state: BoardState) =>
    new Promise<SaveResult>((resolve) => {
      stateRequests.push({ state, resolve });
    }),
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
    coordinator,
    persistence,
    send,
    saveState,
    chatRequests,
    stateRequests,

    async finishChat(index: number, result: HostSendResult) {
      await act(async () => {
        chatRequests[index].resolve(result);

        for (let i = 0; i < 20; i++) {
          await Promise.resolve();
        }
      });
    },

    async finishSave(index: number, result: SaveResult) {
      await act(async () => {
        stateRequests[index].resolve(result);

        for (let i = 0; i < 20; i++) {
          await Promise.resolve();
        }
      });
    },
  };
}

function checklistItem(name: string) {
  return screen.getByRole("checkbox", { name });
}

function expectTick(name: string, checked: boolean) {
  expect(
    checklistItem(name).getAttribute("aria-checked"),
  ).toBe(String(checked));
}

function rowTick(name: string) {
  return screen.getByRole("checkbox", {
    name: `Select row ${name}`,
  }) as HTMLInputElement;
}

function destination() {
  return screen.getByRole("textbox", {
    name: "Destination",
  }) as HTMLInputElement;
}

function editDestination(value: string) {
  fireEvent.change(destination(), {
    target: { value },
  });
}

function sendForm() {
  fireEvent.click(screen.getByRole("button", {
    name: "Send",
  }));
}

function sendRows() {
  fireEvent.click(screen.getByRole("button", {
    name: "Send 1 selected row to the chat",
  }));
}

function selectTab(name: string) {
  fireEvent.click(screen.getByRole("tab", { name }));
}

describe("combined standalone persistence", () => {
  it("coalesces all durable consumers without writing transient edits", async () => {
    const data = [
      checklistFixture(),
      formFixture(),
      tableFixture(),
    ];

    const initial = {
      historical: {
        untouched: true,
        values: [1, 2, 3],
      },
    };

    const host = hostFixture(initial);

    const view = render(
      <StandaloneBoard
        data={data}
        coordinator={host.coordinator}
        persistence={host.persistence}
      />,
    );

    // These changes are transient.
    editDestination("Unsent draft");
    fireEvent.click(rowTick("Alpha"));

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Filter rows",
      }),
      { target: { value: "Alpha" } },
    );

    expect(host.send).not.toHaveBeenCalled();
    expect(host.saveState).not.toHaveBeenCalled();

    // The first durable edit starts a save.
    fireEvent.click(checklistItem("Pack a coat"));

    expect(host.stateRequests).toHaveLength(1);
    expect(host.stateRequests[0].state).toEqual({
      ...initial,
      "0": [0],
    });

    // Leave the first state save pending while confirming
    // delivery of the form and the selected table row.
    editDestination("Catskills");
    sendForm();

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.saveState).toHaveBeenCalledTimes(1);

    await host.finishChat(0, "sent");

    sendRows();

    expect(host.send).toHaveBeenCalledTimes(2);

    await host.finishChat(1, "sent");

    // A further checklist edit joins the same queued state.
    fireEvent.click(checklistItem("Pack boots"));

    expect(host.stateRequests).toHaveLength(1);

    expect(
      screen.queryByText("Board state: Saving…"),
    ).not.toBeNull();

    await host.finishSave(0, "saved");

    // All queued durable changes form one complete save.
    expect(host.stateRequests).toHaveLength(2);

    const saved = host.stateRequests[1].state;

    expect(saved).toEqual({
      ...initial,
      "0": [0, 1],
      "1": {
        sent: true,
        values: {
          destination: "Catskills",
        },
      },
      "2": {
        kind: "sentRows",
        version: 1,
        table: expect.stringMatching(
          /^sha256:[0-9a-f]{64}$/,
        ),
        rows: [0],
      },
    });

    expect(JSON.stringify(saved))
      .not.toContain("Unsent draft");

    expect(
      screen.queryByText("Board state: Saved"),
    ).toBeNull();

    await host.finishSave(1, "saved");

    expect(
      screen.queryByText("Board state: Saved"),
    ).not.toBeNull();

    expectTick("Pack a coat", true);
    expectTick("Pack boots", true);

    expect(destination().value).toBe("Catskills");

    expect(
      screen.queryByLabelText("Previously sent row Alpha"),
    ).not.toBeNull();

    view.unmount();

    // A fresh owner restores the confirmed records but
    // never sends or saves merely because it reopened.
    const reopened = hostFixture(saved);

    render(
      <StandaloneBoard
        data={data}
        coordinator={reopened.coordinator}
        persistence={reopened.persistence}
      />,
    );

    expectTick("Pack a coat", true);
    expectTick("Pack boots", true);

    expect(destination().value).toBe("Catskills");
    const restoredForm = destination().closest("form");

    expect(restoredForm).not.toBeNull();

    const formView = within(restoredForm!);

    expect(
      formView.getByRole("status").textContent?.trim(),
    ).toBe("✓ Sent");

    expect(
      (formView.getByRole("button", {
        name: "Send",
      }) as HTMLButtonElement).disabled,
    ).toBe(true);

    expect(
      screen.queryByLabelText("Previously sent row Alpha"),
    ).not.toBeNull();

    expect(rowTick("Alpha").checked).toBe(false);

    expect(
      (screen.getByRole("searchbox", {
        name: "Filter rows",
      }) as HTMLInputElement).value,
    ).toBe("");

    expect(reopened.send).not.toHaveBeenCalled();
    expect(reopened.saveState).not.toHaveBeenCalled();
  });

  it("does not hydrate a replacement board from a reused coordinator", () => {
    const host = hostFixture({
      "0": [0],
      historical: "original owner",
    });

    const oldData = [
      checklistFixture(["Original item", "Original second"]),
    ];

    const newData = [
      checklistFixture(["Replacement item", "Replacement second"]),
    ];

    const view = render(
      <StandaloneBoard
        data={oldData}
        coordinator={host.coordinator}
        persistence={host.persistence}
      />,
    );

    expectTick("Original item", true);

    view.rerender(
      <StandaloneBoard
        data={newData}
        coordinator={host.coordinator}
        persistence={host.persistence}
      />,
    );

    // The new owner's positional key must not inherit
    // the old owner's saved answer.
    expectTick("Replacement item", false);

    fireEvent.click(checklistItem("Replacement second"));

    expectTick("Replacement second", true);
    expect(host.saveState).not.toHaveBeenCalled();
  });

  it("does not dispatch replacement-board edits through a reused coordinator", () => {
    const host = hostFixture();

    const view = render(
      <StandaloneBoard
        data={[checklistFixture(["Original item"])]}
        coordinator={host.coordinator}
        persistence={host.persistence}
      />,
    );

    view.rerender(
      <StandaloneBoard
        data={[checklistFixture(["Replacement item"])]}
        coordinator={host.coordinator}
        persistence={host.persistence}
      />,
    );

    fireEvent.click(checklistItem("Replacement item"));

    expectTick("Replacement item", true);

    expect(host.saveState).not.toHaveBeenCalled();
  });

  it("abandons old queued writes when a persistence owner is replaced", async () => {
    const host = hostFixture();

    const view = render(
      <StandaloneBoard
        data={[
          checklistFixture(["Original item", "Original second"]),
        ]}
        coordinator={host.coordinator}
        persistence={host.persistence}
      />,
    );

    fireEvent.click(checklistItem("Original item"));
    fireEvent.click(checklistItem("Original second"));

    expect(host.stateRequests).toHaveLength(1);

    expect(host.stateRequests[0].state).toEqual({
      "0": [0],
    });

    view.rerender(
      <StandaloneBoard
        data={[
          checklistFixture(["Replacement item"]),
        ]}
        coordinator={host.coordinator}
        persistence={host.persistence}
      />,
    );

    // The first call may already have reached the host.
    // Its acknowledgement must not dispatch the old queue.
    await host.finishSave(0, "saved");

    expect(host.stateRequests).toHaveLength(1);
    expectTick("Replacement item", false);
  });

  it("retains previously loaded snapshot answers in an unvisited panel after write revocation", async () => {
    const data = [
      {
        type: "tabs",
        tabs: [
          {
            label: "First",
            children: [
              { type: "heading", text: "First panel" },
            ],
          },
          {
            label: "Second",
            children: [
              checklistFixture(),
            ],
          },
        ],
      },
    ];

    // Obtain a valid nested saved-state key through the
    // existing reader and renderer, rather than guessing it.
    const original = hostFixture();

    const firstView = render(
      <StandaloneBoard
        data={data}
        coordinator={original.coordinator}
        persistence={original.persistence}
      />,
    );

    selectTab("Second");
    fireEvent.click(checklistItem("Pack a coat"));

    expect(original.stateRequests).toHaveLength(1);

    await original.finishSave(0, "saved");

    const saved = original.stateRequests[0].state;

    expect(Object.values(saved)).toEqual([[0]]);

    firstView.unmount();

    const reopened = hostFixture(saved);

    render(
      <StandaloneBoard
        data={data}
        coordinator={reopened.coordinator}
        persistence={reopened.persistence}
      />,
    );

    expect(
      screen.queryByRole("checkbox", {
        name: "Pack a coat",
      }),
    ).toBeNull();

    // Mirror the coordinator revocation performed by
    // mountStandalonePage on pagehide.
    act(() => {
      reopened.persistence.dispose();
      reopened.coordinator.dispose();
    });

    selectTab("Second");

    // The answers were already delivered in this document's
    // snapshot. Revoking writes should not erase them.
    expectTick("Pack a coat", true);
    expectTick("Pack boots", false);

    fireEvent.click(checklistItem("Pack boots"));

    expectTick("Pack boots", true);
    expect(reopened.saveState).not.toHaveBeenCalled();
  });
});
