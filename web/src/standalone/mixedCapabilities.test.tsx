import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Blocks } from "../core/Blocks";
import { readBlocksNoted } from "../core/readBlocks";
import { StandaloneBoard } from "./StandaloneBoard";

afterEach(cleanup);

const url = (path: string) => `https://example.com/${path}`;

const flip = {
  type: "flip",
  title: "Study cards",
  cards: [
    { front: "Question one", back: "Answer one", image: url("flip.jpg") },
  ],
};

const list = {
  type: "list",
  items: [
    {
      title: "Reference listing",
      subtitle: "Listing details",
      value: "4.5",
      image: url("list.jpg"),
      url: url("listing"),
    },
  ],
};

const prepared = {
  type: "prepared",
  groups: [
    {
      title: "Gift ideas",
      ideas: [
        { title: "Cake", note: "Local bakery", photo: url("cake.jpg") },
        { title: "Flowers", note: "Local florist", photo: url("flowers.jpg") },
      ],
    },
  ],
};

const steps = {
  type: "steps",
  title: "Instructions",
  items: [
    { title: "First step", text: "Start here", image: url("first.jpg") },
    { title: "Second step", text: "Finish here", image: url("second.jpg") },
  ],
};

const table = {
  type: "table",
  caption: "Reference table",
  columns: [
    { id: "name", label: "Name", kind: "link" },
    { id: "references", label: "Sources", kind: "sources" },
  ],
  rows: [
    {
      name: { text: "First item", url: url("table-cell") },
      sources: [{ label: "Reference source", url: url("table-source") }],
    },
    { name: "Second item" },
  ],
  interactive: true,
};

const tiles = {
  type: "tiles",
  items: [
    { title: "Scenic tile", subtitle: "A description", image: url("tile.jpg") },
  ],
};

const widget = {
  type: "widget",
  version: 1,
  id: "mixed",
  title: "Mixed resource widget",
  state: {
    quantity: {
      type: "number",
      label: "Quantity",
      initial: 3,
      min: 1,
      max: 10,
      step: 1,
    },
  },
  computed: {
    total: { op: "mul", args: [{ get: "state.quantity" }, 2] },
  },
  view: [
    {
      kind: "stack",
      id: "content",
      children: [
        { kind: "image", id: "photo", url: url("widget.jpg"), alt: "Widget picture" },
        { kind: "link", id: "link", url: url("widget-link"), text: "Widget reference" },
        { kind: "block", id: "table", spec: table },
        {
          kind: "block",
          id: "source",
          spec: { type: "source", text: "Widget citation", url: url("widget-source") },
        },
      ],
    },
    { kind: "input", id: "q", control: "slider", state: "quantity", label: "Quantity" },
    { kind: "number", id: "n", label: "Total", expr: { get: "computed.total" } },
    { kind: "button", id: "r", label: "Reset", action: { op: "reset" } },
  ],
};

const cases = [
  {
    name: "flip",
    data: flip,
    images: ["flip.jpg"],
    links: [],
    labels: ["Question one", "Answer one"],
  },
  {
    name: "list",
    data: list,
    images: ["list.jpg"],
    links: ["listing"],
    labels: ["Reference listing", "Listing details", "4.5"],
  },
  {
    name: "prepared",
    data: prepared,
    images: ["cake.jpg", "flowers.jpg"],
    links: [],
    labels: ["Cake", "Local bakery", "Flowers", "Local florist"],
  },
  {
    name: "steps",
    data: steps,
    images: ["first.jpg"],
    links: [],
    labels: ["First step", "Start here"],
  },
  {
    name: "table",
    data: table,
    images: [],
    links: ["table-cell", "table-source"],
    labels: ["First item", "Second item", "Reference source"],
  },
  {
    name: "tiles",
    data: tiles,
    images: ["tile.jpg"],
    links: [],
    labels: ["Scenic tile", "A description"],
  },
  {
    name: "widget including embedded blocks",
    data: widget,
    images: ["widget.jpg"],
    links: ["widget-link", "table-cell", "table-source", "widget-source"],
    labels: ["Widget reference", "Widget citation", "First item", "Reference source"],
  },
];

