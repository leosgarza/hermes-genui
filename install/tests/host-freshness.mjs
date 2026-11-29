// host-freshness.mjs — run the INSTALLED HOST's own desktop-half comparison against a fake installation.
//
// The functions below are copied VERBATIM from
//   /Applications/Hermes.app/Contents/Resources/app.asar.unpacked/dist/electron-main.mjs
//   (readMarker 20728, sameFile 20735, desktopHalfEntry 20773, materializeDesktopHalf 20790,
//    constants PACKAGE_MARKER 13151, DESKTOP_SOURCE_DIRS 20960, isLink 20885, isMissing 20892),
// with only two changes: fs21/path24 renamed to fs/path, and publishDesktopTree — the destructive
// republish the host performs when it judges the desktop half STALE — replaced by a recorder, so
// this harness proves the decision without writing anything.
//
// usage:  node host-freshness.mjs <fakeHome>
// exit:   0  the host logic returns null (leave the tree alone) and never reached publishDesktopTree
//         1  the host logic would REPUBLISH (the marker is stale) or the adoption path was taken
import fs from "node:fs";
import path from "node:path";

const fs21 = fs;
const path24 = path;
const PACKAGE_MARKER = ".hermes-package.json";           // electron-main.mjs:13151
const DESKTOP_SOURCE_DIRS = [".", "desktop"];            // electron-main.mjs:20960

async function readMarker(dir) {                         // electron-main.mjs:20728
  try {
    const raw = await fs21.promises.readFile(path24.join(dir, PACKAGE_MARKER), "utf8");
    const parsed = JSON.parse(raw);
    return parsed.package && parsed.source ? parsed : null;
  } catch {
    return null;
  }
}
async function sameFile(a, b) {                          // electron-main.mjs:20735
  try {
    const [left, right] = await Promise.all([fs21.promises.readFile(a), fs21.promises.readFile(b)]);
    return left.equals(right);
  } catch {
    return false;
  }
}
async function isLink(target) {                          // electron-main.mjs:20885
  try {
    return (await fs21.promises.lstat(target)).isSymbolicLink();
  } catch {
    return false;
  }
}
function isMissing(error) {                              // electron-main.mjs:20892
  const code = error?.code;
  return code === "ENOENT" || code === "ENOTDIR";
}
async function desktopHalfEntry(packageDir, packageName) {   // electron-main.mjs:20773
  for (const subdir of DESKTOP_SOURCE_DIRS) {
    const sourceDir = path24.join(packageDir, subdir);
    try {
      const stat2 = await fs21.promises.stat(path24.join(sourceDir, "plugin.js"));
      if (stat2.isFile()) {
        return { sourceDir, stat: stat2 };
      }
    } catch (error) {
      if (!isMissing(error)) {
        console.warn(`[desktop-plugins] cannot read ${packageName}: ${String(error)}`);
        return null;
      }
    }
  }
  return null;
}

let republished = false;
let adoptionStamped = false;
async function publishDesktopTree() {                    // stand-in for the host's republish (mjs:20855)
  republished = true;
  return null;
}
async function writeDesktopHalfMarker() {                // stand-in for the marker write (mjs:20722)
  adoptionStamped = true;
}
async function packageOrigin() { return {}; }            // only feeds marker cosmetics on republish

async function materializeDesktopHalf(packageDir, appRoot, packageName = path24.basename(packageDir)) {
  // electron-main.mjs:20790 — verbatim, with publishDesktopTree replaced by the recorder above
  const found = await desktopHalfEntry(packageDir, packageName);
  if (!found) {
    return null;
  }
  const { sourceDir, stat: stat2 } = found;
  const entry = path24.join(sourceDir, "plugin.js");
  const rootLayout = sourceDir === path24.join(packageDir, ".");
  const target2 = path24.join(appRoot, packageName);
  const existing = await readMarker(target2);
  const linked = (await fs21.promises.lstat(packageDir)).isSymbolicLink();
  const targetIsLink = await isLink(target2);
  if (targetIsLink && !existing) {
    return null;
  }
  const marker = {
    package: packageName,
    source: sourceDir,
    sourceMtimeMs: stat2.mtimeMs,
    ...linked ? { linked } : {},
    ...await packageOrigin(packageDir),
  };
  if (fs21.existsSync(target2)) {
    if (!existing) {
      if (fs21.existsSync(path24.join(target2, "plugin.js"))) {
        if (await sameFile(path24.join(target2, "plugin.js"), entry)) {
          await writeDesktopHalfMarker(target2, marker);   // adoption: the host only stamps the marker
          return target2;
        }
        return null;
      }
    }
    if (existing && !targetIsLink && existing.source === sourceDir && Boolean(existing.linked) === linked && (linked ? await sameFile(path24.join(target2, "plugin.js"), entry) : existing.sourceMtimeMs >= stat2.mtimeMs)) {
      return null;
    }
  }
  await publishDesktopTree(
    { dir: sourceDir, plainWithin: linked && !rootLayout ? null : packageDir },
    target2,
    (staged) => staged,
    rootLayout ? () => true : void 0,
  );
  return target2;
}

const home = process.argv[2];
if (!home) {
  console.error("usage: node host-freshness.mjs <fakeHome>");
  process.exit(2);
}
const pluginsRoot = path.join(home, ".hermes", "plugins");
const appRoot = path.join(home, ".hermes", "desktop-plugins");
const result = await materializeDesktopHalf(path.join(pluginsRoot, "hermes-genui"), appRoot, "hermes-genui");
const marker = await readMarker(path.join(appRoot, "hermes-genui"));
const file = await fs21.promises.stat(path.join(pluginsRoot, "hermes-genui", "desktop", "plugin.js"));
console.log(JSON.stringify({
  republished,
  adoptionStamped,
  returnedTarget: result,
  markerSourceMtimeMs: marker?.sourceMtimeMs,
  hostFileMtimeMs: file.mtimeMs,
  markerSource: marker?.source,
  fresh: !republished && result === null && Boolean(marker) && marker.sourceMtimeMs >= file.mtimeMs,
}, null, 2));
process.exit(!republished && result === null ? 0 : 1);
