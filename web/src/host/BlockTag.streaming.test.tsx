import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { BlockActions } from "./actions";
import { BlockTag } from "./BlockTag";
import { retainProvisionalBoard } from "../stream/streamed-board-store";

const id = "7f3a09bc";
const sessionId = "stream-settle-session";
const provisional = [{ type: "heading", text: "Streamed heading" }];
const stored = { blocks: [...provisional, { type: "text", text: "Committed text" }] };

afterEach(cleanup);

it("refreshes a live board's building draft before the normal one-minute beat", async () => {
  const building = { blocks: [{ type: "callout", title: "Building your board", text: "Preparing pieces" }], stored: { building: true } };
  const inProgress = { blocks: [{ type: "heading", text: "Atlantic City draft" }], stored: { building: true } };
  let loads = 0;
  const load = async () => {
    loads += 1;
    return loads === 1 ? building : inProgress;
  };
  render(
    <BlockActions.Provider value={{ send: async () => "nowhere", fill: () => {}, sessionScope: sessionId,
      rest: async () => ({ versions: [] }) }}>
      <BlockTag id="7f3a09be" streaming={true} load={load} />
    </BlockActions.Provider>,
  );

  expect(await screen.findByText("Building your board")).toBeTruthy();
  await waitFor(() => expect(loads).toBe(2), { timeout: 1_500 });
  expect(await screen.findByText("Atlantic City draft")).toBeTruthy();
});

it("settles a streamed board into the real tag without a blank, duplicate, or remount", async () => {
  retainProvisionalBoard(sessionId, id, "turn-1", provisional as never);
  let finishLoad!: (value: unknown) => void;
  const load = () => new Promise<unknown>((resolve) => { finishLoad = resolve; });
  const view = render(
    <BlockActions.Provider value={{ send: async () => "nowhere", fill: () => {}, sessionScope: sessionId }}>
      <BlockTag id={id} streaming={false} load={load} />
    </BlockActions.Provider>,
  );

  await screen.findByText("Streamed heading");
  const firstBoard = view.container.querySelector(".hb-blocks");
  expect(firstBoard).toBeTruthy();
  expect(view.container.querySelectorAll(".hb-blocks")).toHaveLength(1);
  expect(screen.queryByText("Couldn't load this block")).toBeNull();

  await act(async () => { finishLoad(stored); });
  await waitFor(() => expect(screen.getByText("Committed text")).toBeTruthy());
  expect(view.container.querySelectorAll(".hb-blocks")).toHaveLength(1);
  expect(view.container.querySelector(".hb-blocks")).toBe(firstBoard);
  expect(screen.getAllByText("Streamed heading")).toHaveLength(1);
});

it("does not pull a reader back down if they chose to scroll up while the board was building", async () => {
  const building = { blocks: [{ type: "callout", title: "Building your board", text: "Preparing pieces" }], stored: { building: true } };
  let loads = 0;
  let finishFinal!: (value: unknown) => void;
  const load = async () => {
    loads += 1;
    if (loads === 1) return building;
    return new Promise<unknown>((resolve) => { finishFinal = resolve; });
  };
  const view = render(
    <div data-slot="aui_thread-viewport">
      <BlockActions.Provider value={{ send: async () => "nowhere", fill: () => {}, sessionScope: "stream-up-session",
        rest: async () => ({ versions: [] }) }}>
        <BlockTag id="7f3a09be" streaming={true} load={load} />
      </BlockActions.Provider>
    </div>,
  );
  const viewport = view.container.querySelector<HTMLElement>('[data-slot="aui_thread-viewport"]')!;
  Object.defineProperties(viewport, {
    scrollHeight: { configurable: true, value: 1200 },
    clientHeight: { configurable: true, value: 400 },
  });
  expect(await screen.findByText("Building your board")).toBeTruthy();
  await waitFor(() => expect(loads).toBe(2), { timeout: 1_500 });
  viewport.scrollTop = 240;
  fireEvent.scroll(viewport);
  await act(async () => { finishFinal(stored); });
  await screen.findByText("Committed text");
  expect(viewport.scrollTop).toBe(240);
});

it("keeps showing the streamed board if Hermes redraws the finished message before the stored board is fetched", async () => {
  const redrawId = "7f3a09bd";
  retainProvisionalBoard(sessionId, redrawId, "turn-1", provisional as never);
  const pending = () => new Promise<unknown>(() => {});
  const tree = (key: string) => (
    <BlockActions.Provider value={{ send: async () => "nowhere", fill: () => {}, sessionScope: sessionId }}>
      <BlockTag key={key} id={redrawId} streaming={false} load={pending} />
    </BlockActions.Provider>
  );
  const first = render(tree("a"));
  await screen.findByText("Streamed heading");
  first.unmount();
  // The remounted tag adopts nothing new (the board was already taken once) but must not fall back to a blank note.
  const second = render(tree("b"));
  expect(await screen.findByText("Streamed heading")).toBeTruthy();
  expect(second.container.querySelector(".hb-blocks")).toBeTruthy();
  expect(screen.queryByText("drawing…")).toBeNull();
});
