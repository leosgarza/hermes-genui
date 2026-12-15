import { useEffect, useLayoutEffect, useRef } from "react";

import { identityOf } from "../core/living-identity";
import type { Block } from "../registry";

type RevealState = {
  uid: string;
  shown: number;
  prev: Block[] | null;
  target: number;
  timer: ReturnType<typeof setTimeout> | null;
  sessionStarted: number;
  hardDeadline: number;
  deadline: number;
  dead: boolean;
  live: boolean;
  fadeMs: number;
};

const MIN_BURST = 3;
const CONTENT_KEYS = new Set([
  "text", "title", "body", "label", "value", "caption", "description", "content", "subtitle",
  "heading", "summary", "detail", "note", "rows", "cells", "items", "columns", "headers", "data",
  "unit", "prefix", "suffix", "footer", "header", "name", "children", "blocks",
]);
const boards = new Map<string, RevealState>();
let nextId = 0;
let clickBound = false;

function enabledBySetting(): boolean {
  try {
    return localStorage.getItem("hermes.genui.pacedReveal.v1") !== "0";
  } catch {
    return false;
  }
}

function numberSetting(key: string, fallback: number, min: number, max: number): number {
  try {
    const value = Number.parseFloat(localStorage.getItem(key) ?? "");
    if (Number.isFinite(value)) return Math.min(max, Math.max(min, value));
  } catch {
    // A storage denial means the feature stays at its safe default.
  }
  return fallback;
}

function revealConfig(): { rate: number; floor: number; cap: number } {
  return {
    rate: numberSetting("hermes.genui.pacedReveal.rate.v1", 200, 50, 20_000),
    floor: numberSetting("hermes.genui.pacedReveal.floorMs.v1", 600, 0, 20_000),
    cap: numberSetting("hermes.genui.pacedReveal.capMs.v1", 20_000, 600, 30_000),
  };
}

function fadeDuration(): number {
  try {
    if (localStorage.getItem("hermes.genui.pacedReveal.fade.v1") === "0") return 0;
  } catch {
    return 0;
  }
  return numberSetting("hermes.genui.pacedReveal.fadeMs.v1", 250, 0, 1_000);
}

function prefersReducedMotion(): boolean {
  try {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  } catch {
    return false;
  }
}

function isBuildingHolder(blocks: Block[] | undefined): boolean {
  if (!blocks || blocks.length !== 1) return false;
  const block = blocks[0];
  return block.type === "callout" && /Building your board/i.test(String(block.title ?? ""));
}

function contentCharacters(blocks: Block[]): number {
  let total = 0;
  const walk = (value: unknown): void => {
    if (typeof value === "string") total += value.length;
    else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) if (CONTENT_KEYS.has(key)) walk(child);
    }
  };
  walk(blocks);
  return total;
}

function ensureStyle(): void {
  if (typeof document === "undefined" || !document.head) return;
  let style = document.getElementById("hb-paced-reveal-style") as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement("style");
    style.id = "hb-paced-reveal-style";
    document.head.appendChild(style);
  }
  const css = ".hb-slot[data-hb-hide]>*{opacity:0;transform:translateY(6px);visibility:hidden;pointer-events:none}" +
    ".hb-slot[data-hb-in]>*{transition:opacity var(--hb-pr-ms,250ms) ease,transform var(--hb-pr-ms,250ms) ease}" +
    "@media (prefers-reduced-motion: reduce){.hb-slot[data-hb-in]>*{transition:none}}";
  if (style.textContent !== css) style.textContent = css;
}

function tagFor(state: RevealState): HTMLElement | null {
  if (typeof document === "undefined") return null;
  return document.querySelector<HTMLElement>(`[data-hb-pr="${state.uid}"]`);
}

function slotsFor(tag: HTMLElement): HTMLElement[] {
  const blocks = tag.querySelector<HTMLElement>(".hb-blocks");
  if (!blocks) return [];
  return Array.from(blocks.children).filter((child): child is HTMLElement =>
    child instanceof HTMLElement && child.classList.contains("hb-slot"));
}

function apply(state: RevealState): void {
  const tag = tagFor(state);
  if (!tag) return;
  const slots = slotsFor(tag);
  const fade = state.fadeMs > 0;
  if (fade) tag.style.setProperty("--hb-pr-ms", `${state.fadeMs}ms`);
  slots.forEach((slot, index) => {
    const hidden = slot.hasAttribute("data-hb-hide");
    if (index >= state.shown) {
      if (!hidden) slot.setAttribute("data-hb-hide", "1");
      slot.removeAttribute("data-hb-in");
    } else if (hidden) {
      slot.removeAttribute("data-hb-hide");
      if (fade) {
        slot.setAttribute("data-hb-in", "1");
        window.setTimeout(() => slot.removeAttribute("data-hb-in"), state.fadeMs + 80);
      }
    }
  });
}

function stop(state: RevealState): void {
  if (state.timer !== null) clearTimeout(state.timer);
  state.timer = null;
}

