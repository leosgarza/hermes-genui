// A picture Hermes itself saved on this computer, drawn from a board that holds only its id ("saved-image:" and 32 hex
// characters, never a path). Hermes Desktop and the Webapp can show it: the plugin gives the file's path for the id (it
// checks the profile's image folder again at that moment), and the host's own file reader turns the file into a data
// URL, the same reader the chat uses for a local image. In the Webapp that bridge is window.hermesDesktop.readFileDataUrl
// too, asking the Hermes server (/api/fs/read-data-url) for the file, so the Hermes server's own checks and size limit
// apply there, not the Desktop app's. The host's refusals (a sensitive file, the size cap, a missing file) are FINAL:
// the picture hides, like a dead https link. There is deliberately no second way to read the file, and the path goes no
// further than that one call: it is never put on the page. Phone apps, standalone pages and exports have no file
// reader, so nothing is asked there and the picture is drawn as plain words in its place (Images.tsx).
import type { Rest } from "../../host/actions";

const ID = /^saved-image:[0-9a-f]{32}$/;

/** An id the plugin wrote. */
export function isSavedRef(v: unknown): v is string {
  return typeof v === "string" && ID.test(v);
}

type Bridge = { readFileDataUrl?: (path: string) => Promise<unknown> };

function bridge(): Bridge | undefined {
  return typeof window === "undefined" ? undefined : (window as { hermesDesktop?: Bridge }).hermesDesktop;
}

/** Whether this app can read a local file at all: Hermes Desktop and the Webapp can. */
export function canReadSavedImages(): boolean {
  return typeof bridge()?.readFileDataUrl === "function";
}

/** id → its pending or finished read. One look-up and one read per id however often the board remounts; a failure is
 *  dropped, so a later look tries again (a file written a moment after the first look still shows up). */
const reads = new Map<string, Promise<string>>();

async function read(ref: string, rest: Rest | undefined): Promise<string> {
  const host = bridge();
  if (!host?.readFileDataUrl || !rest) throw new Error("no file reader");
  const answer = (await rest(`/saved-pictures/${ref.slice("saved-image:".length)}`)) as { path?: unknown } | null;
  const path = answer && typeof answer === "object" ? answer.path : undefined;
  if (typeof path !== "string" || !path) throw new Error("the plugin gave no file");
  // A missing file answers {ok: false}; a refusal or the size cap throws. Only an image data URL counts.
  const data = await host.readFileDataUrl(path);
  if (typeof data === "string" && data.startsWith("data:image/")) return data;
  throw new Error("the file reader gave no picture");
}

/** The picture as a data URL, or a rejection (no file reader, not an id, refused, missing, too big): a rejection
 *  hides the photo and is never retried by another route. */
export function savedImageDataUrl(ref: string, rest: Rest | undefined): Promise<string> {
  if (!isSavedRef(ref)) return Promise.reject(new Error("not a saved picture"));
  let one = reads.get(ref);
  if (!one) {
    one = read(ref, rest).catch((e) => {
      reads.delete(ref);
      throw e;
    });
    reads.set(ref, one);
    if (reads.size > 16) {
      const oldest = reads.keys().next().value;
      if (oldest !== undefined && oldest !== ref) reads.delete(oldest);
    }
  }
  return one;
}

/** Tests only: forget what was read, so a case starts clean. */
export function clearSavedImages(): void {
  reads.clear();
}
