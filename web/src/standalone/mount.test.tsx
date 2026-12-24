import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Root } from "react-dom/client";
import { mountStandalonePage } from "./mount";

let mounted: Root | null = null;

afterEach(() => {
  if (mounted !== null) {
    act(() => mounted?.unmount());
  }
  mounted = null;
  document.body.replaceChildren();
  document.getElementById("hb-standalone-styles")?.remove();
});

function fixture(data?: string) {
  const root = document.createElement("div");
  root.id = "hb-standalone-root";
  document.body.append(root);

  if (data !== undefined) {
    const payload = document.createElement("script");
    payload.id = "hb-standalone-data";
    payload.type = "application/json";
    payload.textContent = data;
    document.body.append(payload);
  }

  return root;
}

function mount() {
  act(() => {
    mounted = mountStandalonePage(document);
  });
}

describe("standalone browser entry", () => {
  it("mounts the shared renderer with a local JSON fixture", () => {
    fixture(JSON.stringify({
      blocks: [
        { type: "text", text: "Browser fixture **ready**" },
      ],
    }));

    mount();

    expect(screen.getByText("ready").tagName).toBe("STRONG");
    expect(mounted).not.toBeNull();
    expect(
      document.querySelector("style#hb-standalone-styles"),
    ).not.toBeNull();
  });

  it("handles invalid JSON without executing it", () => {
    fixture("not valid JSON");

    mount();

    expect(screen.getByRole("note").textContent)
      .toBe("This board couldn't be drawn.");
  });

  it("handles a missing fixture payload", () => {
    fixture();

    mount();

    expect(screen.getByRole("note").textContent)
      .toBe("This board couldn't be drawn.");
  });

  it("treats markup in fixture text as text", () => {
    const root = fixture(JSON.stringify([
      { type: "text", text: "<img src=x onerror=alert(1)>" },
    ]));

    mount();

    expect(root.textContent).toContain("<img src=x");
    expect(root.querySelector("img")).toBeNull();
  });

  it("does not mount into an unrelated document", () => {
    expect(mountStandalonePage(document)).toBeNull();
    expect(
      document.getElementById("hb-standalone-styles"),
    ).toBeNull();
  });
});


describe("producer-issued photo permission", () => {
  it.each([undefined, "true", "0", "1"])("reads only the exact root marker %s", (marker) => {
    const root = fixture(JSON.stringify({ remoteImages: true, blocks: [
      { type: "image", url: "https://example.invalid/picture.jpg", caption: "A photo" },
      { type: "link", url: "https://example.invalid/page", text: "A link" },
    ] }));
    if (marker !== undefined) root.dataset.remoteImages = marker;
    mount();
    expect(Boolean(root.querySelector("img"))).toBe(marker === "1");
    expect(root.querySelector("a[href], [download]")).toBeNull();
  });
});


describe("edited board preview", () => {
  it("renders current content and local controls without reading host capabilities or stale answers", () => {
    const root = fixture(JSON.stringify({ version: 2, blocks: [
      { type: "text", text: "Current edited trip" },
      { type: "checklist", items: ["New item"] },
      { type: "form", id: "trip", title: "Trip", fields: [
        { id: "where", kind: "text", label: "Where", value: "Beach" },
      ] },
    ] }));
    const state = document.createElement("script");
    state.id = "hb-standalone-state";
    state.type = "application/json";
    state.textContent = JSON.stringify({ boardVersion: 2, current: true, state: { "1": [0] } });
    document.body.append(state);
    const original = Object.getOwnPropertyDescriptor(window, "hermes");
    const readHost = vi.fn(() => ({}));
    Object.defineProperty(window, "hermes", { configurable: true, get: readHost });
    try {
      mount();
      expect(root.textContent).toContain("Current edited trip");
      expect(root.textContent).toContain("Answers here are not saved. Chat actions are off.");
      expect(readHost).not.toHaveBeenCalled();
      const tick = root.querySelector('[role="checkbox"]')!;
      expect(tick.getAttribute("aria-checked")).toBe("false");
      fireEvent.click(tick);
      expect(tick.getAttribute("aria-checked")).toBe("true");
      expect((screen.getByRole("button", { name: "Send" }) as HTMLButtonElement).disabled).toBe(true);
      expect(root.querySelector(".hb-block-failed")).toBeNull();
    } finally {
      if (original) Object.defineProperty(window, "hermes", original);
      else Reflect.deleteProperty(window, "hermes");
    }
  });
});