function settle(state: RevealState): void {
  stop(state);
  state.sessionStarted = 0;
  state.shown = state.target;
  apply(state);
}

function schedule(state: RevealState): void {
  if (state.timer !== null || state.dead) return;
  const left = state.target - state.shown;
  if (left <= 0) return;
  const now = Date.now();
  const interval = Math.max(16, Math.min((state.deadline - now) / left, state.hardDeadline - now));
  state.timer = setTimeout(() => tick(state), interval);
}

function tick(state: RevealState): void {
  state.timer = null;
  if (state.dead) return;
  if (state.shown >= state.target) {
    state.sessionStarted = 0;
    return;
  }
  if (Date.now() >= state.hardDeadline) state.shown = state.target;
  else state.shown += 1;
  apply(state);
  if (state.shown < state.target) schedule(state);
  else state.sessionStarted = 0;
}

function grow(state: RevealState, blocks: Block[]): void {
  const config = revealConfig();
  const now = Date.now();
  const ms = Math.min(config.cap, Math.max(config.floor, contentCharacters(blocks.slice(state.shown)) / config.rate * 1_000));
  if (!state.sessionStarted) {
    state.sessionStarted = now;
    state.hardDeadline = now + config.cap;
    state.deadline = now + ms;
  } else {
    state.deadline = Math.min(state.hardDeadline, Math.max(state.deadline, now + ms));
  }
  schedule(state);
}

function bindClick(): void {
  if (typeof document === "undefined" || clickBound) return;
  clickBound = true;
  document.addEventListener("click", (event) => {
    const target = event.target as Element | null;
    if (!target?.closest?.(".hb-blocks")) return;
    const tag = target.closest<HTMLElement>("[data-hb-pr]");
    const state = tag ? boards.get(tag.getAttribute("data-hb-pr") ?? "") : undefined;
    if (state && state.shown < state.target) settle(state);
  }, true);
}

function plan(state: RevealState, blocks: Block[] | undefined, enabled: boolean): void {
  const count = blocks?.length ?? 0;
  if (!count || !blocks) {
    stop(state);
    return;
  }
  const previous = state.prev;
  state.prev = blocks;
  state.target = count;
  if (!enabled) {
    stop(state);
    state.sessionStarted = 0;
    state.shown = count;
    return;
  }
  if (!previous) {
    if (state.live) {
      state.shown = Math.max(state.shown, Math.min(1, count));
      if (count - state.shown < MIN_BURST) {
        state.shown = count;
        return;
      }
      grow(state, blocks);
    } else {
      state.shown = count;
    }
    return;
  }
  if (isBuildingHolder(previous)) {
    state.shown = Math.min(1, count);
  } else {
    let common = 0;
    const limit = Math.min(previous.length, count);
    while (common < limit && identityOf(previous[common]) === identityOf(blocks[common])) common += 1;
    const shownSoFar = Math.min(state.shown, previous.length);
    if (count <= shownSoFar || common < shownSoFar) {
      stop(state);
      state.sessionStarted = 0;
      state.shown = count;
      return;
    }
  }
  if (state.shown >= count) {
    stop(state);
    state.sessionStarted = 0;
    state.shown = count;
    return;
  }
  const growth = count > previous.length || isBuildingHolder(previous);
  if (state.timer !== null || state.sessionStarted) {
    if (growth) grow(state, blocks);
    else schedule(state);
    return;
  }
  if (count - state.shown < MIN_BURST) {
    state.shown = count;
    return;
  }
  grow(state, blocks);
}

/** Pace newly streamed blocks without changing the renderer's block list or reserved layout slots. */
export function usePacedReveal(blocks: Block[] | undefined, reduced: boolean, streaming: boolean): string {
  const enabled = !reduced && enabledBySetting();
  const count = blocks?.length ?? 0;
  const live = streaming || isBuildingHolder(blocks);
  const ref = useRef<RevealState | null>(null);
  if (!ref.current) {
    ref.current = {
      uid: `p${++nextId}`,
      shown: enabled && live && count >= MIN_BURST + 1 ? 1 : count,
      prev: null,
      target: count,
      timer: null,
      sessionStarted: 0,
      hardDeadline: 0,
      deadline: 0,
      dead: false,
      live: false,
      fadeMs: 0,
    };
  }
  const state = ref.current;
  if (live) state.live = true;

  useEffect(() => {
    state.dead = false;
    boards.set(state.uid, state);
    return () => {
      state.dead = true;
      stop(state);
      boards.delete(state.uid);
    };
  }, []);

  useLayoutEffect(() => {
    state.dead = false;
    boards.set(state.uid, state);
    state.fadeMs = enabled && !prefersReducedMotion() ? fadeDuration() : 0;
    if (enabled) {
      ensureStyle();
      bindClick();
    }
    plan(state, blocks, enabled);
    apply(state);
  });

  return state.uid;
}
