import {
  act, cleanup, fireEvent, render, screen,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BlockActions, SENT_WORDS, type Actions, type SendResult,
} from "../host/actions";
import { Blocks } from "./Blocks";
import { readBlocks } from "./readBlocks";
import { FollowUps } from "./FollowUps";

afterEach(cleanup);

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(yes => { resolve = yes; });
  return { promise, resolve };
}

function draw(kind: "table" | "followups", send: Actions["send"]) {
  const view = render(
    <BlockActions.Provider value={{ send, fill: vi.fn() }}>
      {kind === "table"
        ? <Blocks blocks={readBlocks([{
          type: "table",
          caption: "Destinations",
          columns: [{ id: "name", label: "Name" }],
          rows: [{ name: "Beach" }, { name: "Mountains" }],
          interactive: true,
        }])} />
        : <FollowUps items={[
          { label: "Continue", run: "Continue planning" },
        ]} />}
    </BlockActions.Provider>,
  );

  if (kind === "table") {
    fireEvent.click(screen.getByRole("checkbox", {
      name: "Select row Beach",
    }));
  }

  const button = screen.getByRole("button", {
    name: kind === "table"
      ? "Send 1 selected row to the chat"
      : "Continue",
  });

  const status = () => view.container.querySelector(
    kind === "table" ? ".hb-table-status" : ".hb-followups-said",
  )?.textContent;

  return { ...view, button, status };
}

describe.each(["table", "followups"] as const)(
  "%s acknowledgement feedback",
  kind => {
    it("clears previous success while a new action is pending", async () => {
      const pending = deferred<SendResult>();

      const send = vi.fn<Actions["send"]>()
        .mockResolvedValueOnce("sent")
        .mockImplementationOnce(() => pending.promise);

      const view = draw(kind, send);

      await act(async () => {
        fireEvent.click(view.button);
      });

      expect(view.status()).toBe(SENT_WORDS.sent);

      await act(async () => {
        fireEvent.click(view.button);
      });

      expect(view.status()).toBe("Pending…");

      await act(async () => {
        pending.resolve("unknown");
      });

      expect(view.status()).toBe(SENT_WORDS.unknown);
      expect(send).toHaveBeenCalledTimes(2);

      expect(send.mock.calls.every(
        ([, opts]) => opts?.force === true,
      )).toBe(true);
    });

    it("never replaces the newest answer with an older one", async () => {
      const first = deferred<SendResult>();
      const second = deferred<SendResult>();

      const send = vi.fn<Actions["send"]>()
        .mockImplementationOnce(() => first.promise)
        .mockImplementationOnce(() => second.promise);

      const view = draw(kind, send);

      await act(async () => {
        fireEvent.click(view.button);
        fireEvent.click(view.button);
      });

      expect(send).toHaveBeenCalledTimes(2);

      await act(async () => {
        second.resolve("unknown");
      });

      expect(view.status()).toBe(SENT_WORDS.unknown);

      await act(async () => {
        first.resolve("sent");
      });

      expect(view.status()).toBe(SENT_WORDS.unknown);
    });

    it("reports a rejected acknowledgement as uncertain", async () => {
      const send = vi.fn<Actions["send"]>()
        .mockRejectedValueOnce(new Error("connection lost"));

      const view = draw(kind, send);

      await act(async () => {
        fireEvent.click(view.button);
      });

      expect(view.status()).toBe(SENT_WORDS.unknown);
      expect(send).toHaveBeenCalledTimes(1);
    });

    it("reports a synchronous transport exception as uncertain", async () => {
      const send = vi.fn<Actions["send"]>()
        .mockImplementationOnce(() => {
          throw new Error("transport interrupted");
        });

      const view = draw(kind, send);

      await act(async () => {
        fireEvent.click(view.button);
      });

      expect(view.status()).toBe(SENT_WORDS.unknown);
      expect(send).toHaveBeenCalledTimes(1);
    });

    it("does not display success for a malformed acknowledgement", async () => {
      const send = vi.fn<Actions["send"]>()
        .mockResolvedValueOnce(undefined as unknown as SendResult);

      const view = draw(kind, send);

      await act(async () => {
        fireEvent.click(view.button);
      });

      expect(view.status()).toBe(SENT_WORDS.unknown);
    });
  },
);
