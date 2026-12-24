// Unlike the native plugin, a standalone page owns its React runtime.
// Keep this build independent of desktop/plugin.js.
import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
import { isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const outfile = process.argv[2];
if (!outfile || !isAbsolute(outfile)) {
  throw new Error("Supply an absolute output file path.");
}

// Calendar downloads are a native-only feature. Substitute only
// the registry's CalendarAdd component in the standalone build.
// Keep its reader and the native renderer unchanged.
const registryPath = fileURLToPath(
  new URL("./src/registry.tsx", import.meta.url),
);
const calendarStub = fileURLToPath(
  new URL("./src/standalone/CalendarAdd.tsx", import.meta.url),
);

const standaloneCalendar = {
  name: "standalone-calendar-boundary",
  setup(builder) {
    builder.onResolve(
      { filter: /^\.\/blocks\/calendar_add\/CalendarAdd$/ },
      (args) => {
        if (args.importer !== registryPath) return;
        return { path: calendarStub };
      },
    );
  },
};

const result = await build({
  absWorkingDir: fileURLToPath(new URL(".", import.meta.url)),
  entryPoints: ["src/standalone/entry.tsx"],
  plugins: [standaloneCalendar],
  outfile,
  bundle: true,
  platform: "browser",
  format: "iife",
  jsx: "automatic",
  target: "es2022",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  loader: { ".css": "text" },
  legalComments: "inline",
  metafile: true,
  write: false,
  logLevel: "info",
});

const outputs = Object.values(result.metafile.outputs);
if (outputs.some((output) => output.imports.length !== 0)) {
  throw new Error("Standalone bundle has unresolved imports.");
}

const inputs = Object.keys(result.metafile.inputs);
for (const dependency of ["react", "react-dom"]) {
  if (!inputs.some((path) =>
    path.startsWith(`node_modules/${dependency}/`)
  )) {
    throw new Error(`${dependency} is missing from the bundle.`);
  }
}

if (inputs.some((path) => path.includes("@hermes/plugin-sdk"))) {
  throw new Error("Standalone build unexpectedly includes the native SDK.");
}

// Native host controls belong outside the standalone drawing.
const nativeOnly = new Set([
  "src/plugin.tsx",
  "src/host/BlockTag.tsx",
  "src/host/ExportChrome.tsx",
  "src/core/LivingBoards.tsx",
  "src/core/boardRoster.ts",
  "src/lib/export.ts",
  "src/blocks/calendar_add/CalendarAdd.tsx",
]);

const forbiddenInputs = inputs.filter((path) => {
  const normalized = path.replaceAll("\\", "/");
  // The shared stylesheet carries no native dashboard controller.
  return nativeOnly.has(normalized) || (
    normalized.startsWith("src/live/") &&
    normalized !== "src/live/dashboard.css"
  );
});

if (forbiddenInputs.length) {
  throw new Error(
    `Standalone build includes native-only modules: ${forbiddenInputs.join(", ")}`
  );
}

if (!inputs.some((path) =>
  path.replaceAll("\\", "/") === "src/standalone/CalendarAdd.tsx"
)) {
  throw new Error("Standalone calendar boundary was not applied.");
}

if (result.outputFiles.length !== 1) {
  throw new Error("Expected a single self-contained JavaScript bundle.");
}

const file = result.outputFiles[0];
// Preserve the full notices in every copy, including HTML served to a client.
// The lockfile pins the audited dependency set; a new bundled package needs review.
const packages = [...new Set(inputs.map((path) => path.replaceAll("\\", "/"))
  .filter((path) => path.startsWith("node_modules/"))
  .map((path) => path.split("/")[1]))].sort();
if (packages.join(",") !== "react,react-dom,scheduler") {
  throw new Error(`Review standalone dependency notices: ${packages.join(", ")}`);
}
const lock = JSON.parse(await readFile(new URL("./package-lock.json", import.meta.url), "utf8"));
const notices = [];
for (const name of packages) {
  const dir = new URL(`./node_modules/${name}/`, import.meta.url);
  const metadata = JSON.parse(await readFile(new URL("package.json", dir), "utf8"));
  if (metadata.version !== lock.packages[`node_modules/${name}`]?.version || metadata.license !== "MIT") {
    throw new Error(`Review standalone license/version for ${name}`);
  }
  const notice = (await readFile(new URL("LICENSE", dir), "utf8")).replace(/\r\n/g, "\n");
  if (!notice.trim() || notice.includes("*/") || /\r|\0|<\/script|<!--/i.test(notice)) {
    throw new Error(`Unsafe or empty standalone license notice for ${name}`);
  }
  notices.push(`${name} ${metadata.version}\n${notice}`);
}
const banner = Buffer.from(`/* Third-party license notices\n${notices.join("\n\n")}\n*/\n`, "utf8");
const bytes = Buffer.concat([banner, file.contents]);
await writeFile(outfile, bytes, { flag: "wx" });

console.log(`Standalone bundle: ${bytes.length} bytes`);
console.log(`Bundled inputs: ${inputs.length}`);
console.log("PASS: React and ReactDOM included");
console.log("PASS: No native SDK or unresolved imports");
console.log("PASS: No native-only host, export or live-page modules");
console.log("PASS: Native calendar replaced by inert standalone component");
