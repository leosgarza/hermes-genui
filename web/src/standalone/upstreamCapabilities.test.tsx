import {
  cleanup, fireEvent, render, screen, within,
} from "@testing-library/react";
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from "vitest";
import { Blocks } from "../core/Blocks";
import { readBlocks } from "../core/readBlocks";
import { HostCapsContext } from "../core/info/context";
import { RenderCapabilities } from "../core/renderCapabilities";
import { BlockActions, type Actions } from "../host/actions";
import { ChartDetail } from "../blocks/chart/ChartDetail";
import { StandaloneBoard } from "./StandaloneBoard";
import * as exportLib from "../lib/export";

const PERSON = {
  type: "person",
  name: "Ada Lovelace",
  role: "Speaker",
  image: "https://example.org/person.jpg",
  url: "https://example.org/person",
};

const QUOTE = {
  type: "quote",
  text: "Useful observation",
  author: "Example author",
  source: "Example publication",
  url: "https://example.org/quote",
};

const EVENT = {
  type: "calendar_add",
  title: "Example keynote",
  start: "2027-03-12T10:00",
  place: "Hall A",
};

const PHOTO = {
  type: "images",
  images: [{
    url: "https://example.org/photo.jpg",
    caption: "Example landscape",
    source: "Example source",
  }],
};

const INFO = {
  type: "callout",
  title: "Example location",
  text: "Open the local details",
  info_title: "Location details",
  info: [
    PHOTO,
    { type: "text", text: "Information remains readable." },
    // Keep the details within the reader’s six-block limit.
    { type: "row", children: [PERSON, QUOTE] },
    {
      type: "link",
      text: "Directions",
      url: "https://example.org/directions",
    },
    EVENT,
    {
      type: "button",
      label: "Ask the assistant",
      run: "Explain this location",
    },
  ],
};

const permissive = {
  remoteImages: true,
  openOutside: true,
};

let width = 900;

