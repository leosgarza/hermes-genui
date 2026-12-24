import { describe, expect, it, vi } from "vitest";
import type { SentRowsRecord } from "./sentRows";
import { TableSubmissionLifetime } from "./submissionLifetime";

function record(rows: number[]): SentRowsRecord {
  return {
    kind: "sentRows",
    version: 1,
    table: `sha256:${"a".repeat(64)}`,
    rows,
  };
}

describe("standalone table submission ownership", () => {
  it("records the dispatch snapshot once despite a later refused attempt", () => {
    const lifetime = new TableSubmissionLifetime(
      () => true,
    );

    const persist = vi.fn();
    const first = record([0]);

    lifetime.activate();

    const token = lifetime.begin("0", first)!;

    // The dispatched record must have independent storage.
    first.rows.push(2);

    const refused = lifetime.begin(
      "0",
      record([1]),
    )!;

    lifetime.finish(refused, "failed", persist);

    expect(lifetime.getRecord("0")).toBeNull();
    expect(persist).not.toHaveBeenCalled();

    lifetime.finish(token, "sent", persist);

    expect(lifetime.getRecord("0"))
      .toEqual(record([0]));

    expect(persist.mock.calls).toEqual([
      ["0", record([0])],
    ]);

    lifetime.finish(token, "sent", persist);

    expect(persist).toHaveBeenCalledTimes(1);

    lifetime.dispose();
  });

  it("cannot apply an expired acknowledgement after disposal or reactivation", () => {
    const lifetime = new TableSubmissionLifetime(
      () => true,
    );

    const persist = vi.fn();

    lifetime.activate();

    const old = lifetime.begin(
      "0",
      record([0]),
    )!;

    lifetime.dispose();
    lifetime.activate();

    const current = lifetime.begin(
      "0",
      record([2]),
    )!;

    lifetime.finish(old, "sent", persist);

    expect(persist).not.toHaveBeenCalled();
    expect(lifetime.getRecord("0")).toBeNull();

    lifetime.finish(current, "sent", persist);

    expect(lifetime.getRecord("0"))
      .toEqual(record([2]));

    expect(persist.mock.calls).toEqual([
      ["0", record([2])],
    ]);

    lifetime.dispose();
  });

  it("cannot persist after synchronous owner revocation", () => {
    let available = true;

    const lifetime = new TableSubmissionLifetime(
      () => available,
    );

    const persist = vi.fn();

    lifetime.activate();

    const token = lifetime.begin(
      "0",
      record([0]),
    )!;

    const unsubscribe = lifetime.subscribe(() => {
      available = false;
      lifetime.dispose();
    });

    lifetime.finish(token, "sent", persist);

    expect(persist).not.toHaveBeenCalled();
    expect(lifetime.getRecord("0")).toBeNull();

    expect(lifetime.begin("0", record([1])))
      .toBeNull();

    unsubscribe();
  });
});
