import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import catalog from "../../../core/catalog.json";
import { Blocks } from "../core/Blocks";
import { readBlocksNoted } from "../core/readBlocks";
import { RenderCapabilities } from "../core/renderCapabilities";
import { BlockActions } from "../host/actions";
import { StandaloneBoard } from "./StandaloneBoard";

afterEach(cleanup);

const form = {
  type: "form",
  title: "Plan a visit",
  submit: "Submit plan",
  fields: [{ id: "destination", kind: "text", label: "Destination", required: true }],
};

const table = {
  type: "table",
  columns: [{ id: "name", label: "Name" }],
  rows: [{ name: "First destination" }],
  interactive: true,
};

const widget = {
  type: "widget",
  version: 1,
  id: "local-calculation",
  title: "Local calculation",
  state: {
    count: { type: "number", label: "Count", min: 0, max: 10, step: 1, initial: 2 },
  },
  view: [
    { kind: "number", id: "result", expr: { get: "state.count" } },
    {
      kind: "button", id: "change", label: "Change count",
      action: { op: "set", state: "count", value: 5 },
    },
    { kind: "button", id: "reset", label: "Reset count", action: { op: "reset" } },
    {
      kind: "button", id: "draft", label: "Draft calculation",
      action: { op: "fill", message: "Review calculation", fields: ["count"] },
    },
  ],
};

const board = {
  blocks: [
    { type: "actions", items: [{ label: "Choose plan", run: "Choose this plan" }] },
    { type: "button", label: "Run plan", run: "Run the plan" },
    form,
    table,
    widget,
    { type: "list", items: [{ title: "Choose listing", run: "Review listing" }] },
    { type: "tiles", items: [{ title: "Choose tile", ask: "Review tile" }] },
    {
      type: "prepared",
      groups: [{
        title: "Gift ideas",
        ideas: [
          { title: "Cake", note: "Bakery", photo: "https://example.com/cake.jpg" },
          { title: "Flowers", note: "Florist", photo: "https://example.com/flowers.jpg" },
        ],
        ask: { label: "Help with gifts", text: "Help me choose gifts" },
      }],
    },
    {
      type: "tracker",
      need: [{ id: "bill", title: "Utility bill", state: "open", help: "Help with bill" }],
      handled: [],
    },
  ],
  follow_ups: [{ label: "Continue planning", run: "Continue the plan" }],
};

const restricted = {
  externalResources: false,
  trackerManagement: false,
  chatActions: false,
};

function button(name: string): HTMLButtonElement {
  return screen.getByRole("button", { name }) as HTMLButtonElement;
}

describe("standalone chat capabilities", () => {
  it("keeps a form editable and rejects even a programmatic submit", () => {
    const send = vi.fn(async () => "sent" as const);
    const fill = vi.fn();

    const { container } = render(
      <RenderCapabilities.Provider value={restricted}>
        <BlockActions.Provider value={{ send, fill }}>
          <Blocks blocks={readBlocksNoted([form]).blocks} />
        </BlockActions.Provider>
      </RenderCapabilities.Provider>
    );

    const field = screen.getByRole("textbox", { name: "Destination" }) as HTMLInputElement;

    expect(field.disabled).toBe(false);
    fireEvent.change(field, { target: { value: "Kyoto" } });
    expect(field.value).toBe("Kyoto");

    expect(button("Submit plan").disabled).toBe(true);

    fireEvent.click(button("Submit plan"));
    fireEvent.submit(container.querySelector("form")!);

    expect(send).not.toHaveBeenCalled();
    expect(fill).not.toHaveBeenCalled();
    expect(container.querySelector(".hb-form-sent, .hb-form-done")).toBeNull();
    expect(container.querySelector("fieldset")?.disabled).toBe(false);
    expect(field.value).toBe("Kyoto");
  });

  it("disables chat actions without inheriting a privileged outer context", () => {
    const send = vi.fn(async () => "sent" as const);
    const fill = vi.fn();
    const rest = vi.fn(async () => ({}));

    const { container } = render(
      <RenderCapabilities.Provider value={{
        externalResources: true, trackerManagement: true, chatActions: true,
      }}>
        <BlockActions.Provider value={{ send, fill, rest, blockId: "7f3a09bc" }}>
          <StandaloneBoard data={board} />
        </BlockActions.Provider>
      </RenderCapabilities.Provider>
    );

    for (const name of [
      "Choose plan", "Run plan", "Submit plan",
      "Draft calculation", "Choose listing", "Choose tile",
      "Help with bill", "Continue planning",
    ]) {
      const action = button(name);
      expect(action.disabled, name).toBe(true);
      fireEvent.click(action);
    }

    const ideas = container.querySelectorAll<HTMLButtonElement>(".hb-prep-idea");
    expect(ideas.length).toBe(2);
    for (const idea of ideas) {
      expect(idea.disabled).toBe(true);
      fireEvent.click(idea);
    }

    const ask = button("Help with gifts");
    expect(ask.disabled).toBe(true);
    fireEvent.click(ask);

    const row = screen.getByRole("checkbox", {
      name: "Select row First destination",
    }) as HTMLInputElement;

    fireEvent.click(row);
    expect(row.checked).toBe(true);

    const sendRows = screen.getByRole("button", {
      name: "Send 1 selected row to the chat",
    }) as HTMLButtonElement;

    expect(sendRows.disabled).toBe(true);
    fireEvent.click(sendRows);

    fireEvent.submit(container.querySelector("form")!);

    expect(send).not.toHaveBeenCalled();
    expect(fill).not.toHaveBeenCalled();
    expect(rest).not.toHaveBeenCalled();
    expect(container.querySelector(".hb-form-done")).toBeNull();
    expect(container.textContent).not.toContain("Sent to chat.");
  });

  it("keeps local widget set and reset actions enabled", () => {
    const { container } = render(<StandaloneBoard data={[widget]} />);
    const value = () => container.querySelector(".hb-widget-figure-value")?.textContent;

    expect(value()).toBe("2");
    expect(button("Change count").disabled).toBe(false);
    fireEvent.click(button("Change count"));
    expect(value()).toBe("5");

    expect(button("Draft calculation").disabled).toBe(true);
    expect(button("Reset count").disabled).toBe(false);
    fireEvent.click(button("Reset count"));
    expect(value()).toBe("2");
  });

  it("keeps native form submission enabled under the existing default policy", () => {
    const send = vi.fn(async () => "sent" as const);

    render(
      <BlockActions.Provider value={{ send, fill: vi.fn() }}>
        <Blocks blocks={readBlocksNoted([form]).blocks} />
      </BlockActions.Provider>
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Destination" }), {
      target: { value: "Kyoto" },
    });

    expect(button("Submit plan").disabled).toBe(false);
    fireEvent.click(button("Submit plan"));
    expect(send).toHaveBeenCalledTimes(1);
  });
});


