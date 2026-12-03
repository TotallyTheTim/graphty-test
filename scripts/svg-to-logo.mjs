// Turns an SVG of filled paths and rects into the intro's logo data.
//   node scripts/svg-to-logo.mjs <logo.svg> [out.json]    (default out: scripts/intro-logo.json)
// The data is { w, h, shapes: [{ d, fill, pts }] }: `d` is the path, `fill` its colour ("ink" and "accent" follow the
// page theme, anything else is used as is) and `pts` the anchor points the intro draws as it sweeps across the logo.
import { readFileSync, writeFileSync } from "node:fs";

const [input, output = new URL("./intro-logo.json", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")] = process.argv.slice(2);
if (!input) {
  console.error("usage: svg-to-logo.mjs <logo.svg> [out.json]");
  process.exit(2);
}
const svg = readFileSync(input, "utf8");
const [, , vw, vh] = (svg.match(/viewBox="([^"]+)"/)?.[1] ?? "0 0 100 100").split(/[\s,]+/).map(Number);
const num = /-?\d*\.?\d+(?:e[-+]?\d+)?/gi;
const arity = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

function anchors(d) {
  const pts = [];
  let x = 0, y = 0, sx = 0, sy = 0;
  for (const [, cmd, args] of d.matchAll(/([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)/g)) {
    const up = cmd.toUpperCase(), rel = cmd !== up, n = arity[up];
    const a = (args.match(num) ?? []).map(Number);
    if (up === "Z") { x = sx; y = sy; pts.push([x, y]); continue; }
    for (let i = 0; i + n <= a.length; i += n) {
      const s = a.slice(i, i + n);
      if (up === "H") x = rel ? x + s[0] : s[0];
      else if (up === "V") y = rel ? y + s[0] : s[0];
      else { const ex = s[n - 2], ey = s[n - 1]; x = rel ? x + ex : ex; y = rel ? y + ey : ey; }
      if (up === "M" && i === 0) { sx = x; sy = y; }
      pts.push([x, y]);
    }
  }
  return pts.filter((p, i) => !pts.slice(0, i).some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.3));
}

const shapes = [];
const fillOf = tag => tag.match(/fill="([^"]+)"/)?.[1] ?? "#000";
for (const [tag] of svg.matchAll(/<path\b[^>]*>/g)) {
  const d = tag.match(/\bd="([^"]+)"/)?.[1];
  if (d) shapes.push({ d, fill: fillOf(tag), pts: anchors(d).map(p => p.map(v => +v.toFixed(3))) });
}
for (const [tag] of svg.matchAll(/<rect\b[^>]*>/g)) {
  const g = n => Number(tag.match(new RegExp(`\\b${n}="([^"]+)"`))?.[1] ?? 0);
  const [x, y, w, h] = [g("x"), g("y"), g("width"), g("height")];
  const d = `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
  shapes.push({ d, fill: fillOf(tag), pts: anchors(d) });
}
writeFileSync(output, JSON.stringify({ w: vw, h: vh, shapes }));
console.log(`${shapes.length} shapes, ${shapes.reduce((n, s) => n + s.pts.length, 0)} anchor points -> ${output}`);
