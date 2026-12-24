import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BlockActions, SENT_WORDS, type Actions, type SendResult } from "../../host/actions";
import { RenderCapabilities } from "../../core/renderCapabilities";
import { Form } from "./Form";
import type { FormBlock } from "./read";

afterEach(cleanup);

const fixture: FormBlock = {
  type: "form",
  id: "trip",
  title: "Trip",
  submit: "Send",
  path: "0",
  fields: [
    {
      id: "where",
      label: "Destination",
      kind: "text",
      required: true,
      multiline: false,
      value: "Beach",
    },
  ],
};

function deferred<T>() {
  let resolve!: (answer: T) => void;
  let reject!: (reason: unknown) => void;

  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });

  return { promise, resolve, reject };
}

function draw(
  send: Actions["send"],
  extra: Partial<Actions> = {},
  chatActions = true,
) {
  const view = render(
    <RenderCapabilities.Provider value={{
      externalResources: false,
      trackerManagement: false,
      chatActions,
    }}>
      <BlockActions.Provider value={{
        fill: vi.fn(),
        ...extra,
        send,
      }}>
        <Form {...fixture} />
      </BlockActions.Provider>
    </RenderCapabilities.Provider>,
  );

  return {
    ...view,
    form: view.container.querySelector("form")!,
    input: screen.getByRole("textbox") as HTMLInputElement,
    submit: screen.getByRole("button", {
      name: "Send",
    }) as HTMLButtonElement,
    isSent: () => Boolean(
      view.container.querySelector(".hb-form-done"),
    ),
  };
}

describe("truthful form acknowledgement", () => {
  it("does not mark a pending form sent or write its Sent record", async () => {
    const pending = deferred<SendResult>();

    const send = vi.fn(
      (_text: string) => pending.promise,
    );

    const rest = vi.fn(
      async (
        _path: string,
        _init?: { method?: string; body?: unknown },
      ) => ({ state: {} }),
    );

    const view = draw(send, {
      blockId: "fa100001",
      rest,
    });

    await waitFor(() => expect(rest).toHaveBeenCalled());

    await act(async () => {
      fireEvent.submit(view.form);
    });

    expect(send).toHaveBeenCalledExactlyOnceWith(
      "Form: Trip (trip)\nDestination: Beach",
    );

    expect(view.submit.disabled).toBe(true);
    expect(view.input.matches(":disabled")).toBe(true);

    expect(view.isSent()).toBe(false);

    expect(
      rest.mock.calls.filter(
        ([, init]) => init?.method === "PUT",
      ),
    ).toHaveLength(0);

    await act(async () => {
      pending.resolve("sent");
    });

    expect(view.isSent()).toBe(true);
    expect(view.submit.disabled).toBe(true);

    await waitFor(() => {
      expect(
        rest.mock.calls.filter(
          ([, init]) => init?.method === "PUT",
        ),
      ).toHaveLength(1);
    });

    const put = rest.mock.calls.find(
      ([, init]) => init?.method === "PUT",
    );

    expect(put?.[1]?.body).toEqual({
      state: {
        "0": {
          sent: true,
          values: { where: "Beach" },
        },
      },
    });
  });

  it.each([
    "failed",
    "closed",
    "nowhere",
    "drafted",
    "blocked",
  ] as const)(
    "does not mark a %s acknowledgement sent",
    async (answer) => {
      const send = vi.fn(async () => answer);
      const view = draw(send);

      fireEvent.change(view.input, {
        target: { value: "Mountains" },
      });

      await act(async () => {
        fireEvent.submit(view.form);
      });

      expect(send).toHaveBeenCalledExactlyOnceWith(
        "Form: Trip (trip)\nDestination: Mountains",
      );

      expect(view.isSent()).toBe(false);
      expect(view.input.value).toBe("Mountains");

      expect(view.container.textContent).toContain(
        SENT_WORDS[answer],
      );
    },
  );

  it("permits an explicit retry after confirmed failure", async () => {
    const send = vi.fn<Actions["send"]>()
      .mockResolvedValueOnce("failed")
      .mockResolvedValueOnce("sent");

    const view = draw(send);

    await act(async () => {
      fireEvent.submit(view.form);
    });

    expect(view.isSent()).toBe(false);
    expect(view.submit.disabled).toBe(false);
    expect(view.input.matches(":disabled")).toBe(false);

    await act(async () => {
      fireEvent.submit(view.form);
    });

    expect(send).toHaveBeenCalledTimes(2);
    expect(view.isSent()).toBe(true);
  });

  it("prevents duplicate dispatch before React commits the pending state", async () => {
    const pending = deferred<SendResult>();
    const send = vi.fn(() => pending.promise);

    const view = draw(send);

    // Two submissions within one React batch. A disabled
    // button alone does not protect the submit handler.
    act(() => {
      fireEvent.submit(view.form);
      fireEvent.submit(view.form);
    });

    expect(send).toHaveBeenCalledTimes(1);

    await act(async () => {
      pending.resolve("sent");
    });

    expect(view.isSent()).toBe(true);
  });

  it("keeps uncertain delivery locked without a Sent record or retry", async () => {
    const send = vi.fn(async () => "unknown" as const);
    const view = draw(send);

    await act(async () => {
      fireEvent.submit(view.form);
    });

    expect(view.isSent()).toBe(false);

    expect(view.container.textContent).toContain(
      SENT_WORDS.unknown,
    );

    expect(view.submit.disabled).toBe(true);
    expect(view.input.matches(":disabled")).toBe(true);

    await act(async () => {
      fireEvent.submit(view.form);
    });

    expect(send).toHaveBeenCalledTimes(1);
  });

  it("leaves a disconnected form locally editable", async () => {
    const send = vi.fn(async () => "sent" as const);
    const view = draw(send, {}, false);

    expect(view.submit.disabled).toBe(true);
    expect(view.input.matches(":disabled")).toBe(false);

    fireEvent.change(view.input, {
      target: { value: "Mountains" },
    });

    await act(async () => {
      fireEvent.submit(view.form);
    });

    expect(view.input.value).toBe("Mountains");
    expect(view.isSent()).toBe(false);
    expect(send).not.toHaveBeenCalled();
  });
});

