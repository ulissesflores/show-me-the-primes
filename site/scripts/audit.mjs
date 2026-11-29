// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Browser audit of the built site (ADR-0006): Lighthouse accessibility score, axe-core
 * violations, CSP violations, keyboard reachability, number parity and the three.js scale
 * plate (WebGL mode, step buttons, no style attribute, stamp-blue dots and an undrawn
 * sub-pixel disc, read from the canvas pixels) on the rendered page.
 *
 * Drives the Chrome already installed on the machine through puppeteer-core (no browser is
 * downloaded; no Playwright, no Chrome for Testing). Serves `dist/` with `vite preview` on
 * localhost only and stops both the server and the browser before exiting.
 *
 * Usage: npm run build && node scripts/audit.mjs --out <dir>
 * Env:   CHROME_PATH (default: the macOS Google Chrome path, or `google-chrome` on Linux)
 * Exit:  0 when every gate passes, 1 otherwise; the JSON report is written to <dir>.
 */
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { inflateSync } from "node:zlib";
import lighthouse from "lighthouse";
import puppeteer from "puppeteer-core";

const require = createRequire(import.meta.url);
const SITE = join(import.meta.dirname, "..");
const PORT = 4173;
const URL_ = `http://127.0.0.1:${PORT}/`;
const A11Y_MIN = 95;
const outArg = process.argv.indexOf("--out");
if (outArg < 0 || !process.argv[outArg + 1]) throw new Error("usage: node scripts/audit.mjs --out <dir>");
const OUT = process.argv[outArg + 1];
const CHROME =
  process.env.CHROME_PATH ??
  (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "google-chrome");

async function waitForServer(url, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`preview server did not answer at ${url}`);
}

/** Minimal PNG decoder (8-bit RGB or RGBA, non-interlaced: what Chrome's screenshot writes). */
function decodePng(buf) {
  buf = Buffer.from(buf);
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not a PNG");
  let off = 8, w = 0, h = 0, type = 0;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off), kind = buf.toString("latin1", off + 4, off + 8), body = buf.subarray(off + 8, off + 8 + len);
    if (kind === "IHDR") {
      [w, h, type] = [body.readUInt32BE(0), body.readUInt32BE(4), body[9]];
      if (body[8] !== 8 || ![2, 6].includes(type) || body[12] !== 0) throw new Error(`unsupported PNG (depth ${body[8]}, type ${type}, interlace ${body[12]})`);
    } else if (kind === "IDAT") idat.push(body);
    else if (kind === "IEND") break;
    off += 12 + len;
  }
  const bpp = type === 6 ? 4 : 3, stride = w * bpp, raw = inflateSync(Buffer.concat(idat)), px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), row = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[row + x - bpp] : 0, b = y ? px[row - stride + x] : 0, c = x >= bpp && y ? px[row - stride + x - bpp] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const pred = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f];
      if (pred === undefined) throw new Error(`bad PNG filter ${f}`);
      px[row + x] = (src[x] + pred) & 255;
    }
  }
  return { w, h, at: (x, y) => [...px.subarray(y * stride + x * bpp, y * stride + x * bpp + 3)] };
}

const hex = (s) => [1, 3, 5].map((i) => parseInt(s.trim().slice(i, i + 2), 16));
const near = (a, b, tol = 3) => a.every((v, i) => Math.abs(v - b[i]) <= tol);

/** Independent re-check: the value of every bound number equals the JSON at its path. */
function valueParity(bound) {
  const roots = {
    results: JSON.parse(readFileSync(join(SITE, "../output/results.json"), "utf8")),
    ladder: JSON.parse(readFileSync(join(SITE, "../data/challenge-ladder.json"), "utf8")),
    lock: JSON.parse(readFileSync(join(SITE, "../data/sources.lock.json"), "utf8")),
    provenance: JSON.parse(readFileSync(join(SITE, "../output/provenance.json"), "utf8")),
    challenges: JSON.parse(readFileSync(join(SITE, "../data/challenges.json"), "utf8")),
  };
  const errors = [];
  for (const { src, value } of bound) {
    const [source, path] = src.split(/:(.*)/s);
    let parts = path.split(".");
    let node = roots[source];
    if (source === "lock") {
      node = node.find((f) => f.id === parts[0]);
      parts = parts.slice(1);
    }
    for (const p of parts) node = node?.[p];
    if (node === undefined) errors.push(`${src}: path not found in ${source}`);
    else if (String(node) !== value) errors.push(`${src}: page ${value}, source ${String(node)}`);
  }
  return errors;
}

