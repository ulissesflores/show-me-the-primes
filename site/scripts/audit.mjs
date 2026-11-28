// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Browser audit of the built site (ADR-0006): Lighthouse accessibility score, axe-core
 * violations, CSP violations, keyboard reachability and number parity on the rendered page.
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
  const focusables = await page.evaluate(
    // Content of a closed <details> is not focusable until it opens: not a tab stop.
    (sel) =>
      [...document.querySelectorAll(sel)].filter(
        (el) => !el.disabled && el.getClientRects().length > 0 && !el.closest("details:not([open]) > :not(summary)"),
      ).length,
    FOCUSABLE,
  );
  const reached = new Set();
  for (let i = 0; i < focusables + 3; i++) {
    await page.keyboard.press("Tab");
    const at = await page.evaluate(
      (sel) => [...document.querySelectorAll(sel)].indexOf(document.activeElement),
      FOCUSABLE,
    );
    if (at >= 0) reached.add(at);
  }
  report.gates.keyboard = { focusables, reached: reached.size };

  const bound = await page.evaluate(() =>
    [...document.querySelectorAll("data.num")].map((el) => ({ src: el.dataset.src, value: el.value })),
  );
  const parityAttr = await page.evaluate(() => document.documentElement.dataset.parity ?? "absent");
  report.gates.parity = { bound: bound.length, in_page: parityAttr, value_errors: valueParity(bound) };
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
].filter(Boolean);
report.failures = failures;
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "audit.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ gates: g, failures }, null, 2));
process.exit(failures.length ? 1 : 0);
