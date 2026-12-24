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
  createActionCoordinator,
  type ActionCoordinator,
} from "./actionCoordinator";
import type { HostSendResult } from "./actions";
import {
  EMPTY_SUBMISSION,
  SubmissionLifetime,
} from "../blocks/form/submissionLifetime";
import { sentRecord } from "../blocks/form/sentForm";

const coordinators: ActionCoordinator[] = [];

afterEach(() => {
  cleanup();

  for (const coordinator of coordinators.splice(0)) {
    coordinator.dispose();
  }
});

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

function fixture() {
  return [formFixture()];
}

function tabFixture() {
  return [
    {
      type: "tabs",
      tabs: [
        {
          label: "First",
          children: [formFixture()],
        },
        {
          label: "Second",
          children: [formFixture()],
        },
      ],
    },
  ];
}

function hostFixture() {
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

  return {
    coordinator,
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

function submit(value = "Catskills") {
  fireEvent.change(destination(), {
    target: { value },
  });

  expect(sendButton().disabled).toBe(false);

  fireEvent.click(sendButton());

  expect(sendButton().disabled).toBe(true);
}

function expectFresh() {
  expect(destination().value).toBe("");
  expect(destination().disabled).toBe(false);
  expect(screen.queryByText("✓ Sent")).toBeNull();

  // Empty required field, not a submission lock.
  expect(sendButton().disabled).toBe(true);
}

function expectConfirmed(value = "Catskills") {
  expect(destination().value).toBe(value);
  expect(screen.queryByText("✓ Sent")).not.toBeNull();
  expect(sendButton().disabled).toBe(true);
}

describe("standalone submission ownership", () => {
  it("preserves a pending submission on a same-owner rerender", async () => {
    const host = hostFixture();
    const data = fixture();

    const view = render(
      <StandaloneBoard
        data={data}
        coordinator={host.coordinator}
      />,
    );

    submit();

    view.rerender(
      <StandaloneBoard
        data={data}
        coordinator={host.coordinator}
      />,
    );

    expect(destination().value).toBe("Catskills");
    expect(sendButton().disabled).toBe(true);
    expect(screen.queryByText("✓ Sent")).toBeNull();

    await host.finish("sent");

    expectConfirmed();
    expect(host.send).toHaveBeenCalledTimes(1);
  });

  it("keeps identical forms in separate tabs independent", async () => {
    const host = hostFixture();

    render(
      <StandaloneBoard
        data={tabFixture()}
        coordinator={host.coordinator}
      />,
    );

    submit();

    fireEvent.click(
      screen.getByRole("tab", { name: "Second" }),
    );

    expectFresh();

    await host.finish("sent");

    // The first form's acknowledgement cannot label
    // an identical form in another panel as sent.
    expectFresh();

    fireEvent.change(destination(), {
      target: { value: "Adirondacks" },
    });

    expect(sendButton().disabled).toBe(false);

    fireEvent.click(
      screen.getByRole("tab", { name: "First" }),
    );

    expectConfirmed();

    fireEvent.click(
      screen.getByRole("tab", { name: "Second" }),
    );

    expect(destination().value).toBe("Adirondacks");
    expect(screen.queryByText("✓ Sent")).toBeNull();
    expect(sendButton().disabled).toBe(false);
    expect(host.send).toHaveBeenCalledTimes(1);
  });

  it("ignores an old acknowledgement after snapshot replacement", async () => {
    const host = hostFixture();

    const view = render(
      <StandaloneBoard
        data={fixture()}
        coordinator={host.coordinator}
      />,
    );

    submit();

    // Equal content, but a new document snapshot object.
    view.rerender(
      <StandaloneBoard
        data={fixture()}
        coordinator={host.coordinator}
      />,
    );

    expectFresh();

    await host.finish("sent");

    expectFresh();

    fireEvent.change(destination(), {
      target: { value: "New answer" },
    });

    expect(sendButton().disabled).toBe(false);
    expect(host.send).toHaveBeenCalledTimes(1);
  });

  it("isolates acknowledgements from a replaced coordinator", async () => {
    const oldHost = hostFixture();
    const newHost = hostFixture();
    const data = fixture();

    const view = render(
      <StandaloneBoard
        data={data}
        coordinator={oldHost.coordinator}
      />,
    );

    submit();

    view.rerender(
      <StandaloneBoard
        data={data}
        coordinator={newHost.coordinator}
      />,
    );

    expectFresh();

    submit("Adirondacks");

    await oldHost.finish("sent");

    expect(destination().value).toBe("Adirondacks");
    expect(screen.queryByText("✓ Sent")).toBeNull();
    expect(sendButton().disabled).toBe(true);

    await newHost.finish("sent");

    expectConfirmed("Adirondacks");
    expect(oldHost.send).toHaveBeenCalledTimes(1);
    expect(newHost.send).toHaveBeenCalledTimes(1);
  });

  it("isolates a replacement mount from an unmounted form", async () => {
    const oldHost = hostFixture();
    const newHost = hostFixture();
    const data = fixture();

    const first = render(
      <StandaloneBoard
        data={data}
        coordinator={oldHost.coordinator}
      />,
    );

    submit();

    first.unmount();

    render(
      <StandaloneBoard
        data={data}
        coordinator={newHost.coordinator}
      />,
    );

    expectFresh();

    await oldHost.finish("sent");

    expectFresh();
    expect(newHost.send).not.toHaveBeenCalled();
  });

  it("rejects expired submission tokens after disposal and reactivation", () => {
    const lifetime = new SubmissionLifetime();

    lifetime.activate();

    const oldToken = lifetime.begin("form");

    expect(oldToken).not.toBeNull();

    lifetime.dispose();

    expect(lifetime.begin("form")).toBeNull();

    lifetime.activate();

    const newToken = lifetime.begin("form");

    expect(newToken).not.toBeNull();
    expect(newToken).not.toBe(oldToken);

    lifetime.finish(
      "form",
      oldToken!,
      "sent",
      sentRecord({ destination: "Old answer" }),
    );

    expect(lifetime.getSnapshot("form")).toEqual({
      status: "pending",
      record: null,
    });

    lifetime.finish(
      "form",
      newToken!,
      "sent",
      sentRecord({ destination: "New answer" }),
    );

    expect(lifetime.getSnapshot("form")).toEqual({
      status: "sent",
      record: {
        sent: true,
        values: { destination: "New answer" },
      },
    });

    lifetime.dispose();

    expect(lifetime.getSnapshot("form")).toBe(
      EMPTY_SUBMISSION,
    );
  });
});