describe("mixed-content capability restrictions", () => {
  it.each(cases)("preserves native resources and restricts standalone $name", (fixture) => {
    const noted = readBlocksNoted([fixture.data]);

    expect(noted.blocks).toHaveLength(1);

    const native = render(<Blocks blocks={noted.blocks} />);

    expect(
      Array.from(native.container.querySelectorAll("img"), img => img.getAttribute("src")).sort()
    ).toEqual(fixture.images.map(url).sort());

    expect(
      Array.from(native.container.querySelectorAll("a[href]"), a => a.getAttribute("href")).sort()
    ).toEqual(fixture.links.map(url).sort());

    expect(native.container.querySelector(".hb-block-failed")).toBeNull();

    native.unmount();

    const standalone = render(<StandaloneBoard data={[fixture.data]} />);

    expect(standalone.container.querySelector("img, a[href], [download]")).toBeNull();

    for (const label of fixture.labels) {
      expect(standalone.container.textContent).toContain(label);
    }

    expect(standalone.container.querySelector(".hb-block-failed")).toBeNull();

    if (fixture.name === "flip") {
      expect(standalone.container.querySelector(".hb-flip-tall")).toBeNull();
    }

    if (fixture.name === "list") {
      expect(standalone.container.querySelector(".hb-list-initial")).not.toBeNull();
      expect(standalone.container.querySelector(".hb-list-chevron")).toBeNull();
    }

    if (fixture.name.startsWith("widget")) {
      expect(standalone.container.textContent).toContain("Widget picture");
    }
  });

  it("keeps flash cards interactive without remote photos", () => {
    const { container } = render(<StandaloneBoard data={[flip]} />);

    const card = screen.getByRole("button", { name: /Question one/ });

    expect(card.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(card);

    expect(card.getAttribute("aria-pressed")).toBe("true");
    expect(container.textContent).toContain("Answer one");
    expect(container.querySelector("img")).toBeNull();

    fireEvent.click(card);

    expect(card.getAttribute("aria-pressed")).toBe("false");
  });

  it("keeps step navigation working without loading subsequent photos", () => {
    const { container } = render(<StandaloneBoard data={[steps]} />);

    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(container.textContent).toContain("Finish here");
    expect(container.querySelector("img")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Back" }));

    expect(container.textContent).toContain("Start here");
    expect(container.querySelector("img")).toBeNull();
  });

  it("keeps table filtering and local row selection working", () => {
    const { container } = render(<StandaloneBoard data={[table]} />);

    fireEvent.change(screen.getByRole("searchbox", { name: "Filter rows" }), {
      target: { value: "Second item" },
    });

    expect(container.textContent).not.toContain("First item");
    expect(container.textContent).toContain("Second item");

    const checkbox = screen.getByRole("checkbox", {
      name: "Select row Second item",
    }) as HTMLInputElement;

    fireEvent.click(checkbox);

    expect(checkbox.checked).toBe(true);
    expect(container.querySelector("a[href]")).toBeNull();
  });

  it("keeps widget expressions, sliders and reset working", () => {
    const { container } = render(<StandaloneBoard data={[widget]} />);

    const result = () =>
      container.querySelector(".hb-widget-figure-value")?.textContent;

    expect(result()).toBe("6");

    fireEvent.change(screen.getByRole("slider"), {
      target: { value: "5" },
    });

    expect(result()).toBe("10");
    expect(container.querySelector("img, a[href]")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));

    expect(result()).toBe("6");
    expect(container.querySelector("img, a[href]")).toBeNull();
  });
});


describe("standalone opt-in mixed photos", () => {
  it.each(cases)("allows only the photos in $name", (fixture) => {
    const { container } = render(<StandaloneBoard data={[fixture.data]} remoteImages={true} />);
    expect(Array.from(container.querySelectorAll("img"), img => img.getAttribute("src")).sort())
      .toEqual(fixture.images.map(url).sort());
    expect(container.querySelector("a[href], [download]")).toBeNull();
    expect(container.querySelector(".hb-block-failed")).toBeNull();
  });
});
