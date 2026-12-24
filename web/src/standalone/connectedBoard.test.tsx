import {
  act, cleanup, fireEvent, render, screen,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BlockActions, SENT_WORDS } from "../host/actions";
import { RenderCapabilities } from "../core/renderCapabilities";
import { createActionCoordinator } from "./actionCoordinator";
import { StandaloneBoard } from "./StandaloneBoard";

afterEach(cleanup);

function host() {
  return {
    send: vi.fn(async (_text: string): Promise<unknown> => "sent"),
    draft: vi.fn(async (_text: string): Promise<unknown> => "drafted"),
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(yes => { resolve = yes; });
  return { promise, resolve };
}

const form = {
  type: "form",
  id: "trip",
  title: "Trip",
  submit: "Submit plan",
  fields: [{
    id: "destination",
    kind: "text",
    label: "Destination",
    required: true,
    value: "Beach",
  }],
};

const widget = {
  type: "widget",
  version: 1,
  id: "local-calculation",
  title: "Local calculation",
  state: {
    count: {
      type: "number",
      label: "Count",
      min: 0,
      max: 10,
      step: 1,
      initial: 2,
    },
  },
  view: [
    {
      kind: "number",
      id: "result",
      expr: { get: "state.count" },
    },
    {
      kind: "button",
      id: "change",
      label: "Change count",
      action: { op: "set", state: "count", value: 5 },
    },
    {
      kind: "button",
      id: "reset",
      label: "Reset count",
      action: { op: "reset" },
    },
    {
      kind: "button",
      id: "draft",
      label: "Draft calculation",
      action: {
        op: "fill",
        message: "Review calculation",
        fields: ["count"],
      },
    },
  ],
};

const board = {
  blocks: [
    {
      type: "actions",
      items: [{
        label: "Choose plan",
        run: "Choose this plan",
      }],
    },
    {
      type: "button",
      label: "Run plan",
      run: "Run the plan",
    },
    form,
    {
      type: "table",
      columns: [{ id: "name", label: "Name" }],
      rows: [{ name: "First destination" }],
      interactive: true,
    },
    widget,
    {
      type: "prepared",
      groups: [{
        title: "Gift ideas",
        ideas: [
          {
            title: "Cake",
            note: "Bakery",
            photo: "https://example.com/cake.jpg",
            link: "https://example.com/cake",
          },
          {
            title: "Flowers",
            note: "Florist",
            photo: "https://example.com/flowers.jpg",
            link: "https://example.com/flowers",
          },
        ],
        ask: {
          label: "Help with gifts",
          text: "Help me choose gifts",
        },
      }],
    },
    {
      type: "tracker",
      need: [{
        id: "bill",
        title: "Utility bill",
        state: "open",
        help: "Help with bill",
      }],
      handled: [],
    },
  ],
  follow_ups: [{
    label: "Continue planning",
    run: "Continue the plan",
  }],
};

function button(name: string): HTMLButtonElement {
  return screen.getByRole("button", { name }) as HTMLButtonElement;
}

function feedback(container: HTMLElement) {
  return container.querySelector(
    ".hb-standalone-action-feedback",
  )?.textContent;
}

describe("standalone connected board", () => {
  it("enables chat only through an explicit coordinator", async () => {
    const bridge = host();
    const coordinator = createActionCoordinator(bridge);

    const view = render(
      <StandaloneBoard data={board} coordinator={coordinator} />,
    );

    expect(button("Choose plan").disabled).toBe(false);
    expect(button("Run plan").disabled).toBe(false);
    expect(button("Submit plan").disabled).toBe(false);
    expect(button("Draft calculation").disabled).toBe(false);
    expect(button("Continue planning").disabled).toBe(false);

    await act(async () => {
      fireEvent.click(button("Run plan"));
    });

    expect(bridge.send).toHaveBeenCalledExactlyOnceWith("Run the plan");
    expect(feedback(view.container)).toContain(SENT_WORDS.sent);
    expect(bridge.draft).not.toHaveBeenCalled();
  });

  it("shows pending before the host acknowledges", async () => {
    const bridge = host();
    const pending = deferred<unknown>();
    bridge.send.mockReturnValueOnce(pending.promise);

    const coordinator = createActionCoordinator(bridge);

    const view = render(
      <StandaloneBoard data={board} coordinator={coordinator} />,
    );

    act(() => {
      fireEvent.click(button("Choose plan"));
    });

    expect(feedback(view.container)).toContain("Pending");
    expect(feedback(view.container)).not.toContain(SENT_WORDS.sent);

    await act(async () => {
      pending.resolve("sent");
    });

    expect(feedback(view.container)).toContain(SENT_WORDS.sent);
  });

  it("blocks overlapping dispatches without blocking local controls", async () => {
    const bridge = host();
    const pending = deferred<unknown>();
    bridge.send.mockReturnValueOnce(pending.promise);

    const coordinator = createActionCoordinator(bridge);

    const view = render(
      <StandaloneBoard data={board} coordinator={coordinator} />,
    );

    act(() => {
      fireEvent.click(button("Choose plan"));
      fireEvent.click(button("Run plan"));
      fireEvent.click(button("Draft calculation"));
    });

    expect(bridge.send).toHaveBeenCalledExactlyOnceWith("Choose this plan");
    expect(bridge.draft).not.toHaveBeenCalled();
    expect(feedback(view.container)).toContain("Pending");

    fireEvent.click(button("Change count"));

    expect(
      view.container.querySelector(".hb-widget-figure-value")?.textContent,
    ).toBe("5");

    expect(button("Reset count").disabled).toBe(false);

    await act(async () => {
      pending.resolve("sent");
    });

    expect(bridge.send).toHaveBeenCalledTimes(1);
    expect(bridge.draft).not.toHaveBeenCalled();

    await act(async () => {
      fireEvent.click(button("Run plan"));
    });

    expect(bridge.send).toHaveBeenNthCalledWith(2, "Run the plan");
  });

  it("keeps an in-flight form's lifecycle valid", async () => {
    const bridge = host();
    const pending = deferred<unknown>();
    bridge.send.mockReturnValueOnce(pending.promise);

    const coordinator = createActionCoordinator(bridge);

    const view = render(
      <StandaloneBoard data={board} coordinator={coordinator} />,
    );

    act(() => {
      fireEvent.click(button("Submit plan"));
      fireEvent.submit(view.container.querySelector("form")!);
    });

    expect(bridge.send).toHaveBeenCalledExactlyOnceWith(
      "Form: Trip (trip)\nDestination: Beach",
    );

    expect(view.container.querySelector(".hb-form-done")).toBeNull();
    expect(button("Submit plan").disabled).toBe(true);
    expect(feedback(view.container)).toContain("Pending");

    await act(async () => {
      pending.resolve("sent");
    });

    expect(
      view.container.querySelector(".hb-form-done")?.textContent,
    ).toBe("✓ Sent");

    expect(button("Submit plan").disabled).toBe(true);
    expect(feedback(view.container)).toContain(SENT_WORDS.sent);
  });

  it("shows uncertainty for a form without saving a Sent result", async () => {
    const bridge = host();
    bridge.send.mockResolvedValueOnce("unknown");

    const coordinator = createActionCoordinator(bridge);

    const view = render(
      <StandaloneBoard data={board} coordinator={coordinator} />,
    );

    await act(async () => {
      fireEvent.click(button("Submit plan"));
    });

    expect(view.container.querySelector(".hb-form-done")).toBeNull();
    expect(button("Submit plan").disabled).toBe(true);
    expect(feedback(view.container)).toContain(SENT_WORDS.unknown);

    await act(async () => {
      fireEvent.submit(view.container.querySelector("form")!);
    });

    expect(bridge.send).toHaveBeenCalledTimes(1);
    expect(bridge.draft).not.toHaveBeenCalled();
  });

  it("reports explicit draft operations through shared feedback", async () => {
    const bridge = host();
    const coordinator = createActionCoordinator(bridge);

    const view = render(
      <StandaloneBoard data={board} coordinator={coordinator} />,
    );

    fireEvent.click(button("Change count"));

    await act(async () => {
      fireEvent.click(button("Draft calculation"));
    });

    expect(bridge.draft).toHaveBeenCalledTimes(1);
    expect(bridge.draft.mock.calls[0][0]).toContain("Review calculation");
    expect(bridge.send).not.toHaveBeenCalled();
    expect(feedback(view.container)).toContain(SENT_WORDS.drafted);
  });

  it("sends selected rows and follow-ups through the same coordinator", async () => {
    const bridge = host();
    const coordinator = createActionCoordinator(bridge);

    render(
      <StandaloneBoard data={board} coordinator={coordinator} />,
    );

    fireEvent.click(screen.getByRole("checkbox", {
      name: "Select row First destination",
    }));

    await act(async () => {
      fireEvent.click(button("Send 1 selected row to the chat"));
    });

    expect(bridge.send.mock.calls[0][0]).toContain("First destination");

    await act(async () => {
      fireEvent.click(button("Continue planning"));
    });

    expect(bridge.send).toHaveBeenCalledTimes(2);
    expect(bridge.send).toHaveBeenNthCalledWith(
      2, "Continue the plan",
    );

    expect(bridge.draft).not.toHaveBeenCalled();
  });

  it("does not inherit navigation, REST or tracker management permissions", async () => {
    const bridge = host();
    const coordinator = createActionCoordinator(bridge);

    const outerSend = vi.fn(async () => "sent" as const);
    const outerFill = vi.fn();
    const outerRest = vi.fn(async () => ({}));

    const view = render(
      <RenderCapabilities.Provider value={{
        externalResources: true,
        trackerManagement: true,
        chatActions: true,
      }}>
        <BlockActions.Provider value={{
          send: outerSend,
          fill: outerFill,
          rest: outerRest,
          blockId: "7f3a09bc",
        }}>
          <StandaloneBoard data={board} coordinator={coordinator} />
        </BlockActions.Provider>
      </RenderCapabilities.Provider>,
    );

    // Establish that Prepared survived validation before checking
    // that its otherwise-valid external resources are restricted.
    expect(screen.getByText("Gift ideas")).toBeTruthy();
    expect(screen.getByText("Cake")).toBeTruthy();
    expect(screen.getByText("Flowers")).toBeTruthy();
    expect(button("Help with gifts").disabled).toBe(false);

    expect(view.container.querySelector("a[href], img[src]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Reopen" })).toBeNull();

    await act(async () => {
      fireEvent.click(button("Help with gifts"));
      await Promise.resolve();
    });

    expect(bridge.draft).toHaveBeenCalledExactlyOnceWith(
      "Help me choose gifts",
    );

    expect(outerSend).not.toHaveBeenCalled();
    expect(outerFill).not.toHaveBeenCalled();
    expect(outerRest).not.toHaveBeenCalled();
  });

  it("does not obtain a capability from board data or an outer provider", async () => {
    const outerSend = vi.fn(async () => "sent" as const);
    const outerFill = vi.fn();
    const outerRest = vi.fn(async () => ({}));

    const view = render(
      <BlockActions.Provider value={{
        send: outerSend,
        fill: outerFill,
        rest: outerRest,
      }}>
        <StandaloneBoard data={{
          ...board,
          chatActions: true,
          coordinator: { available: true },
          hermes: { send: true, draft: true },
        }} />
      </BlockActions.Provider>,
    );

    expect(button("Run plan").disabled).toBe(true);
    expect(button("Draft calculation").disabled).toBe(true);

    await act(async () => {
      fireEvent.click(button("Run plan"));
      fireEvent.submit(view.container.querySelector("form")!);
    });

    expect(outerSend).not.toHaveBeenCalled();
    expect(outerFill).not.toHaveBeenCalled();
    expect(outerRest).not.toHaveBeenCalled();
    expect(view.container.textContent).toContain("No chat here.");
  });

  it("keeps an incomplete bridge disconnected", () => {
    const coordinator = createActionCoordinator({ send: vi.fn() });

    const view = render(
      <StandaloneBoard data={board} coordinator={coordinator} />,
    );

    expect(button("Run plan").disabled).toBe(true);
    expect(button("Draft calculation").disabled).toBe(true);
    expect(button("Change count").disabled).toBe(false);
    expect(view.container.textContent).toContain("No chat here.");
  });

  it("revokes chat controls when the coordinator is disposed", async () => {
    const bridge = host();
    const pending = deferred<unknown>();
    bridge.send.mockReturnValueOnce(pending.promise);

    const coordinator = createActionCoordinator(bridge);

    const view = render(
      <StandaloneBoard data={board} coordinator={coordinator} />,
    );

    act(() => {
      fireEvent.click(button("Submit plan"));
    });

    await act(async () => {
      coordinator.dispose();
    });

    expect(button("Run plan").disabled).toBe(true);
    expect(button("Draft calculation").disabled).toBe(true);
    expect(button("Submit plan").disabled).toBe(true);

    expect(feedback(view.container)).toContain(SENT_WORDS.unknown);
    expect(view.container.querySelector(".hb-form-done")).toBeNull();

    await act(async () => {
      pending.resolve("sent");
    });

    expect(feedback(view.container)).toContain(SENT_WORDS.unknown);
    expect(view.container.querySelector(".hb-form-done")).toBeNull();
    expect(bridge.send).toHaveBeenCalledTimes(1);
    expect(bridge.draft).not.toHaveBeenCalled();
  });
});