const server = spawn("npx", ["vite", "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"], {
  cwd: SITE,
  stdio: "ignore",
});
let browser;
const report = { url: URL_, chrome: CHROME, when: new Date().toISOString(), gates: {} };
try {
  await waitForServer(URL_, 15_000);
  browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-first-run"] });
  report.chrome_version = await browser.version();
  const page = await browser.newPage();
  const cspViolations = [];
  const consoleErrors = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
    if (/Content Security Policy/i.test(m.text())) cspViolations.push(m.text());
  });
  await page.goto(URL_, { waitUntil: "networkidle0" });

  const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
  await page.evaluate(axeSource); // CDP evaluation is not subject to the page CSP
  const axe = await page.evaluate(() =>
    globalThis.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] }),
  );
  report.gates.axe = { violations: axe.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })) };

  // Identify each focusable by its position in document order: identical buttons (one
  // "Load into the verifier" per rung) must still count as distinct stops.
  const FOCUSABLE = "a[href], button, input, textarea, select, summary, [tabindex]:not([tabindex='-1'])";
  // Counted on every step, not once: the scale plate's step buttons only become visible when
  // the plate starts (as the walk scrolls near it), so a count taken up front is stale.
  const state = (sel) => {
    const all = [...document.querySelectorAll(sel)];
    // Content of a closed <details> is not focusable until it opens: not a tab stop.
    const count = all.filter(
      (el) => !el.disabled && el.getClientRects().length > 0 && !el.closest("details:not([open]) > :not(summary)"),
    ).length;
    return { count, at: all.indexOf(document.activeElement) };
  };
  let { count: focusables } = await page.evaluate(state, FOCUSABLE);
  const reached = new Set();
  for (let i = 0; i < focusables + 3; i++) {
    await page.keyboard.press("Tab");
    const { count, at } = await page.evaluate(state, FOCUSABLE);
    focusables = Math.max(focusables, count);
    if (at >= 0) reached.add(at);
  }
  report.gates.keyboard = { focusables, reached: reached.size };

  const bound = await page.evaluate(() =>
    [...document.querySelectorAll("data.num")].map((el) => ({ src: el.dataset.src, value: el.value })),
  );
  const parityAttr = await page.evaluate(() => document.documentElement.dataset.parity ?? "absent");
  report.gates.parity = { bound: bound.length, in_page: parityAttr, value_errors: valueParity(bound) };

  // Scale plate (three.js): it must start in WebGL here (a real GPU through ANGLE), step
  // through every key size from its own buttons, write no style attribute, and pass axe in
  // that mode too. Runs after the keyboard walk, which must start from the top of the page.
  await page.evaluate(() => document.querySelector("#scale .dotfield")?.scrollIntoView());
  const mode = await page
    .waitForFunction(() => document.querySelector("#scale .dotfield")?.getAttribute("data-mode") === "webgl", { timeout: 10_000 })
    .then(() => "webgl", () => "svg");
  const steps = [];
  for (const bits of await page.$$eval("#scale .plate-steps button", (bs) => bs.map((b) => b.dataset.bits))) {
    await page.click(`#scale .plate-steps button[data-bits="${bits}"]`);
    await new Promise((r) => setTimeout(r, 2_500)); // the longest zoom takes 2.2 s (plate3d ZOOM_MAX_MS)
    // Pixels, not just DOM: on the first key the commonest non-ground colour is the stamp blue
    // (catches a linear-colour shader); on RSA-2048 the ring centre is bare ground (a disc
    // under one device pixel must not be drawn at all).
    const shot = decodePng(await (await page.$("#scale canvas.plate")).screenshot());
    const css = await page.evaluate(() => {
      const s = getComputedStyle(document.documentElement);
      return { stamp: s.getPropertyValue("--stamp"), ground: s.getPropertyValue("--ground"), mark: document.querySelector("#scale canvas.plate")?.dataset.mark ?? null };
    });
    const [stamp, ground] = [hex(css.stamp), hex(css.ground)];
    const pixel = {};
    if (bits === "862") {
      const counts = new Map();
      for (let y = 0; y < shot.h; y++) for (let x = 0; x < shot.w; x++) {
        const c = shot.at(x, y);
        if (!near(c, ground)) counts.set(c.join(), (counts.get(c.join()) ?? 0) + 1);
      }
      const top = [...counts].sort((p, q) => q[1] - p[1])[0];
      pixel.commonest = top ? top[0] : null;
      pixel.ok = !!top && near(top[0].split(",").map(Number), stamp);
    }
    if (bits === "2048") {
      pixel.mark = css.mark;
      const ratio = shot.w / (await page.$eval("#scale canvas.plate", (c) => c.clientWidth));
      const [mx, my] = (css.mark ?? "").split(",").map((v) => Math.round(Number(v) * ratio));
      const centre = css.mark ? [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => shot.at(mx + dx, my + dy))) : [];
      pixel.centre = centre.map((c) => c.join());
      pixel.ok = centre.length === 9 && centre.every((c) => near(c, ground));
    }
    steps.push(await page.evaluate((b, px) => ({
      pixel: px,
      bits: b,
      select: document.querySelector("#key-size")?.value,
      pressed: document.querySelector(`#scale .plate-steps button[data-bits="${b}"]`)?.getAttribute("aria-pressed"),
      focused: document.activeElement?.dataset?.bits === b,
    }), bits, pixel));
  }
  const plateAxe = await page.evaluate(() => globalThis.axe.run("#scale .dotfield", { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] }));
  report.gates.plate = {
    mode,
    steps,
    step_errors: steps.filter((s) => s.select !== s.bits || s.pressed !== "true" || !s.focused).map((s) => s.bits),
    pixel_errors: steps.filter((s) => ["862", "2048"].includes(s.bits) && s.pixel.ok !== true).map((s) => s.bits),
    style_attrs: await page.evaluate(() => document.querySelectorAll("[style]").length),
    axe_violations: plateAxe.violations.map((v) => v.id),
  };
  report.gates.csp = { violations: cspViolations, console_errors: consoleErrors };

  const lh = await lighthouse(URL_, { output: "json", onlyCategories: ["accessibility", "best-practices"], logLevel: "error" }, undefined, page);
  report.gates.lighthouse = {
    accessibility: Math.round(lh.lhr.categories.accessibility.score * 100),
    best_practices: Math.round(lh.lhr.categories["best-practices"].score * 100),
  };
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, "lighthouse.json"), lh.report);
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}

