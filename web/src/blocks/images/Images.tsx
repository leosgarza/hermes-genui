// A strip of real photos, each with its caption and credit. A photo that fails to load (a dead link, a hotlink
// block) hides itself; when none load the strip disappears. Clicking one opens it full size.
// A photo with details (`info`) has an ⓘ in its top-right corner, a button of its own beside the photo's: a click on
// the photo still opens it large and only the ⓘ opens details. In a sideways strip they sit once after the strip
// (core/info/ItemPeek.tsx); in the grid they are a row of the grid right after the photo's own row (images.css), so on
// a phone, where the grid is one column, they open under the photo tapped.
// A picture Hermes saved (savedImage.ts) is read by Desktop when it is drawn, and left out everywhere else.
import { useContext, useEffect, useState, type ReactNode } from "react";
import { RenderCapabilities, useRemoteImages } from "../../core/renderCapabilities";
import { BlockActions } from "../../host/actions";
import { ItemPeek, StripPeeks } from "../../core/info/ItemPeek";
import { useInfo } from "../../core/info/useInfo";
import { isTopLayer, popLayer, pushLayer } from "../../core/overlays";
import type { ImagesBlock, Photo } from "./read";
import { canReadSavedImages, isSavedRef, savedImageDataUrl } from "./savedImage";

const GRID_FROM = 4; // four or more pictures open a compact grid; no layout field for the model to write

export function Images({ block }: { block: ImagesBlock }) {
  const remoteImages = useRemoteImages();
  const [failed, setFailed] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<{ photo: Photo; src: string } | null>(null);
  if (!remoteImages) {
    return <div className="hb-text" role="note">{block.title ? `${block.title} — ` : ""}Photos hidden</div>;
  }
  // Each photo keeps its place in the block (its id for details), whichever of the others failed to load.
  // A saved picture is shown only where Desktop's file reader is: elsewhere it is left out before anything is asked.
  const readable = canReadSavedImages();
  const shown = block.images.map((photo, i) => ({ photo, i }))
    .filter(({ photo }) => !failed.has(photo.url) && (readable || !isSavedRef(photo.url)));
  if (!shown.length) return null;
  const fail = (url: string) => setFailed((before) => new Set(before).add(url));
  const grid = shown.length >= GRID_FROM;

  // In the grid each photo's details follow it (inline); a photo that fails to load can turn the grid back into a
  // strip, and the photos stay mounted through that.
  return (
    <figure className={grid ? "hb-photos hb-photos-grid" : "hb-photos"}>
      {block.title && <figcaption className="hb-chart-title">{block.title}</figcaption>}
      <StripPeeks has={shown.some(({ photo }) => photo.info?.length)} inline={grid}>
        <div className="hb-photo-strip">
          {shown.map(({ photo, i }) => (
            <PhotoCard key={photo.url} photo={photo} grid={grid} id={`images.${i}`}
              onOpen={(src) => setOpen({ photo, src })} onFail={() => fail(photo.url)} />
          ))}
        </div>
      </StripPeeks>
      {open && <PhotoOverlay photo={open.photo} src={open.src} onClose={() => setOpen(null)} />}
    </figure>
  );
}

/** One photo: the picture and its words open it large, the download link downloads it, and, with details, the ⓘ in
 *  the photo's corner opens them (its peek goes to the strip's one place after it, or follows it in the grid). `id`
 *  is the photo's index path ("images.2"; useInfo puts the block's slot in front). The same one mark in the strip and
 *  in the grid. */
function PhotoCard({ photo: p, grid, id, onOpen, onFail }: {
  photo: Photo; grid: boolean; id: string; onOpen: (src: string) => void; onFail: () => void;
}) {
  const details = useInfo({ info: p.info, title: p.infoTitle ?? p.caption ?? "Photo", id });
  const { externalResources } = useContext(RenderCapabilities);
  const src = usePictureSrc(p.url, onFail);
  if (src === null) return null; // a saved picture is not drawn until the host has read it
  // A web photo downloads from its https url, as before. A saved picture downloads from the data Desktop already
  // read (src): the visible link carries no address of its own (an inert "#"), and its click is stopped and
  // saves exactly once through a separate temporary link that is not on this click's path, released once the
  // save has had time to start — the host's own saveBlob pattern (lib/export.ts), which Desktop's download
  // handling routes to its save dialog. The picture's data never sits in the visible link's address. The
  // file's path and the saved-image id are never put on the page, in the link or in the name: the name is the
  // caption made safe, else "picture", with the extension of the data's image type.
  const download: ReactNode = externalResources ? (
    isSavedRef(p.url) ? (
      <a className="hb-photo-download" href="#" download={savedDownloadName(p.caption, src)}
         aria-label={`Download ${p.caption ?? "photo"}`}
         onClick={(e) => { e.preventDefault(); e.stopPropagation(); saveSavedPicture(src, p.caption); }}>
        <span aria-hidden="true">↓</span>
      </a>
    ) : (
      <a className="hb-photo-download" href={p.url} download={p.caption || "photo"} aria-label={`Download ${p.caption ?? "photo"}`}
         onClick={(e) => e.stopPropagation()}><span aria-hidden="true">↓</span></a>
    )
  ) : null;
  const picture = <img src={src} alt={p.caption ?? ""} loading="lazy" referrerPolicy="no-referrer" onError={onFail} />;
  const words = (
    <>
      {p.caption && <span className="hb-photo-caption">{p.caption}</span>}
      {p.source && <span className="hb-photo-source">{p.source}</span>}
    </>
  );
  const drawn = grid ? (
    <div className={details.has ? "hb-photo hb-photo-info" : "hb-photo"}>
      <button type="button" className="hb-photo-open" onClick={() => onOpen(src)} aria-label={p.caption ?? "Open photo"}>{picture}</button>
      <div className="hb-photo-text">
        <button type="button" className="hb-photo-label" onClick={() => onOpen(src)}>{words}</button>
        {download}
      </div>
      {details.mark}
    </div>
  ) : (
    <div className={details.has ? "hb-photo hb-photo-info" : "hb-photo"}>
      <button type="button" className="hb-photo-open" onClick={() => onOpen(src)} aria-label={p.caption ?? "Open photo"}>
        {picture}
        {(p.caption || p.source) && <span className="hb-photo-text">{words}</span>}
      </button>
      {download}
      {details.mark}
    </div>
  );
  if (!details.has) return drawn;
  return <>{drawn}<ItemPeek peek={details.peek} /></>;
}

