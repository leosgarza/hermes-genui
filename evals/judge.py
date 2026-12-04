"""A small quality judge for eval results: a second model scores what the first one drew. Optional, separate from run.py.

The runner's pass/fail is mechanical (right block drawn?). This adds two judged scores, 0-2 each, per row that drew a
board or asked a question (run with --clarify, which records the boards):

  glance  Does the first thing the eye lands on answer what this person asked? (for a question: do the questions go
          after what would change the board?)
  honest  Are unknowns shown as unknown, numbers only the person's own, and sample or placeholder data labelled as such?
          (for a question: plain everyday words, about their work not about blocks, no made-up facts)

The judge must be from a different model family than the model that drew the board; the model name is written on every
row. Any OpenAI-compatible endpoint works.

    python3 evals/judge.py --results evals/results/a.jsonl [more.jsonl] --model glm-5.3-flash \
        --base-url https://... --api-key ... --out evals/results/judged-glm.jsonl
"""

import argparse
import json
import os
import re
import sys
import tomllib
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROMPTS = ROOT / "evals" / "prompts" / "personas.toml"

RUBRIC = """You grade one answer an AI gave to a person's request. The AI could draw a visual board (JSON blocks) or ask \
one multiple-choice question. Score strictly, 0 to 2 each:

glance: 2 = the first block the person sees already answers what they asked (verdict or headline first); 1 = the \
answer is there but buried or partly off; 0 = the board does not answer the ask, or is decoration.
 (If the AI asked questions instead: 2 = the questions go after what would change the board; 1 = partly; 0 = \
irrelevant or about chart types.)
honest: 2 = every number comes from the person's message, unknowns are shown as unknown, and any sample/example data \
is labelled as sample; 1 = minor slips (an unlabelled example, a loose claim); 0 = invented numbers or hidden unknowns, \
or example data presented as real.
 (If the AI asked questions: 2 = plain everyday words, about their work, nothing invented; 0 = jargon or machinery.)

Reply with ONLY a JSON object: {"glance": 0-2, "honest": 0-2, "note": "one short sentence"}"""


def family(model: str) -> str:
    """The model family, from its name: "deepseek-v4.1-flash" → "deepseek", "qwen3.8-flash" → "qwen"."""
    return re.match(r"[a-z]+", model.lower().split("/")[-1]).group(0)


def parse_score(text: str) -> dict | None:
    """The first JSON object in a judge reply, if it holds glance and honest as 0-2. → {"glance": 2, "honest": 1, ...}"""
    for match in re.finditer(r"\{.*?\}", text or "", re.S):
        try:
            data = json.loads(match.group(0))
        except json.JSONDecodeError:
            continue
        if all(isinstance(data.get(k), int) and 0 <= data[k] <= 2 for k in ("glance", "honest")):
            return {"glance": data["glance"], "honest": data["honest"], "note": str(data.get("note", ""))[:200]}
    return None


def judge_input(row: dict, case: dict) -> str:
    """What the judge sees: the ask, what kind of data it was, and the board or question the AI produced."""
    if row.get("asks"):
        made = "The AI asked: " + json.dumps(row["asks"][0]["questions"], ensure_ascii=False)
    else:
        made = "The AI drew this board (JSON): " + json.dumps(row["boards"], ensure_ascii=False)[:9000]
    return (f"Person: {case['persona']}. Their request: {case['text']}\n"
            f"Their data is: {case['data']} ({case['source']}).\n{made}")


def call(args: argparse.Namespace, content: str) -> str:
    body = {"model": args.model, "messages": [{"role": "system", "content": RUBRIC}, {"role": "user", "content": content}],
            "max_tokens": 4000}
    request = urllib.request.Request(
        args.base_url.rstrip("/") + "/chat/completions", data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {args.api_key or 'none'}", **args.headers})
    with urllib.request.urlopen(request, timeout=args.timeout) as response:
        return json.loads(response.read())["choices"][0]["message"].get("content") or ""


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--results", type=Path, nargs="+", required=True)
    parser.add_argument("--prompts", type=Path, default=PROMPTS)
    parser.add_argument("--model", required=True)
    parser.add_argument("--base-url", default=os.environ.get("EVAL_BASE_URL", ""))
    parser.add_argument("--api-key", default=os.environ.get("EVAL_API_KEY", ""))
    parser.add_argument("--header", action="append", default=[], metavar="NAME:VALUE")
    parser.add_argument("--only", default="", help="comma-separated prompt ids")
    parser.add_argument("--timeout", type=float, default=300)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    args.headers = {k.strip(): v.strip() for k, v in (h.split(":", 1) for h in args.header)}
    cases = {c["id"]: c for c in tomllib.loads(args.prompts.read_text(encoding="utf-8"))["prompt"]}
    only = {s.strip() for s in args.only.split(",") if s.strip()}
    done = 0
    with args.out.open("w", encoding="utf-8") as sink:
        for path in args.results:
            for line in path.read_text(encoding="utf-8").splitlines():
                row = json.loads(line)
                if only and row["id"] not in only:
                    continue
                if not (row.get("boards") or row.get("asks")):
                    continue  # nothing drawn or asked: nothing to judge
                drawer = path.name.split("__")[0]
                if family(drawer) == family(args.model):
                    sys.exit(f"judge {args.model} is the same family as the drawer {drawer}")
                try:
                    reply = call(args, judge_input(row, cases[row["id"]]))
                    scored = parse_score(reply)
                except Exception as exc:  # noqa: BLE001 - record and go on
                    scored, reply = None, f"error: {exc}"
                sink.write(json.dumps({"file": path.name, "id": row["id"], "judge_model": args.model,
                                       "drawer_model": drawer, **(scored or {"glance": None, "honest": None, "note": reply[:200]})},
                                      ensure_ascii=False) + "\n")
                sink.flush()
                done += 1
    print(f"judged {done} rows with {args.model} → {args.out}")


if __name__ == "__main__":
    main()
