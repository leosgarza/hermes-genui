// Developer/CI entry point. Installed Hermes only reads the shipped assets.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const mode = process.argv[2];
if (process.argv.length !== 3 || !["build", "check"].includes(mode)) {
  throw new Error("Expected build or check mode.");
}
const assetDir = fileURLToPath(new URL("../core/assets/", import.meta.url));
const builder = fileURLToPath(new URL("./build-standalone.mjs", import.meta.url));
const shipped = join(assetDir, "standalone.js");
const checksum = join(assetDir, "standalone.sha256");
if (mode === "build") await mkdir(assetDir, { recursive: true });
// Stage beside the destination for same-filesystem renames in build mode.
const stage = await mkdtemp(join(mode === "build" ? assetDir : tmpdir(), "genui-standalone-"));
try {
  const candidate = join(stage, "standalone.js");
  execFileSync(process.execPath, [builder, candidate], { stdio: "inherit" });
  const bytes = await readFile(candidate);
  const decoded = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  if (!decoded.trim() || bytes.length > 4_000_000 || decoded.startsWith("\uFEFF") ||
      /\r|\0|<\/script|<!--/i.test(decoded)) {
    throw new Error("Standalone bundle is unsafe for inline embedding.");
  }
  const digest = createHash("sha256").update(bytes).digest("hex") + "\n";
  if (mode === "check") {
    const sameBytes = bytes.equals(await readFile(shipped));
    const sameDigest = Buffer.from(digest, "ascii").equals(await readFile(checksum));
    if (!sameBytes || !sameDigest) {
      throw new Error("Shipped standalone assets are out of date: run npm run build:standalone.");
    }
    console.log("PASS: Shipped standalone bundle and digest match source");
  } else {
    const metadata = join(stage, "standalone.sha256");
    await writeFile(metadata, digest, { flag: "wx" });
    // Each rename is atomic, not the pair. The Python loader rejects a mismatch.
    await rename(candidate, shipped);
    await rename(metadata, checksum);
    console.log("PASS: Standalone bundle and digest updated");
  }
} finally {
  await rm(stage, { recursive: true, force: true });
}
