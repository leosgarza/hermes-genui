import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DetailItems, type DetailItem } from "./DetailItems";

const items: DetailItem[] = [
  "Job A",
  { label: "Job B", note: "Batch 8", run: "Tell me about Job B" },
];

describe("shared detail items", () => {
  it("shows labels and notes, and routes only actionable items to the caller", () => {
    const onRun = vi.fn();
    render(<DetailItems items={items} onRun={onRun} />);

    expect(screen.getByRole("list", { name: "Details" })).toBeTruthy();
    expect(screen.getByText("Job A")).toBeTruthy();
    expect(screen.getByText("Batch 8")).toBeTruthy();
    const action = screen.getByRole("button", { name: "Job B" });
    fireEvent.click(action);
    expect(onRun).toHaveBeenCalledOnce();
    expect(onRun).toHaveBeenCalledWith("Tell me about Job B");
  });
});
