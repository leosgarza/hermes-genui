import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Root } from "react-dom/client";
import { SENT_WORDS } from "../host/actions";
import { mountStandalonePage } from "./mount";

let root: Root | null = null;
let originalHermes: PropertyDescriptor | undefined;

function host() {
  return {
    send: vi.fn(async (_text: string): Promise<unknown> => "sent"),
    draft: vi.fn(async (_text: string): Promise<unknown> => "drafted"),
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(yes => { resolve = yes; });
  return { promise, resolve };
}

function installHost(value: unknown) {
  Object.defineProperty(window, "hermes", {
    configurable: true,
    writable: true,
    value,
  });
}

function button(name = "Continue"): HTMLButtonElement {
  return screen.getByRole("button", { name }) as HTMLButtonElement;
}

function feedback() {
  return document.querySelector(
    ".hb-standalone-action-feedback",
  )?.textContent;
}

async function mount() {
  await act(async () => {
    root = mountStandalonePage(document);
  });

  expect(root).not.toBeNull();
}

beforeEach(() => {
  originalHermes = Object.getOwnPropertyDescriptor(window, "hermes");
  installHost(undefined);

  document.body.innerHTML = `
    <div id="hb-standalone-root"></div>
    <script id="hb-standalone-data" type="application/json"></script>
  `;

  document.getElementById("hb-standalone-data")!.textContent =
    JSON.stringify({
      blocks: [
        {
          type: "button",
          label: "Continue",
          run: "Continue planning",
        },
        {
          type: "form",
          title: "Trip",
          id: "trip",
          submit: "Submit plan",
          fields: [{
            id: "destination",
            kind: "text",
            label: "Destination",
            value: "Beach",
            required: true,
          }],
        },
      ],
    });
});

afterEach(async () => {
  if (root) {
    await act(async () => { root?.unmount(); });
    root = null;
  }

  if (originalHermes) {
    Object.defineProperty(window, "hermes", originalHermes);
  } else {
    Reflect.deleteProperty(window, "hermes");
  }

  document.body.replaceChildren();
  document.getElementById("hb-standalone-styles")?.remove();
});

describe("standalone document action lifetime", () => {
  it("mounts disconnected without a host and does not poll for one", async () => {
    await mount();

    expect(button().disabled).toBe(true);
    expect(button("Submit plan").disabled).toBe(true);

    const input = screen.getByRole("textbox", {
      name: "Destination",
    }) as HTMLInputElement;

    expect(input.matches(":disabled")).toBe(false);

    const bridge = host();
    installHost(bridge);

    await act(async () => {
      fireEvent.change(input, { target: { value: "Mountains" } });
      fireEvent.click(button());
    });

    expect(button().disabled).toBe(true);
    expect(input.value).toBe("Mountains");
    expect(bridge.send).not.toHaveBeenCalled();
    expect(bridge.draft).not.toHaveBeenCalled();
  });

  it("captures the current document capability and sends through it", async () => {
    const bridge = host();
    installHost(bridge);

    await mount();

    expect(button().disabled).toBe(false);

    await act(async () => {
      fireEvent.click(button());
    });

    expect(bridge.send).toHaveBeenCalledExactlyOnceWith(
      "Continue planning",
    );
    expect(feedback()).toContain(SENT_WORDS.sent);
    expect(bridge.draft).not.toHaveBeenCalled();
  });

  it("does not enable an incomplete capability", async () => {
    const send = vi.fn();
    installHost({ send });

    await mount();

    expect(button().disabled).toBe(true);
    expect(send).not.toHaveBeenCalled();
  });

  it("remains drawable if reading the capability throws", async () => {
    Object.defineProperty(window, "hermes", {
      configurable: true,
      get() { throw new Error("capability unavailable"); },
    });

    await mount();

    expect(button().disabled).toBe(true);
    expect(screen.getByRole("textbox")).toBeTruthy();
  });

  it("never silently adopts replacement host methods", async () => {
    const first = host();
    const second = host();

    installHost(first);
    await mount();

    installHost(second);

    await act(async () => {
      fireEvent.click(button());
    });

    expect(first.send).toHaveBeenCalledExactlyOnceWith(
      "Continue planning",
    );
    expect(second.send).not.toHaveBeenCalled();
    expect(second.draft).not.toHaveBeenCalled();
  });

  it("does not create a second coordinator for an already mounted document", async () => {
    const first = host();
    const second = host();

    installHost(first);
    await mount();

    installHost(second);

    expect(mountStandalonePage(document)).toBeNull();

    await act(async () => {
      fireEvent.click(button());
    });

    expect(first.send).toHaveBeenCalledTimes(1);
    expect(second.send).not.toHaveBeenCalled();
  });

  it("revokes pending actions on pagehide and ignores late success", async () => {
    const bridge = host();
    const pending = deferred<unknown>();

    bridge.send.mockReturnValueOnce(pending.promise);
    installHost(bridge);

    await mount();

    act(() => {
      fireEvent.click(button("Submit plan"));
    });

    expect(feedback()).toContain("Pending");
    expect(document.querySelector(".hb-form-done")).toBeNull();

    await act(async () => {
      window.dispatchEvent(new Event("pagehide"));
    });

    expect(button().disabled).toBe(true);
    expect(feedback()).toContain(SENT_WORDS.unknown);

    await act(async () => {
      pending.resolve("sent");
    });

    expect(feedback()).toContain(SENT_WORDS.unknown);
    expect(document.querySelector(".hb-form-done")).toBeNull();

    // A restored document is not automatically reauthorized.
    const replacement = host();
    installHost(replacement);

    await act(async () => {
      window.dispatchEvent(new Event("pageshow"));
      fireEvent.click(button());
    });

    expect(button().disabled).toBe(true);
    expect(bridge.send).toHaveBeenCalledTimes(1);
    expect(bridge.draft).not.toHaveBeenCalled();
    expect(replacement.send).not.toHaveBeenCalled();
  });

  it("disposes pending actions and removes the pagehide listener on unmount", async () => {
    const bridge = host();
    const pending = deferred<unknown>();

    bridge.send.mockReturnValueOnce(pending.promise);
    installHost(bridge);

    const add = vi.spyOn(window, "addEventListener");
    const remove = vi.spyOn(window, "removeEventListener");

    try {
      await mount();

      const registration = add.mock.calls.find(
        ([name]) => name === "pagehide",
      );

      expect(registration).toBeDefined();

      act(() => {
        fireEvent.click(button());
      });

      expect(feedback()).toContain("Pending");

      await act(async () => {
        root!.unmount();
      });

      root = null;

      expect(remove.mock.calls.some(
        ([name, callback]) =>
          name === "pagehide" && callback === registration?.[1],
      )).toBe(true);

      await act(async () => {
        pending.resolve("sent");
      });

      expect(
        document.getElementById("hb-standalone-root")!.childElementCount,
      ).toBe(0);

      expect(bridge.send).toHaveBeenCalledTimes(1);
      expect(bridge.draft).not.toHaveBeenCalled();

      const replacement = host();
      installHost(replacement);

      // Explicit fresh mount, not automatic capability replacement.
      await mount();

      expect(button().disabled).toBe(false);
      expect(feedback()).toBe("");
      expect(replacement.send).not.toHaveBeenCalled();
    } finally {
      add.mockRestore();
      remove.mockRestore();
    }
  });

  it("does not read a capability when no standalone root exists", () => {
    const getter = vi.fn(() => host());

    Object.defineProperty(window, "hermes", {
      configurable: true,
      get: getter,
    });

    document.getElementById("hb-standalone-root")!.remove();

    expect(mountStandalonePage(document)).toBeNull();
    expect(getter).not.toHaveBeenCalled();
  });
});
