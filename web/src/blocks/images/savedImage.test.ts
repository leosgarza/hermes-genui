import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { canReadSavedImages, clearSavedImages, isSavedRef, savedImageDataUrl } from "./savedImage";

const REF = "saved-image:" + "a".repeat(32);
const PATH = "/Users/someone/.hermes/cache/generated/images/sunset.png";
const DATA = "data:image/png;base64,iVBORw0KGgo=";

function desktop(reader?: (path: string) => unknown) {
  const readFileDataUrl = vi.fn(async (path: string) => (reader ? reader(path) : DATA));
  vi.stubGlobal("hermesDesktop", { readFileDataUrl });
  return readFileDataUrl;
}
const door = (answer: unknown = { path: PATH }) => vi.fn(async (_path: string) => answer);

beforeEach(() => clearSavedImages());
afterEach(() => vi.unstubAllGlobals());

describe("isSavedRef", () => {
  it("accepts only an id the plugin wrote", () => {
    expect(isSavedRef(REF)).toBe(true);
    for (const bad of ["saved-image:abc", "saved-image:" + "A".repeat(32), "saved-image:" + "a".repeat(33), PATH,
      "https://x.example/a.png", "file:///a.png", "data:image/png;base64,AAAA", "", 3, null, undefined, "saved-image:../x"]) {
      expect(isSavedRef(bad)).toBe(false);
    }
  });
});

describe("savedImageDataUrl", () => {
  it("asks the plugin for the file, then the desktop reader, and gives the picture", async () => {
    const reader = desktop();
    const rest = door();
    await expect(savedImageDataUrl(REF, rest)).resolves.toBe(DATA);
    expect(rest).toHaveBeenCalledTimes(1);
    expect(rest.mock.calls[0][0]).toBe("/saved-pictures/" + "a".repeat(32));
    expect(reader).toHaveBeenCalledTimes(1);
    expect(reader).toHaveBeenCalledWith(PATH);
  });

  it("asks nothing at all where there is no file reader: no reader, no call to the plugin", async () => {
    vi.stubGlobal("hermesDesktop", undefined);
    const rest = door();
    expect(canReadSavedImages()).toBe(false);
    await expect(savedImageDataUrl(REF, rest)).rejects.toThrow();
    expect(rest).not.toHaveBeenCalled();
    vi.stubGlobal("hermesDesktop", {});
    expect(canReadSavedImages()).toBe(false);
    await expect(savedImageDataUrl(REF, rest)).rejects.toThrow();
    expect(rest).not.toHaveBeenCalled();
  });

  it("is refused without the plugin's door, or when it answers no path", async () => {
    const reader = desktop();
    await expect(savedImageDataUrl(REF, undefined)).rejects.toThrow();
    for (const answer of [{}, { path: "" }, { path: 5 }, null, "text", { error: "not found" }]) {
      clearSavedImages();
      await expect(savedImageDataUrl(REF, door(answer))).rejects.toThrow();
    }
    expect(reader).not.toHaveBeenCalled();
  });

  it("never reads anything but an id", async () => {
    const reader = desktop();
    const rest = door();
    for (const bad of [PATH, "https://x.example/a.png", "saved-image:short", "../../etc/passwd"]) {
      await expect(savedImageDataUrl(bad, rest)).rejects.toThrow();
    }
    expect(rest).not.toHaveBeenCalled();
    expect(reader).not.toHaveBeenCalled();
  });

  it("fails when the plugin's door fails", async () => {
    desktop();
    const rest = vi.fn(async () => {
      throw new Error("404");
    });
    await expect(savedImageDataUrl(REF, rest)).rejects.toThrow();
  });

  it("is final when the host refuses: too big, sensitive file, missing, or not a picture — and reads once only", async () => {
    for (const reader of [
      () => { throw new Error("EFBIG: too large"); },
      () => { throw new Error("blocked for sensitive file"); },
      () => ({ ok: false }),
      () => "data:text/html;base64,PGI+",
      () => "",
      () => 5,
    ]) {
      clearSavedImages();
      const read = desktop(reader);
      await expect(savedImageDataUrl(REF, door())).rejects.toThrow();
      expect(read).toHaveBeenCalledTimes(1);
    }
  });

  it("looks up and reads once however many times it is asked at the same moment", async () => {
    const reader = desktop();
    const rest = door();
    await Promise.all([savedImageDataUrl(REF, rest), savedImageDataUrl(REF, rest)]);
    await savedImageDataUrl(REF, rest);
    expect(rest).toHaveBeenCalledTimes(1);
    expect(reader).toHaveBeenCalledTimes(1);
  });

  it("tries again on a later look after a failure (a file written a moment late)", async () => {
    let calls = 0;
    const reader = desktop(() => {
      calls += 1;
      return calls === 1 ? { ok: false } : DATA;
    });
    const rest = door();
    await expect(savedImageDataUrl(REF, rest)).rejects.toThrow();
    await expect(savedImageDataUrl(REF, rest)).resolves.toBe(DATA);
    expect(reader).toHaveBeenCalledTimes(2);
  });

  it("uses no network of its own", async () => {
    desktop();
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    await savedImageDataUrl(REF, door());
    expect(fetcher).not.toHaveBeenCalled();
  });
});
