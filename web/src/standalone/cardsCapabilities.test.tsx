import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Blocks } from "../core/Blocks";
import { readBlocks } from "../core/readBlocks";
import { RenderCapabilities } from "../core/renderCapabilities";
import { BlockActions, type Actions } from "../host/actions";
import { StandaloneBoard } from "./StandaloneBoard";

afterEach(cleanup);

const items = [
  {
    title: "Chat project",
    status: "active",
    owner: "Owner A",
    ring: { stages: ["Plan", "Build", "Test", "Done"], at: 1 },
    metrics: [{ label: "Progress", value: "42%" }],
    action: { label: "Primary run", run: "Review primary project" },
    secondary: { label: "Secondary run", run: "Review secondary project" },
  },
  {
    title: "External project",
    action: { label: "Primary HTTPS", url: "https://example.org/primary" },
    secondary: { label: "Secondary HTTPS", url: "https://example.org/secondary" },
  },
  {
    title: "Local project",
    action: { label: "Primary local", url: "http://127.0.0.1:8765/primary" },
    secondary: { label: "Secondary local", url: "http://localhost:8765/secondary" },
  },
  {
    title: "Run precedence",
    action: {
      label: "Both fields",
      run: "Review combined project",
      url: "https://example.org/unused",
    },
  },
];

const flat = { type: "cards", items };
const shelved = {
  type: "cards",
  shelves: [{ label: "Active projects", items }],
};

const runs = [
  ["Primary run", "Review primary project"],
  ["Secondary run", "Review secondary project"],
  ["Both fields", "Review combined project"],
];

const links = [
  ["Primary HTTPS", "https://example.org/primary"],
  ["Secondary HTTPS", "https://example.org/secondary"],
  ["Primary local", "http://127.0.0.1:8765/primary"],
  ["Secondary local", "http://localhost:8765/secondary"],
];

function actions() {
  const send = vi.fn<Actions["send"]>(async () => "sent");
  const fill = vi.fn<Actions["fill"]>();
  return { send, fill };
}

function button(label: string): HTMLButtonElement {
  return screen.getByRole("button", { name: label }) as HTMLButtonElement;
}

function expectFacts() {
  for (const item of items) {
    expect(screen.getByText(item.title)).toBeTruthy();
  }
  expect(screen.getByText("Owner A")).toBeTruthy();
  expect(screen.getByText("42%")).toBeTruthy();
  expect(screen.getByText("Build")).toBeTruthy();
}

function expectLinks() {
  for (const [label, url] of links) {
    expect(screen.getByRole("link", { name: label }).getAttribute("href")).toBe(url);
  }
  expect(screen.queryByRole("link", { name: "Both fields" })).toBeNull();
}

function expectBlockedLinks(container: HTMLElement) {
  expect(container.querySelectorAll("a[href]")).toHaveLength(0);
  for (const [label] of links) {
    expect(button(label).disabled).toBe(true);
    expect(button(label).title).toBe("External links unavailable here.");
    fireEvent.click(button(label));
  }
}

function expectRuns(send: ReturnType<typeof actions>["send"]) {
  for (const [label, message] of runs) {
    expect(button(label).disabled).toBe(false);
    fireEvent.click(button(label));
    expect(send).toHaveBeenLastCalledWith(message);
  }
  expect(send).toHaveBeenCalledTimes(runs.length);
}

function expectBlockedRuns() {
  for (const [label] of runs) {
    expect(button(label).disabled).toBe(true);
    expect(button(label).title).toBe("No chat here.");
    fireEvent.click(button(label));
  }
}

describe("cards renderer capabilities", () => {
  it("preserves native primary and secondary actions, HTTPS and loopback URLs", () => {
    const host = actions();
    render(
      <BlockActions.Provider value={host}>
        <Blocks blocks={readBlocks([flat])} />
      </BlockActions.Provider>,
    );
    expectFacts();
    expectLinks();
    expectRuns(host.send);
    expect(host.fill).not.toHaveBeenCalled();
  });

  it("disables chat independently of navigation", () => {
    const host = actions();
    render(
      <BlockActions.Provider value={host}>
        <RenderCapabilities.Provider value={{
          chatActions: false, externalResources: true, trackerManagement: true,
        }}>
          <Blocks blocks={readBlocks([flat])} />
        </RenderCapabilities.Provider>
      </BlockActions.Provider>,
    );
    expectFacts();
    expectLinks();
    expectBlockedRuns();
    expect(host.send).not.toHaveBeenCalled();
    expect(host.fill).not.toHaveBeenCalled();
  });

  it("disables navigation independently of chat without changing run precedence", () => {
    const host = actions();
    const { container } = render(
      <BlockActions.Provider value={host}>
        <RenderCapabilities.Provider value={{
          chatActions: true, externalResources: false, trackerManagement: true,
        }}>
          <Blocks blocks={readBlocks([flat])} />
        </RenderCapabilities.Provider>
      </BlockActions.Provider>,
    );
    expectFacts();
    expectBlockedLinks(container);
    expectRuns(host.send);
    expect(host.fill).not.toHaveBeenCalled();
  });

  it.each([flat, shelved])("blocks both privileges with a live action adapter", (board) => {
    const host = actions();
    const { container } = render(
      <BlockActions.Provider value={host}>
        <RenderCapabilities.Provider value={{
          chatActions: false, externalResources: false, trackerManagement: false,
        }}>
          <Blocks blocks={readBlocks([board])} />
        </RenderCapabilities.Provider>
      </BlockActions.Provider>,
    );
    expectFacts();
    expectBlockedRuns();
    expectBlockedLinks(container);
    expect(host.send).not.toHaveBeenCalled();
    expect(host.fill).not.toHaveBeenCalled();
  });

  it.each([flat, shelved])("applies the real standalone policy", (board) => {
    const host = actions();
    const { container } = render(
      <BlockActions.Provider value={host}>
        <StandaloneBoard data={[board]} />
      </BlockActions.Provider>,
    );
    expectFacts();
    expectBlockedRuns();
    expectBlockedLinks(container);
    expect(container.querySelectorAll(".hb-card")).toHaveLength(items.length);
    expect(host.send).not.toHaveBeenCalled();
    expect(host.fill).not.toHaveBeenCalled();
  });
});
