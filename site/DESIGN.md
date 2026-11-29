---
name: Show Me the Primes
description: A certificate of calibration for the cost of breaking RSA; every figure issued with its value, range, traceability and seal.
colors:
  ground: "#f3f5f0"
  ink: "#14213d"
  ink-2: "#3b4760"
  hair: "#9aa7b5"
  stamp: "#2e4fa3"
  guil: "#dce5dc"
  key-tint: "#e6ebf5"
  selection: "#cdd5e0"
  field-ground: "#fbfcf9"
  stamp-band: "rgba(46, 79, 163, .14)"
typography:
  display:
    fontFamily: "Source Serif 4 Variable, Source Serif 4, Georgia, serif"
    fontSize: "clamp(2.5rem, 4.6vw, 4rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-.015em"
  headline:
    fontFamily: "Source Serif 4 Variable, Source Serif 4, Georgia, serif"
    fontSize: "clamp(2rem, 3.6vw, 3.25rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-.015em"
  statement:
    fontFamily: "Source Serif 4 Variable, Source Serif 4, Georgia, serif"
    fontSize: "clamp(1.125rem, 1.6vw, 1.25rem)"
    fontWeight: 600
    lineHeight: 1.45
  body:
    fontFamily: "Source Serif 4 Variable, Source Serif 4, Georgia, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  table:
    fontFamily: "Source Serif 4 Variable, Source Serif 4, Georgia, serif"
    fontSize: ".9375rem"
    lineHeight: 1.3
    fontFeature: "tnum, lnum"
  label:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: ".72rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: ".12em"
    fontFeature: "all-small-caps"
  ui:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: ".8125rem"
    fontWeight: 500
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: ".78rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: "0"
  mark: "50%"
spacing:
  sheet-inline: "clamp(1rem, 3vw, 2.75rem)"
  cell: ".875rem .75rem .875rem 0"
  clause-gap: "2.5rem"
  measure: "66ch"
components:
  button-act:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.none}"
    padding: ".625rem 1.25rem"
    height: "2.75rem"
  button-act-hover:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
  button-act-small:
    textColor: "{colors.ink}"
    padding: ".375rem .75rem"
    height: "2.25rem"
  statement-box:
    textColor: "{colors.ink}"
    padding: "4px"
    width: "44rem"
  slip:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    padding: ".5rem .75rem"
    width: "34rem"
  field:
    backgroundColor: "{colors.field-ground}"
    textColor: "{colors.ink}"
    typography: "{typography.mono}"
    padding: ".5rem .625rem"
  seal:
    textColor: "{colors.stamp}"
    size: "120px"
  table-row-selected:
    backgroundColor: "{colors.key-tint}"
---

# Design System: Show Me the Primes

## Overview

**Creative North Star: "The Certificate of Calibration"**

The page is issued the way a national metrology institute issues a calibration certificate: a running head with the issue date, a seal carrying the identity of the frozen data, numbered clauses, one Statement of Result per clause, and ruled tables of measured values. Each figure is a calibration result with its value, its stated range and its traceability, and opening any figure shows where it came from.

The page is light, dense and printed rather than lit. Security-paper ground, navy ink and grey hairlines carry everything. A fine guilloche pattern lives only in the frame. One stamp-pad blue marks state, never decoration. The system turns away from the dark "hacker" explainer and from the data-journalism page where a number floats without a source.

**Key Characteristics:**
- Reading serif for prose and display; small-caps sans for field labels and table heads; mono for paths, digests and digit strings.
- Ruled certificate tables with tabular figures and a log ruler per row.
- States are printed marks of distinct shape, never colour alone.
- Every number is a button that opens its traceability slip.
- Square corners, no shadows, no red.

## Colors

A cool, low-chroma paper-and-ink palette with a single stamp accent.