/** What an <img> shows for a photo: its https url at once, or, for a picture Hermes saved, null until the file has been
 *  read (and `onFail` when it cannot be: the photo hides, as a dead link does). */
function usePictureSrc(url: string, onFail: () => void): string | null {
  const { rest } = useContext(BlockActions);
  const [src, setSrc] = useState<string | null>(isSavedRef(url) ? null : url);
  useEffect(() => {
    if (!isSavedRef(url)) return;
    let live = true;
    savedImageDataUrl(url, rest).then((data) => live && setSrc(data), () => live && onFail());
    return () => {
      live = false;
    };
  }, [url, rest]);
  return src;
}

/** The saved picture's file name: the caption made safe for a file name, else "picture", with the extension of the
 *  image type inside the data Desktop already read. An unlisted type keeps .png — the browser's own guess — rather
 *  than naming the file from anything else. The slug rule is the export name-maker's (lib/export.ts `fileBase`),
 *  written here because this block also draws in the standalone page, which must not carry that module. */
function savedDownloadName(caption: string | undefined, dataUrl: string): string {
  const ext = /^\s*data:image\/(png|jpe?g|gif|webp)\b/i.exec(dataUrl)?.[1]?.toLowerCase();
  const suffix = ext === "jpeg" ? "jpg" : (ext ?? "png");
  const slug = (caption ?? "")
    .trim().toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]+/g, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
  return `${slug || "picture"}.${suffix}`;
}

/** Hand the saved picture's bytes to the browser as a named download, exactly once, from the data already read:
 *  decoded here and offered under a temporary blob: url through a separate link that is not on the visible
 *  download link's click path (the host's saveBlob pattern), released once the save has had time to start.
 *  The visible link's own click is stopped by its handler, so one click — mouse or Enter — saves once. The
 *  link listener leaves download links alone, and Desktop's download handling shows its save dialog for them. */
function saveSavedPicture(dataUrl: string, caption: string | undefined): void {
  const blob = dataUrlToBlob(dataUrl);
  if (!blob) return; // not a base64 image data url: nothing to save (the visible link's click was already stopped)
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = savedDownloadName(caption, dataUrl);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function dataUrlToBlob(dataUrl: string): Blob | null {
  const m = /^data:(image\/[a-z0-9.+-]+);base64,(.*)$/is.exec(dataUrl);
  if (!m) return null;
  try {
    const binary = atob(m[2].replace(/\s/g, ""));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: m[1] });
  } catch {
    return null;
  }
}

/** The photo full size, fixed over the window (plugins get no react-dom, so no portal); a click anywhere
 *  or Escape closes it — but only while it is the topmost layer: a chart detail opened under a photo keeps
 *  its keys for when the photo closes again (core/overlays.ts). Details' collage (core/info/Collage.tsx) opens
 *  its photos through this one too. */
export function PhotoOverlay({ photo, src, onClose }: { photo: Photo; src?: string; onClose: () => void }) {
  useEffect(() => {
    const layer = pushLayer();  // the photo is the topmost thing a key can answer while it is up
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !isTopLayer(layer)) return;  // (core/overlays.ts)
      e.stopImmediatePropagation();  // one keypress steps down exactly one layer, never two
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      popLayer(layer);
    };
  }, [onClose]);
  return (
    <div className="hb-photo-overlay" role="dialog" aria-label={photo.caption ?? "Photo"} onClick={onClose}>
      <img src={src ?? photo.url} alt={photo.caption ?? ""} referrerPolicy="no-referrer" />
      {(photo.caption || photo.source) && (
        <div className="hb-photo-overlay-text">
          {photo.caption}
          {photo.source && <span> · {photo.source}</span>}
        </div>
      )}
    </div>
  );
}