describe("calendar and upcoming-event capabilities", () => {
  it("keeps calendar content but disables its composer action", () => {
    const example = catalog.blocks.find((block) => block.kind === "calendar")!.example;
    const ask = "Review the calendar with me";
    const raw = { ...example, ask };
    const noted = readBlocksNoted([raw]);

    expect(noted.blocks).toHaveLength(1);

    const block = noted.blocks[0];
    if (block.type !== "calendar") throw new Error("Calendar fixture did not read");

    expect(block.events.length).toBeGreaterThan(0);
    expect(block.ask).toBe(ask);

    const send = vi.fn(async () => "sent" as const);
    const fill = vi.fn();

    const native = render(
      <BlockActions.Provider value={{ send, fill }}>
        <Blocks blocks={noted.blocks} />
      </BlockActions.Provider>
    );

    const nativeAsk = button("Ask about it");
    expect(nativeAsk.disabled).toBe(false);
    fireEvent.click(nativeAsk);
    expect(fill).toHaveBeenCalledWith(ask);

    native.unmount();
    fill.mockClear();

    const standalone = render(
      <BlockActions.Provider value={{ send, fill }}>
        <StandaloneBoard data={[raw]} />
      </BlockActions.Provider>
    );

    for (const event of block.events) {
      expect(standalone.container.textContent).toContain(event.title);
    }

    const standaloneAsk = button("Ask about it");
    expect(standaloneAsk.disabled).toBe(true);
    fireEvent.click(standaloneAsk);

    expect(fill).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
    expect(standalone.container.querySelector(".hb-block-failed")).toBeNull();
  });

  it("keeps upcoming-event cards readable but disables every composer action", () => {
    const example = catalog.blocks.find((block) => block.kind === "upnext")!.example;
    const noted = readBlocksNoted([example]);

    expect(noted.blocks).toHaveLength(1);

    const block = noted.blocks[0];
    if (block.type !== "upnext") throw new Error("UpNext fixture did not read");

    expect(block.items.length).toBeGreaterThan(0);

    const send = vi.fn(async () => "sent" as const);
    const fill = vi.fn();

    const native = render(
      <BlockActions.Provider value={{ send, fill }}>
        <Blocks blocks={noted.blocks} />
      </BlockActions.Provider>
    );

    const nativeCards =
      native.container.querySelectorAll<HTMLButtonElement>(".hb-up-card");

    expect(nativeCards.length).toBe(block.items.length);

    nativeCards.forEach((card, i) => {
      const item = block.items[i];

      expect(card.disabled).toBe(false);
      expect(card.textContent).toContain(item.title);
      fireEvent.click(card);
      expect(fill).toHaveBeenNthCalledWith(
        i + 1,
        item.ask ?? `Tell me about ${item.title}`,
      );
    });

    native.unmount();
    fill.mockClear();

    const standalone = render(
      <BlockActions.Provider value={{ send, fill }}>
        <StandaloneBoard data={[example]} />
      </BlockActions.Provider>
    );

    const standaloneCards =
      standalone.container.querySelectorAll<HTMLButtonElement>(".hb-up-card");

    expect(standaloneCards.length).toBe(block.items.length);

    standaloneCards.forEach((card, i) => {
      expect(card.disabled).toBe(true);
      expect(card.textContent).toContain(block.items[i].title);
      fireEvent.click(card);
    });

    expect(fill).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
    expect(standalone.container.querySelector(".hb-block-failed")).toBeNull();
  });
});
