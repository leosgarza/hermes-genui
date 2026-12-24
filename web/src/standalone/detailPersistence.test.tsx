import {
  act, fireEvent, screen, within,
} from "@testing-library/react";
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from "vitest";
import type { Root } from "react-dom/client";

import { mountStandalonePage } from "./mount";
import type { HostSendResult } from "./actions";
import type { BoardState, SaveResult } from "./stateSaveCoordinator";
import { readBlocks } from "../core/readBlocks";
import { makeSentRows } from "../blocks/table/sentRows";
import { rowKey } from "../blocks/table/pick";
import type { StructuredTable } from "../blocks/table/read";

function tableFixture() {
  return {
    type: "table",
    caption: "Destinations",
    interactive: true,
    columns: [
      { id: "name", label: "Destination", kind: "text" },
      { id: "acres", label: "Acres", kind: "number" },
    ],
    rows: [
      { name: "Alpha", acres: 10 },
      { name: "Beta", acres: 8 },
    ],
  };
}

function detailFixture(title: string) {
  return {
    type: "callout",
    title,
    text: `Read ${title}`,
    info_title: title,
    info: [tableFixture()],
  };
}

// Identical table content deliberately appears in three
// separate ownership locations.
const DATA = [
  tableFixture(),
  detailFixture("First details"),
  detailFixture("Second details"),
];

let mounted: Root | null = null;
let width = 900;
const resizeCallbacks = new Map<Element, () => void>();

const originalCapability =
  Object.getOwnPropertyDescriptor(window, "hermes");

beforeEach(() => {
  width = 900;
  resizeCallbacks.clear();

  vi.spyOn(
    HTMLElement.prototype,
    "getBoundingClientRect",
  ).mockImplementation(function (this: HTMLElement) {
    if (this.classList.contains("hb-blocks")) {
      return new DOMRect(0, 0, width, 1000);
    }

    if (this.classList.contains("hb-info-mark")) {
      return new DOMRect(40, 100, 22, 22);
    }

    if (this.classList.contains("hb-info-panel")) {
      return new DOMRect(
        0, 0, parseFloat(this.style.width) || 0, 300,
      );
    }

    return new DOMRect(0, 0, 0, 0);
  });

  vi.stubGlobal("ResizeObserver", class {
    private elements = new Set<Element>();

    constructor(private callback: () => void) {}

    observe(element: Element) {
      this.elements.add(element);
      resizeCallbacks.set(element, this.callback);
    }

    disconnect() {
      for (const element of this.elements) {
        if (resizeCallbacks.get(element) === this.callback) {
          resizeCallbacks.delete(element);
        }
      }
      this.elements.clear();
    }
  });
});

