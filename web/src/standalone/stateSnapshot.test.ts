import { describe, expect, it, vi } from "vitest";
import { readInitialBoardState } from "./stateSnapshot";
import {
  createStateSaveCoordinator,
} from "./stateSaveCapability";

const board = [
  {
    type: "checklist",
    items: ["Pack a coat"],
  },
];

function makeDocument() {
  return document.implementation.createHTMLDocument(
    "Standalone fixture",
  );
}

function appendSnapshot(
  doc: Document,
  value: unknown,
) {
  const script = doc.createElement("script");

  script.id = "hb-standalone-state";
  script.type = "application/json";
  script.textContent = JSON.stringify(value);

  doc.body.append(script);

  return script;
}

function metadata(state: unknown = {}) {
  return {
    boardVersion: 1,
    current: true,
    state,
  };
}

describe("standalone initial state snapshot", () => {
  it("reads an explicit current version-one snapshot", () => {
    const doc = makeDocument();
    const state = {
      "0": [0],
      historical: { value: 42 },
    };

    appendSnapshot(doc, metadata(state));

    expect(readInitialBoardState(doc, board))
      .toEqual(state);
  });

  it("distinguishes explicit empty state from missing state", () => {
    const doc = makeDocument();

    expect(readInitialBoardState(doc, board))
      .toBeUndefined();

    appendSnapshot(doc, metadata({}));

    expect(readInitialBoardState(doc, board))
      .toEqual({});
  });

  it("does not use state embedded in model-authored board data", () => {
    const doc = makeDocument();

    expect(readInitialBoardState(doc, {
      blocks: board,
      version: 1,
      current: true,
      boardVersion: 1,
      state: { "0": [0] },
      saveState: true,
    })).toBeUndefined();
  });

  it("rejects malformed and incomplete snapshot metadata", () => {
    for (const invalid of [
      null,
      [],
      {},
      { boardVersion: 1, current: true },
      metadata(null),
      metadata([]),
      metadata("invalid"),
      { ...metadata(), current: "true" },
      { ...metadata(), boardVersion: "1" },
    ]) {
      const doc = makeDocument();

      appendSnapshot(doc, invalid);

      expect(readInitialBoardState(doc, board))
        .toBeUndefined();
    }
  });

  it("rejects invalid JSON, wrong script type and duplicate snapshot IDs", () => {
    const doc = makeDocument();
    const script = appendSnapshot(doc, metadata());

    script.textContent = "{broken";

    expect(readInitialBoardState(doc, board))
      .toBeUndefined();

    script.textContent = JSON.stringify(metadata());
    script.type = "text/plain";

    expect(readInitialBoardState(doc, board))
      .toBeUndefined();

    script.type = "application/json";

    appendSnapshot(doc, metadata());

    expect(readInitialBoardState(doc, board))
      .toBeUndefined();
  });

  it("does not enable writes for historical or updated boards", () => {
    for (const unsupported of [
      { ...metadata(), current: false },
      { ...metadata(), boardVersion: 2 },
    ]) {
      const doc = makeDocument();

      appendSnapshot(doc, unsupported);

      expect(readInitialBoardState(doc, board))
        .toBeUndefined();
    }

    const doc = makeDocument();

    appendSnapshot(doc, metadata());

    for (const version of [2, 3, "1", null]) {
      expect(readInitialBoardState(doc, {
        blocks: board,
        version,
      })).toBeUndefined();
    }

    expect(readInitialBoardState(doc, {
      blocks: board,
      version: 1,
    })).toEqual({});
  });

  it("does not enable persistence for an undrawable board", () => {
    const doc = makeDocument();

    appendSnapshot(doc, metadata());

    expect(readInitialBoardState(doc, null))
      .toBeUndefined();

    expect(readInitialBoardState(doc, []))
      .toBeUndefined();
  });

  it("does not dispatch merely by reading and initializing a snapshot", () => {
    const doc = makeDocument();
    const saveState = vi.fn(async () => "saved" as const);

    appendSnapshot(doc, metadata({ "0": [0] }));

    const initial = readInitialBoardState(doc, board);

    const store = createStateSaveCoordinator(
      initial,
      { saveState },
    );

    expect(store.getStatus()).toBe("idle");
    expect(saveState).not.toHaveBeenCalled();

    store.dispose();

    expect(store.edit("0", [])).toBe(false);
    expect(saveState).not.toHaveBeenCalled();
  });

  it("keeps malformed nested state and missing capability unavailable", () => {
    const doc = makeDocument();

    appendSnapshot(
      doc,
      metadata({ invalid: "\uD800" }),
    );

    const saveState = vi.fn(async () => "saved" as const);

    const store = createStateSaveCoordinator(
      readInitialBoardState(doc, board),
      { saveState },
    );

    expect(store.getStatus()).toBe("unavailable");
    expect(store.edit("0", [0])).toBe(false);
    expect(saveState).not.toHaveBeenCalled();

    const disconnected = createStateSaveCoordinator(
      {},
      undefined,
    );

    expect(disconnected.getStatus()).toBe("unavailable");

    store.dispose();
    disconnected.dispose();
  });
});
