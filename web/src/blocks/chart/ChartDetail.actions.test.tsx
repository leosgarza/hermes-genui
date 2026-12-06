import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BlockActions, composerActions, newChatActions, routeByPlace, SENT_WORDS, type Composer } from "../../host/actions";
import { ChartDetail, type Detail } from "./ChartDetail";

const askDetail: Detail = {
  datum: "Dec 4",
  chartTitle: "Jobs finished by day",
  kind: "Column",
  rows: [{ colour: "var(--hb-chart-1)", name: "Finished", value: "4" }],
};

function recordingComposer() {
  const submitted: string[] = [];
  const inserted: string[] = [];
  const composer: Composer = {
    submit: (_session, text) => { submitted.push(text); return true; },
    insertText: async (_session, text) => { inserted.push(text); return true; },
    focus: () => {},
  };
  return { composer, submitted, inserted };
}

afterEach(cleanup);

describe("Ask about this in a chart detail", () => {
  it("sends the chart, datum and value through the real in-chat composer path", async () => {
    const { composer, submitted, inserted } = recordingComposer();
    const outside = {
      newChat: vi.fn(),
      composer: { setDraft: vi.fn(async () => true) },
    };
    const place: { current: HTMLElement | null } = { current: null };
    const actions = routeByPlace({
      ...composerActions(composer, "session-1"),
      outside: newChatActions(outside, { attempts: 1, stepMs: 0 }),
    }, () => place.current);
    const view = render(
      <BlockActions.Provider value={actions}>
        <div data-slot="aui_thread-viewport"><ChartDetail detail={askDetail} onClose={() => {}} /></div>
      </BlockActions.Provider>,
    );
    place.current = view.container.querySelector<HTMLElement>(".hb-chart-detail");

    fireEvent.click(screen.getByRole("button", { name: "Ask about this" }));

    const prompt = "Tell me about Jobs finished by day — Dec 4. Values: Finished: 4.";
    await waitFor(() => expect(submitted).toEqual([prompt]));
    expect(inserted).toEqual([]);
    expect(outside.newChat).not.toHaveBeenCalled();
    expect(outside.composer.setDraft).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toBe("Sent to chat.");
  });

  it("keeps a reference-like datum label from triggering the host command guard", async () => {
    const detail = { ...askDetail, datum: "Dec 4 @file:summary" };
    const { composer, submitted, inserted } = recordingComposer();
    const view = render(
      <BlockActions.Provider value={composerActions(composer, "session-1")}>
        <div data-slot="aui_thread-viewport"><ChartDetail detail={detail} onClose={() => {}} /></div>
      </BlockActions.Provider>,
    );
    expect(view.container.querySelector(".hb-chart-detail")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Ask about this" }));

    const prompt = "Tell me about Jobs finished by day — Dec 4 at file:summary. Values: Finished: 4.";
    await waitFor(() => expect(submitted).toEqual([prompt]));
    expect(inserted).toEqual([]);
  });

  it("shows nested items, sends their own prompts through the host route, and includes them when asking about the datum", async () => {
    const detail = {
      ...askDetail,
      items: ["Job A", { label: "Job B", note: "Batch 8", run: "Tell me about Job B" }],
    } as Detail;
    const { composer, submitted } = recordingComposer();
    const outside = { newChat: vi.fn(), composer: { setDraft: vi.fn(async () => true) } };
    const place: { current: HTMLElement | null } = { current: null };
    const actions = routeByPlace({
      ...composerActions(composer, "session-1"),
      outside: newChatActions(outside, { attempts: 1, stepMs: 0 }),
    }, () => place.current);
    const view = render(
      <BlockActions.Provider value={actions}><div data-slot="aui_thread-viewport"><ChartDetail detail={detail} onClose={() => {}} /></div></BlockActions.Provider>,
    );
    place.current = view.container.querySelector<HTMLElement>(".hb-chart-detail");

    expect(screen.getByText("2 items")).toBeTruthy();
    expect(screen.getByText("Job A")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Job B" }));
    await waitFor(() => expect(submitted).toEqual(["Tell me about Job B"]));
    fireEvent.click(screen.getByRole("button", { name: "Ask about this" }));
    await waitFor(() => expect(submitted).toEqual([
      "Tell me about Job B",
      "Tell me about Jobs finished by day — Dec 4. Values: Finished: 4. Items: Job A; Job B (Batch 8).",
    ]));
  });

  it("outside a transcript it opens a fresh chat and drafts there, never using an ambient session", async () => {
    const { composer, submitted, inserted } = recordingComposer();
    const outside = {
      newChat: vi.fn(),
      composer: { setDraft: vi.fn(async () => true) },
    };
    const place: { current: HTMLElement | null } = { current: null };
    const actions = routeByPlace({
      ...composerActions(composer, "background-session"),
      outside: newChatActions(outside, { attempts: 1, stepMs: 0 }),
    }, () => place.current);
    const view = render(
      <BlockActions.Provider value={actions}><div><ChartDetail detail={askDetail} onClose={() => {}} /></div></BlockActions.Provider>,
    );
    place.current = view.container.querySelector<HTMLElement>(".hb-chart-detail");

    fireEvent.click(screen.getByRole("button", { name: "Ask about this" }));

    const prompt = "Tell me about Jobs finished by day — Dec 4. Values: Finished: 4.";
    await waitFor(() => expect(outside.composer.setDraft).toHaveBeenCalledWith("new", prompt));
    expect(outside.newChat).toHaveBeenCalledOnce();
    expect(submitted).toEqual([]);
    expect(inserted).toEqual([]);
    expect(screen.getByRole("status").textContent).toBe(SENT_WORDS.drafted);
  });
});
