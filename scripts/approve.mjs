// Accepts captured images headlessly with Graphty's own Finish, instead of through `visual-review serve`.
//   node scripts/approve.mjs --run <CI run id> --pr <number>   [--files a.png,b.png | --all] [--dry-run]
//   node scripts/approve.mjs --run <CI run id> --seed          [--all] [--dry-run]
// Run from the repository root with `gh` logged in (or GH_TOKEN set) and git-lfs installed. --seed accepts the
// images of a default branch run as the first baselines (Graphty opens the seed pull request); --pr accepts
// images of a pull request run onto its branch. It calls the package's internal `finish`, so it is pinned to the
// version in package.json.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const pkgDir = join(root, "node_modules", "@graphty", "visual-review", "trusted", "lib");
const internal = name => import(pathToFileURL(join(pkgDir, name)).href);
const { finish } = await internal("accept.mjs");
const { ghRunner } = await internal("github.mjs");
const { loadConfig } = await internal("config.mjs");

const args = process.argv.slice(2);
const flag = name => args.includes(`--${name}`);
const option = name => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : undefined);

const runId = option("run");
const prNumber = option("pr");
if (!runId || (!prNumber && !flag("seed"))) {
  console.error("usage: approve.mjs --run <id> (--pr <number> | --seed) [--files a.png,b.png | --all] [--dry-run]");
  process.exit(2);
}

const config = loadConfig(root);
const gh = ghRunner(root);
const runInfo = JSON.parse(execFileSync("gh", ["api", `repos/{owner}/{repo}/actions/runs/${runId}`], { cwd: root, encoding: "utf8" }));
const attempt = runInfo.run_attempt;

const projects = {};
for (const project of Object.keys(config.projects)) {
  const dir = resolve(config.workDir, "approve", String(runId), project);
  mkdirSync(dir, { recursive: true });
  if (!existsSync(join(dir, "results.json"))) {
    execFileSync("gh", ["run", "download", String(runId), "-n", `visual-${project}-${attempt}`, "-D", dir], { cwd: root, stdio: "inherit" });
  }
  projects[project] = { dir, results: JSON.parse(readFileSync(join(dir, "results.json"), "utf8")) };
}

const wanted = new Set((option("files") ?? "").split(",").filter(Boolean));
const decisions = [];
for (const [project, { results }] of Object.entries(projects)) {
  for (const item of results.items) {
    if (item.status === "unchanged") continue;
    if (flag("all") || wanted.has(item.file)) decisions.push({ project, file: item.file, decision: "accept", reason: null });
  }
}
console.log(`${decisions.length} images to accept from run ${runId} (${prNumber ? `PR #${prNumber}` : "default branch seed"})`);
if (decisions.length === 0 || flag("dry-run")) process.exit(0);

let target;
if (prNumber) {
  const pr = JSON.parse(execFileSync("gh", ["api", `repos/{owner}/{repo}/pulls/${prNumber}`], { cwd: root, encoding: "utf8" }));
  target = { pr: Number(prNumber), branch: pr.head.ref };
} else {
  const commit = Object.values(projects)[0].results.commit;
  target = { pr: null, branch: null, candidate: commit };
}

const result = await finish({
  repo: root,
  gh,
  target,
  projects,
  decisions,
  undecided: 0,
  config,
  sign: true,
  progress: step => console.log(`  ${step}`),
});
console.log(JSON.stringify(result, null, 2));
