import { createRoot } from "react-dom/client";
import { Blocks } from "__SRC__/core/Blocks";
import { readBlocks } from "__SRC__/core/readBlocks";
import tokens from "__SRC__/styles/tokens.css";
import shared from "__SRC__/styles/shared.css";
import cardsCss from "__SRC__/blocks/cards/cards.css";
const st = document.createElement("style"); st.textContent = [tokens, shared, cardsCss].join("\n"); document.head.append(st);
const RING = { stages: ["PLAN", "BUILD", "SHIP", "RUN"], at: 1, tone: "good" };
const WORDS = ["BUILD", "VERIFY", "IMPLEMENT", "MAINTAIN", "LONG STAGE NAME HERE", "SUPERCALIFRAGILISTICEXPIALID", "SUPERCALIFRAGILISTICEXPIALIDOCIOUS-AND-MORE"];
const items = WORDS.flatMap((w) => (["sm", "md"] as const).map((size) => (
  { title: `${w} ${size}`, status: "active", ring: { stages: ["PLAN", w, "SHIP", "RUN"], at: 1, tone: "good", label: w, size }, metrics: [{ label: "velocity", value: "0.75/wk" }] })));
const board = [{ type: "cards", columns: 1, items }];
const DARK = new URLSearchParams(location.search).get("dark") === "1";
if (DARK) { document.documentElement.classList.add("dark"); document.body.style.background = "#1b1b1f"; }
const W = Number(new URLSearchParams(location.search).get("w") ?? 760);
createRoot(document.getElementById("root")!).render(<div style={{ width: W, padding: 12 }}><Blocks blocks={readBlocks(board) as any} /></div>);
