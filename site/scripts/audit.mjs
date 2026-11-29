// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Browser audit of the built site (ADR-0006): Lighthouse accessibility score, axe-core
 * violations, CSP violations, keyboard reachability, number parity (derived ratios recomputed
 * here, independently) and the scene 1 lesson (WebGL mode, all seven steps walked with the
 * Continue button and a guess on each prediction, selector following the step, no style
 * attribute, record-blue blocks and an undrawn sub-pixel bench, read from the canvas pixels).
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

/**
 * The lesson's derived numbers, recomputed here from results.json by bit size, without the
 * site's code (src/data/derived.ts), so a slip in either shows up as a parity error.
 */
function derivedRoot(r) {
  const gpu = r.scale.anchors.filter((a) => a.unit === "GPU-years");
  const rec = gpu.reduce((a, b) => (b.bits > a.bits ? b : a));
  const proj = (bits) => r.scale.projections.find((p) => p.bits === bits && p.status !== "near calibration anchor");
  const [mid, far] = [proj(1024), proj(2048)];
  return {
    scale: {
      record_bits: rec.bits,
      mid_over_record: { min: mid.cost_gpu_years.min / rec.reported_total, max: mid.cost_gpu_years.max / rec.reported_total },
      far_over_mid: far.cost_gpu_years.min / mid.cost_gpu_years.min,
      far_over_mid_high: far.cost_gpu_years.max / mid.cost_gpu_years.max,
      bits_record_to_mid: mid.bits - rec.bits,
      bits_mid_to_far: far.bits - mid.bits,
    },
  };
}

