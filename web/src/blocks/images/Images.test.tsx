import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BlockActions } from "../../host/actions";
import { Blocks } from "../../core/Blocks";
import { readBlocks } from "../../core/readBlocks";
import { RenderCapabilities } from "../../core/renderCapabilities";
import { clearSavedImages } from "./savedImage";
import { withStyles } from "../../core/testing";
import type { ImagesBlock } from "./read";
import { Collage } from "../../core/info/Collage";
import { Images } from "./Images";
import imagesCss from "./images.css?raw";

afterEach(cleanup);

const block: ImagesBlock = { type: "images", title: "Lisbon", images: [
  { url: "https://a.example/alfama.jpg", caption: "Alfama rooftops", source: "a.example" },
  { url: "https://b.example/tram.jpg", caption: "Tram 28", source: "b.example" },
] };

describe("Images", () => {
  it("shows each photo with its caption and credit", () => {
    render(<Images block={block} />);
    expect(screen.getByText("Lisbon")).toBeTruthy();
    expect(screen.getByText("Alfama rooftops")).toBeTruthy();
    expect(screen.getByText("b.example")).toBeTruthy();
    expect(document.querySelectorAll(".hb-photo img").length).toBe(2);
  });

  it("hides a photo that fails to load and keeps the rest", () => {
    render(<Images block={block} />);
    fireEvent.error(document.querySelector('img[src="https://a.example/alfama.jpg"]')!);
    expect(screen.queryByText("Alfama rooftops")).toBeNull();
    expect(screen.getByText("Tram 28")).toBeTruthy();
  });

  it("draws nothing when every photo fails", () => {
    const { container } = render(<Images block={block} />);
    for (const img of [...document.querySelectorAll(".hb-photo img")]) fireEvent.error(img);
    expect(container.innerHTML).toBe("");
  });

  it("opens a photo full size on click and closes it again", () => {
    render(<Images block={block} />);
    fireEvent.click(screen.getByRole("button", { name: /Tram 28/ }));
    const big = document.querySelector(".hb-photo-overlay img") as HTMLImageElement;
    expect(big.getAttribute("src")).toBe("https://b.example/tram.jpg");
    fireEvent.click(document.querySelector(".hb-photo-overlay")!);
    expect(document.querySelector(".hb-photo-overlay")).toBeNull();
  });

  it("offers a download link on each photo without opening the overlay", () => {
    const { container } = render(<Images block={block} />);
    const link = screen.getByRole("link", { name: "Download Tram 28" }) as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe("https://b.example/tram.jpg");
    expect(link.hasAttribute("download")).toBe(true);
    fireEvent.click(link);
    expect(container.querySelector(".hb-photo-overlay")).toBeNull();
  });

  it("keeps a strip up to three photos and opens a two-column grid at four", () => {
    const unstyle = withStyles(imagesCss);
    try {
      const three: ImagesBlock = { ...block, images: [...block.images, { url: "https://c.example/third.jpg" }] };
      const small = render(<Images block={three} />).container;
      expect(small.querySelector(".hb-photos")!.className).not.toContain("hb-photos-grid");
      expect(small.querySelector(".hb-photo-strip")!.firstElementChild!.querySelector(".hb-photo-download")!.parentElement!.className).not.toContain("hb-photo-text");
      expect(getComputedStyle(small.querySelector(".hb-photo-strip")!).display).toBe("flex");
      cleanup();
      const four: ImagesBlock = { ...three, images: [...three.images, { url: "https://d.example/fourth.jpg" }] };
      const big = render(<Images block={four} />).container;
      expect(big.querySelector(".hb-photos")!.className).toContain("hb-photos-grid");
      expect(big.querySelector(".hb-photo-strip")!.firstElementChild!.querySelector(".hb-photo-download")!.parentElement!.className).toContain("hb-photo-text");
      expect(getComputedStyle(big.querySelector(".hb-photo-strip")!).display).toBe("grid");
      expect(getComputedStyle(big.querySelector(".hb-photo-download")!).position).toBe("static");
      expect(getComputedStyle(big.querySelector(".hb-photo-strip")!).overflow).toBe("visible");
      expect(screen.getAllByRole("link", { name: /^Download / }).length).toBe(4);
    } finally {
      unstyle();
    }
  });
});

