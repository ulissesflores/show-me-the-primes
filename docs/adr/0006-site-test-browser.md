# ADR-0006: The website's browser tests, number parity and content security

- Status: accepted
- Date: 2026-11-28
- Deciders: Carlos Ulisses Flores

## Context

The website (`site/`) shows numbers that must be the numbers of the frozen repository, runs a
verifier that must agree with the Python one, and takes arbitrary text from visitors. The site
targets Lighthouse accessibility of at least 95, zero axe-core violations, full keyboard
navigation, a strict Content Security Policy, no HTML injection sink and a timeout for any
computation, and the test browser has to be chosen on record. The audit should not download a
browser of its own (Playwright, Chrome for Testing): it runs on the browser people actually use.

## Decision

1. **Browser.** The audit (`site/scripts/audit.mjs`) drives the Google Chrome already installed
   (locally the stable release on macOS; in CI `/usr/bin/google-chrome` of the GitHub runner)
   through `puppeteer-core`, which downloads no browser. `npm ci --ignore-scripts` in CI keeps
   any dependency from fetching one. `@axe-core/puppeteer` is not used because it pulls the full
   `puppeteer` package and its browser download; axe-core is evaluated in the page instead.
2. **Gates of one audit run.** Lighthouse accessibility >= 95; axe-core with the WCAG 2.0, 2.1
   and 2.2 A/AA rule sets plus best practices: 0 violations; 0 CSP violations in the console;
   every visible focusable element reached with the Tab key; number parity (below). The run
   serves `dist/` on 127.0.0.1 only and closes the server and the browser before exiting.
3. **Number parity.** A number reaches the DOM only through `numberEl` (`site/src/lib/num.ts`),
   which writes a `<data>` element holding the source (`results`, `ladder` or `lock`), the path
   of the value and the format. Vitest re-resolves every bound element in the rendered text
   versions; the browser audit re-resolves every value independently in Node from the JSON files.
4. **Sources of numbers.** Scenes 1 and 5 read `output/results.json`; scene 6 reads
   `data/challenge-ladder.json`; scene 7 reads dated facts (NIST IR 8547, CNSA 2.0, Cloudflare
   post-quantum share) by id from `data/sources.lock.json`, because they are sealed sourced facts,
   not computed results. The site imports these files at build time; nothing is copied into
   `site/`, and `site/` stays outside the seal: it is a consumer covered by parity.
5. **Verifier.** `site/src/lib/primality.ts` and `verify.ts` port the Python modules line by line.
   Vitest runs the shared vectors of `data/test-vectors.json` and `data/primality-adversarial.json`,
   the BPSW layer on its own (the 64-base layer would otherwise mask a broken Lucas test) and an
   exhaustive check against trial division below 20 000. The verifier runs in a fresh Web Worker
   that the page terminates after 20 s; input is digits only, at most 2000 digits, checked
   before any worker starts.
6. **Content security.** `index.html` declares `default-src 'none'` with `'self'` for scripts,
   workers, styles, images, fonts and connections, `object-src 'none'`, `base-uri 'none'` and
   `form-action 'none'`; no external resource, no inline script, no analytics. A vitest guard
   fails on `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`,
   `new Function` or `srcdoc` anywhere in `site/src/`. Headers that a meta tag cannot carry
   (`frame-ancestors`, HSTS) are set at deploy time.

## Alternatives considered

- **Playwright with its bundled browsers.** Rejected: it downloads its own browser builds, so the
  tests would run on a browser no visitor uses, and the download is one more unpinned artefact.
- **`@axe-core/puppeteer`.** Rejected: it depends on the full `puppeteer` package, which fetches a
  browser on install; evaluating axe-core inside the page gives the same rule sets without it.
- **jsdom only, no real browser.** Rejected: jsdom has no layout, no real focus order, no CSP
  report in a console and no Lighthouse, which are four of the gates.
- **Snapshot tests of the rendered HTML for number parity.** Rejected: a snapshot records what
  the page showed, not where each number came from; `<data>` elements tie every value to its
  source file and path, so a re-seal is checked without editing a snapshot.
- **Content Security Policy only in hosting headers.** Rejected as the only layer: a local build
  or any other static host would run without it. The meta tag travels with `index.html`; the
  headers a meta tag cannot carry are added at deploy time.

## Consequences

- The audit depends on a local Chrome; CI pins nothing about its version, so the report records
  the version it ran on.
- Lighthouse inside the same Chrome session shares the page's cache; scores are for the built
  site served locally, not for the deployed site, which is measured again after deploy.
- A change to `output/results.json` (re-seal) re-runs parity without editing the site.
