import { afterEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import type { Root } from "react-dom/client";

import { StandaloneBoard } from "./StandaloneBoard";
import { mountStandalonePage } from "./mount";
import {
  StateSaveCoordinator,
  type BoardState,
  type SaveResult,
} from "./stateSaveCoordinator";
import { readBlocks } from "../core/readBlocks";
import {
  canonicalize,
  eachSlot,
  identityOf,
  kkey,
} from "../core/living-identity";

let mounted: Root | null = null;

const originalCapability =
  Object.getOwnPropertyDescriptor(window, "hermes");

const disposers: (() => void)[] = [];

afterEach(() => {
  if (mounted !== null) {
    act(() => mounted?.unmount());
    mounted = null;
  }

  cleanup();

  for (const dispose of disposers.splice(0)) {
    dispose();
  }

  document.body.replaceChildren();

  if (originalCapability) {
    Object.defineProperty(
      window,
      "hermes",
      originalCapability,
    );
  } else {
    Reflect.deleteProperty(window, "hermes");
  }
});

const CALCULATOR = {
  type: "calculator",
  title: "Home loan",
  inputs: [{
    id: "p",
    label: "Loan",
    min: 1000000,
    max: 10000000,
    step: 100000,
    value: 4000000,
    unit: "₹",
  }],
  outputs: [{
    label: "EMI",
    formula: "emi(p, 8.5, 20)",
    unit: "₹",
  }],
};

const SIMULATOR = {
  type: "simulate",
  title: "Interest simulation",
  t: {
    name: "years",
    to: 30,
    step: 1,
    unit: "years",
    speed: 1.25,
  },
  inputs: [{
    name: "rate",
    label: "Interest per year",
    min: 6,
    max: 14,
    step: 0.5,
    value: 10,
    unit: "%",
  }],
  values: { P: 100000 },
  view: {
    kind: "dots",
    per: 10000,
    piles: [
      {
        name: "Simple interest",
        formula: "P * (1 + rate / 100 * years)",
      },
      {
        name: "Compound interest",
        formula: "P * (1 + rate / 100) ^ years",
      },
    ],
  },
  unit: "₹",
};

const CHECKLIST = {
  type: "checklist",
  items: ["Pack a coat", "Pack boots"],
};

const DATA = [
  {
    type: "tabs",
    tabs: [
      {
        label: "Work",
        children: [
          CALCULATOR,
          SIMULATOR,
        ],
      },
      {
        label: "Away",
        children: [
          { type: "heading", text: "Away content" },
        ],
      },
    ],
  },
  CHECKLIST,
  {
    type: "tabs",
    tabs: [
      {
        label: "First detail",
        children: [
          { type: "heading", text: "First detail content" },
        ],
      },
      {
        label: "Second detail",
        children: [
          { type: "heading", text: "Second detail content" },
        ],
      },
    ],
  },
];

function historicalAnswers(): BoardState {
  const state: BoardState = {};

  // Generate the exact native state keys from normalized
  // blocks rather than inventing arbitrary legacy keys.
  eachSlot(readBlocks(DATA), (block, full) => {
    const type = (block as { type?: string }).type;

    if (type === "calculator") {
      state[kkey(full)] = { p: 9000000 };
    }

    if (type === "simulate") {
      state[kkey(full)] = { rate: 14 };
      state[kkey(full + "~view")] = "chart";
    }

    if (type === "tabs") {
      state[kkey(full)] = 1;
    }
  });

  return state;
}

function storeFixture(initial: BoardState) {
  const saveState = vi.fn(
    async (_state: BoardState): Promise<SaveResult> =>
      "saved",
  );

  const persistence = new StateSaveCoordinator(
    initial,
    saveState,
  );

  disposers.push(() => persistence.dispose());

  return { persistence, saveState };
}

function slider(name: string | RegExp): HTMLInputElement {
  return screen.getByRole("slider", {
    name,
  }) as HTMLInputElement;
}

function move(name: string | RegExp, value: string) {
  fireEvent.change(slider(name), {
    target: { value },
  });
}

function selectTab(name: string) {
  fireEvent.click(screen.getByRole("tab", { name }));
}

function expectTab(name: string, selected: boolean) {
  expect(
    screen.getByRole("tab", { name })
      .getAttribute("aria-selected"),
  ).toBe(String(selected));
}

function expectView(name: string, selected: boolean) {
  expect(
    screen.getByRole("button", { name })
      .getAttribute("aria-pressed"),
  ).toBe(String(selected));
}

function expectTick(name: string, checked: boolean) {
  expect(
    screen.getByRole("checkbox", { name })
      .getAttribute("aria-checked"),
  ).toBe(String(checked));
}

function appendJson(id: string, data: unknown) {
  const script = document.createElement("script");

  script.id = id;
  script.type = "application/json";
  script.textContent = JSON.stringify(data);

  document.body.append(script);
}

function openDocument(
  data: unknown,
  metadata: unknown,
  capability: unknown,
) {
  document.body.replaceChildren();

  const root = document.createElement("div");
  root.id = "hb-standalone-root";

  document.body.append(root);

  appendJson("hb-standalone-data", data);
  appendJson("hb-standalone-state", metadata);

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

describe("standalone transient and native compatibility", () => {
  it("keeps transient answers local, ignores old native answers and resets on reopen", async () => {
    const historical = historicalAnswers();

    // Calculator, simulator inputs, simulator view,
    // first and second independent top-level tab groups.
    expect(Object.keys(historical)).toHaveLength(5);

    const host = storeFixture(historical);

    const view = render(
      <StandaloneBoard
        data={DATA}
        persistence={host.persistence}
      />,
    );

    // Historical native answers must not hydrate these
    // transient standalone controls.
    expectTab("Work", true);
    expectTab("First detail", true);

    expect(slider(/Loan/).value).toBe("4000000");
    expect(slider(/Interest per year/).value).toBe("10");
    expect(slider("years").value).toBe("30");

    expectView("Dots", true);

    expect(screen.queryByText("₹34,713"))
      .not.toBeNull();

    expect(host.saveState).not.toHaveBeenCalled();

    move(/Loan/, "8000000");
    move(/Interest per year/, "6");
    move("years", "10");

    expect(screen.queryByText("₹69,426"))
      .not.toBeNull();

    fireEvent.click(screen.getByRole("button", {
      name: "Line chart",
    }));

    selectTab("Second detail");

    expectTab("Second detail", true);
    expectView("Line chart", true);

    expect(host.saveState).not.toHaveBeenCalled();

    // Hide the calculator and simulator subtree.
    // The separate top-level tab group remains selected.
    selectTab("Away");

    expectTab("Away", true);
    expectTab("Second detail", true);

    expect(
      screen.queryByRole("slider", { name: /Loan/ }),
    ).toBeNull();

    selectTab("Work");

    // Board-local answers survive a panel remount.
    expect(slider(/Loan/).value).toBe("8000000");
    expect(slider(/Interest per year/).value).toBe("6");

    expectTab("Second detail", true);
    expectView("Line chart", true);

    // Playback position is component-local, not a
    // persistent answer or a board-memory answer.
    expect(slider("years").value).toBe("30");

    expect(host.saveState).not.toHaveBeenCalled();

    // A durable edit must preserve old unknown keys
    // without including any new transient answers.
    await act(async () => {
      fireEvent.click(screen.getByRole("checkbox", {
        name: "Pack a coat",
      }));
    });

    expect(host.saveState.mock.calls).toEqual([
      [{
        ...historical,
        "1": [0],
      }],
    ]);

    expect(
      screen.queryByText("Board state: Saved"),
    ).not.toBeNull();

    const saved = host.saveState.mock.calls[0][0];

    view.unmount();

    const reopened = storeFixture(saved);

    render(
      <StandaloneBoard
        data={DATA}
        persistence={reopened.persistence}
      />,
    );

    // Fresh owner: durable ticks return, transient
    // answers and both tab selections return to defaults.
    expectTick("Pack a coat", true);
    expectTick("Pack boots", false);

    expectTab("Work", true);
    expectTab("First detail", true);

    expect(slider(/Loan/).value).toBe("4000000");
    expect(slider(/Interest per year/).value).toBe("10");
    expect(slider("years").value).toBe("30");

    expectView("Dots", true);

    expect(reopened.saveState).not.toHaveBeenCalled();
  });

  it("does not change native table identity by adding positional metadata", () => {
    const table = {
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

    const normalized = readBlocks([
      table,
      {
        type: "tabs",
        tabs: [
          { label: "First", children: [table] },
          { label: "Second", children: [table] },
        ],
      },
    ]);

    const tables: Record<string, unknown>[] = [];

    eachSlot(normalized, (block) => {
      const item = block as Record<string, unknown>;

      if (item.type === "table") {
        tables.push(item);
      }
    });

    expect(tables).toHaveLength(3);

    const paths = tables.map((item) => item.path);

    expect(new Set(paths).size).toBe(3);

    for (const current of tables) {
      expect(current.path).toEqual(expect.any(String));

      // Reconstruct the old normalized representation
      // with the newly added metadata removed.
      const previous = { ...current };
      delete previous.path;

      expect(canonicalize(current, true))
        .toBe(canonicalize(previous, true));

      expect(identityOf(current))
        .toBe(identityOf(previous));
    }

    expect(
      new Set(tables.map(identityOf)).size,
    ).toBe(1);
  });

  it.each([
    {
      label: "updated board",
      board: { version: 2, blocks: [CHECKLIST] },
      current: true,
      boardVersion: 1,
    },
    {
      label: "historical snapshot",
      board: { version: 1, blocks: [CHECKLIST] },
      current: false,
      boardVersion: 1,
    },
    {
      label: "unsupported snapshot version",
      board: { version: 1, blocks: [CHECKLIST] },
      current: true,
      boardVersion: 2,
    },
    {
      label: "ambiguous raw board version",
      board: { version: "1", blocks: [CHECKLIST] },
      current: true,
      boardVersion: 1,
    },
  ])(
    "keeps $label local without hydrating or writing durable answers",
    async ({ board, current, boardVersion }) => {
      const saveState = vi.fn(
        async (_state: BoardState): Promise<SaveResult> =>
          "saved",
      );

      openDocument(
        board,
        {
          current,
          boardVersion,
          state: { "0": [0] },
        },
        { saveState },
      );

      expectTick("Pack a coat", false);

      await act(async () => {
        fireEvent.click(screen.getByRole("checkbox", {
          name: "Pack boots",
        }));
      });

      expectTick("Pack boots", true);
      expect(saveState).not.toHaveBeenCalled();

      expect(
        screen.queryByText("Board state: Saved"),
      ).toBeNull();
    },
  );

  it("accepts a current version-one document as a positive control", async () => {
    const saveState = vi.fn(
      async (_state: BoardState): Promise<SaveResult> =>
        "saved",
    );

    openDocument(
      { version: 1, blocks: [CHECKLIST] },
      {
        current: true,
        boardVersion: 1,
        state: { "0": [0] },
      },
      { saveState },
    );

    expectTick("Pack a coat", true);
    expectTick("Pack boots", false);

    expect(saveState).not.toHaveBeenCalled();

    await act(async () => {
      fireEvent.click(screen.getByRole("checkbox", {
        name: "Pack boots",
      }));
    });

    expect(saveState.mock.calls).toEqual([
      [{ "0": [0, 1] }],
    ]);

    expect(
      screen.queryByText("Board state: Saved"),
    ).not.toBeNull();
  });
});
