import { projectId, str, type Trail } from "../../core/fields";

export type Draft = { text: string; project?: string };
export type ExplicitAction = { draft: Draft; tab?: never } | { tab: string; draft?: never };

/** undefined = legacy route; null = invalid explicit route, which must never turn into a send. */
export function readExplicitAction(raw: object, here: Trail): ExplicitAction | null | undefined {
  const draft = "draft" in raw;
  const tab = "tab" in raw;
  if (!draft && !tab) return undefined;
  if ((draft && tab) || ["run", "ask", "message", "url", "open", "session", "project_id"].some((key) => key in raw)) {
    return here.drop("draft or tab must be the only action");
  }
  if (tab) {
    const key = str(raw.tab, Infinity);
    return key === undefined ? here.drop("tab needs a nonblank key") : { tab: key };
  }
  const value = raw.draft as Record<string, unknown> | null;
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      typeof value.text !== "string" || !value.text.trim()) {
    return here.drop("draft needs text");
  }
  const project = projectId(value.project);
  if ("project" in value && !project) return here.drop("draft project must be a Mission Control project ID");
  return { draft: project ? { text: value.text, project } : { text: value.text } };
}
