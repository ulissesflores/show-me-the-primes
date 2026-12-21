# ADR-0008: Host the website on Vercel and count visits without cookies

- Status: accepted (2026-12-20)
- Context: ADR-0006 (site test browser), ADR-0007 (site languages)
- Supersedes: the "No analytics" point (6) of ADR-0007

## Context

The website was served by GitHub Pages at `https://showmetheprimes.com/`. Pages gives no visit
numbers at all, and the site is meant to reach readers through search, links and posts, so the
only way to know whether it is read was to guess. Two questions follow: which counter, and where
the site runs.

The constraints stay as they were: a strict Content-Security-Policy (every source `'self'`), no
cookie, no personal profile of a reader, and a build that anyone can reproduce from the lockfile.

## Decision

1. **Count page views with Vercel Web Analytics, first party and cookieless.** The counter is one
   `<script defer src="/_vercel/insights/script.js">` in each of the five pages. The host serves
   that script, and receives the page-view beacon, on the site's own domain
   (`/_vercel/insights/*`), so `script-src 'self'` and `connect-src 'self'` are unchanged and no
   other origin is contacted. It sets no cookie.
2. **Host the site on Vercel** (project rooted at `site/`), because the counter exists only there.
   Build: `npm ci --ignore-scripts && npm run build`, the command the attested build already uses,
   output `site/dist`. The pages, sitemap, `robots.txt`, `hreflang` and addresses are unchanged.
3. **Say it on the page.** The footer of each of the five pages states that there is anonymous,
   cookie-free visit counting by the host and no other tracker. `PRODUCT.md` records the rule:
   no third-party analytics; first-party cookieless Vercel Web Analytics only.
4. **The tag, not the package.** The documented plain-HTML route needs no code of ours. The
   `@vercel/analytics` `inject()` helper does the same (it appends this script) but adds a
   dependency, its licence text in the bundle, and, outside a production build, loads a debug script
   from `va.vercel-scripts.com`, which the CSP would block. The documented queue stub is an inline
   script and is left out; it only matters for custom events, which the site does not use.
5. **Tests keep the promise.** The page tests assert the tag, the CSP without any host or
   `unsafe-inline`, and that the only inline script is the JSON-LD data block; the audit fails if a
   page requests another origin, loads any script outside its bundle other than the counter, or
   lacks the footer statement. The dev server and the audit's local preview never load the counter.
6. **GitHub Pages stays as the attested build.** `pages.yml` keeps building `site/dist` from the
   lockfile without install scripts; the hash of that output is compared with the Vercel build
   when the site is switched, and the Pages domain binding is removed once the Vercel
   domain answers over HTTPS.

## Alternatives considered

- **Google Analytics 4.** Rejected: cookies (or consent handling), a third-party origin in the CSP
  and a third-party profile of readers, against the product's own rule.
- **Search Console only.** Kept, but it is not a visit counter: it reports search impressions and
  clicks, not who reads the page from a link or a post. It complements the counter.
- **A self-hosted counter (Plausible, Umami, GoatCounter).** Rejected for now: a permanent service
  to run and patch for one static page; revisit if the Vercel plan or terms stop fitting.
- **Cloudflare Web Analytics.** Rejected: needs a third-party beacon origin or moving DNS and the
  proxy to Cloudflare.
- **`@vercel/analytics` `inject()`.** Same effect as the tag, with the costs in point 4.

## Consequences

- The Hobby plan includes 50,000 events a month and a one-month reporting window (Vercel pricing
  documentation, checked 2026-12-20). Past the allowance, collection continues for three days and
  then pauses for seven; there is no overage charge on Hobby. A pause loses counts, not the site.
- The site depends on one more provider for hosting. The build is the same static output, so moving
  back to GitHub Pages (or another static host) is a DNS change plus removing the one script tag;
  the page then asks a host that lacks the path and gets a plain 404.
- Visitors who block trackers are not counted, and the numbers are page views, not people.
- The counter script is the host's code, not ours: it is outside the sealed data and the
  reproducible results, and is not covered by `make_provenance.py`.
- Vercel is a processor of the beacon. The privacy statement names it; no personal data is stored
  by the project.
- The hardening headers a CDN could add (for example `X-Content-Type-Options`) are not part of this
  decision; the CSP lives in the page's `<meta>` and is unchanged.
