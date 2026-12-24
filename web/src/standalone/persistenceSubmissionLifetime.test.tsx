import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { StandaloneBoard } from "./StandaloneBoard";
import {
  createActionCoordinator,
  type ActionCoordinator,
} from "./actionCoordinator";
import type { HostSendResult } from "./actions";

const coordinators: ActionCoordinator[] = [];

afterEach(() => {
  cleanup();
  for (const coordinator of coordinators.splice(0)) {
    coordinator.dispose();
  }
});

function fixture() {
  return [
    {
      type: "tabs",
      tabs: [
        {
          label: "Plan",
          children: [
            {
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
            },
          ],
        },
        {
          label: "Other",
          children: [
            {
              type: "heading",
              text: "Other details",
            },
          ],
        },
      ],
    },
  ];
}

function setup() {
  let resolve!: (result: HostSendResult) => void;

  const response = new Promise<HostSendResult>((done) => {
    resolve = done;
  });

  const send = vi.fn(() => response);
  const draft = vi.fn(async () => "drafted" as const);

  const coordinator = createActionCoordinator({
    send,
    draft,
  });

  coordinators.push(coordinator);

  render(
    <StandaloneBoard
      data={fixture()}
      coordinator={coordinator}
    />,
  );

  return {
    send,
    draft,
    async finish(result: HostSendResult) {
      await act(async () => {
        resolve(result);
        await response;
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

function selectTab(name: string) {
  fireEvent.click(screen.getByRole("tab", { name }));
}

function submit() {
  fireEvent.change(destination(), {
    target: { value: "Catskills" },
  });

  expect(sendButton().disabled).toBe(false);
  fireEvent.click(sendButton());
  expect(sendButton().disabled).toBe(true);
}

function expectConfirmed() {
  expect(destination().value).toBe("Catskills");
  expect(screen.queryByText("✓ Sent")).not.toBeNull();
  expect(sendButton().disabled).toBe(true);
}

describe("standalone submission lifetime", () => {
  it("retains a completed submission across tab remounts", async () => {
    const host = setup();

    submit();

    expect(host.send).toHaveBeenCalledTimes(1);

    await host.finish("sent");

    expectConfirmed();

    selectTab("Other");
    selectTab("Plan");

    expectConfirmed();

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.draft).not.toHaveBeenCalled();
  });

  it("keeps a pending form locked when its tab remounts", async () => {
    const host = setup();

    submit();

    expect(host.send).toHaveBeenCalledTimes(1);

    try {
      selectTab("Other");
      selectTab("Plan");

      expect(destination().value).toBe("Catskills");
      expect(sendButton().disabled).toBe(true);
      expect(screen.queryByText("✓ Sent")).toBeNull();
    } finally {
      await host.finish("sent");
    }

    expectConfirmed();

    expect(host.send).toHaveBeenCalledTimes(1);
  });

  it("retains a confirmed submission received while its tab is hidden", async () => {
    const host = setup();

    submit();

    selectTab("Other");

    expect(
      screen.queryByRole("textbox", {
        name: "Destination",
      }),
    ).toBeNull();

    await host.finish("sent");

    selectTab("Plan");

    expectConfirmed();

    fireEvent.click(sendButton());

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.draft).not.toHaveBeenCalled();
  });

  it("retains the uncertain-delivery lock when its tab is hidden", async () => {
    const host = setup();

    submit();

    selectTab("Other");

    await host.finish("unknown");

    selectTab("Plan");

    expect(destination().value).toBe("Catskills");
    expect(screen.queryByText("✓ Sent")).toBeNull();
    expect(sendButton().disabled).toBe(true);

    fireEvent.click(sendButton());

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.draft).not.toHaveBeenCalled();
  });
});
