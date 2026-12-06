import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BlockActions } from "../host/actions";
import { Blocks } from "./Blocks";
import { readBlocks } from "./readBlocks";

afterEach(cleanup);

function mount(spec: Record<string, unknown>) {
  const send = vi.fn(async () => "sent" as const);
  render(<BlockActions.Provider value={{ send, fill: () => {} }}><Blocks blocks={readBlocks([spec])} /></BlockActions.Provider>);
  return send;
}

function open(label: string) {
  fireEvent.click(screen.getByRole("button", { name: `Show details for ${label}` }));
  return screen.getByRole("dialog", { name: `Details: ${label}` });
}

describe("shared item details", () => {
  it("opens one KPI's shared list and uses the existing Ask action", () => {
    const send = mount({ type: "kpis", items: [
      { label: "Revenue", value: 42, details: ["Invoice 42", { label: "Ledger", note: "matched" }] },
      { label: "Returns", value: 3, details: ["Return 3"] },
    ] });
    const dialog = open("Revenue");
    expect(dialog.textContent).toContain("Invoice 42");
    expect(dialog.textContent).toContain("matched");
    expect(dialog.textContent).not.toContain("Return 3");
    fireEvent.click(screen.getByRole("button", { name: "Ask about this" }));
    expect(send).toHaveBeenCalledWith(expect.stringContaining("Revenue"));
  });

  it("opens stat details through the same shared dialog", () => {
    mount({ type: "stat", label: "Saved", value: 120, details: ["Receipt"] });
    expect(open("Saved").textContent).toContain("Receipt");
  });

  it("keeps project-card actions separate from its details dialog", () => {
    const send = mount({ type: "cards", items: [{ title: "North", status: "active",
      action: { label: "Open project", run: "Open North" }, details: ["Budget: approved"] }] });
    expect(open("North").textContent).toContain("Budget: approved");
    expect(screen.getByRole("button", { name: "Open project" })).toBeTruthy();
    expect(send).not.toHaveBeenCalled();
  });

  it("opens details for the single progress reading", () => {
    mount({ type: "progress", title: "Sprint", value: 5, goal: 10, details: ["Two reviews left"] });
    const dialog = open("Sprint");
    expect(dialog.textContent).toContain("Two reviews left");
    expect(dialog.textContent).toContain("Progress");
  });

  it("applies the shared 200-item cap across cards in one block", () => {
    const cards = Array.from({ length: 11 }, (_, i) => ({
      title: `Project ${i + 1}`,
      details: Array.from({ length: 20 }, (_, j) => `Source ${i + 1}-${j + 1}`),
    }));
    mount({ type: "cards", items: cards });
    expect(screen.getAllByRole("button", { name: /^Show details for Project/ })).toHaveLength(10);
  });

  it("keeps a list row's existing run action separate from details", () => {
    const send = mount({ type: "list", items: [{ title: "Hotel", run: "Book hotel", details: ["Breakfast included"] }] });
    expect(open("Hotel").textContent).toContain("Breakfast included");
    fireEvent.click(screen.getByRole("button", { name: "Hotel" }));
    expect(send).toHaveBeenCalledWith("Book hotel");
  });

  it("keeps structured-row details with the record", () => {
    mount({ type: "table", caption: "Registry", columns: [{ id: "name", label: "Name" }],
      rows: [{ cells: { name: { text: "Record 11" } }, details: ["Source record eleven"] }] });
    expect(open("Record 11").textContent).toContain("Source record eleven");
  });

  it("opens one timeline stop's details", () => {
    mount({ type: "timeline", groups: [{ label: "Today", items: [
      { time: "09:00", title: "Review", place: "HQ", details: ["Bring the file"] },
    ] }] });
    const dialog = open("Review");
    expect(dialog.textContent).toContain("Bring the file");
    expect(dialog.textContent).toContain("09:00");
  });

  it("opens details for the selected walkthrough step", () => {
    mount({ type: "steps", items: [
      { title: "Review", details: ["Step evidence"] }, { title: "Approve" },
    ] });
    expect(open("Review").textContent).toContain("Step evidence");
  });
});
