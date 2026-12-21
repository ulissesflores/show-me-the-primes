// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Browser audit of the built site (ADR-0006): Lighthouse accessibility score, axe-core
 * violations, CSP violations, keyboard reachability, number parity (derived ratios recomputed
 * here, independently) and the scene 1 lesson (WebGL mode, all seven steps walked with the
 * Continue button and a guess on each prediction, selector following the step, no style
 * attribute, record-blue blocks and an undrawn sub-pixel bench, read from the canvas pixels).
 * Then the five language pages, each at its own address: lang/dir, head (canonical, hreflang,
 * structured data), the switch, the same bound numbers as the root page, axe and CSP.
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
function derivedRoot(r, lock) {
  const gpu = r.scale.anchors.filter((a) => a.unit === "GPU-years");
  const rec = gpu.reduce((a, b) => (b.bits > a.bits ? b : a));
  const proj = (bits) => r.scale.projections.find((p) => p.bits === bits && p.status !== "near calibration anchor");
  const [mid, far] = [proj(1024), proj(2048)];
  // Human-scale inputs read off each locked fact's own text (spaces and thousands commas
  // dropped), then scaled by string exponent so the double equals the site's literal.
  const read = (id, re, exp = "") => {
    const m = lock.find((f) => f.id === id)?.value.replace(/[ ,]/g, "").match(re);
    if (!m) throw new Error(`audit: no number in lock fact ${id}`);
    return Number(`${m[1]}${exp}`);
  };
  const H = {
    universe: read("human-age-universe", /^([\d.]+)±/, "e9"),
    twh: read("human-world-electricity", /^(\d+)TWh/),
    gdp: read("human-world-gdp", /^US\$(\d+)/),
    watts: read("human-h100-sxm-tdp", /(\d+)W/),
    length: read("human-h100-pcie-length", /([\d.]+)mmwithoutbracket/, "e-3"),
    grain: read("human-sand-grain-size", /mediumsand:[\d.]+to([\d.]+)mm/, "e-3"),
    au: read("human-astronomical-unit", /^(\d+)m/),
    sapiens: read("human-age-homo-sapiens", /^(\d+)±/, "e3"),
  };
  const range = (f) => ({ min: f(far.cost_gpu_years.min), max: f(far.cost_gpu_years.max) });
  return {
    human: {
      universes: range((g) => g / H.universe),
      million_gpus_years: range((g) => g / 1e6),
      over_sapiens: range((g) => g / 1e6 / H.sapiens),
      sapiens_years: H.sapiens,
      gpu_watts: H.watts,
      electricity_years: range((g) => (g * H.watts * 365.25 * 24) / 1e12 / H.twh),
      gdp_years: { min: far.cost_usd.min / H.gdp, max: far.cost_usd.max / H.gdp },
      queue_au: range((g) => (g * H.length) / H.au),
      sand_m3: range((g) => g * H.grain ** 3),
      record_grains: rec.reported_total,
    },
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
  roots.derived = derivedRoot(roots.results, roots.lock);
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
  // A runner has no GPU. Chrome no longer falls back to its software WebGL (SwiftShader) on its
  // own, so without this flag the lesson starts in text mode and its canvas is display:none.
  // The flag only permits that fallback; a real GPU is still used when there is one.
  browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-first-run", "--enable-unsafe-swiftshader"],
  });
  report.chrome_version = await browser.version();
  const page = await browser.newPage();
  const cspViolations = [];
  const consoleErrors = [];
  page.on("console", (m) => {
    // The host serves /_vercel/insights/*; a local preview answers 404, which is not a defect of the page.
    if (m.type() === "error" && !m.location()?.url?.includes("/_vercel/insights/")) consoleErrors.push(m.text());
    if (/Content Security Policy/i.test(m.text())) cspViolations.push(m.text());
  });
  await page.goto(URL_, { waitUntil: "networkidle0" });

  const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
  await page.evaluate(axeSource); // CDP evaluation is not subject to the page CSP
  const axe = await page.evaluate(() =>
    globalThis.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] }),
  );
  report.gates.axe = { violations: axe.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })) };

  // Each stop the walk lands on is marked on the element itself, so identical buttons (one
  // "Carregar no verificador" per rung) count as distinct stops and a stop keeps its identity
  // when content before it appears or goes (the lesson's stage, the RSA chapter's replay buttons).
  const FOCUSABLE = "a[href], button, input, textarea, select, summary, [tabindex]:not([tabindex='-1'])";
  // Content of a closed <details> is not focusable until it opens: not a tab stop.
  const stops = (sel) => [...document.querySelectorAll(sel)].filter(
    (el) => !el.disabled && el.getClientRects().length > 0 && !el.closest("details:not([open]) > :not(summary)"),
  ).length;
  // The stage's number chips are rebuilt for each beat the walk scrolls past: a chip met earlier
  // is a different element from the one shown at the end, so the chips count once, as a slot
  // the walk must enter, not per element.
  const DYNAMIC = "#scale .chip-slot";
  // A reader reaches the lesson's stage after three.js has started (it loads as the stage nears
  // the screen); the walk presses Tab far faster than three.js loads, so start it first and walk
  // from the top: the zoom buttons exist only with the bench drawn.
  await page.evaluate(() => document.querySelector("#scale .stage")?.scrollIntoView({ block: "center" }));
  await page.waitForFunction(() => document.querySelector("#scale .stage")?.getAttribute("data-mode") === "webgl", { timeout: 10_000 }).catch(() => {});
  const stageMode = await page.evaluate(() => document.querySelector("#scale .stage")?.getAttribute("data-mode") ?? null);
  await page.evaluate(() => { scrollTo(0, 0); document.activeElement?.blur(); });
  let focusables = await page.evaluate(stops, FOCUSABLE);
  const scaleTrace = [];
  for (let i = 0; i < focusables + 3; i++) {
    await page.keyboard.press("Tab");
    // The lesson's stage follows the beat a reader has scrolled to through an
    // IntersectionObserver, which reports at the next rendering step: a reader's Tab is far
    // slower than that, the walk's is not. Two frames let the stage catch up, as it does for one.
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const n = await page.evaluate((sel, dyn) => {
      const a = document.activeElement;
      if (a && a !== document.body) a.setAttribute(a.closest(dyn) ? "data-audit-slot" : "data-audit-stop", "");
      const where = a?.closest("#scale") ? `${a.tagName}.${a.className} ${(a.getAttribute("aria-label") ?? a.textContent ?? "").trim().slice(0, 24)}${a.closest(".stage") ? " [stage]" : ""}` : null;
      const all = [...document.querySelectorAll(sel)].filter(
        (el) => !el.disabled && el.getClientRects().length > 0 && !el.closest("details:not([open]) > :not(summary)"),
      );
      return { n: all.length, where };
    }, FOCUSABLE, DYNAMIC);
    if (n.where) scaleTrace.push(`${i} ${n.where}`);
    focusables = Math.max(focusables, n.n);
  }
  const missed = await page.evaluate((sel, dyn) => {
    const all = [...document.querySelectorAll(sel)].filter(
      (el) => !el.disabled && el.getClientRects().length > 0 && !el.closest("details:not([open]) > :not(summary)"),
    );
    const out = all.filter((el) => !el.closest(dyn) && !el.hasAttribute("data-audit-stop"))
      .map((el) => `${el.closest("[id]")?.id ?? "?"}: ${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 40)}`);
    if (document.querySelector(dyn) && !document.querySelector("[data-audit-slot]")) out.push(`${dyn}: never entered`);
    document.querySelectorAll("[data-audit-stop], [data-audit-slot]").forEach((el) => el.removeAttribute(el.hasAttribute("data-audit-stop") ? "data-audit-stop" : "data-audit-slot"));
    return out;
  }, FOCUSABLE, DYNAMIC);
  report.gates.keyboard = { focusables, missed, stage_mode_at_walk: stageMode, scale_trace: scaleTrace };

  const bound = await page.evaluate(() =>
    [...document.querySelectorAll("data.num")].map((el) => ({ src: el.dataset.src, value: el.value })),
  );
  const parityAttr = await page.evaluate(() => document.documentElement.dataset.parity ?? "absent");
  report.gates.parity = { bound: bound.length, in_page: parityAttr, value_errors: valueParity(bound) };

  // Scene 1 lesson (three.js), read by scrolling: it must start in WebGL here (a GPU through
  // ANGLE, or SwiftShader on a runner); each of its seven beats, scrolled to the middle of the screen, must turn on, drive the
  // header selector to its key and leave the stage settled; a prediction is answered with its
  // third option (and never blocks the scroll); no style attribute; axe passes in that mode.
  // Runs after the keyboard walk, which must start from the top of the page.
  const res = JSON.parse(readFileSync(join(SITE, "../output/results.json"), "utf8"));
  const gpuBits = res.scale.anchors.filter((a) => a.unit === "GPU-years").map((a) => a.bits);
  const expectBits = [gpuBits[0], Math.max(...gpuBits), 1024, 1024, 2048, 2048, 2048].map(String);
  await page.evaluate(() => document.querySelector("#scale .stage")?.scrollIntoView({ block: "center" }));
  const mode = await page
    .waitForFunction(() => document.querySelector("#scale .stage")?.getAttribute("data-mode") === "webgl", { timeout: 10_000 })
    .then(() => "webgl", () => "text");
  const steps = [];
  for (let i = 0; i < 7; i++) {
    const beat = `#scale li.beat[data-beat='${i}']`;
    await page.$eval(beat, (li) => li.scrollIntoView({ block: "center" }));
    const on = await page
      .waitForFunction((sel) => document.querySelector(sel)?.hasAttribute("data-on"), { timeout: 5_000 }, beat)
      .then(() => true, () => false);
    const kind = await page.$eval(beat, (li) => li.dataset.kind);
    let pressed = null;
    if (kind === "predict") {
      await page.click(`${beat} .opt:nth-child(3)`);
      pressed = await page.$eval(`${beat} .opt:nth-child(3)`, (b) => b.getAttribute("aria-pressed"));
    }
    // An ordinary tween lasts up to 2.4 s (bench3d TWEEN_MAX_MS); the pull-back into step 6
    // up to 14 s (DIVE_MAX_MS). Wait past the first, then until the stage reports it stopped.
    await new Promise((r) => setTimeout(r, 2_700));
    if (mode === "webgl") {
      await page.waitForFunction(() => document.querySelector("#scale .stage")?.getAttribute("data-settled") === "true", { timeout: 20_000 });
    }
    const shot = decodePng(await (await page.$("#scale canvas.bench")).screenshot());
    const css = await page.evaluate(() => {
      const s = getComputedStyle(document.documentElement);
      const v = (n) => s.getPropertyValue(n);
      return { prime: v("--prime"), card: v("--card"), ground: v("--ground"), bench: v("--bench"), ink: v("--ink"),
        onFill: v("--on-fill"), mark: document.querySelector("#scale canvas.bench")?.dataset.mark ?? null };
    });
    const pixel = {};
    if (i === 0) {
      // Commonest colour that is not a surface, the slab or the ink: the blocks' top faces,
      // which must be the measured mint exactly (catches a linear-colour shader).
      const skip = [css.card, css.ground, css.bench, css.ink, css.onFill].map(hex);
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
      // It stands at the back vertex of the RSA-2048 square, where both outlines start and the
      // square's coral dots begin, so the 3x3 device pixels at the ring's centre may hold ink,
      // a surface or coral, but nothing of the bench: no measured mint and no slab colour.
      pixel.mark = css.mark;
      const ratio = shot.w / (await page.$eval("#scale canvas.bench", (c) => c.clientWidth));
      const [mx, my] = (css.mark ?? "").split(",").map((v) => Math.round(Number(v) * ratio));
      const centre = css.mark ? [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => shot.at(mx + dx, my + dy))) : [];
      pixel.centre = centre.map((c) => c.join());
      // The square's outline is ink (cream), and its anti-aliased edge sits within 40 of the mint
      // on every channel: a pixel counts as mint only when it is also nearer the mint than the ink
      // and green-tinted. Mint has green 42 above red; any blend of ink, surfaces and slab has green
      // at or below red, so a grey anti-aliased edge (seen on the CI's software renderer as
      // 198,194,189) is never taken for mint, while a mint blend close enough to pass the 40 test
      // keeps green well above red.
      const d2 = (a, b) => a.reduce((t, v, k) => t + (v - b[k]) ** 2, 0);
      const mint = (c) =>
        near(c, hex(css.prime), 40) && d2(c, hex(css.prime)) < d2(c, hex(css.ink)) && c[1] - c[0] >= 10;
      const noBench = (c) => !mint(c) && !near(c, hex(css.bench), 6);
      pixel.ok = centre.length === 9 && centre.every(noBench);
    }
    steps.push({
      step: i + 1,
      kind,
      on,
      pressed,
      bits: expectBits[i],
      select: await page.$eval("#key-size", (s) => s.value),
      lit: await page.$$eval("#scale li.beat[data-on]", (l) => l.map((x) => x.dataset.beat).join()),
      pixel,
    });
  }
  // axe's target-size rule counts a control the sticky bar covers as too small: look at the
  // lesson the way a reader does, a prediction beat scrolled into view.
  await page.$eval("#scale li.beat[data-kind='predict']", (li) => li.scrollIntoView({ block: "center" }));
  const lessonAxe = await page.evaluate(() => globalThis.axe.run("#scale .machine-body", { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] }));
  report.gates.lesson = {
    mode,
    steps,
    step_errors: steps
      .filter((s) => !s.on || s.lit !== String(s.step - 1) || s.select !== s.bits || (s.kind === "predict" && s.pressed !== "true"))
      .map((s) => s.step),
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

  // Languages: each is its own static page at its own address. The server must answer each address
  // with that language's page (a fall-back to the root page would pass everything else on pt-BR),
  // and every page must carry its own head, the same story, the same bound numbers, no axe
  // violation and no CSP violation.
  const ORIGIN = "https://showmetheprimes.com";
  const PAGES = { "pt-BR": ["/", "ltr"], en: ["/en/", "ltr"], es: ["/es/", "ltr"], it: ["/it/", "ltr"], he: ["/he/", "rtl"] };
  const AXE_RULES = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
  const reads = {};
  for (const [lang, [path, dir]] of Object.entries(PAGES)) {
    const tab = await browser.newPage();
    const csp = [];
    tab.on("console", (m) => /Content Security Policy/i.test(m.text()) && csp.push(m.text()));
    // Every request the page makes must stay on its own origin (no third-party host, counter included).
    const foreign = [];
    tab.on("request", (r) => !r.url().startsWith(`http://127.0.0.1:${PORT}/`) && !r.url().startsWith("data:") && foreign.push(r.url()));
    await tab.goto(`http://127.0.0.1:${PORT}${path}`, { waitUntil: "networkidle0" });
    await tab.evaluate(axeSource);
    const read = await tab.evaluate(async (rules) => {
      const ld = JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent ?? "{}");
      const result = await globalThis.axe.run(document, { runOnly: rules });
      return {
        lang: document.documentElement.lang,
        dir: document.documentElement.dir,
        title: document.title,
        h1: document.querySelector("h1")?.textContent ?? "",
        canonical: document.querySelector("link[rel=canonical]")?.href ?? "",
        alternates: [...document.querySelectorAll("link[rel=alternate][hreflang]")].map((l) => `${l.getAttribute("hreflang")} ${l.href}`),
        ldTypes: (ld["@graph"] ?? []).map((n) => n["@type"]),
        current: document.querySelector("nav.langs a[aria-current]")?.getAttribute("hreflang") ?? null,
        author: document.querySelector("footer a[rel=author]")?.href ?? null,
        counters: [...document.querySelectorAll("script[src]")].map((s) => s.getAttribute("src")).filter((u) => !u.startsWith("/assets/")),
        privacy: document.querySelector("footer p:not(.mono):not(.author)")?.textContent ?? "",
        sections: [...document.querySelectorAll(".sheet > section")].map((e) => e.id),
        bound: [...document.querySelectorAll("data.num")].map((el) => ({ src: el.dataset.src, value: el.value })),
        axe: result.violations.map((v) => `${v.id} (${v.nodes.length})`),
      };
    }, AXE_RULES);
    await tab.close();
    reads[lang] = { path, dir, csp, foreign, ...read };
  }
  const base = reads["pt-BR"];
  const sortedBound = (list) => JSON.stringify(list.map((n) => `${n.src}|${n.value}`).sort());
  const languages = Object.fromEntries(Object.entries(reads).map(([lang, r]) => {
    const errors = [
      r.lang !== lang && `html lang is "${r.lang}"`,
      r.dir !== PAGES[lang][1] && `html dir is "${r.dir}"`,
      r.canonical !== `${ORIGIN}${r.path}` && `canonical is ${r.canonical}`,
      r.alternates.join("|") !== base.alternates.join("|") && "hreflang alternates differ from the root page",
      r.alternates.length !== 6 && `${r.alternates.length} alternates (expected 5 languages and x-default)`,
      !["WebSite", "WebPage", "Person"].every((t) => r.ldTypes.includes(t)) && `JSON-LD types: ${r.ldTypes.join(",")}`,
      r.current !== lang && `switch marks "${r.current}" as current`,
      r.author !== "https://ulissesflores.com/" && `author link is ${r.author}`,
      r.sections.join() !== base.sections.join() && "chapters differ from the root page",
      // Grammar may move a number inside its sentence, so the set is compared, not the order.
      sortedBound(r.bound) !== sortedBound(base.bound) && "bound numbers differ from the root page",
      ...valueParity(r.bound),
      r.axe.length > 0 && `axe: ${r.axe.join(", ")}`,
      r.csp.length > 0 && `CSP: ${r.csp.length} violation(s)`,
      r.foreign.length > 0 && `requests to another origin: ${r.foreign.join(", ")}`,
      r.counters.join() !== "/_vercel/insights/script.js" && `scripts outside the bundle: ${r.counters.join(", ") || "none"} (expected only the same-origin counter)`,
      !/Vercel Web Analytics/.test(r.privacy) && "footer has no statement about the anonymous visit counting",
      lang !== "pt-BR" && r.title === base.title && "title not translated",
      lang !== "pt-BR" && r.h1 === base.h1 && "h1 not translated",
    ].filter(Boolean);
    return [lang, { path: r.path, title: r.title, bound: r.bound.length, errors }];
  }));
  report.gates.languages = languages;
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}

