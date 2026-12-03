import { createRoot } from "react-dom/client";
import { Blocks } from "__SRC__/core/Blocks";
import { readBlocks } from "__SRC__/core/readBlocks";
import tokens from "__SRC__/styles/tokens.css";
import shared from "__SRC__/styles/shared.css";
import cardsCss from "__SRC__/blocks/cards/cards.css";
const st = document.createElement("style"); st.textContent = [tokens, shared, cardsCss].join("\n"); document.head.append(st);
const RING = { stages: ["PLAN", "BUILD", "SHIP", "RUN"], at: 1, tone: "good" };
const board = [{ type: "cards", columns: 1, items: [
  { title: "BUILD sm", status: "active", ring: { ...RING, label: "BUILD", size: "sm" }, metrics: [{ label: "velocity", value: "0.75/wk" }] },
  { title: "BUILD md", status: "active", ring: { ...RING, label: "BUILD", size: "md" }, metrics: [{ label: "velocity", value: "0.75/wk" }] },
  { title: "IMPLEMENT sm", status: "active", ring: { ...RING, label: "IMPLEMENT", size: "sm" }, metrics: [{ label: "velocity", value: "0.75/wk" }] },
  { title: "IMPLEMENT md", status: "active", ring: { ...RING, label: "IMPLEMENT", size: "md" }, metrics: [{ label: "velocity", value: "0.75/wk" }] },
  { title: "VERIFY sm", status: "active", ring: { ...RING, label: "VERIFY", size: "sm" }, metrics: [{ label: "velocity", value: "0.75/wk" }] },
  { title: "VERIFY md", status: "active", ring: { ...RING, label: "VERIFY", size: "md" }, metrics: [{ label: "velocity", value: "0.75/wk" }] },
  { title: "MAINTAIN sm", status: "active", ring: { ...RING, label: "MAINTAIN", size: "sm" }, metrics: [{ label: "velocity", value: "0.75/wk" }] },
  { title: "MAINTAIN md", status: "active", ring: { ...RING, label: "MAINTAIN", size: "md" }, metrics: [{ label: "velocity", value: "0.75/wk" }] },
  { title: "INTERN sm", status: "active", ring: { ...RING, label: "INTERNATIONALIZATION", size: "sm" }, metrics: [{ label: "velocity", value: "0.75/wk" }] },
  { title: "INTERN md", status: "active", ring: { ...RING, label: "INTERNATIONALIZATION", size: "md" }, metrics: [{ label: "velocity", value: "0.75/wk" }] },
  { title: "SUPERC sm", status: "active", ring: { ...RING, label: "SUPERCALIFRAGILISTICEXPIALIDOCIOUS-AND-MORE", size: "sm" }, metrics: [{ label: "velocity", value: "0.75/wk" }] },
  { title: "SUPERC md", status: "active", ring: { ...RING, label: "SUPERCALIFRAGILISTICEXPIALIDOCIOUS-AND-MORE", size: "md" }, metrics: [{ label: "velocity", value: "0.75/wk" }] },
] }];
const W = Number(new URLSearchParams(location.search).get("w") ?? 760);
createRoot(document.getElementById("root")!).render(<div style={{ width: W, padding: 12 }}><Blocks blocks={readBlocks(board) as any} /></div>);