describe("Images: a picture Hermes saved", () => {
  const ref = (letter: string) => "saved-image:" + letter.repeat(32);
  const PATH = "/Users/someone/.hermes/cache/generated/images/sunset.png";
  const DATA = "data:image/png;base64,iVBORw0KGgo=";
  const saved: ImagesBlock = { type: "images", title: "Made for you", images: [
    { url: ref("a"), caption: "Sunset" }, { url: "https://b.example/tram.jpg", caption: "Tram 28" }] };
  const draw = (b: ImagesBlock, rest: any = vi.fn(async () => ({ path: PATH }))) => {
    const view = render(
      <BlockActions.Provider value={{ send: async () => "sent", fill: () => {}, rest }}><Images block={b} /></BlockActions.Provider>);
    return { rest, ...view };
  };
  const later = () => new Promise((r) => setTimeout(r, 0));

  afterEach(() => {
    vi.unstubAllGlobals();
    clearSavedImages();
  });

  it("shows the picture the desktop reader gave, and the path never reaches the page", async () => {
    const read = vi.fn(async () => DATA);
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: read });
    const { container } = draw(saved);
    await waitFor(() => expect(document.querySelectorAll(".hb-photo img").length).toBe(2));
    expect(document.querySelector(`img[src="${DATA}"]`)).toBeTruthy();
    expect(read).toHaveBeenCalledWith(PATH);
    expect(container.innerHTML).not.toContain(PATH);
    expect(container.innerHTML).not.toContain("someone");
    expect(container.innerHTML).not.toContain("saved-image:");
    expect(screen.getByRole("link", { name: "Download Sunset" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Download Tram 28" })).toBeTruthy();
  });

  it("opens the saved picture large from what was read", async () => {
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: vi.fn(async () => DATA) });
    draw(saved);
    await waitFor(() => expect(screen.getByRole("button", { name: /Sunset/ })).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: /Sunset/ }));
    expect((document.querySelector(".hb-photo-overlay img") as HTMLImageElement).getAttribute("src")).toBe(DATA);
  });

  it("hides a picture the host refuses, as a dead link is hidden, and keeps the others", async () => {
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: vi.fn(async () => { throw new Error("EFBIG"); }) });
    draw(saved);
    await waitFor(() => expect(screen.queryByText("Sunset")).toBeNull());
    expect(screen.getByText("Tram 28")).toBeTruthy();
    expect(document.querySelectorAll(".hb-photo img").length).toBe(1);
  });

  it("hides a missing file (the reader says not ok) and a refusal from the plugin", async () => {
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: vi.fn(async () => ({ ok: false })) });
    draw(saved);
    await waitFor(() => expect(screen.queryByText("Sunset")).toBeNull());
    cleanup();
    clearSavedImages();
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: vi.fn(async () => DATA) });
    draw(saved, vi.fn(async () => { throw new Error("404"); }));
    await waitFor(() => expect(screen.queryByText("Sunset")).toBeNull());
  });

  it("draws nothing when every picture is saved and none can be read", async () => {
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: vi.fn(async () => ({ ok: false })) });
    const { container } = draw({ type: "images", images: [{ url: ref("c") }] });
    await waitFor(() => expect(container.innerHTML).toBe(""));
  });

  it("draws a saved picture as plain words where there is no file reader, without asking the plugin", async () => {
    vi.stubGlobal("hermesDesktop", undefined);
    const only = draw({ type: "images", title: "Made for you", images: [{ url: ref("a"), caption: "Sunset" }] });
    expect(screen.getByText("Made for you")).toBeTruthy();
    expect(screen.getByText("Sunset (generated image)")).toBeTruthy();
    expect(only.container.querySelectorAll("img").length).toBe(0);
    expect(only.container.querySelector(".hb-photo-open")).toBeNull();
    expect(only.container.querySelector(".hb-photo-download")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
    expect(only.container.innerHTML).not.toContain("saved-image:");
    expect(only.container.innerHTML).not.toContain(ref("a"));
    await later();
    expect(only.rest).not.toHaveBeenCalled();
    cleanup();
    const mixed = draw(saved);
    expect(screen.getByText("Sunset (generated image)")).toBeTruthy();
    expect(screen.getByText("Tram 28")).toBeTruthy();
    expect(mixed.container.querySelectorAll("img").length).toBe(1);
    await later();
    expect(mixed.rest).not.toHaveBeenCalled();
  });

  it("draws a saved picture with no caption as \"Generated image\" where there is no file reader", () => {
    vi.stubGlobal("hermesDesktop", undefined);
    const { container } = draw({ type: "images", images: [{ url: ref("b") }] });
    expect(screen.getByText("Generated image")).toBeTruthy();
    expect(container.textContent).not.toContain("(generated image)");
    expect(container.querySelectorAll("img").length).toBe(0);
    expect(container.innerHTML).not.toContain("saved-image:");
  });

  it("keeps a saved picture's details reachable where there is no file reader, with the same mark other photos have", () => {
    vi.stubGlobal("hermesDesktop", undefined);
    const rest = vi.fn(async () => ({ path: PATH }));
    const b = { type: "images", title: "Made for you", images: [
      { url: ref("c"), caption: "Sunset", info: [{ type: "text", text: "Made in chat." }] }] };
    const { container } = render(
      <BlockActions.Provider value={{ send: async () => "sent", fill: () => {}, rest }}>
        <Blocks blocks={readBlocks([b])} />
      </BlockActions.Provider>);
    expect(screen.getByText("Sunset (generated image)")).toBeTruthy();
    const mark = screen.getByRole("button", { name: "Details: Sunset" });
    expect(mark.parentElement!.classList.contains("hb-photo")).toBe(true);
    expect(mark.closest("button.hb-photo-open")).toBeNull();
    expect(container.querySelectorAll("img").length).toBe(0);
    expect(container.querySelector("a")).toBeNull();
    fireEvent.click(mark);
    expect(screen.getByRole("region", { name: "Details: Sunset" }).textContent).toContain("Made in chat.");
    expect(container.innerHTML).not.toContain("saved-image:");
    expect(rest).not.toHaveBeenCalled();
  });

  it("draws a saved picture between two web photos as words in its own place, leaving the web photos as before", async () => {
    vi.stubGlobal("hermesDesktop", undefined);
    const { rest, container } = draw({ type: "images", title: "Made for you", images: [
      { url: "https://a.example/one.jpg", caption: "One" },
      { url: ref("d"), caption: "Middle" },
      { url: "https://b.example/two.jpg", caption: "Two" },
    ] });
    expect(screen.getByText("Made for you")).toBeTruthy();
    const cards = [...container.querySelectorAll(".hb-photo-strip > .hb-photo")];
    expect(cards.length).toBe(3);
    expect(cards[0]!.querySelector('img[src="https://a.example/one.jpg"]')).toBeTruthy();
    expect(screen.getByText("Middle (generated image)")).toBeTruthy();
    expect(cards[1]!.querySelector("img")).toBeNull();
    expect(cards[1]!.querySelector("a")).toBeNull();
    expect(cards[1]!.querySelector(".hb-photo-open")).toBeNull();
    expect(cards[2]!.querySelector('img[src="https://b.example/two.jpg"]')).toBeTruthy();
    expect(container.querySelectorAll("img").length).toBe(2);
    expect(screen.getByRole("link", { name: "Download One" }).getAttribute("href")).toBe("https://a.example/one.jpg");
    expect(screen.getByRole("link", { name: "Download Two" }).getAttribute("href")).toBe("https://b.example/two.jpg");
    expect(screen.queryByRole("link", { name: /Download Middle/ })).toBeNull();
    expect(container.innerHTML).not.toContain("saved-image:");
    await later();
    expect(rest).not.toHaveBeenCalled();
  });

  it("counts a saved picture in the grid at four pictures, as plain words with no buttons of its own", () => {
    vi.stubGlobal("hermesDesktop", undefined);
    const { container } = draw({ type: "images", title: "Made for you", images: [
      { url: ref("e"), caption: "Harbour at dawn!" },
      { url: "https://b.example/1.jpg", caption: "One" },
      { url: "https://b.example/2.jpg", caption: "Two" },
      { url: "https://b.example/3.jpg", caption: "Three" },
    ] });
    expect(container.querySelector(".hb-photos")!.className).toContain("hb-photos-grid");
    expect(container.querySelectorAll("img").length).toBe(3);
    expect(screen.getByText("Harbour at dawn! (generated image)")).toBeTruthy();
    const cards = [...container.querySelectorAll(".hb-photo")];
    expect(cards.length).toBe(4);
    const savedCard = cards.find((c) => c.textContent!.includes("Harbour at dawn!"))!;
    expect(savedCard.querySelector("img")).toBeNull();
    expect(savedCard.querySelector("a")).toBeNull();
    expect(savedCard.querySelector(".hb-photo-open")).toBeNull();
    expect(savedCard.querySelector(".hb-photo-label")).toBeNull();
    expect(container.querySelectorAll(".hb-photo-download").length).toBe(3);
    expect(container.innerHTML).not.toContain("saved-image:");
  });

  it("still shows Photos hidden when remote images are off, even for a saved picture", () => {
    vi.stubGlobal("hermesDesktop", undefined);
    const b: ImagesBlock = { type: "images", title: "Made for you", images: [{ url: ref("f"), caption: "Sunset" }] };
    render(
      <RenderCapabilities.Provider value={{ externalResources: false, remoteImages: false, trackerManagement: false, chatActions: false }}>
        <BlockActions.Provider value={{ send: async () => "sent", fill: () => {}, rest: vi.fn() }}><Images block={b} /></BlockActions.Provider>
      </RenderCapabilities.Provider>);
    expect(screen.getByText("Made for you — Photos hidden")).toBeTruthy();
    expect(screen.queryByText(/generated image/)).toBeNull();
  });

  it("changes nothing for https pictures", () => {
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: vi.fn() });
    draw({ type: "images", images: [{ url: "https://a.example/alfama.jpg", caption: "Alfama" }] });
    expect(document.querySelector('img[src="https://a.example/alfama.jpg"]')).toBeTruthy();
  });

  it("leaves a saved picture out of a details collage, which draws https photos only", async () => {
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: vi.fn(async () => DATA) });
    const { container } = render(<Collage photos={[{ url: ref("e"), caption: "Saved" }, { url: "https://a.example/a.jpg" }]} compact={false} />);
    await later();
    expect([...container.querySelectorAll("img")].map((i) => i.getAttribute("src"))).toEqual(["https://a.example/a.jpg"]);
  });

  it("download button on a saved picture (strip): names the file from the caption and the data type, keeps path and id off the page, click does not open the large view", async () => {
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: vi.fn(async () => DATA) });
    const { container } = draw(saved);
    await waitFor(() => expect(screen.getByRole("link", { name: "Download Sunset" })).toBeTruthy());
    const link = screen.getByRole("link", { name: "Download Sunset" }) as HTMLAnchorElement;
    expect(link.getAttribute("download")).toBe("sunset.png");
    expect(link.getAttribute("href")).toBeTruthy();
    expect(container.innerHTML).not.toContain(PATH);
    expect(container.innerHTML).not.toContain("saved-image:");
    expect(link.getAttribute("download")).not.toContain("saved-image");
    expect(link.getAttribute("href")).not.toContain("saved-image");
    fireEvent.click(link);
    expect(container.querySelector(".hb-photo-overlay")).toBeNull();
  });

  it("download button on a saved picture (grid): present at four pictures, named from the caption, click does not open the large view", async () => {
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: vi.fn(async () => DATA) });
    const gridSaved: ImagesBlock = { type: "images", images: [
      { url: ref("f"), caption: "Harbour at dawn!" },
      { url: "https://b.example/1.jpg", caption: "One" },
      { url: "https://b.example/2.jpg", caption: "Two" },
      { url: "https://b.example/3.jpg", caption: "Three" }] };
    const { container } = draw(gridSaved);
    await waitFor(() => expect(screen.getByRole("link", { name: "Download Harbour at dawn!" })).toBeTruthy());
    expect(container.querySelector(".hb-photos")!.className).toContain("hb-photos-grid");
    const link = screen.getByRole("link", { name: "Download Harbour at dawn!" }) as HTMLAnchorElement;
    expect(link.parentElement!.className).toContain("hb-photo-text");
    expect(link.getAttribute("download")).toBe("harbour-at-dawn.png");
    fireEvent.click(link);
    expect(container.querySelector(".hb-photo-overlay")).toBeNull();
  });

  it("download name: a caption with unsafe file-name characters is made safe, and no caption falls back to picture", async () => {
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: vi.fn(async () => "data:image/jpeg;base64,/9j/4A==") });
    draw({ type: "images", images: [{ url: ref("0"), caption: "A/B\\C: D*E?F\"G<H>I|J  K" }] });
    await waitFor(() => expect(screen.getByRole("link", { name: /^Download / })).toBeTruthy());
    const link = screen.getByRole("link", { name: /^Download / }) as HTMLAnchorElement;
    expect(link.getAttribute("download")).toBe("abc-defghij-k.jpg"); // fileBase drops / \ : * ? " < > | and dashes runs of space/underscore
    cleanup(); clearSavedImages();
    draw({ type: "images", images: [{ url: ref("1") }] });
    await waitFor(() => expect(screen.getByRole("link", { name: "Download photo" })).toBeTruthy());
    expect((screen.getByRole("link", { name: "Download photo" }) as HTMLAnchorElement).getAttribute("download")).toBe("picture.jpg");
  });

  it("download extension comes from the data type: gif and webp", async () => {
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: vi.fn(async () => "data:image/gif;base64,R0lGODlhAQABAAAAADs=") });
    draw({ type: "images", images: [{ url: ref("2"), caption: "Loop" }] });
    await waitFor(() => expect(screen.getByRole("link", { name: "Download Loop" })).toBeTruthy());
    expect((screen.getByRole("link", { name: "Download Loop" }) as HTMLAnchorElement).getAttribute("download")).toBe("loop.gif");
    cleanup(); clearSavedImages();
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: vi.fn(async () => "data:image/webp;base64,UklGRg==") });
    draw({ type: "images", images: [{ url: ref("3"), caption: "Still" }] });
    await waitFor(() => expect(screen.getByRole("link", { name: "Download Still" })).toBeTruthy());
    expect((screen.getByRole("link", { name: "Download Still" }) as HTMLAnchorElement).getAttribute("download")).toBe("still.webp");
  });

  it("no download button and no picture where there is no file reader, but the words show", async () => {
    vi.stubGlobal("hermesDesktop", undefined);
    draw(saved);
    await later();
    expect(screen.getByText("Sunset (generated image)")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Download Sunset" })).toBeNull();
    expect(screen.getByRole("link", { name: "Download Tram 28" })).toBeTruthy();
    expect(document.querySelectorAll("img").length).toBe(1);
  });

  it("web photo download is unchanged: href is the https url, download is the caption as before", () => {
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: vi.fn() });
    draw({ type: "images", images: [{ url: "https://a.example/alfama.jpg", caption: "Alfama rooftops" }] });
    const link = screen.getByRole("link", { name: "Download Alfama rooftops" }) as HTMLAnchorElement;
    expect(link.getAttribute("href")).toBe("https://a.example/alfama.jpg");
    expect(link.getAttribute("download")).toBe("Alfama rooftops");
    expect(link.className).toContain("hb-photo-download");
  });

  // The round-1 fault, pinned: one click saved the picture twice. The saved button's own navigation must be
  // stopped and the save must happen exactly once, through a temporary link that is not the visible link.
  // The visible link must not carry the picture's data in its address.
  it("one click saves a saved picture once: the link's own action is stopped, one temporary download link is clicked, the blob address is later released", async () => {
    vi.stubGlobal("hermesDesktop", { readFileDataUrl: vi.fn(async () => DATA) });
    const clicks: { href: string; download: string }[] = [];
    const realCreate = document.createElement.bind(document);
    const spy = vi.spyOn(document, "createElement").mockImplementation(((tag: string, opts?: any) => {
      const el = realCreate(tag, opts);
      if (tag === "a") {
        const protoClick = (el as HTMLAnchorElement).click.bind(el);
        (el as HTMLAnchorElement).click = () => { clicks.push({ href: (el as HTMLAnchorElement).href, download: (el as HTMLAnchorElement).download }); protoClick(); };
      }
      return el;
    }) as typeof document.createElement);
    const urls = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:probe-one");
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    draw(saved);
    await waitFor(() => expect(screen.getByRole("link", { name: "Download Sunset" })).toBeTruthy());
    const link = screen.getByRole("link", { name: "Download Sunset" }) as HTMLAnchorElement;
    expect(link.getAttribute("href")).not.toBe(DATA);
    expect(link.getAttribute("href")?.startsWith("data:")).toBe(false);
    vi.useFakeTimers();
    const event = new MouseEvent("click", { bubbles: true, cancelable: true });
    link.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(clicks.length).toBe(1);
    expect(clicks[0]!.href).toBe("blob:probe-one");
    expect(clicks[0]!.download).toBe("sunset.png");
    expect(urls).toHaveBeenCalledTimes(1);
    // The released address: the temp link is removed and its blob url revoked after the save had time to start.
    vi.advanceTimersByTime(60_000);
    expect(revoke).toHaveBeenCalledWith("blob:probe-one");
    vi.useRealTimers();
    spy.mockRestore(); urls.mockRestore(); revoke.mockRestore();
  });
});
