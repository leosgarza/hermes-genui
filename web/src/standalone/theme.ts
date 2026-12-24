// Reuse the shared renderer's .dark convention. An explicitly
// supplied host scheme takes precedence over the system preference.
export function resolveDarkScheme(
  scheme: string,
  prefersDark: boolean,
): boolean {
  const values = scheme.trim().toLowerCase().split(/\s+/);
  const light = values.includes("light");
  const dark = values.includes("dark");

  if (dark && !light) return true;
  if (light && !dark) return false;
  return prefersDark;
}

/** Own only the standalone theme classes for this mounted page. */
export function installStandaloneTheme(doc: Document): () => void {
  const root = doc.documentElement;
  const view = doc.defaultView;

  if (!view) return () => {};

  const wasStandalone = root.classList.contains("hb-standalone-page");
  const wasDark = root.classList.contains("dark");

  root.classList.add("hb-standalone-page");

  const media = view.matchMedia?.("(prefers-color-scheme: dark)");

  const update = () => {
    const scheme = view.getComputedStyle(root).colorScheme ?? "";
    root.classList.toggle(
      "dark",
      resolveDarkScheme(scheme, media?.matches ?? false),
    );
  };

  update();
  media?.addEventListener("change", update);

  return () => {
    media?.removeEventListener("change", update);
    root.classList.toggle("hb-standalone-page", wasStandalone);
    root.classList.toggle("dark", wasDark);
  };
}
