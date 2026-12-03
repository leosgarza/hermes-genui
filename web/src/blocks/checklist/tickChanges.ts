type Tick = { checked: boolean; changed_at?: string };
export type TickChanges = Record<string, Tick>;

/** Reuse the existing optional row ID when unique; no ID (or an ambiguous one) keeps positional behavior. */
export function tickKeys(ids: (string | undefined)[]): string[] {
  return ids.map((id, i) => id && ids.indexOf(id) === ids.lastIndexOf(id) ? `id:${id}` : `index:${i}`);
}

/** What was saved by the old renderer, as valid item indexes. */
export function readTicks(saved: unknown, count: number): number[] | null {
  if (!Array.isArray(saved)) return null;
  const ticks = new Set<number>();
  for (const t of saved) {
    if (Number.isInteger(t) && t >= 0 && t < count) ticks.add(t);
  }
  return [...ticks].sort((a, b) => a - b);
}

export function readTickChanges(saved: unknown, keys: string[]): TickChanges | null {
  const legacy = readTicks(saved, keys.length);
  if (legacy !== null) {
    // Keep legacy answers, including unticks of spec defaults, but never invent a change time.
    return Object.fromEntries(keys.map((key, i) => [key, { checked: legacy.includes(i) }]));
  }
  const changes = (saved as { changes?: unknown } | null)?.changes;
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) return null;
  return Object.fromEntries(Object.entries(changes).flatMap(([key, value]) => {
    if ((!key.startsWith("id:") && !/^index:\d+$/.test(key)) || typeof value?.checked !== "boolean") return [];
    const checked: boolean = value.checked;
    return [[key, typeof value.changed_at === "string" ? { checked, changed_at: value.changed_at } : { checked }]];
  }));
}
