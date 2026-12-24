import { act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Root } from "react-dom/client";
import { observeNaturalHeight } from "./height";
import { mountStandalonePage } from "./mount";

let target: HTMLDivElement;
let height: number;
let observers: TestResizeObserver[] = [];
let mounted: Root | null = null;
let dispose: (() => void) | null = null;

// The renderer can observe more than one element:
// standalone height, responsive board width and detail panels.
class TestResizeObserver {
  readonly observe = vi.fn((_element: Element) => {});
  readonly disconnect = vi.fn();

  constructor(readonly callback: () => void) {
    observers.push(this);
  }
}

function heightObserver(): TestResizeObserver {
  const matching = observers.filter((observer) =>
    observer.observe.mock.calls.some(([element]) => element === target),
  );

  expect(matching).toHaveLength(1);
  return matching[0]!;
}

function notify(): void {
  // Deliberately permit a stale callback after disconnect,
  // so the production disposal guard remains under test.
  act(() => heightObserver().callback());
}

beforeEach(() => {
  height = 120.25;
  observers = [];

  target = document.createElement("div");
  target.id = "hb-standalone-root";
  document.body.append(target);

  vi.spyOn(target, "getBoundingClientRect")
    .mockImplementation(() => new DOMRect(0, 0, 380, height));

  vi.stubGlobal("ResizeObserver", TestResizeObserver);
});

afterEach(() => {
  if (mounted) {
    act(() => mounted?.unmount());
  }

  mounted = null;
  dispose?.();
  dispose = null;

  vi.restoreAllMocks();
  vi.unstubAllGlobals();

  document.body.replaceChildren();
  document.getElementById("hb-standalone-styles")?.remove();
});

describe("standalone natural height", () => {
  it("reports the content height rather than the viewport height", () => {
    const report = vi.fn();

    dispose = observeNaturalHeight(target, report);

    expect(heightObserver().observe).toHaveBeenCalledWith(target);
    expect(report.mock.calls).toEqual([[121]]);
  });

  it("reports growth and shrinkage but not duplicate heights", () => {
    const report = vi.fn();

    dispose = observeNaturalHeight(target, report);

    notify();
    height = 400.2;
    notify();
    notify();

    height = 120.25;
    notify();

    expect(report.mock.calls).toEqual([
      [121], [401], [121],
    ]);
  });

  it("does not report invalid measurements", () => {
    const report = vi.fn();

    height = 0;
    dispose = observeNaturalHeight(target, report);

    height = Number.NaN;
    notify();

    height = 200;
    notify();

    expect(report.mock.calls).toEqual([[200]]);
  });

  it("does not impose the host's inline height ceiling", () => {
    const report = vi.fn();

    height = 1600.25;
    dispose = observeNaturalHeight(target, report);

    expect(report.mock.calls).toEqual([[1601]]);
  });

  it("disconnects the observer and ignores subsequent callbacks", () => {
    const report = vi.fn();

    dispose = observeNaturalHeight(target, report);
    dispose();
    dispose = null;

    height = 500;
    notify();

    expect(heightObserver().disconnect).toHaveBeenCalledTimes(1);
    expect(report.mock.calls).toEqual([[121]]);
  });

  it("connects the height callback to the standalone mount lifecycle", () => {
    const report = vi.fn();

    const payload = document.createElement("script");
    payload.id = "hb-standalone-data";
    payload.type = "application/json";
    payload.textContent = JSON.stringify([
      { type: "text", text: "Height fixture" },
    ]);

    document.body.append(payload);

    act(() => {
      mounted = mountStandalonePage(document, report);
    });

    expect(target.textContent).toContain("Height fixture");
    expect(report.mock.calls).toEqual([[121]]);

    const board = target.querySelector(".hb-blocks");
    expect(board).not.toBeNull();

    const widthObserver = observers.find((observer) =>
      observer.observe.mock.calls.some(([element]) => element === board),
    );

    expect(widthObserver).toBeDefined();
    expect(widthObserver).not.toBe(heightObserver());

    height = 240;

    act(() => widthObserver!.callback());
    expect(report.mock.calls).toEqual([[121]]);

    notify();
    expect(report.mock.calls).toEqual([[121], [240]]);

    act(() => mounted?.unmount());
    mounted = null;

    expect(heightObserver().disconnect).toHaveBeenCalledTimes(1);

    height = 600;
    notify();

    expect(report.mock.calls).toEqual([[121], [240]]);
  });
});