### Primary
- **Stamp-Pad Blue** (#2e4fa3, `--stamp`): the seal ring and seal text, state marks (`.mk` measured and projected circles, ruler points and range brackets, the dot field, verdict marks in the register, the "holds" disc in the verifier, the current-clause dot in the navigation) and the focus ring. Nothing else.

### Neutral
- **Security-Paper Ground** (#f3f5f0, `--ground`): page, sheet, slips, the running head's boxes.
- **Navy Ink** (#14213d, `--ink`): text, links, table rules, the Statement of Result frames, the primary button fill, the "does not hold" square.
- **Slate Secondary Ink** (#3b4760, `--ink-2`): secondary text, notes, cell labels, clause numerals (about 8.5:1 on the ground).
- **Hairline Grey** (#9aa7b5, `--hair`): sheet border, row rules, dotted underline of bound numbers, link underline at rest.
- **Guilloche Green-Grey** (#dce5dc, `--guil`): the guilloche rings of the frame only (`.guil` on the page margin and running head).
- **Literals, not custom properties:** selected-key row tint (#e6ebf5), text selection (#cdd5e0), verifier field ground (#fbfcf9), range band under a bracket (`rgba(46, 79, 163, .14)`, the stamp at 14%).

### Named Rules
**The Stamp Rule.** `--stamp` is reserved for the seal, state marks and focus. Links, slips, hovers, headings and buttons stay in ink.

**The No-Red Rule.** No red anywhere: a failed claim is said by shape and words, not by alarm colour.

## Typography

**Display and Body Font:** Source Serif 4 Variable (optical sizing on; Georgia fallback)
**Label Font:** Public Sans, weights 500 and 600 (system-ui fallback)
**Mono Font:** JetBrains Mono, weights 400 and 600 (ui-monospace fallback); 600 only for the chain hash in the seal

**Character:** a scholarly reading serif set like a printed document, with small-caps sans labels that read as the printed field names of a form. All fonts are self-hosted through `src/main.ts`.

### Hierarchy
- **Display** (600, `clamp(2.5rem, 4.6vw, 4rem)`, 1.05, -.015em): the `h1` of clause 1 only.
- **Headline** (600, `clamp(2rem, 3.6vw, 3.25rem)`, 1.08): `h2` of every other clause; `text-wrap: balance`.
- **Statement** (600, `clamp(1.125rem, 1.6vw, 1.25rem)`, 1.45): the sentence inside the Statement of Result.
- **Body** (400, 1.0625rem, 1.6): prose, held to a 66ch measure.
- **Table** (.9375rem, 1.3, tabular and lining figures): certificate cells; row headers at 600.
- **Label** (Public Sans 600, .72rem, .12em, all-small-caps): `.lab` field labels, table heads, slip row names; .66rem for restacked cell labels.
- **UI** (Public Sans 500, .8125rem): clause navigation, the running-head line (600, .03em), slips, hints, legends.
- **Mono** (JetBrains Mono 400, .78rem): source paths, ids, digests, the ladder digits (.72rem), the verifier fields (.875rem).

### Named Rules
**The Field-Label Rule.** Small-caps sans names a field, a table column or a slip row, as printed on a form. It is not a decorative tag placed above a heading.

**The Tabular Rule.** Every bound number and every certificate table uses tabular figures so values align in columns.

## Layout

One sheet, centred, max 90rem, with padding `clamp(1rem, 3vw, 2.75rem)` inside a guilloche page margin of `clamp(.5rem, 1.6vw, 1.4rem)`. Clauses stack in reading order, 2.25rem top padding, separated by a hairline and 2.5rem.

- **Running head:** a wrapping flex row (date line, key-size selector, seal). The seal keeps `margin-left: auto`, so it sits at the right edge at every width, including when it wraps.
- **Clause navigation:** sticky at the top (`z-index: 4`), full bleed, ground background; clauses carry `scroll-margin-top: 3rem`.
- **From 72rem:** clause 1 becomes two columns (reading column up to 34rem, table to the right, 3.5rem gap) and the clause numeral hangs in the left margin.
- **From 60rem:** the verifier and the deadlines each split into two columns.
- **Below 48rem (max-width 47.99rem):** every certificate table restacks each row as a small grid with named areas per table (values, register, ladder). The `thead` is visually hidden and each cell prints its column name from `data-label`. The selected row keeps its tint and double rule on the row.
- **Below 30rem:** a deadline's date moves above its quote.

## Elevation & Depth

Flat. There are no shadows. Depth is printed: the sheet is a double hairline (a 1px border plus a 1px outline inset by 5px), the Statement of Result is a double rule in ink, and the selected row is a 3px double rule above and below. Stacking exists only for the sticky navigation (4), the seal's slip (5) and the skip link (10).

## Shapes

Square corners everywhere (radius 0). The only circular forms are marks: the measured and projected circles (11px, 50%), the 7px current-clause dot, ruler points, dots, the plate's discs and outline circles, and the seal rings. The seal is three concentric stamp-blue circles in a 96-unit view box drawn at 120px, the same form as `public/favicon.svg`.

## Components

### Running head and seal
The date line sits in a hairline box (600, .8125rem). The key-size selector is labelled "Key size in every clause"; it highlights the matching row of the Table of Measured Values and loads the matching factored example into the verifier. The seal stacks ring and text in one grid cell. Its label and the chain hash (mono 600, .625rem, first 8 and last 4 hex characters) are in stamp blue. The seal's slip is absolutely placed under the head, right-aligned to the sheet padding, `min(28rem, 100% - padding)` wide.

### Clause
A `section` with `aria-labelledby`. Its heading is preceded by a numeral (the section sign and the reading-order number, Public Sans 600 in `--ink-2`). The numeral follows reading order 1 to 5, the same as the navigation. Then comes the **Statement of Result**: a double ink frame (outer 1px with 4px padding, inner 1px), max 44rem, with a "Statement of result" label and the one sentence to cite.

### Certificate table
`table.cert` inside a focusable scroll region (`role="region"`, `aria-label`, `tabindex="0"`) with a visually hidden caption. Heads use the label style over a 2px ink rule; rows have hairline rules. The selected key's row takes the #e6ebf5 tint and the 3px double ink rule, never a side stripe.

- **Log ruler:** a 200x24 SVG, decade ticks 10^0 to 10^13 GPU-years, longer every third decade. A measured value is a 3.5-radius stamp point. A projection is a band plus a bracket drawn at the real width of its stated range, even when that is under a pixel.
- **Range bracket motion:** it draws in once (`draw`, .6s, `cubic-bezier(.3, .7, .2, 1)`, .15s delay) using `pathLength="1"`.
- **CPU rows:** a CPU record shows the note "CPU core-years: not placed on the GPU ruler" in place of a ruler.

### Scale plate (three.js)
Below the table, the dot field of clause 1: one dot per GPU-year, each GPU-year row packed in a disc (a sunflower spiral, area proportional to the count), the discs standing side by side on one baseline. It draws with three.js on a transparent `canvas.plate` over the ground (16/7, 4/3 below 48rem, a 1px ink baseline under it), in stamp blue with no light, shadow or dark backdrop. Marks are the SVG field's marks: filled dot reported, open dot projected, dashed dot inside the stated range; a fractional total ends in a cut filled dot. A projection too large to draw (RSA-2048) is its outline only: a solid circle for the low end of the range, a dashed one for the high end, both 1.5 CSS px wide (three.js `Line2` + `LineMaterial`, so the rim reads at full stamp at every pixel ratio). The dot shader ends in three.js's output colour conversion, so a dot renders #2E4FA3, not its linear value.

- **Steps:** one square `button` per disc (`aria-pressed`, the selected one tinted #e6ebf5 with the 3px double ink rule, as a selected row). A step calls the key-size selector, so every clause follows; focus stays on the button.
- **Camera:** orthographic. Each step frames every disc up to the chosen one, never smaller than 20 world units tall, and hides the larger discs, so no disc is cut by the frame. The change of key zooms on a log scale; its duration grows with the decades crossed (500ms + 350ms per decade, 600 to 2200ms). Under `prefers-reduced-motion: reduce` it jumps.
- **Sub-pixel disc:** a disc narrower than one device pixel is not drawn at all (WebGL would draw a point at least one device pixel wide, which enlarges it), so the result is the same on every screen; a 7px ink ring marks where it is, and the legend says so in words. The canvas carries `data-mark="x,y"` (CSS px) while the ring shows.
- **Audit:** `scripts/audit.mjs` reads the canvas pixels: at RSA-260 the commonest non-ground colour must be the stamp (±3), and at RSA-2048 the 3x3 pixels at the ring centre must be bare ground (±3).
- **Legend:** a polite live region that describes the marks of the current step in words only; the bound numbers stay in the rows of the dot field, which remain as the text alternative. The canvas is `aria-hidden`.
- **Loading and fallback:** three.js (MIT) loads in its own chunk when the figure comes within 400px of the viewport. Without WebGL2, on a load error or on a lost GPU context, the figure stays in (or returns to) `data-mode="svg"`: the SVG rows of dots. The canvas is passed to three.js and sized with `setSize(w, h, false)`, so three.js writes no `style` attribute.

### Verdict marks
Shape, not colour, separates verdicts in the register of claims (16px, stamp blue): verified is a filled circle; real, not factoring is a filled square; credible, unverified is an open circle; asymptotic only is an open triangle; rumor is a dashed open diamond. An unknown verdict throws. The legend repeats each mark with its bound count.

### Traceability button and slip
Every bound number is a `button.trace` that inherits the font, with a dotted hairline underline (ink on hover, 1.5px solid ink when open), `aria-expanded` and `aria-controls`. Activating it opens a `role="note"` slip in place. A slip is a 1px ink box on the ground in the UI face, with rows Source, Stored value, Derived from, and Fact (id, capture date, source link). It mounts inside its table cell, at the end of its list item, or after its paragraph, so a sentence is never split. Escape pressed inside the slip closes it and returns focus to the button. It is never a hover tooltip.

### Verifier
Fields: mono textareas and a select on the field ground with a 1px ink border. The primary button (`.act`) is ink-filled and inverts on hover; `.act.small` is transparent ink and fills on hover. The result panel is a hairline box with `aria-live="polite"`. States:
- **Empty:** "Nothing checked yet" in `--ink-2`, no mark.
- **Checking:** one plain line; the button is disabled (opacity .6, progress cursor).
- **Holds:** a filled stamp-blue disc (20px) and "The claim holds".
- **Does not hold:** an open ink square and "The claim does not hold".
- **Not checked:** an open ink square and the worker's message (time limit or error).
- **Nothing to check:** no mark, an explanation, and a small button that switches to the largest factored key, keeping focus on the example select.

**Stamp motion:** the verdict stamp lands once (`land`, .22s, `cubic-bezier(.16, 1, .3, 1)`, from scale 1.35 and opacity 0, no overshoot).

### Ladder
A certificate table: rung, bits, the digits of N in mono, its sha256 shown as a bound digest, and a small "Load into the verifier" button. Loading fills N, clears p and moves focus to the N field.

### Technical layer
A `details` element between hairlines, with a 12px SVG chevron in ink that rotates 90 degrees (.18s ease-out) when open.

## Do's and Don'ts

### Do:
- **Do** bind every data number through `cite()` in `src/lib/trace.ts`, which writes a `data` element from `src/lib/num.ts` and a traceability button. Data figures are never typed into prose. Words for scale ("ten trillion") describe the ruler, not the data.
- **Do** place drawn geometry with SVG attributes, as the shipped code does (the one canvas, the scale plate, is drawn by three.js and sized as a drawing buffer, never through a `style` attribute). The CSP (`style-src 'self'` in `index.html`) forbids `style` attributes; CSSOM `style.setProperty` is the only other permitted route.
- **Do** keep CPU core-years off the GPU-years axis: list them as text and never convert them.
- **Do** keep the 2px stamp-blue focus ring at a 2px offset (4px on table regions), a skip link, keyboard reach for every slip, and `aria-current="location"` on the clause in view.
- **Do** write table roles out with `tableRoles()` in `src/lib/table.ts`, so restacked rows keep table, row, header and cell semantics and carry `data-label`.
- **Do** hide marks from assistive tech (`aria-hidden`) and say their meaning in text (visually hidden or adjacent).
- **Do** stop all motion under `prefers-reduced-motion: reduce`. Animations run only inside `no-preference`.

### Don't:
- **Don't** use `--stamp` for links, hovers, headings, buttons or slips.
- **Don't** use red, or colour alone, to say a claim failed.
- **Don't** give an attack and a rumor the same mark.
- **Don't** add shadows, rounded corners or a dark theme.
- **Don't** use hover-only tooltips for provenance.
- **Don't** let a certificate table scroll sideways below 48rem; restack it.
- **Don't** spread the guilloche beyond the page margin and running head.
- **Don't** invent identifiers (certificate or page numbers). The chain hash in the seal is the certificate's identity.
