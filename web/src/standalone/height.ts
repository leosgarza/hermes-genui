/**
 * Measure the standalone content root, not the viewport.
 * The host owns any inline height cap and scrolling policy.
 */
export function observeNaturalHeight(
  target: HTMLElement,
  report: (height: number) => void,
): () => void {
  const view = target.ownerDocument.defaultView;

  if (!view) return () => {};

  let previous = 0;
  let disposed = false;

  const measure = () => {
    if (disposed) return;

    const height = Math.ceil(target.getBoundingClientRect().height);

    if (!Number.isFinite(height) || height <= 0 || height === previous) {
      return;
    }

    previous = height;
    report(height);
  };

  const observer = typeof view.ResizeObserver === "function"
    ? new view.ResizeObserver(measure)
    : null;

  observer?.observe(target);
  view.addEventListener("resize", measure);

  measure();

  return () => {
    if (disposed) return;

    disposed = true;
    observer?.disconnect();
    view.removeEventListener("resize", measure);
  };
}