afterEach(() => {
  if (mounted) {
    act(() => mounted?.unmount());
    mounted = null;
  }

  document.body.replaceChildren();

  if (originalCapability) {
    Object.defineProperty(
      window, "hermes", originalCapability,
    );
  } else {
    Reflect.deleteProperty(window, "hermes");
  }

  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function appendJson(id: string, value: unknown) {
  const script = document.createElement("script");
  script.id = id;
  script.type = "application/json";
  script.textContent = JSON.stringify(value);
  document.body.append(script);
}

function hostFixture() {
  const requests: {
    text: string;
    resolve: (result: HostSendResult) => void;
  }[] = [];

  const send = vi.fn((text: string) =>
    new Promise<HostSendResult>((resolve) => {
      requests.push({ text, resolve });
    }),
  );

  const draft = vi.fn(async () => "drafted" as const);

  const saveState = vi.fn(
    async (_state: BoardState): Promise<SaveResult> =>
      "saved",
  );

  return {
    send,
    draft,
    saveState,
    requests,
    capability: { send, draft, saveState },

    async finish(index: number, result: HostSendResult) {
      await act(async () => {
        requests[index].resolve(result);

        for (let i = 0; i < 20; i++) {
          await Promise.resolve();
        }
      });
    },
  };
}

function openBoard(
  state: BoardState,
  host: ReturnType<typeof hostFixture>,
  board: unknown = DATA,
  capability: unknown = host.capability,
) {
  document.body.replaceChildren();

  const root = document.createElement("div");
  root.id = "hb-standalone-root";
  document.body.append(root);

  appendJson("hb-standalone-data", board);

  appendJson("hb-standalone-state", {
    current: true,
    boardVersion: 1,
    state,
  });

  Object.defineProperty(window, "hermes", {
    configurable: true,
    writable: true,
    value: capability,
  });

  act(() => {
    mounted = mountStandalonePage(document);
  });

  expect(mounted).not.toBeNull();
}

function openDetails(title: string) {
  fireEvent.click(
    screen.getByRole("button", {
      name: new RegExp(`^Details.*${title}$`),
    }),
  );

  return width >= 560
    ? screen.getByRole("dialog", { name: title })
    : screen.getByRole("region", {
        name: `Details: ${title}`,
      });
}

function closeDetails(details: HTMLElement) {
  fireEvent.click(within(details).getByRole("button", {
    name: "Close details",
  }));
}

function tick(scope: HTMLElement, name: string) {
  return within(scope).getByRole("checkbox", {
    name: `Select row ${name}`,
  }) as HTMLInputElement;
}

function marker(scope: HTMLElement, name: string) {
  return within(scope).queryByLabelText(
    `Previously sent row ${name}`,
  );
}

function submit(scope: HTMLElement, name: string) {
  fireEvent.click(tick(scope, name));

  fireEvent.click(within(scope).getByRole("button", {
    name: "Send 1 selected row to the chat",
  }));
}

function mainTable() {
  const table = document.querySelector<HTMLElement>(
    ".hb-table-structured",
  );

  expect(table).not.toBeNull();
  return table!;
}

function normalizedTables() {
  const blocks = readBlocks(DATA);

  const first = blocks[0] as StructuredTable;

  const detail = blocks[1] as unknown as {
    info: StructuredTable[];
  };

  const nested = detail.info[0];

  expect(first.structured).toBe(true);
  expect(nested.structured).toBe(true);
  expect(first.interactive).toBe(true);
  expect(nested.interactive).toBe(true);

  expect(first.path).toBe("0");
  expect(nested.path).toEqual(expect.any(String));
  expect(nested.path).not.toBe(first.path);

  return { first, nested };
}

function confirmedAlpha(table: StructuredTable) {
  const record = makeSentRows(table, [
    rowKey(table.rows[0], table.columns),
  ]);

  expect(record).not.toBeNull();
  return record!;
}

describe.each([400, 900])(
  "standalone detail persistence at %ipx",
  (size) => {
    it("does not hydrate durable records inside details", () => {
      width = size;

      const host = hostFixture();
      const { first, nested } = normalizedTables();

      openBoard({
        [first.path!]: confirmedAlpha(first),
        [nested.path!]: confirmedAlpha(nested),
      }, host);

      const main = mainTable();

      // Positive control: the same record remains valid
      // for an actual durable main-board table.
      expect(marker(main, "Alpha")).not.toBeNull();

      const details = openDetails("First details");

      expect(marker(details, "Alpha")).toBeNull();
      expect(tick(details, "Alpha").checked).toBe(false);

      expect(host.send).not.toHaveBeenCalled();
      expect(host.saveState).not.toHaveBeenCalled();
    });

    it("keeps confirmed submissions local to one opening", async () => {
      width = size;

      const host = hostFixture();

      openBoard({ historical: 42 }, host);

      const main = mainTable();
      let details = openDetails("First details");

      submit(details, "Alpha");

      expect(host.send).toHaveBeenCalledTimes(1);
      expect(host.saveState).not.toHaveBeenCalled();

      await host.finish(0, "sent");

      // Confirmation is useful while this opening lives,
      // but must never become durable board state.
      expect.soft(marker(details, "Alpha"))
        .not.toBeNull();

      expect.soft(host.saveState).not.toHaveBeenCalled();
      expect.soft(marker(main, "Alpha")).toBeNull();

      closeDetails(details);

      details = openDetails("Second details");

      expect.soft(marker(details, "Alpha")).toBeNull();
      expect.soft(tick(details, "Alpha").checked).toBe(false);

      closeDetails(details);

      details = openDetails("First details");

      expect.soft(marker(details, "Alpha")).toBeNull();
      expect.soft(tick(details, "Alpha").checked).toBe(false);

      expect(host.send).toHaveBeenCalledTimes(1);
      expect(host.saveState).not.toHaveBeenCalled();
    });

    it("does not publish a late acknowledgement to a reopened detail", async () => {
      width = size;

      const host = hostFixture();

      openBoard({}, host);

      let details = openDetails("First details");

      submit(details, "Alpha");

      expect(host.send).toHaveBeenCalledTimes(1);

      closeDetails(details);

      details = openDetails("First details");

      expect(tick(details, "Alpha").checked).toBe(false);
      expect(marker(details, "Alpha")).toBeNull();

      // Resolve the original dispatch only after
      // a different opening of the same detail exists.
      await host.finish(0, "sent");

      expect.soft(marker(details, "Alpha")).toBeNull();
      expect.soft(marker(mainTable(), "Alpha")).toBeNull();
      expect.soft(host.saveState).not.toHaveBeenCalled();

      expect(host.send).toHaveBeenCalledTimes(1);
    });
  },
);

describe("main-board persistence positive control", () => {
  it("still persists a confirmed main-board submission", async () => {
    const host = hostFixture();

    openBoard({ historical: 42 }, host);

    const main = mainTable();

    submit(main, "Beta");

    await host.finish(0, "sent");

    expect(marker(main, "Beta")).not.toBeNull();
    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.saveState).toHaveBeenCalledTimes(1);

    expect(host.saveState.mock.calls[0][0]).toEqual({
      historical: 42,
      "0": expect.objectContaining({
        kind: "sentRows",
        version: 1,
        rows: [1],
      }),
    });

    const details = openDetails("First details");

    expect(marker(details, "Beta")).toBeNull();
    expect(tick(details, "Beta").checked).toBe(false);
  });
});


// The observer mock identifies the board's actual width
// observer, rather than invoking an unrelated observer.
function resizeBoard(next: number) {
  const root = document.querySelector(".hb-blocks");
  expect(root).not.toBeNull();

  const measure = resizeCallbacks.get(root!);
  expect(measure).toBeDefined();

  act(() => {
    width = next;
    measure!();
  });
}

function visibleDetails(title: string) {
  return width >= 560
    ? screen.getByRole("dialog", { name: title })
    : screen.getByRole("region", {
        name: `Details: ${title}`,
      });
}

describe.each([400, 900])(
  "standalone detail lifecycle starting at %ipx",
  (size) => {
    it("isolates a pending acknowledgement across presentation changes", async () => {
      width = size;

      const host = hostFixture();
      openBoard({}, host);

      const old = openDetails("First details");
      submit(old, "Alpha");

      expect(host.send).toHaveBeenCalledTimes(1);

      resizeBoard(size === 400 ? 900 : 400);

      const next = visibleDetails("First details");

      expect(next).not.toBe(old);
      expect(old.isConnected).toBe(false);
      expect(tick(next, "Alpha").checked).toBe(false);

      await host.finish(0, "sent");

      expect(marker(next, "Alpha")).toBeNull();
      expect(marker(mainTable(), "Alpha")).toBeNull();
      expect(host.saveState).not.toHaveBeenCalled();
      expect(host.send).toHaveBeenCalledTimes(1);
      expect(host.draft).not.toHaveBeenCalled();
    });

    it("resets confirmed transient state across presentation changes", async () => {
      width = size;

      const host = hostFixture();
      openBoard({}, host);

      const old = openDetails("First details");

      submit(old, "Alpha");
      await host.finish(0, "sent");

      expect(marker(old, "Alpha")).not.toBeNull();

      resizeBoard(size === 400 ? 900 : 400);

      const next = visibleDetails("First details");

      expect(next).not.toBe(old);
      expect(marker(next, "Alpha")).toBeNull();
      expect(tick(next, "Alpha").checked).toBe(false);

      expect(host.send).toHaveBeenCalledTimes(1);
      expect(host.saveState).not.toHaveBeenCalled();
    });

    it("cannot confirm a pending detail submission after pagehide", async () => {
      width = size;

      const host = hostFixture();
      openBoard({}, host);

      openDetails("First details");
      submit(visibleDetails("First details"), "Alpha");

      expect(host.send).toHaveBeenCalledTimes(1);

      act(() => {
        window.dispatchEvent(new Event("pagehide"));
      });

      await host.finish(0, "sent");

      expect(marker(mainTable(), "Alpha")).toBeNull();
      expect(screen.queryByLabelText(
        "Previously sent row Alpha",
      )).toBeNull();

      act(() => {
        window.dispatchEvent(new Event("pageshow"));
      });

      expect(screen.queryByLabelText(
        "Previously sent row Alpha",
      )).toBeNull();

      expect(host.send).toHaveBeenCalledTimes(1);
      expect(host.saveState).not.toHaveBeenCalled();
      expect(host.draft).not.toHaveBeenCalled();
    });
  },
);

function chartFixture(both = true) {
  return {
    type: "chart",
    kind: "bar",
    title: "Monthly sales",
    x: ["January", "February"],
    series: [{ name: "Sales", data: [10, 20] }],
    point_info: {
      January: [tableFixture()],
      ...(both ? { February: [tableFixture()] } : {}),
    },
  };
}

function openPoint(point: "January" | "February") {
  const chart = document.querySelector(".hb-chart-svg");
  expect(chart).not.toBeNull();

  // Repeated movement reaches the requested end even
  // if the chart retained its previous keyboard pick.
  const key = point === "January"
    ? "ArrowLeft" : "ArrowRight";

  fireEvent.keyDown(chart!, { key });
  fireEvent.keyDown(chart!, { key });
  fireEvent.keyDown(chart!, { key: "Enter" });

  return screen.getByRole("dialog", {
    name: `Chart details: ${point}`,
  });
}

function closePoint(dialog: HTMLElement) {
  fireEvent.click(within(dialog).getByRole("button", {
    name: "Close chart details",
  }));
}

describe("standalone chart-point detail persistence", () => {
  it("isolates confirmed submissions from the board and other points", async () => {
    const host = hostFixture();

    openBoard({ historical: 42 }, host, [
      tableFixture(),
      chartFixture(),
    ]);

    let point = openPoint("January");

    submit(point, "Alpha");
    await host.finish(0, "sent");

    expect(marker(point, "Alpha")).not.toBeNull();
    expect(marker(mainTable(), "Alpha")).toBeNull();

    closePoint(point);

    point = openPoint("February");

    expect(marker(point, "Alpha")).toBeNull();
    expect(tick(point, "Alpha").checked).toBe(false);

    closePoint(point);

    point = openPoint("January");

    expect(marker(point, "Alpha")).toBeNull();
    expect(tick(point, "Alpha").checked).toBe(false);

    expect(host.send).toHaveBeenCalledTimes(1);
    expect(host.saveState).not.toHaveBeenCalled();
  });

  it("cannot apply a late acknowledgement to a reopened point", async () => {
    const host = hostFixture();

    openBoard({}, host, [
      tableFixture(),
      chartFixture(),
    ]);

    let point = openPoint("January");

    submit(point, "Alpha");
    closePoint(point);

    point = openPoint("January");

    expect(marker(point, "Alpha")).toBeNull();
    expect(tick(point, "Alpha").checked).toBe(false);

    await host.finish(0, "sent");

    expect(marker(point, "Alpha")).toBeNull();
    expect(marker(mainTable(), "Alpha")).toBeNull();
    expect(host.saveState).not.toHaveBeenCalled();
    expect(host.send).toHaveBeenCalledTimes(1);
  });

  it("disables the actual chart-point Ask action without chat", () => {
    const host = hostFixture();

    openBoard({}, host, [chartFixture(false)], {});

    const point = openPoint("February");

    const ask = within(point).getByRole("button", {
      name: "Ask about this point",
    }) as HTMLButtonElement;

    expect(ask.disabled).toBe(true);

    fireEvent.click(ask);

    expect(point.isConnected).toBe(true);
    expect(host.send).not.toHaveBeenCalled();
    expect(host.draft).not.toHaveBeenCalled();
    expect(host.saveState).not.toHaveBeenCalled();
  });
});
