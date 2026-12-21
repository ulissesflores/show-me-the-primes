# Product

## Platform

web

## Stack

Vite + TypeScript (strict) + three.js, static site, no backend. Five languages, one static page each:
Brazilian Portuguese (the default, at `/`), English (`/en/`), Spanish (`/es/`), Italian (`/it/`) and
Hebrew (`/he/`, right to left). See ADR-0007.

## Users

Three audiences, each served at its own depth:

- **Curious layperson** who read a headline such as "RSA broken" and got scared. Needs plain
  language and magnitudes made physical.
- **Developer or security engineer** who wants the cost model, the uncertainty bands, the
  formulas and the sources.
- **Journalist** who must judge the next claim quickly and needs citable, dated sentences and a
  way to check a claimed factorization.

Every scene therefore has layers: a plain layer first, a technical layer and a citable layer one
step away. No audience is served by hiding another's layer.

## Product Purpose

Show the real order of magnitude of breaking RSA and elliptic-curve cryptography in 2026, with
measured and sourced numbers, so that fear follows evidence. Success: a visitor can say what has
actually been broken (RSA-896 and below), what it cost, how far RSA-2048 and secp256k1 are, which
public claims were real, and what to do (post-quantum migration on the published deadlines).

## Positioning

Every number on the site is the number of a frozen, sealed, reproducible repository
(`output/results.json`, `data/sources.lock.json`, hash chain), and the page proves it: each
rendered number carries its source path and is re-checked by tests. Claims are judged with a
fixed taxonomy (verified / real, not factoring / credible, unverified / asymptotic only / rumor),
and "two primes posted?" is asked only of factoring claims.

## Operating Context

Read on phones and laptops after a news item. The verifier is used by people who paste a number
and a claimed factor. The site is linked from the repository, the paper (Codex Hash Research) and
social posts. It is published only after a privacy review.

## Capabilities and Constraints

- Scenes in the MVP: (1) scale ladder from records to RSA-2048 and secp256k1; (2) verifier in a
  Web Worker; (5) timeline of panics with verdicts; (7) what IS at risk / what to do; (6) static
  challenge ladder verified locally. The RSA explainer shipped on 2026-12-07 (below).
- Since 2026-12-07 the page is one story, no cards and no numbered sections: an opening "Calma" (id
  `calma`, the page h1) that says in plain words only what the December public statements say, each with
  its source; then "Como o RSA funciona", scale, panics, what to do; appendix: verify and challenges.
- Since 2026-12-10 the story has a beginning, a middle and an end, with the details set apart. Beginning: "Calma". Middle ("como sabemos"): how RSA works,
  how far the records are, which panics were real. End: what to do. Appendix ("Para conferir"): the full claims
  register with the sources' English text, the verifier, the challenges. The main thread shows panics by verdict
  group (meaning in Portuguese, bound count, one mark per claim that opens it in place); the register entries are
  only in the appendix. The navigation shows the story as a track and the appendix apart.
- Since 2026-12-08 the page is one dark world (no light surfaces), and "Quão longe" is read by scrolling with a
  fixed stage, like "Como funciona": beats on one side, the bench fixed on the other, the beat in the middle of
  the screen drives it; a guess never blocks the scroll.
- Chapter "Como o RSA funciona" (id `rsa`, added 2026-12-07): a
  simulation of textbook RSA with toy primes 17 to 61 (key, lock, unlock, attack by trial division).
  Its numbers are computed live in the page, say so on screen, and never enter the sealed data or the
  bound-number layer. No padding, no real key sizes, no link to the December statements.
- Every scene has a text version, keyboard access and a reduced-motion path; WCAG 2.2 AA,
  Lighthouse accessibility >= 95, axe 0 violations.
- Strict CSP (every source `'self'`), no external resources, no HTML injection sinks. No third-party analytics;
  first-party cookieless Vercel Web Analytics only (owner decision 2026-12-20): the host serves the counter from
  this same origin (`/_vercel/insights/*`), it sets no cookie, and the footer of each of the five pages says so.
- Languages: every sentence lives in a typed dictionary per language (`src/i18n/`), pt-BR being the source;
  the numbers, their sources and the order of the story are identical in all five pages (tests compare
  them). Each page is static HTML with its own `lang`/`dir`, title, description, canonical address,
  hreflang alternates, share card and structured data, built from one list of languages together with
  `sitemap.xml` and `robots.txt` (`build/pages.ts`). The language switch is plain links, one per language,
  each named in its own language.
- Numbers only through the bound-number layer (ADR-0006). No number typed by hand.
- A real attack is never shown next to a rumor with the same visual "NO".

## Brand Commitments

Name: Show Me the Primes. Feel of the whole site: beautiful, modern, educational and scientific.
Visual reference: pequalnp.com (dot clusters where area = quantity and color = state), the source
of the scale idea (one dot = one GPU-year) and of the claims map. Author: Carlos Ulisses Flores
(Codex Hash Research).

## Evidence on Hand

`output/results.json` (scale anchors and projections, crossover, quantum gap, claims register),
`data/sources.lock.json` (every sourced fact, archived or recorded as unarchivable with the reason), `data/challenge-ladder.json`,
`data/test-vectors.json`, measured runs in `data/n2/`, `docs/findings.md`. No testimonials, no
users, no press: none may be invented.

## Product Principles

1. Evidence before adjectives: a number is shown with its unit, its band and its source.
2. Calm, not dismissive: what is really at risk (RSA-1024 and below, harvest-now-decrypt-later)
   is stated as plainly as what is not.
3. Verify, do not trust: the visitor can check a factorization and the provenance of every number.
4. One layer per audience, never one page per audience.

## Accessibility & Inclusion

WCAG 2.2 AA; full keyboard navigation; text version of every 3D scene; `prefers-reduced-motion`
honored; works without WebGL.