beforeEach(() => {
  width = 900;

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
    observe() {}
    disconnect() {}
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function native(data: unknown[]) {
  return render(
    <HostCapsContext.Provider value={permissive}>
      <Blocks blocks={readBlocks(data)} />
    </HostCapsContext.Provider>,
  );
}

function standalone(data: unknown[]) {
  // An enclosing permissive provider must not grant
  // privileges to a standalone board.
  return render(
    <HostCapsContext.Provider value={permissive}>
      <StandaloneBoard data={data} />
    </HostCapsContext.Provider>,
  );
}

function openDetails() {
  fireEvent.click(
    screen.getByRole("button", { name: /^Details/ }),
  );

  return width >= 560
    ? screen.getByRole("dialog", {
        name: "Location details",
      })
    : screen.getByRole("region", {
        name: "Details: Location details",
      });
}

describe("upstream standalone capability integration", () => {
  it("preserves native person, quote and calendar behavior", () => {
    const save = vi.spyOn(exportLib, "saveBlob")
      .mockImplementation(() => {});

    const { container } = native([PERSON, QUOTE, EVENT]);

    expect(
      container.querySelector(".hb-person img")
        ?.getAttribute("src"),
    ).toBe(PERSON.image);

    expect(
      screen.getByRole("link", { name: PERSON.name })
        .getAttribute("href"),
    ).toBe(PERSON.url);

    expect(
      screen.getByRole("link", { name: QUOTE.source })
        .getAttribute("href"),
    ).toBe(QUOTE.url);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Add to calendar",
      }),
    );

    expect(save).toHaveBeenCalledTimes(1);
  });

  it("keeps standalone person and quote text without remote resources", () => {
    const { container } = standalone([PERSON, QUOTE]);

    expect(screen.getByText(PERSON.name)).toBeTruthy();
    expect(screen.getByText(PERSON.role)).toBeTruthy();
    expect(container.textContent).toContain(QUOTE.source);
    expect(container.textContent).toContain(QUOTE.text);

    expect.soft(
      container.querySelectorAll("img"),
    ).toHaveLength(0);

    expect.soft(
      container.querySelectorAll("a[href]"),
    ).toHaveLength(0);

    expect.soft(
      container.querySelector(".hb-person-photo")
        ?.textContent,
    ).toBe("AL");
  });

  it("does not permit a standalone calendar download", () => {
    const save = vi.spyOn(exportLib, "saveBlob")
      .mockImplementation(() => {});

    standalone([EVENT]);

    const button = screen.queryByRole("button", {
      name: "Add to calendar",
    });

    // Intercept the native download function so the red
    // test cannot actually create or download a file.
    if (button) fireEvent.click(button);

    expect.soft(save).not.toHaveBeenCalled();
    expect.soft(button).toBeNull();
  });

  it.each([400, 900])(
    "preserves native information resources at %ipx",
    (size) => {
      width = size;

      native([INFO]);
      const details = openDetails();

      expect(details.textContent)
        .toContain("Information remains readable.");

      expect(details.querySelector(".hb-collage img"))
        .toBeTruthy();

      expect(within(details).getByRole("link", {
        name: "Directions",
      })).toBeTruthy();

      expect(within(details).getByRole("button", {
        name: "Add to calendar",
      })).toBeTruthy();

      expect(within(details).getByRole("button", {
        name: "Ask the assistant",
      })).toBeTruthy();
    },
  );

  it.each([400, 900])(
    "restricts standalone information resources at %ipx",
    (size) => {
      width = size;

      standalone([INFO]);
      const details = openDetails();

      expect(details.textContent)
        .toContain("Information remains readable.");

      expect(details.textContent).toContain(PERSON.name);
      expect(details.textContent).toContain(QUOTE.text);

      expect.soft(details.querySelectorAll("img"))
        .toHaveLength(0);

      expect.soft(details.querySelectorAll("a[href]"))
        .toHaveLength(0);

      expect.soft(details.querySelector(".hb-collage"))
        .toBeNull();

      expect.soft(
        details.querySelector(".hb-info-captions")
          ?.textContent ?? "",
      ).toContain("Example landscape");

      expect.soft(within(details).queryByRole("button", {
        name: "Add to calendar",
      })).toBeNull();

      const ask = within(details).getByRole("button", {
        name: "Ask the assistant",
      }) as HTMLButtonElement;

      expect(ask.disabled).toBe(true);
    },
  );
});

describe("chart detail chat capability", () => {
  const detail = {
    datum: "December",
    kind: "Point",
    rows: [{
      colour: "#123456",
      name: "Sales",
      value: "42",
    }],
  };

  const ask = "Explain December sales";

  function actions() {
    return {
      send: vi.fn<Actions["send"]>(async () => "sent"),
      fill: vi.fn<Actions["fill"]>(),
    };
  }

  it("preserves the native chart composer action", () => {
    const host = actions();
    const close = vi.fn();

    render(
      <BlockActions.Provider value={host}>
        <ChartDetail
          detail={detail}
          ask={ask}
          onClose={close}
        />
      </BlockActions.Provider>,
    );

    fireEvent.click(screen.getByRole("button", {
      name: "Ask about this point",
    }));

    expect(host.fill).toHaveBeenCalledExactlyOnceWith(ask);
    expect(host.send).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("guards chart composer actions when chat is unavailable", () => {
    const host = actions();
    const close = vi.fn();

    render(
      <BlockActions.Provider value={host}>
        <RenderCapabilities.Provider value={{
          externalResources: false,
          trackerManagement: false,
          chatActions: false,
        }}>
          <ChartDetail
            detail={detail}
            ask={ask}
            onClose={close}
          />
        </RenderCapabilities.Provider>
      </BlockActions.Provider>,
    );

    const button = screen.getByRole("button", {
      name: "Ask about this point",
    }) as HTMLButtonElement;

    fireEvent.click(button);

    expect.soft(host.fill).not.toHaveBeenCalled();
    expect.soft(host.send).not.toHaveBeenCalled();
    expect.soft(close).not.toHaveBeenCalled();
    expect.soft(button.disabled).toBe(true);

    expect(screen.getByRole("dialog", {
      name: "Chart details: December",
    })).toBeTruthy();
  });
});
