import { createRoot } from "react-dom/client";
import { Blocks } from "__SRC__/core/Blocks";
import { readBlocks } from "__SRC__/core/readBlocks";
import tokens from "__SRC__/styles/tokens.css";
import shared from "__SRC__/styles/shared.css";
import cardsCss from "__SRC__/blocks/cards/cards.css";
const st = document.createElement("style"); st.textContent = [tokens, shared, cardsCss].join("\n"); document.head.append(st);
const RING = { stages: ["PLAN", "BUILD", "SHIP", "RUN"], at: 1, tone: "good" };
const board = [{ type: "cards", columns: 2, items: [
  { title: "Mission Control", id: "PJ-20261023-001", status: "active", tags: ["platform", "internal", "q4"], ring: { ...RING, label: "BUILD", size: "sm" },
    metrics: [{ label: "velocity", value: "0.75/wk", trend: [1, 2, 3, 2, 4] }, { label: "delivery", value: "100%" }],
    needs: { text: "2 plans await your yes", tone: "warn" }, freshness: "as of 16:52 UTC", action: { label: "Open project chat", run: "x" } },
  { title: "Librarian", id: "PJ-20261023-002", status: "parked", tags: ["docs"], ring: { ...RING, label: "smooth", size: "sm" }, metrics: [{ label: "velocity", value: "0.4/wk" }] },
  { title: "Dory", id: "PJ-20261023-003", status: "done", ring: { ...RING, label: "IMPLEMENT" }, metrics: [{ label: "velocity", value: "1.2/wk" }], freshness: "as of 09:10 UTC" },
  { title: "Frank", id: "PJ-20261023-004", status: "archived", ring: { ...RING, label: "unknown", tone: "neutral" }, metrics: [{ label: "velocity", value: "unknown" }] },
] }];
createRoot(document.getElementById("root")!).render(<div style={{ width: 760, padding: 12 }}><Blocks blocks={readBlocks(board) as any} /></div>);
