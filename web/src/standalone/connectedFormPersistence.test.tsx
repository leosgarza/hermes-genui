import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen } from "@testing-library/react";
import type { Root } from "react-dom/client";
import { mountStandalonePage } from "./mount";
import type { HostSendResult } from "./actions";
import type {
  BoardState,
  SaveResult,
} from "./stateSaveCoordinator";

const form = {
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

const data = [form];

const tabbedData = [
  {
    type: "tabs",
    tabs: [
      {
        label: "Plan",
        children: [form],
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
  let resolveSend!: (result: HostSendResult) => void;

  const response = new Promise<HostSendResult>((resolve) => {
    resolveSend = resolve;
  });

  const send = vi.fn((_text: string) => response);
  const draft = vi.fn(async () => "drafted" as const);

  const saveState = vi.fn(
    async (_state: BoardState): Promise<SaveResult> =>
      saveResult,
  );

  return {
    send,
    draft,
    saveState,
    capability: { send, draft, saveState },

    async finish(result: HostSendResult) {
      await act(async () => {
        resolveSend(result);
        await response;

        for (let i = 0; i < 20; i++) {
          await Promise.resolve();
        }
      });
    },
  };
}

function destination() {
  return screen.getByRole("textbox", {
    name: "Destination",
  }) as HTMLInputElement;
}

function sendButton() {
  return screen.getByRole("button", {
    name: "Send",
  }) as HTMLButtonElement;
}

function edit(value: string) {
  fireEvent.change(destination(), {
    target: { value },
  });
}

function submit(value = "Catskills") {
  edit(value);

  expect(sendButton().disabled).toBe(false);

  fireEvent.click(sendButton());

  expect(sendButton().disabled).toBe(true);
}

function expectSent(value: string) {
  expect(destination().value).toBe(value);
  expect(screen.queryByText("✓ Sent")).not.toBeNull();
  expect(sendButton().disabled).toBe(true);
}

function sentRecord(value: string) {
  return {
    sent: true,
    values: { destination: value },
  };
}

function selectTab(name: string) {
  fireEvent.click(screen.getByRole("tab", { name }));
}

describe("connected standalone form persistence", () => {
  it("restores a sent record without requiring host capabilities", () => {
    openBoard({
      "0": sentRecord("Catskills"),
    });

    expectSent("Catskills");
  });

  it("restores a legacy sent record without dispatching anything", () => {
    const host = hostFixture();

    openBoard(
      { "0": { sent: true } },
      host.capability,
    );

    expectSent("");

    fireEvent.click(sendButton());

    expect(host.send).not.toHaveBeenCalled();
    expect(host.draft).not.toHaveBeenCalled();
    expect(host.saveState).not.toHaveBeenCalled();
  });

  it("never persists an unsent draft and resets it on reopen", () => {
    const host = hostFixture();

    openBoard({}, host.capability, tabbedData);

    edit("Catskills");

    selectTab("Other");
    selectTab("Plan");

    expect(destination().value).toBe("Catskills");
    expect(host.saveState).not.toHaveBeenCalled();

    closeBoard();

    openBoard({}, host.capability, tabbedData);

    expect(destination().value).toBe("");
    expect(host.send).not.toHaveBeenCalled();
    expect(host.saveState).not.toHaveBeenCalled();
  });

  it("saves the exact submitted answers only after confirmed delivery", async () => {
    const host = hostFixture();

    const original = {
      historical: { value: 42 },
    };

    openBoard(original, host.capability);

    edit("Catskills");

    expect(host.saveState).not.toHaveBeenCalled();

    fireEvent.click(sendButton());

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.saveState).not.toHaveBeenCalled();
    expect(screen.queryByText("✓ Sent")).toBeNull();

    fireEvent.click(sendButton());

    expect(host.send).toHaveBeenCalledTimes(1);

    await host.finish("sent");

    expectSent("Catskills");

    expect(host.saveState.mock.calls).toEqual([
      [{
        ...original,
        "0": sentRecord("Catskills"),
      }],
    ]);

    expect(
      screen.queryByText("Board state: Saved"),
    ).not.toBeNull();

    const saved = host.saveState.mock.calls[0][0];

    closeBoard();

    openBoard(saved, host.capability);

    expectSent("Catskills");

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.saveState).toHaveBeenCalledTimes(1);
  });

  it.each([
    "drafted",
    "blocked",
    "failed",
    "closed",
    "unknown",
  ] as const)(
    "does not create a sent record for %s delivery",
    async (outcome) => {
      const host = hostFixture();

      openBoard({}, host.capability);

      submit();

      expect(host.saveState).not.toHaveBeenCalled();

      await host.finish(outcome);

      expect(screen.queryByText("✓ Sent")).toBeNull();
      expect(host.saveState).not.toHaveBeenCalled();
      expect(host.send).toHaveBeenCalledTimes(1);
    },
  );

  it("persists a confirmed submission even while its tab is hidden", async () => {
    const host = hostFixture();

    openBoard(
      { historical: 42 },
      host.capability,
      tabbedData,
    );

    submit();

    selectTab("Other");

    expect(
      screen.queryByRole("textbox", {
        name: "Destination",
      }),
    ).toBeNull();

    expect(host.saveState).not.toHaveBeenCalled();

    await host.finish("sent");

    // The write must happen while the form is unmounted.
    // Returning to its tab must not be needed to save it.
    expect(host.saveState).toHaveBeenCalledTimes(1);

    const saved = host.saveState.mock.calls[0][0];

    expect(saved.historical).toBe(42);

    expect(
      Object.entries(saved).filter(
        ([key]) => key !== "historical",
      ).map(([, value]) => value),
    ).toEqual([sentRecord("Catskills")]);

    selectTab("Plan");

    expectSent("Catskills");
    expect(host.saveState).toHaveBeenCalledTimes(1);

    closeBoard();

    openBoard(saved, host.capability, tabbedData);

    expectSent("Catskills");
    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.saveState).toHaveBeenCalledTimes(1);
  });

  it("keeps confirmed delivery locked even when persistence fails", async () => {
    const host = hostFixture("failed");

    openBoard({}, host.capability);

    submit();

    await host.finish("sent");

    expectSent("Catskills");

    expect(host.saveState).toHaveBeenCalledTimes(1);

    expect(
      screen.queryByText("Board state: Not saved"),
    ).not.toBeNull();

    expect(
      screen.queryByText("Board state: Saved"),
    ).toBeNull();

    fireEvent.click(sendButton());

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.saveState).toHaveBeenCalledTimes(1);
  });

  it("cannot persist a late chat acknowledgement after pagehide", async () => {
    const host = hostFixture();

    openBoard({}, host.capability, tabbedData);

    submit();

    selectTab("Other");

    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });

    await host.finish("sent");

    expect(host.saveState).not.toHaveBeenCalled();

    act(() => {
      window.dispatchEvent(new Event("pageshow"));
    });

    selectTab("Plan");

    expect(screen.queryByText("✓ Sent")).toBeNull();
    expect(sendButton().disabled).toBe(true);
    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.saveState).not.toHaveBeenCalled();
  });
});
