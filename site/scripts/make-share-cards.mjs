// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Share cards (1200 x 630 PNG) for link previews: one per language, drawn from the site's own
 * dictionary title, brand mark and typefaces, so a shared link shows the page's question in the
 * reader's language. Output: public/share/<lang>.png, committed (previews are fetched from the
 * live site, never rendered on demand).
 *
 * Usage: node scripts/make-share-cards.mjs   (needs Google Chrome, like scripts/audit.mjs; env CHROME_PATH)
 * The card text is read from src/i18n/<lang>/site.ts ("site.title": "Show Me the Primes: <question>").
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

const SITE = join(import.meta.dirname, "..");
const CHROME = process.env.CHROME_PATH ?? (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "google-chrome");
const LANGS = { "pt-BR": "pt-BR", en: "en", es: "es", it: "it", he: "he" };
const font = (pkg, file) => pathToFileURL(join(SITE, "node_modules", pkg, "files", file)).href;

function title(lang) {
  const src = readFileSync(join(SITE, "src", "i18n", lang, "site.ts"), "utf8");
  const full = /"site\.title":\s*"((?:[^"\\]|\\.)*)"/.exec(src)?.[1];
  if (!full?.startsWith("Show Me the Primes: ")) throw new Error(`${lang}: title does not start with the site name`);
  return full.slice("Show Me the Primes: ".length).replace(/\\"/g, '"');
}

const page = (lang, question) => `<!doctype html><html lang="${lang}" dir="${lang === "he" ? "rtl" : "ltr"}"><meta charset="utf-8"><style>
@font-face{font-family:B;font-weight:200 800;src:url(${font("@fontsource-variable/bricolage-grotesque", "bricolage-grotesque-latin-wght-normal.woff2")})}
@font-face{font-family:B;font-weight:200 800;src:url(${font("@fontsource-variable/bricolage-grotesque", "bricolage-grotesque-latin-ext-wght-normal.woff2")});unicode-range:U+0100-02BA}
@font-face{font-family:N;font-weight:200 1000;src:url(${font("@fontsource-variable/nunito", "nunito-latin-wght-normal.woff2")})}
@font-face{font-family:H;font-weight:100 900;src:url(${font("@fontsource-variable/heebo", "heebo-hebrew-wght-normal.woff2")});unicode-range:U+0590-05FF,U+200C-2010,U+20AA,U+FB1D-FB4F}
@font-face{font-family:M;font-weight:600;src:url(${font("@fontsource/jetbrains-mono", "jetbrains-mono-latin-600-normal.woff2")})}
html,body{margin:0;width:1200px;height:630px;background:#1d1b24;color:#f6f1e7;overflow:hidden}
body{box-sizing:border-box;padding:72px 84px;display:flex;flex-direction:column;justify-content:space-between;font-family:N,H,sans-serif}
.top{display:flex;align-items:center;gap:22px;font:800 52px/1 B,H,sans-serif;letter-spacing:-.01em}
.q{font:800 84px/1.04 B,H,sans-serif;letter-spacing:-.025em;max-width:980px;text-wrap:balance}
.q em{font-style:normal;color:#ffb23f}
.foot{display:flex;align-items:center;justify-content:space-between;border-top:3px solid #4a4558;padding-top:26px;font:600 28px/1 M,monospace;color:#cdc6d8;direction:ltr}
.dots{display:flex;gap:10px}.dots i{width:16px;height:16px;border-radius:50%;background:#4a4558}.dots i:nth-child(1){background:#bfe9d6}.dots i:nth-child(2){background:#bfe9d6}.dots i:nth-child(5){background:#ffb23f}
</style><body>
<div class="top"><svg viewBox="0 0 32 32" width="64" height="64"><rect x="3" y="11" width="15" height="15" rx="3" fill="#bfe9d6" stroke="#f6f1e7" stroke-width="2"/><rect x="14" y="5" width="15" height="15" rx="3" fill="#ffb23f" stroke="#f6f1e7" stroke-width="2"/></svg><span>Show Me the Primes</span></div>
<div class="q">${(question.charAt(0).toUpperCase() + question.slice(1)).replace(/&/g, "&amp;").replace(/</g, "&lt;")}</div>
<div class="foot"><span>showmetheprimes.com</span><span class="dots"><i></i><i></i><i></i><i></i><i></i></span></div>
</body></html>`;

mkdirSync(join(SITE, "public", "share"), { recursive: true });
const work = mkdtempSync(join(tmpdir(), "smtp-cards-"));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--allow-file-access-from-files"] });
try {
  for (const lang of Object.keys(LANGS)) {
    const file = join(work, `${lang}.html`);
    writeFileSync(file, page(lang, title(lang)));
    const tab = await browser.newPage();
    await tab.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
    await tab.goto(pathToFileURL(file).href, { waitUntil: "networkidle0" });
    await tab.evaluate(() => document.fonts.ready);
    await tab.screenshot({ path: join(SITE, "public", "share", `${lang}.png`), type: "png" });
    await tab.close();
    console.log(`public/share/${lang}.png`);
  }
} finally {
  await browser.close();
  rmSync(work, { recursive: true, force: true });
}