const g = report.gates;
const failures = [
  g.lighthouse.accessibility < A11Y_MIN && `Lighthouse accessibility ${g.lighthouse.accessibility} < ${A11Y_MIN}`,
  g.axe.violations.length > 0 && `axe: ${g.axe.violations.length} violation(s)`,
  g.csp.violations.length > 0 && `CSP: ${g.csp.violations.length} violation(s)`,
  g.keyboard.missed.length > 0 && `keyboard: ${g.keyboard.missed.length} of ${g.keyboard.focusables} stop(s) never reached: ${g.keyboard.missed.join("; ")}`,
  g.parity.value_errors.length > 0 && `parity: ${g.parity.value_errors.length} value error(s)`,
  !["ok", "absent"].includes(g.parity.in_page) && `in-page parity: ${g.parity.in_page}`,
  g.lesson.mode !== "webgl" && `lesson: stayed in ${g.lesson.mode} mode`,
  g.lesson.steps.length !== 7 && `lesson: walked ${g.lesson.steps.length} of 7 steps`,
  g.lesson.step_errors.length > 0 && `lesson: steps ${g.lesson.step_errors.join(", ")} did not light alone, lost the selector or the guess`,
  g.lesson.pixel_errors.length > 0 && `lesson pixels: steps ${g.lesson.pixel_errors.join(", ")} (measured mint at step 1, nothing of the bench at the step 6 ring)`,
  g.lesson.style_attrs > 0 && `lesson: ${g.lesson.style_attrs} style attribute(s)`,
  g.lesson.axe_violations.length > 0 && `lesson axe: ${g.lesson.axe_violations.join(", ")}`,
  ...Object.entries(g.languages).flatMap(([lang, l]) => l.errors.map((e) => `language ${lang}: ${e}`)),
].filter(Boolean);
report.failures = failures;
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "audit.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ gates: g, failures }, null, 2));
process.exit(failures.length ? 1 : 0);