const g = report.gates;
const failures = [
  g.lighthouse.accessibility < A11Y_MIN && `Lighthouse accessibility ${g.lighthouse.accessibility} < ${A11Y_MIN}`,
  g.axe.violations.length > 0 && `axe: ${g.axe.violations.length} violation(s)`,
  g.csp.violations.length > 0 && `CSP: ${g.csp.violations.length} violation(s)`,
  g.keyboard.reached < g.keyboard.focusables && `keyboard reached ${g.keyboard.reached} of ${g.keyboard.focusables}`,
  g.parity.value_errors.length > 0 && `parity: ${g.parity.value_errors.length} value error(s)`,
  !["ok", "absent"].includes(g.parity.in_page) && `in-page parity: ${g.parity.in_page}`,
  g.plate.mode !== "webgl" && `plate: stayed in ${g.plate.mode} mode`,
  g.plate.steps.length === 0 && "plate: no step buttons",
  g.plate.step_errors.length > 0 && `plate: steps ${g.plate.step_errors.join(", ")} did not reach the selector`,
  (g.plate.pixel_errors.length > 0 || !["862", "2048"].every((b) => g.plate.steps.some((s) => s.bits === b))) &&
    `plate pixels: steps ${g.plate.pixel_errors.join(", ") || "862/2048 missing"} (stamp colour at 862, bare ground at the RSA-2048 ring)`,
  g.plate.style_attrs > 0 && `plate: ${g.plate.style_attrs} style attribute(s)`,
  g.plate.axe_violations.length > 0 && `plate axe: ${g.plate.axe_violations.join(", ")}`,
].filter(Boolean);
report.failures = failures;
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "audit.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ gates: g, failures }, null, 2));
process.exit(failures.length ? 1 : 0);
