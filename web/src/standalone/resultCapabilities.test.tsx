import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Blocks } from "../core/Blocks";
import { readBlocks } from "../core/readBlocks";
import { RenderCapabilities } from "../core/renderCapabilities";
import { StandaloneBoard } from "./StandaloneBoard";

afterEach(cleanup);

const body = [
  "The integration result is ready.",
  '<img src="https://example.org/probe" onerror="alert(1)">',
  '<script>alert(1)</script>',
  '<a href="https://example.org/probe">Injected link</a>',
].join("\n");

const board = [{
  type: "result",
  title: "Integration report",
  body,
  model: "Example model",
  sources: [
    { label: "Primary evidence", url: "https://example.org/evidence" },
    { label: "Secondary evidence", url: "https://example.org/secondary" },
    { label: "Local documentation" },
    { label: "Rejected scheme", url: "javascript:alert(1)" },
    { label: "Rejected loopback", url: "http://127.0.0.1:8765/result" },
    { label: "<b>Literal source label</b>" },
  ],
}];

function expectContent(container: HTMLElement) {
  expect(screen.getByText("Integration report")).toBeTruthy();
  expect(screen.getByText("by Example model")).toBeTruthy();

  expect(container.querySelector(".hb-result-body")?.textContent)
    .toBe(body);

  for (const source of board[0].sources) {
    expect(screen.getByText(source.label)).toBeTruthy();
  }

  expect(container.querySelectorAll(".hb-result-sources li"))
    .toHaveLength(6);

  expect(container.querySelectorAll("img, script, iframe, object, embed, b"))
    .toHaveLength(0);

  expect(container.querySelector("[onerror]")).toBeNull();
  expect(screen.queryByRole("link", { name: "Injected link" })).toBeNull();
}

function expectNativeLinks(container: HTMLElement) {
  expect(container.querySelectorAll("a[href]")).toHaveLength(2);

  expect(screen.getByRole("link", { name: "Primary evidence" })
    .getAttribute("href")).toBe("https://example.org/evidence");

  expect(screen.getByRole("link", { name: "Secondary evidence" })
    .getAttribute("href")).toBe("https://example.org/secondary");
}

function expectRestrictedLinks(container: HTMLElement) {
  expect(container.querySelectorAll("a[href]")).toHaveLength(0);
  expect(screen.queryAllByRole("link")).toHaveLength(0);
}

describe("result renderer capabilities", () => {
  it("preserves native HTTPS links and renders hostile markup literally", () => {
    const { container } = render(
      <Blocks blocks={readBlocks(board)} />,
    );

    expectContent(container);
    expectNativeLinks(container);
  });

  it("preserves links when only chat actions are disabled", () => {
    const { container } = render(
      <RenderCapabilities.Provider value={{
        chatActions: false,
        externalResources: true,
        trackerManagement: true,
      }}>
        <Blocks blocks={readBlocks(board)} />
      </RenderCapabilities.Provider>,
    );

    expectContent(container);
    expectNativeLinks(container);
  });

  it.each([true, false])(
    "suppresses navigation independently of chatActions=%s",
    (chatActions) => {
      const { container } = render(
        <RenderCapabilities.Provider value={{
          chatActions,
          externalResources: false,
          trackerManagement: true,
        }}>
          <Blocks blocks={readBlocks(board)} />
        </RenderCapabilities.Provider>,
      );

      expectContent(container);
      expectRestrictedLinks(container);
    },
  );

  it("uses the actual standalone policy despite privileged outer capabilities", () => {
    const { container } = render(
      <RenderCapabilities.Provider value={{
        chatActions: true,
        externalResources: true,
        trackerManagement: true,
      }}>
        <StandaloneBoard data={board} />
      </RenderCapabilities.Provider>,
    );

    expectContent(container);
    expectRestrictedLinks(container);
  });
});