describe("form acknowledgement lifecycle boundaries", () => {
  it.each(["drafted", "blocked"] as const)(
    "does not insert the same %s answers again without an edit",
    async (answer) => {
      const send = vi.fn(async () => answer);
      const view = draw(send);

      await act(async () => {
        fireEvent.submit(view.form);
      });

      expect(view.isSent()).toBe(false);
      expect(view.submit.disabled).toBe(true);
      expect(view.input.matches(":disabled")).toBe(false);

      await act(async () => {
        fireEvent.submit(view.form);
      });

      expect(send).toHaveBeenCalledTimes(1);

      fireEvent.change(view.input, {
        target: { value: "Mountains" },
      });

      expect(view.submit.disabled).toBe(false);

      await act(async () => {
        fireEvent.submit(view.form);
      });

      expect(send).toHaveBeenCalledTimes(2);
      expect(send).toHaveBeenLastCalledWith(
        "Form: Trip (trip)\nDestination: Mountains",
      );
      expect(view.isSent()).toBe(false);
    },
  );

  it("does not allow an edit to change the submitted answers while pending", async () => {
    const pending = deferred<SendResult>();
    const send = vi.fn(() => pending.promise);
    const view = draw(send);

    act(() => {
      fireEvent.submit(view.form);
      fireEvent.change(view.input, {
        target: { value: "Mountains" },
      });
    });

    expect(view.input.value).toBe("Beach");
    expect(view.isSent()).toBe(false);

    await act(async () => {
      pending.resolve("sent");
    });

    expect(view.input.value).toBe("Beach");
    expect(view.isSent()).toBe(true);
    expect(send).toHaveBeenCalledExactlyOnceWith(
      "Form: Trip (trip)\nDestination: Beach",
    );
  });

  it("treats a rejected acknowledgement as uncertain delivery", async () => {
    const send = vi.fn<Actions["send"]>()
      .mockRejectedValueOnce(new Error("connection lost"));

    const view = draw(send);

    await act(async () => {
      fireEvent.submit(view.form);
    });

    expect(view.isSent()).toBe(false);
    expect(view.submit.disabled).toBe(true);
    expect(view.input.matches(":disabled")).toBe(true);
    expect(view.container.textContent).toContain(SENT_WORDS.unknown);

    await act(async () => {
      fireEvent.submit(view.form);
    });

    expect(send).toHaveBeenCalledTimes(1);
  });

  it("treats a synchronous send exception as uncertain", async () => {
    const send = vi.fn<Actions["send"]>().mockImplementationOnce(() => {
      throw new Error("host interrupted");
    });

    const view = draw(send);

    await act(async () => {
      fireEvent.submit(view.form);
    });

    expect(view.isSent()).toBe(false);
    expect(view.submit.disabled).toBe(true);
    expect(view.container.textContent).toContain(SENT_WORDS.unknown);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("does not save a Sent record from an invalidated mounted view", async () => {
    const pending = deferred<SendResult>();
    const send = vi.fn(() => pending.promise);
    const rest = vi.fn(
      async (
        _path: string,
        _init?: { method?: string; body?: unknown },
      ) => ({ state: {} }),
    );

    const view = draw(send, {
      blockId: "fa100002",
      rest,
    });

    await waitFor(() => expect(rest).toHaveBeenCalled());

    await act(async () => {
      fireEvent.submit(view.form);
    });

    view.unmount();

    await act(async () => {
      pending.resolve("sent");
    });

    expect(send).toHaveBeenCalledTimes(1);
    expect(
      rest.mock.calls.filter(
        ([, init]) => init?.method === "PUT",
      ),
    ).toHaveLength(0);
  });

  it("does not apply an earlier owner's acknowledgement to a replacement owner", async () => {
    const pending = deferred<SendResult>();
    const send = vi.fn(() => pending.promise);
    const rest = vi.fn(
      async (
        _path: string,
        _init?: { method?: string; body?: unknown },
      ) => ({ state: {} }),
    );

    const page = (sessionScope: string, blockId: string) => (
      <BlockActions.Provider value={{
        send, fill: vi.fn(), rest, sessionScope, blockId,
      }}>
        <Form {...fixture} />
      </BlockActions.Provider>
    );

    const view = render(page("chat-a", "fa100003"));

    await waitFor(() => expect(rest).toHaveBeenCalled());

    await act(async () => {
      fireEvent.submit(view.container.querySelector("form")!);
    });

    view.rerender(page("chat-b", "fa100004"));

    await act(async () => {
      pending.resolve("sent");
    });

    expect(view.container.querySelector(".hb-form-done")).toBeNull();
    expect(view.container.textContent).toContain(SENT_WORDS.unknown);

    expect(
      rest.mock.calls.filter(
        ([, init]) => init?.method === "PUT",
      ),
    ).toHaveLength(0);

    await act(async () => {
      fireEvent.submit(view.container.querySelector("form")!);
    });

    expect(send).toHaveBeenCalledTimes(1);
  });

  it("does not overwrite a historical Sent record that arrives while pending", async () => {
    const pending = deferred<SendResult>();
    const loaded = deferred<unknown>();
    const send = vi.fn(() => pending.promise);

    const rest = vi.fn(
      (
        _path: string,
        init?: { method?: string; body?: unknown },
      ) => init?.method === "PUT"
        ? Promise.resolve({ ok: true })
        : loaded.promise,
    );

    const view = draw(send, {
      blockId: "fa100005",
      rest,
    });

    await act(async () => {
      fireEvent.submit(view.form);
    });

    await act(async () => {
      loaded.resolve({
        state: {
          "0": {
            sent: true,
            values: { where: "Historical destination" },
          },
        },
      });
    });

    expect(view.isSent()).toBe(true);
    expect(view.input.value).toBe("Historical destination");

    await act(async () => {
      pending.resolve("sent");
    });

    expect(view.input.value).toBe("Historical destination");
    expect(
      rest.mock.calls.filter(
        ([, init]) => init?.method === "PUT",
      ),
    ).toHaveLength(0);
    expect(send).toHaveBeenCalledTimes(1);
  });
});

describe("sandbox-independent form activation", () => {
  it("handles the button click without relying on native submission", async () => {
    const pending = deferred<SendResult>();
    const send = vi.fn(() => pending.promise);
    const view = draw(send);

    const event = new MouseEvent("click", {
      bubbles: true,
      cancelable: true,
    });

    act(() => {
      view.submit.dispatchEvent(event);
    });

    expect(event.defaultPrevented).toBe(true);
    expect(send).toHaveBeenCalledExactlyOnceWith(
      "Form: Trip (trip)\nDestination: Beach",
    );
    expect(view.isSent()).toBe(false);

    await act(async () => {
      pending.resolve("sent");
    });

    expect(view.isSent()).toBe(true);
  });

  it("submits from a single-line text input on Enter", async () => {
    const send = vi.fn(async () => "sent" as const);
    const view = draw(send);

    await act(async () => {
      fireEvent.keyDown(view.input, {
        key: "Enter",
        code: "Enter",
      });
    });

    expect(send).toHaveBeenCalledExactlyOnceWith(
      "Form: Trip (trip)\nDestination: Beach",
    );
    expect(view.isSent()).toBe(true);
  });

  it("does not submit a missing required answer on Enter", async () => {
    const send = vi.fn(async () => "sent" as const);
    const view = draw(send);

    fireEvent.change(view.input, {
      target: { value: " " },
    });

    expect(view.submit.disabled).toBe(true);

    await act(async () => {
      fireEvent.keyDown(view.input, { key: "Enter" });
      fireEvent.click(view.submit);
      fireEvent.submit(view.form);
    });

    expect(send).not.toHaveBeenCalled();
    expect(view.isSent()).toBe(false);
  });

  it("does not submit when chat actions are unavailable", async () => {
    const send = vi.fn(async () => "sent" as const);
    const view = draw(send, {}, false);

    await act(async () => {
      fireEvent.keyDown(view.input, { key: "Enter" });
    });

    expect(send).not.toHaveBeenCalled();
    expect(view.input.matches(":disabled")).toBe(false);
  });

  it("ignores Enter during input method composition", async () => {
    const send = vi.fn(async () => "sent" as const);
    const view = draw(send);

    await act(async () => {
      fireEvent.keyDown(view.input, {
        key: "Enter",
        isComposing: true,
        keyCode: 229,
      });
    });

    expect(send).not.toHaveBeenCalled();
    expect(view.isSent()).toBe(false);
  });

  it("does not dispatch on repeated Enter keydown", async () => {
    const send = vi.fn(async () => "sent" as const);
    const view = draw(send);

    await act(async () => {
      fireEvent.keyDown(view.input, {
        key: "Enter",
        repeat: true,
      });
    });

    expect(send).not.toHaveBeenCalled();
  });

  it("leaves multiline Enter available for text entry", async () => {
    const send = vi.fn(async () => "sent" as const);

    const view = render(
      <BlockActions.Provider value={{ send, fill: vi.fn() }}>
        <Form {...fixture} fields={[{
          id: "where",
          label: "Destination",
          kind: "text",
          required: true,
          multiline: true,
          value: "Beach",
        }]} />
      </BlockActions.Provider>,
    );

    const area = view.container.querySelector("textarea")!;

    const event = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });

    act(() => {
      area.dispatchEvent(event);
    });

    expect(event.defaultPrevented).toBe(false);
    expect(send).not.toHaveBeenCalled();

    fireEvent.change(area, {
      target: { value: "Beach\nMountains" },
    });

    expect(area.value).toBe("Beach\nMountains");
  });

  it("shares the synchronous lock across keyboard and button activation", async () => {
    const pending = deferred<SendResult>();
    const send = vi.fn(() => pending.promise);
    const view = draw(send);

    act(() => {
      fireEvent.keyDown(view.input, { key: "Enter" });
      fireEvent.click(view.submit);
      fireEvent.submit(view.form);
    });

    expect(send).toHaveBeenCalledTimes(1);
    expect(view.isSent()).toBe(false);

    await act(async () => {
      pending.resolve("sent");
    });

    expect(view.isSent()).toBe(true);
  });
});
