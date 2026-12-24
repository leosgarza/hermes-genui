import { afterEach, describe, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { StandaloneBoard } from "./StandaloneBoard";

afterEach(cleanup);

function boardFixture() {
  return [
    {
      type: "tabs",
      tabs: [
        {
          label: "Plan",
          children: [
            {
              type: "checklist",
              items: ["Pack a coat"],
            },
            {
              type: "form",
              id: "trip",
              title: "Trip details",
              fields: [
                {
                  id: "destination",
                  kind: "text",
                  label: "Destination",
                },
              ],
            },
          ],
        },
        {
          label: "Other",
          children: [
            {
              type: "checklist",
              items: ["Pack a coat"],
            },
          ],
        },
      ],
    },
  ];
}

function tick() {
  return screen.getByRole("checkbox", {
    name: "Pack a coat",
  });
}

function destination() {
  return screen.getByRole("textbox", {
    name: "Destination",
  }) as HTMLInputElement;
}

function selectTab(name: string) {
  fireEvent.click(screen.getByRole("tab", { name }));
}

describe("standalone board state lifetime", () => {
  it("supports local checklist and draft edits", () => {
    render(<StandaloneBoard data={boardFixture()} />);

    expect(tick().getAttribute("aria-checked")).toBe("false");
    expect(destination().value).toBe("");

    fireEvent.click(tick());
    fireEvent.change(destination(), {
      target: { value: "Catskills" },
    });

    expect(tick().getAttribute("aria-checked")).toBe("true");
    expect(destination().value).toBe("Catskills");
  });

  it("retains checklist ticks across tab remounts without leaking to another tab", () => {
    render(<StandaloneBoard data={boardFixture()} />);

    fireEvent.click(tick());
    expect(tick().getAttribute("aria-checked")).toBe("true");

    selectTab("Other");

    // Identical checklist content in a different tab is
    // a different state slot.
    expect(tick().getAttribute("aria-checked")).toBe("false");

    selectTab("Plan");

    expect(tick().getAttribute("aria-checked")).toBe("true");
  });

  it("retains an unsent draft across tab remounts", () => {
    render(<StandaloneBoard data={boardFixture()} />);

    fireEvent.change(destination(), {
      target: { value: "Catskills" },
    });

    expect(destination().value).toBe("Catskills");

    selectTab("Other");

    expect(
      screen.queryByRole("textbox", {
        name: "Destination",
      }),
    ).toBeNull();

    selectTab("Plan");

    expect(destination().value).toBe("Catskills");
  });

  it("starts a new disconnected board without the previous board's answers", () => {
    const first = render(
      <StandaloneBoard data={boardFixture()} />,
    );

    fireEvent.click(tick());
    fireEvent.change(destination(), {
      target: { value: "Catskills" },
    });

    expect(tick().getAttribute("aria-checked")).toBe("true");
    expect(destination().value).toBe("Catskills");

    first.unmount();

    render(<StandaloneBoard data={boardFixture()} />);

    expect(tick().getAttribute("aria-checked")).toBe("false");
    expect(destination().value).toBe("");
  });
});
