import { afterEach, describe, expect, it, vi } from "vitest";
import { installStandaloneTheme, resolveDarkScheme } from "./theme";

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute("class");
  document.documentElement.removeAttribute("style");
});

describe("standalone color scheme", () => {
  it("honors an explicit dark host over a light preference", () => {
    expect(resolveDarkScheme("dark", false)).toBe(true);
    expect(resolveDarkScheme("only dark", false)).toBe(true);
  });

  it("honors an explicit light host over a dark preference", () => {
    expect(resolveDarkScheme("light", true)).toBe(false);
    expect(resolveDarkScheme("only light", true)).toBe(false);
  });

  it("uses the browser preference when both schemes are supported", () => {
    expect(resolveDarkScheme("light dark", true)).toBe(true);
    expect(resolveDarkScheme("light dark", false)).toBe(false);
  });

  it("falls back to the browser preference without a host scheme", () => {
    expect(resolveDarkScheme("", true)).toBe(true);
    expect(resolveDarkScheme("normal", false)).toBe(false);
  });

  it("updates dark mode when the browser preference changes", () => {
    const media = Object.assign(new EventTarget(), { matches: false });
    vi.stubGlobal("matchMedia", vi.fn(() => media));

    const root = document.documentElement;
    root.style.colorScheme = "light dark";

    const dispose = installStandaloneTheme(document);

    expect(root.classList.contains("hb-standalone-page")).toBe(true);
    expect(root.classList.contains("dark")).toBe(false);

    media.matches = true;
    media.dispatchEvent(new Event("change"));

    expect(root.classList.contains("dark")).toBe(true);

    media.matches = false;
    media.dispatchEvent(new Event("change"));

    expect(root.classList.contains("dark")).toBe(false);

    dispose();

    expect(root.classList.contains("hb-standalone-page")).toBe(false);

    media.matches = true;
    media.dispatchEvent(new Event("change"));

    expect(root.classList.contains("dark")).toBe(false);
  });

  it("preserves explicit host styling and restores existing classes", () => {
    const root = document.documentElement;
    root.classList.add("host-class", "dark");
    root.style.colorScheme = "light";
    root.style.setProperty("--foreground", "#123456");

    const dispose = installStandaloneTheme(document);

    expect(root.classList.contains("dark")).toBe(false);
    expect(root.classList.contains("host-class")).toBe(true);
    expect(root.style.getPropertyValue("--foreground")).toBe("#123456");
    expect(root.style.colorScheme).toBe("light");

    dispose();

    expect(root.classList.contains("dark")).toBe(true);
    expect(root.classList.contains("host-class")).toBe(true);
    expect(root.classList.contains("hb-standalone-page")).toBe(false);
  });
});
