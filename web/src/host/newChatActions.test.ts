import { describe, expect, it, vi } from "vitest";
import { newChatActions, SENT_WORDS } from "./actions";

/** A host as Mission Control sees it outside a chat: newChat opens a chat, setDraft('new', …) drafts in it. */
function newChatHost(setDraft: (address: "new", text: string) => boolean | Promise<boolean> = async () => true) {
  return {
    newChat: vi.fn(),
    composer: {
      setDraft: vi.fn(setDraft),
      submit: vi.fn(() => true),
      insertText: vi.fn(async () => true),
      focus: vi.fn(),
    },
  };
}

describe("newChatActions (a board outside a chat)", () => {
  it("send opens a new chat and drafts the text there; nothing is submitted", async () => {
    const host = newChatHost();
    await expect(newChatActions(host).send("Go deeper")).resolves.toBe("drafted");
    expect(host.newChat).toHaveBeenCalledTimes(1);
    expect(host.composer.setDraft).toHaveBeenCalledWith("new", "Go deeper");
    expect(host.composer.submit).not.toHaveBeenCalled();
    expect(host.composer.insertText).not.toHaveBeenCalled();
  });

  it("fill opens a new chat and drafts the text there", async () => {
    const host = newChatHost();
    newChatActions(host).fill("Add Gion");
    await vi.waitFor(() => expect(host.composer.setDraft).toHaveBeenCalledWith("new", "Add Gion"));
    expect(host.newChat).toHaveBeenCalledTimes(1);
  });

  it("retries the draft when the new chat's composer is not ready yet, then reports drafted", async () => {
    const answers: boolean[] = [false, false, true];
    const host = newChatHost(async () => answers.shift() ?? false);
    await expect(newChatActions(host, { stepMs: 1 }).send("Go deeper")).resolves.toBe("drafted");
    expect(host.composer.setDraft).toHaveBeenCalledTimes(3);
    expect(host.newChat).toHaveBeenCalledTimes(1);
  });

  it("gives up after the attempts and says nothing was sent or kept", async () => {
    const host = newChatHost(async () => false);
    await expect(newChatActions(host, { attempts: 5, stepMs: 1 }).send("Go deeper")).resolves.toBe("failed");
    expect(host.composer.setDraft).toHaveBeenCalledTimes(5);
    expect(host.composer.submit).not.toHaveBeenCalled();
  });

  it("a draft call that rejects is failed, never a claim of a draft", async () => {
    const host = newChatHost(async () => {
      throw new Error("no composer");
    });
    await expect(newChatActions(host, { stepMs: 1 }).send("Go deeper")).resolves.toBe("failed");
  });

  it("a host that refuses to open a new chat is failed and drafts nothing", async () => {
    const host = newChatHost();
    host.newChat.mockImplementation(() => {
      throw new Error("refused");
    });
    await expect(newChatActions(host).send("Go deeper")).resolves.toBe("failed");
    expect(host.composer.setDraft).not.toHaveBeenCalled();
  });

  it("a host without newChat answers nowhere: the honest \"No chat here.\" note", async () => {
    const host = newChatHost();
    const { newChat: _omit, ...withoutNewChat } = host;
    await expect(newChatActions(withoutNewChat).send("Go deeper")).resolves.toBe("nowhere");
    expect(SENT_WORDS.nowhere).toBe("No chat here.");
    expect(host.composer.setDraft).not.toHaveBeenCalled();
  });

  it("a host without a composer draft API answers nowhere too", async () => {
    const host = newChatHost();
    await expect(newChatActions({ newChat: host.newChat, composer: {} }).send("Go deeper")).resolves.toBe("nowhere");
    expect(host.newChat).not.toHaveBeenCalled();
  });

  it("no host at all answers nowhere", async () => {
    await expect(newChatActions(undefined).send("Go deeper")).resolves.toBe("nowhere");
  });

  it("a command or file message is drafted only, answered blocked, never submitted", async () => {
    for (const text of ["/reset", "!ls", "read @file:notes.md"]) {
      const host = newChatHost();
      await expect(newChatActions(host).send(text)).resolves.toBe("blocked");
      expect(host.composer.setDraft).toHaveBeenCalledWith("new", text);
      expect(host.composer.submit).not.toHaveBeenCalled();
    }
  });

  it("upstream #95's invisible-mark guard holds here too: a hidden mark can't hide a command from an outside-chat tap", async () => {
    for (const hidden of ["\u200b", "\u200d", "\u2060", "\ufeff", "\u202e", "\u200b \u200c"]) {
      for (const text of [`${hidden}/reset`, `${hidden}!ls`, `${hidden}@file:x`]) {
        const host = newChatHost();
        await expect(newChatActions(host).send(text)).resolves.toBe("blocked");
        expect(host.composer.setDraft).toHaveBeenCalledWith("new", text);
        expect(host.composer.submit).not.toHaveBeenCalled();
      }
    }
  });

  it("ordinary outside-chat text keeps its joiners and is drafted, not blocked", async () => {
    const host = newChatHost();
    const family = "Trip for the \u{1F468}\u200d\u{1F469}\u200d\u{1F467} family";
    await expect(newChatActions(host).send(family)).resolves.toBe("drafted");
    expect(host.composer.setDraft).toHaveBeenCalledWith("new", family);
  });

  it("a long message is drafted in the new chat (never submitted from here)", async () => {
    const host = newChatHost();
    const long = "x".repeat(200);
    await expect(newChatActions(host).send(long)).resolves.toBe("drafted");
    expect(host.composer.setDraft).toHaveBeenCalledWith("new", long);
    expect(host.composer.submit).not.toHaveBeenCalled();
  });
});