/** Independent re-check: the value of every bound number equals the JSON at its path. */
function valueParity(bound) {
  const roots = {
    results: JSON.parse(readFileSync(join(SITE, "../output/results.json"), "utf8")),
    ladder: JSON.parse(readFileSync(join(SITE, "../data/challenge-ladder.json"), "utf8")),
    lock: JSON.parse(readFileSync(join(SITE, "../data/sources.lock.json"), "utf8")),
    provenance: JSON.parse(readFileSync(join(SITE, "../output/provenance.json"), "utf8")),
    challenges: JSON.parse(readFileSync(join(SITE, "../data/challenges.json"), "utf8")),
  };
  roots.derived = derivedRoot(roots.results);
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
  // "Carregar no verificador" per rung) must still count as distinct stops.
  const FOCUSABLE = "a[href], button, input, textarea, select, summary, [tabindex]:not([tabindex='-1'])";
  // Counted on every step, not once: controls that appear later (the lesson's stage once
  // three.js starts, as the walk scrolls near it) would make a count taken up front stale.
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

  // Scene 1 lesson (three.js): it must start in WebGL here (a real GPU through ANGLE), walk
  // its seven steps with its own Continue button (third option on each prediction), keep the
  // header selector on the step's key, write no style attribute, and pass axe in that mode.
  // Runs after the keyboard walk, which must start from the top of the page.
  const res = JSON.parse(readFileSync(join(SITE, "../output/results.json"), "utf8"));
  const gpuBits = res.scale.anchors.filter((a) => a.unit === "GPU-years").map((a) => a.bits);
  const expectBits = [gpuBits[0], Math.max(...gpuBits), 1024, 1024, 2048, 2048, 2048].map(String);
  await page.evaluate(() => document.querySelector("#scale .stage")?.scrollIntoView({ block: "center" }));
  const mode = await page
    .waitForFunction(() => document.querySelector("#scale .stage")?.getAttribute("data-mode") === "webgl", { timeout: 10_000 })
    .then(() => "webgl", () => "text");
  await page.click("#scale .track .dot[data-step='0']");
  const steps = [];
  for (let i = 0; i < 7; i++) {
    const kind = await page.$eval("#scale .tag", (el) => el.dataset.kind);
    let blocked = null;
    if (kind === "predict") {
      blocked = await page.$eval("#scale .btn.go", (b) => b.getAttribute("aria-disabled"));
      await page.$eval("#scale .opt:nth-child(3)", (b) => b.scrollIntoView({ block: "center" }));
      await page.click("#scale .opt:nth-child(3)");
    }
    await new Promise((r) => setTimeout(r, 2_700)); // longest tween is 2.4 s (bench3d TWEEN_MAX_MS)
    const shot = decodePng(await (await page.$("#scale canvas.bench")).screenshot());
    const css = await page.evaluate(() => {
      const s = getComputedStyle(document.documentElement);
      const v = (n) => s.getPropertyValue(n);
      return { prime: v("--prime"), card: v("--card"), ground: v("--ground"), bench: v("--bench"), ink: v("--ink"),
        mark: document.querySelector("#scale canvas.bench")?.dataset.mark ?? null };
    });
    const pixel = {};
    if (i === 0) {
      // Commonest colour that is not the card, the slab or the ink: the blocks' top faces,
      // which must be the record blue exactly (catches a linear-colour shader).
      const skip = [css.card, css.ground, css.bench, css.ink].map(hex);
      const counts = new Map();
      for (let y = 0; y < shot.h; y++) for (let x = 0; x < shot.w; x++) {
        const c = shot.at(x, y);
        if (!skip.some((k) => near(c, k, 6))) counts.set(c.join(), (counts.get(c.join()) ?? 0) + 1);
      }
      const top = [...counts].sort((p, q) => q[1] - p[1])[0];
      pixel.commonest = top ? top[0] : null;
      pixel.ok = !!top && near(top[0].split(",").map(Number), hex(css.prime));
    }
    if (i === 5) {
      // Far view: the bench, under one device pixel, is not drawn at all and never enlarged.
      // It stands at the back vertex of the RSA-2048 square, where both outlines start, so the
      // 3x3 device pixels at the ring's centre may hold ink or its antialiased blend with the
      // card, but no block colour: every one is neutral (card, ink, or a grey between them).
      pixel.mark = css.mark;
      const ratio = shot.w / (await page.$eval("#scale canvas.bench", (c) => c.clientWidth));
      const [mx, my] = (css.mark ?? "").split(",").map((v) => Math.round(Number(v) * ratio));
      const centre = css.mark ? [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => shot.at(mx + dx, my + dy))) : [];
      pixel.centre = centre.map((c) => c.join());
      const neutral = (c) => Math.max(...c) - Math.min(...c) <= 20; // card and ink are both near grey; blue, coral, bench are not
      pixel.ok = centre.length === 9 && centre.every(neutral);
    }
    steps.push({
      step: i + 1,
      kind,
      blocked,
      bits: expectBits[i],
      select: await page.$eval("#key-size", (s) => s.value),
      count: await page.$eval("#scale .count", (el) => el.textContent),
      pixel,
    });
    // A reader scrolls the button into view before pressing it; a half-visible button would
    // be clicked under the sticky clause bar instead.
    if (i < 6) {
      await page.$eval("#scale .btn.go", (b) => b.scrollIntoView({ block: "center" }));
      await page.click("#scale .btn.go");
    }
  }
  // axe's target-size rule counts a control the sticky bar covers as too small: look at the
  // panel the way a reader does, scrolled into view.
  await page.$eval("#scale .panel", (p) => p.scrollIntoView({ block: "center" }));
  const lessonAxe = await page.evaluate(() => globalThis.axe.run("#scale .lesson", { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] }));
  report.gates.lesson = {
    mode,
    steps,
    step_errors: steps.filter((s) => s.select !== s.bits || s.count !== `${s.step} / 7` || (s.kind === "predict" && s.blocked !== "true")).map((s) => s.step),
    pixel_errors: steps.filter((s) => [1, 6].includes(s.step) && s.pixel.ok !== true).map((s) => s.step),
    style_attrs: await page.evaluate(() => document.querySelectorAll("[style]").length),
    axe_violations: lessonAxe.violations.map((v) => `${v.id} @ ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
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
  g.lesson.mode !== "webgl" && `lesson: stayed in ${g.lesson.mode} mode`,
  g.lesson.steps.length !== 7 && `lesson: walked ${g.lesson.steps.length} of 7 steps`,
  g.lesson.step_errors.length > 0 && `lesson: steps ${g.lesson.step_errors.join(", ")} lost the selector, the count or the guess lock`,
  g.lesson.pixel_errors.length > 0 && `lesson pixels: steps ${g.lesson.pixel_errors.join(", ")} (record blue at step 1, no block colour at the step 6 ring)`,
  g.lesson.style_attrs > 0 && `lesson: ${g.lesson.style_attrs} style attribute(s)`,
  g.lesson.axe_violations.length > 0 && `lesson axe: ${g.lesson.axe_violations.join(", ")}`,
].filter(Boolean);
report.failures = failures;
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "audit.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ gates: g, failures }, null, 2));
process.exit(failures.length ? 1 : 0);
