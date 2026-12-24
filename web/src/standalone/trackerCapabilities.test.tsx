import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RenderCapabilities } from "../core/renderCapabilities";
import { BlockActions } from "../host/actions";
import { StandaloneBoard } from "./StandaloneBoard";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const data = [{
  type: "tracker",
  need: [{
    id: "bill",
    title: "Example utility bill",
    amount: "$42",
    state: "overdue",
    stateText: "Overdue",
    link: { label: "View bill", url: "https://example.com/bill" },
    details: { from: "Utility provider", about: ["Payment due"] },
  }],
  handled: [{
    id: "paid",
    title: "Completed payment",
    kind: "closed",
    verb: "Paid",
    reopen: true,
    why: "Payment confirmed",
  }],
}];

describe("standalone tracker capabilities", () => {
  it("switches views and remounts without reading or writing browser storage", () => {
    const read = vi.spyOn(Storage.prototype, "getItem").mockReturnValue("done");
    const write = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {});

    const first = render(<StandaloneBoard data={data} />);

    expect(screen.getByRole("tab", { name: /Needs you/ })
      .getAttribute("aria-selected")).toBe("true");

    expect(first.container.textContent).toContain("Example utility bill");
    expect(first.container.textContent).toContain("Payment due");
    expect(first.container.textContent).toContain("View bill (link unavailable)");
    expect(first.container.querySelector("a[href]")).toBeNull();
    expect(first.container.querySelector("details summary")?.textContent).toBe("Details");

    fireEvent.click(screen.getByRole("tab", { name: /Handled/ }));

    expect(first.container.textContent).toContain("Completed payment");
    expect(first.container.textContent).toContain("Payment confirmed");
    expect(first.container.querySelector(".hb-tr-pulse")).toBeNull();
    expect(screen.queryByRole("button", { name: "Reopen" })).toBeNull();

    first.unmount();

    const second = render(<StandaloneBoard data={data} />);

    expect(screen.getByRole("tab", { name: /Needs you/ })
      .getAttribute("aria-selected")).toBe("true");

    second.unmount();

    expect(read).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();
  });

  it("does not inherit tracker management or REST access from an outer provider", () => {
    const rest = vi.fn(async () => ({}));

    const { container } = render(
      <RenderCapabilities.Provider value={{
        externalResources: true,
        trackerManagement: true,
        chatActions: true,
      }}>
        <BlockActions.Provider value={{
          send: async () => "sent",
          fill: vi.fn(),
          rest,
        }}>
          <StandaloneBoard data={data} />
        </BlockActions.Provider>
      </RenderCapabilities.Provider>
    );

    expect(container.querySelector("a[href]")).toBeNull();

    fireEvent.click(screen.getByRole("tab", { name: /Handled/ }));

    expect(screen.queryByRole("button", { name: "Reopen" })).toBeNull();
    expect(container.textContent).toContain("Completed payment");
    expect(container.textContent).toContain("Tracker snapshot");

    expect(rest).not.toHaveBeenCalled();
  });
});
