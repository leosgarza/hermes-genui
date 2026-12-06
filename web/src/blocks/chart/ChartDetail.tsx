// The drill-down detail: one datum of a chart, focused, over the whole window. It borrows the images strip's
// full-size overlay pattern (blocks/images/Images.tsx): a scrim, a close control in the corner, Escape anywhere,
// a click on the scrim. What it shows is what the hover card knew — the datum's label, each series's full value,
// a note (a pie's share, a scatter point's own place in the drawing, a bridge bar's balance) and the chart's own
// source — but held still, big enough to read, until you leave. The drawing behind it is NEVER re-instantiated:
// the chart mounts this beside itself as one instance, and while it is up the dialog owns the keyboard (Escape,
// and Tab/Shift+Tab through its actual eligible controls). Beside the figure, not inside the card: a card that transforms or
// contains its own box would shrink a fixed overlay mounted within it to the card (Chrome measures that;
// tests/test_chart_drilldown_overlay.py keeps it so).
import { useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DetailItems, type DetailItem } from "../../core/DetailItems";
import { popLayer, pushLayer } from "../../core/overlays";
import { BlockActions, SENT_WORDS, type SendResult } from "../../host/actions";
import { dialogKeys } from "../../host/tabbable";
import type { ChartKind } from "./chartData";
import type { TipRow } from "./ChartTip";

/** What the detail says about one datum. */
export type Detail = {
  /** the datum itself: a label, a point, a slice name */
  datum: string;
  chartTitle?: string;
  /** what the drawing calls one of its pieces: Column, Point, Slice, Row, Step… */
  kind: string;
  rows: TipRow[];
  note?: string;
  source?: string;
  items?: DetailItem[];
  subjectType?: "item";
};

/** One word for one piece of each drawing, used as the detail's kicker. A waterfall says "Step" for a move and
 *  "Total" for a pinned balance — its drawing works that out per bar, from the same words its hover card uses. */
export const KIND_WORDS: Record<ChartKind, string> = {
  line: "Point", bar: "Column", area: "Point", stacked: "Part", hbar: "Row", combo: "Point",
  pie: "Slice", donut: "Slice", scatter: "Point", waterfall: "Step", histogram: "Bin", range: "Span",
  gauge: "Reading", bullet: "Row", funnel: "Stage", pareto: "Category", radar: "Axis", control: "Reading", bubble: "Bubble",
  box: "Group", treemap: "Tile",
};

export function ChartDetail({ detail, onClose }: { detail: Detail; onClose: () => void }) {
  const dialog = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const { send } = useContext(BlockActions);
  const [said, setSaid] = useState<SendResult | "pending" | null>(null);
  const taps = useRef(0);
  // The dialog IS its mount: one instance, mounted and unmounted as the drill opens and closes. It takes the
  // top of the overlay stack for exactly as long as it is up — over it only a photo can sit (core/overlays.ts).
  const layer = useRef(0);
  useEffect(() => {
    const id = pushLayer();
    layer.current = id;
    return () => popLayer(id);
  }, []);

  useEffect(() => {
    close.current?.focus();  // the dialog owns the keyboard from its first frame
    const root = dialog.current;
    if (!root) return;
    const onKey = dialogKeys(root, layer.current, onClose);  // recomputes actual eligible stops on every Tab
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const act = (message: string) => {
    const tap = ++taps.current;
    setSaid("pending");
    void send(message).then((result) => {
      if (tap === taps.current) setSaid(result);
    });
  };
  const itemSubject = detail.subjectType === "item";
  const ask = () => act(askAbout(detail));

  const content = (
    <div ref={dialog} className="hb-chart-detail" role="dialog" aria-modal="true"
      aria-label={`${itemSubject ? "Details" : "Chart details"}: ${detail.datum}`}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <button ref={close} type="button" className="hb-overlay-close"
        aria-label={itemSubject ? "Close details" : "Close chart details"} onClick={onClose}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      <div className="hb-chart-detail-card">
        <div className="hb-chart-detail-where">{detail.kind}{!itemSubject && detail.chartTitle ? ` · ${detail.chartTitle}` : ""}</div>
        <div className="hb-chart-detail-title">{detail.datum}</div>
        {detail.rows.map((row, k) => (
          <div key={k} className="hb-detail-row">
            <i style={{ background: row.colour }} />
            <span className="hb-detail-name">{row.name}</span>
            <b className="hb-detail-value">{row.value}</b>
          </div>
        ))}
        {detail.items && detail.items.length > 0 && (
          <section className="hb-detail-items-section" aria-label={`${detail.items.length} items`}>
            <div className="hb-detail-items-heading">{detail.items.length} {detail.items.length === 1 ? "item" : "items"}</div>
            <DetailItems items={detail.items} onRun={act} />
          </section>
        )}
        {detail.note && <div className="hb-detail-note">{detail.note}</div>}
        {detail.source && <div className="hb-detail-source">{detail.source}</div>}
        <div className="hb-detail-actions">
          <button type="button" className="hb-detail-ask" onClick={ask}>Ask about this</button>
          <span className="hb-detail-action-status" role="status" aria-live="polite">
            {said === "pending" ? "Pending…" : said ? SENT_WORDS[said] : ""}
          </span>
        </div>
      </div>
    </div>
  );
  return itemSubject ? createPortal(content, document.body) : content;
}

/** A reader's question names the chart, datum, values and visible item labels; run prompts stay behind their own buttons. */
function askAbout(detail: Detail): string {
  const askWords = (value: string) => value.replace(/@(?=\w[\w-]*:|(?:diff|staged)\b)/g, "at ");
  const values = detail.rows.map((row) => `${askWords(row.name)}: ${askWords(row.value)}`).join("; ");
  const items = (detail.items ?? []).map((item) => {
    const words = typeof item === "string" ? item : item.note ? `${item.label} (${item.note})` : item.label;
    return askWords(words);
  }).filter(Boolean);
  const subject = askWords(detail.subjectType === "item" ? detail.datum : detail.chartTitle || "this chart");
  const datum = askWords(detail.datum);
  const opening = detail.subjectType === "item" ? `Tell me about ${subject}.` : `Tell me about ${subject} — ${datum}.`;
  return `${opening}${values ? ` Values: ${values}.` : ""}${items.length ? ` Items: ${items.join("; ")}.` : ""}`;
}
