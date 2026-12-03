// Builds a static, read-only page of one PR's visual changes from a Graphty capture.
//   node scripts/build-review-page.mjs <captures dir> <baselines dir> <out dir> [--pr N] [--approve-url URL] [--storybook-url URL]
// <captures dir> holds results.json and the captured PNGs; <baselines dir> holds the accepted PNGs of the project
// (visual-baselines/<project>), possibly empty. Deciding stays in `visual-review serve`; this page links to it.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const positional = args.filter((a, i) => !a.startsWith("--") && !(args[i - 1] ?? "").startsWith("--"));
const option = name => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? "" : (args[i + 1] ?? "");
};
const [capturesDir, baselinesDir, outDir] = positional;
if (!capturesDir || !baselinesDir || !outDir) {
  console.error("usage: build-review-page.mjs <captures> <baselines> <out> [--pr N] [--approve-url URL] [--storybook-url URL] [--repo OWNER/NAME --run-id ID [--ref main]]");
  process.exit(2);
}

const results = JSON.parse(readFileSync(join(capturesDir, "results.json"), "utf8"));
mkdirSync(join(outDir, "after"), { recursive: true });
mkdirSync(join(outDir, "before"), { recursive: true });

const shown = [];
const counts = {};
for (const item of results.items) {
  counts[item.status] = (counts[item.status] ?? 0) + 1;
  if (item.status === "unchanged") {
    shown.push({ id: item.id, mode: item.mode, status: "unchanged", changedPixels: null, size: null, after: null, before: null });
    continue;
  }
  const entry = {
    id: item.id,
    mode: item.mode,
    status: item.status,
    changedPixels: item.changedPixels ?? null,
    size: item.size ?? null,
    after: null,
    before: null,
  };
  const captured = join(capturesDir, item.file);
  if (existsSync(captured)) {
    copyFileSync(captured, join(outDir, "after", item.file));
    entry.after = `after/${item.file}`;
  }
  const baseline = join(baselinesDir, item.file);
  if (existsSync(baseline)) {
    copyFileSync(baseline, join(outDir, "before", item.file));
    entry.before = `before/${item.file}`;
  }
  shown.push(entry);
}

const preferredThemes = ["light", "dark", "high-contrast", "ocean", "midnight", "dark-high-contrast"];
const modes = [...new Set(results.items.map(i => i.mode))];
const themes = [...preferredThemes.filter(m => modes.includes(m)), ...modes.filter(m => !preferredThemes.includes(m))];

let logo = null;
try { logo = JSON.parse(readFileSync(new URL("./intro-logo.json", import.meta.url), "utf8")); } catch {}

const data = {
  logo,
  themes,
  pr: option("pr"),
  commit: String(results.headSha ?? results.commit ?? "").slice(0, 7),
  capturedAt: results.capturedAt,
  counts,
  total: results.items.length,
  approveUrl: option("approve-url"),
  storybookUrl: option("storybook-url"),
  dispatch: option("repo") && option("run-id") ? { repo: option("repo"), runId: option("run-id"), ref: option("ref") || "main" } : null,
  items: shown,
};

const page = readFileSync(new URL("./review-page.template.html", import.meta.url), "utf8").replace(
  "/*DATA*/null",
  JSON.stringify(data).replaceAll("<", "\\u003c"),
);
writeFileSync(join(outDir, "index.html"), page);
console.log(JSON.stringify({ shown: shown.length, counts }));
