import { describe, expect, it, vi } from "vitest";
import {
  EMPTY_SUBMISSION,
  SubmissionLifetime,
} from "./submissionLifetime";
import { sentRecord } from "./sentForm";

describe("standalone submission persistence callback", () => {
  it("persists a confirmed record only once for a valid token", () => {
    const lifetime = new SubmissionLifetime();
    const persist = vi.fn();

    lifetime.activate();

    const token = lifetime.begin("form");

    expect(token).not.toBeNull();

    const submitted = sentRecord({
      destination: "Catskills",
    });

    lifetime.finish(
      "form",
      token!,
      "sent",
      submitted,
      persist,
    );

    expect(persist.mock.calls).toEqual([
      [submitted],
    ]);

    expect(lifetime.getSnapshot("form")).toEqual({
      status: "sent",
      record: submitted,
    });

    // A repeated acknowledgement cannot initiate another save.
    lifetime.finish(
      "form",
      token!,
      "sent",
      submitted,
      persist,
    );

    expect(persist).toHaveBeenCalledTimes(1);
    expect(lifetime.begin("form")).toBeNull();

    lifetime.dispose();
  });

  it("never calls persistence for a non-sent outcome", () => {
    for (const outcome of [
      "drafted",
      "blocked",
      "failed",
      "closed",
      "unknown",
    ] as const) {
      const lifetime = new SubmissionLifetime();
      const persist = vi.fn();

      lifetime.activate();

      const token = lifetime.begin("form");

      expect(token).not.toBeNull();

      lifetime.finish(
        "form",
        token!,
        outcome,
        sentRecord({ destination: "Catskills" }),
        persist,
      );

      expect(persist).not.toHaveBeenCalled();

      expect(lifetime.getSnapshot("form")).toEqual({
        status: outcome,
        record: null,
      });

      lifetime.dispose();
    }
  });

  it("cannot persist after synchronous owner revocation", () => {
    const lifetime = new SubmissionLifetime();
    const persist = vi.fn();

    lifetime.activate();

    const token = lifetime.begin("form");

    expect(token).not.toBeNull();

    lifetime.subscribe(() => {
      if (
        lifetime.getSnapshot("form").status === "sent"
      ) {
        lifetime.dispose();
      }
    });

    lifetime.finish(
      "form",
      token!,
      "sent",
      sentRecord({ destination: "Catskills" }),
      persist,
    );

    expect(persist).not.toHaveBeenCalled();

    expect(lifetime.getSnapshot("form")).toBe(
      EMPTY_SUBMISSION,
    );

    // Reactivation must not make the expired token valid.
    lifetime.activate();

    lifetime.finish(
      "form",
      token!,
      "sent",
      sentRecord({ destination: "Old answer" }),
      persist,
    );

    expect(persist).not.toHaveBeenCalled();

    lifetime.dispose();
  });
});
