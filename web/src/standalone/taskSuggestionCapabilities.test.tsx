import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Blocks } from "../core/Blocks";
import { readBlocks } from "../core/readBlocks";
import { RenderCapabilities } from "../core/renderCapabilities";
import { BlockActions, type Actions } from "../host/actions";
import { StandaloneBoard } from "./StandaloneBoard";

afterEach(cleanup);

const board = [
  {
    type: "tasks",
    title: "Integration tasks",
    items: [
      {
        title: "Review renderer",
        status: "doing",
        owner: "Owner A",
        due: "Friday",
        priority: "high",
        note: "Check the new renderer",
        run: "Review the renderer",
      },
      {
        title: "Verify archive",
        status: "done",
        owner: "Owner B",
        run: "Review the verified archive",
      },
      {
        title: "Await evidence",
        status: "blocked",
        note: "Waiting for the report",
      },
      {
        title: "Read documentation",
        status: "todo",
      },
    ],
  },
  {
    type: "suggestions",
    title: "Proposed changes",
    items: [
      {
        text: "Use the new baseline",
        reason: "Upstream tests passed",
        accept: "Accept the new baseline",
        skip: "Skip the new baseline",
      },
      {
        text: "Review separately",
        reason: "Outside the current scope",
      },
    ],
  },
];

const actionsAndMessages = [
  [/Review renderer/, "Review the renderer"],
  [/Verify archive/, "Review the verified archive"],
  ["Accept", "Accept the new baseline"],
  ["Skip", "Skip the new baseline"],
] as const;

function actions() {
  const send = vi.fn<Actions["send"]>(async () => "sent");
  const fill = vi.fn<Actions["fill"]>();
  return { send, fill };
}

function button(name: string | RegExp): HTMLButtonElement {
  return screen.getByRole("button", { name }) as HTMLButtonElement;
}

function expectContent() {
  for (const value of [
    "Integration tasks",
    "Review renderer",
    "Owner A",
    "Friday",
    "high",
    "Check the new renderer",
    "Verify archive",
    "Owner B",
    "Await evidence",
    "Waiting for the report",
    "Read documentation",
    "Proposed changes",
    "Use the new baseline",
    "Upstream tests passed",
    "Review separately",
    "Outside the current scope",
  ]) {
    expect(screen.getByText(value)).toBeTruthy();
  }

  expect(screen.getByRole("listitem", {
    name: "Review renderer, doing, Owner A",
  })).toBeTruthy();

  expect(screen.getByRole("listitem", {
    name: "Verify archive, done, Owner B",
  })).toBeTruthy();

  expect(screen.getByRole("listitem", {
    name: "Await evidence, blocked",
  })).toBeTruthy();

  expect(screen.getByRole("listitem", {
    name: "Read documentation, todo",
  })).toBeTruthy();

  expect(screen.getByText("Verify archive")
    .classList.contains("hb-task-done")).toBe(true);

  expect(screen.queryByRole("button", {
    name: /Await evidence/,
  })).toBeNull();

  expect(screen.queryByRole("button", {
    name: /Read documentation/,
  })).toBeNull();
}

function expectBlockedActions() {
  for (const [name] of actionsAndMessages) {
    const control = button(name);
    expect(control.disabled).toBe(true);
    expect(control.title).toBe("No chat here.");
    fireEvent.click(control);
  }
  expect(screen.getAllByRole("button")).toHaveLength(4);
  expectContent();
}

describe("task and suggestion renderer capabilities", () => {
  it("preserves native messages, task statuses and static rows", () => {
    const host = actions();

    render(
      <BlockActions.Provider value={host}>
        <Blocks blocks={readBlocks(board)} />
      </BlockActions.Provider>,
    );

    expectContent();

    for (const [name, message] of actionsAndMessages) {
      expect(button(name).disabled).toBe(false);
      fireEvent.click(button(name));
      expect(host.send).toHaveBeenLastCalledWith(message);
    }

    expect(host.send).toHaveBeenCalledTimes(4);
    expect(host.fill).not.toHaveBeenCalled();
    expectContent();
  });

  it.each([true, false])(
    "blocks chat with a live adapter, externalResources=%s",
    (externalResources) => {
      const host = actions();

      render(
        <BlockActions.Provider value={host}>
          <RenderCapabilities.Provider value={{
            chatActions: false,
            externalResources,
            trackerManagement: true,
          }}>
            <Blocks blocks={readBlocks(board)} />
          </RenderCapabilities.Provider>
        </BlockActions.Provider>,
      );

      expectBlockedActions();
      expect(host.send).not.toHaveBeenCalled();
      expect(host.fill).not.toHaveBeenCalled();
    },
  );

  it("applies the actual standalone policy despite a privileged outer host", () => {
    const host = actions();

    render(
      <BlockActions.Provider value={host}>
        <StandaloneBoard data={board} />
      </BlockActions.Provider>,
    );

    expectBlockedActions();
    expect(host.send).not.toHaveBeenCalled();
    expect(host.fill).not.toHaveBeenCalled();
  });
});
