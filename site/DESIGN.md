---
name: Show Me the Primes
description: A lesson on a workbench about the cost of breaking RSA; one block is one GPU-year, and every figure opens to show its source.
colors:
  ground: "#f6f1e7"
  dot: "#e4dccb"
  card: "#fffdf8"
  paper: "#ffffff"
  ink: "#1d1b24"
  ink-2: "#4f4a5c"
  ink-3: "#6b6677"
  rule: "#d8cdb8"
  prime: "#2f6bff"
  prime-deep: "#2356e8"
  prime-soft: "#dfe8ff"
  coral: "#ff7a59"
  coral-soft: "#ffd9cc"
  amber: "#ffb23f"
  amber-soft: "#ffe7bf"
  mint: "#bfe9d6"
  rose: "#ffb8c9"
  bench: "#f1e6cf"
typography:
  display:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 4.2vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-.02em"
  headline:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(1.875rem, 3.2vw, 2.75rem)"
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: "-.02em"
  step-title:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 2.1vw, 1.75rem)"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-.012em"
  card-title:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(1.25rem, 1.8vw, 1.5rem)"
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: "-.02em"
  brand:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-.01em"
  statement:
    fontFamily: "Nunito Variable, Nunito, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.6vw, 1.3125rem)"
    fontWeight: 700
    lineHeight: 1.45
  body:
    fontFamily: "Nunito Variable, Nunito, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 500
    lineHeight: 1.6
  body-step:
    fontFamily: "Nunito Variable, Nunito, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.55
  small:
    fontFamily: "Nunito Variable, Nunito, system-ui, sans-serif"
    fontSize: ".9375rem"
    fontWeight: 500
    lineHeight: 1.45
    fontFeature: "tnum, lnum"
  ui:
    fontFamily: "Nunito Variable, Nunito, system-ui, sans-serif"
    fontSize: ".875rem"
    fontWeight: 800
    lineHeight: 1.3
  ui-sm:
    fontFamily: "Nunito Variable, Nunito, system-ui, sans-serif"
    fontSize: ".8125rem"
    fontWeight: 700
    lineHeight: 1.3
  label:
    fontFamily: "Nunito Variable, Nunito, system-ui, sans-serif"
    fontSize: ".75rem"
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: ".02em"
  label-xs:
    fontFamily: "Nunito Variable, Nunito, system-ui, sans-serif"
    fontSize: ".6875rem"
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: ".02em"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: ".78rem"
    fontWeight: 400
    lineHeight: 1.5
  mono-sm:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: ".72rem"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  nib: "3px"
  key: "6px"
  tab: "8px"
  chip: "12px"
  option: "14px"
  button: "16px"
  box: "18px"
  card: "22px"
  pill: "999px"
  mark: "50%"
spacing:
  sheet-inline: "clamp(1rem, 2.4vw, 1.75rem)"
  sheet-max: "92rem"
  panel: "1.375rem"
  lesson-gap: "1.375rem"
  clause-gap: "2.5rem"
  dot-grid: "22px"
  measure: "66ch"
components:
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  pill:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.pill}"
    padding: ".375rem .875rem"
  nav-link:
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.pill}"
    padding: ".3125rem .875rem"
  nav-link-current:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
  button-continue:
    backgroundColor: "{colors.prime-deep}"
    textColor: "{colors.paper}"
    rounded: "{rounded.button}"
    padding: ".625rem 1.125rem"
    height: "3.5rem"
  button-continue-blocked:
    backgroundColor: "{colors.prime-soft}"
    textColor: "{colors.ink}"
  button-back:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    width: "3.5rem"
  option:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.option}"
    padding: ".75rem .875rem"
  option-hover:
    backgroundColor: "{colors.amber-soft}"
  option-pressed:
    backgroundColor: "{colors.prime-soft}"
  option-key:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.tab}"
    size: "1.625rem"
  track-dot:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.mark}"
    size: "1.5rem"
  track-dot-now:
    backgroundColor: "{colors.amber}"
    size: "2rem"
  track-dot-done:
    backgroundColor: "{colors.mint}"
  chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.chip}"
    padding: ".3125rem .75rem"
  chip-hot:
    backgroundColor: "{colors.mint}"
  pin:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.ui-sm}"
    rounded: "{rounded.tab}"
    padding: ".125rem .5rem"
  pin-ask:
    backgroundColor: "{colors.amber}"
  verdict-ok:
    backgroundColor: "{colors.mint}"
    rounded: "{rounded.option}"
    padding: ".625rem .875rem"
  verdict-miss:
    backgroundColor: "{colors.amber-soft}"
    rounded: "{rounded.option}"
  statement-box:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.statement}"
    rounded: "{rounded.box}"
    padding: "1rem 1.375rem 1.125rem"
    width: "50rem"
  slip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.chip}"
    padding: ".625rem .875rem"
    width: "34rem"
  act:
    backgroundColor: "{colors.prime-deep}"
    textColor: "{colors.paper}"
    rounded: "{rounded.option}"
    padding: ".625rem 1.25rem"
    height: "2.75rem"
  act-hover:
    backgroundColor: "{colors.ink}"
  act-small:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: ".375rem .875rem"
    height: "2.25rem"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.chip}"
    padding: ".5rem .75rem"
  table-row-selected:
    backgroundColor: "{colors.prime-soft}"
---

# Design System: Show Me the Primes

## Overview

**Creative North Star: "The Lesson on the Workbench"**

The page is a lesson laid out on a workbench. A cream ground printed with a fine dot grid (22px pitch) carries white cards drawn with a 2px ink outline and a solid ink drop under them, the way a toy or a printed worksheet has an edge and a weight. Scene 1 is taught in seven steps: a step panel on the left explains, asks the reader to predict and reveals the answer; an isometric bench on the right stacks one block per GPU-year until the scale itself becomes the argument. The grammar was borrowed deliberately from a playful explainer and stays neobrutalist-lite: outlines and solid drops, never blended fills, glass or glows; the only gradient in the world is the hard-stop dot pattern of the ground.

Colour is state, not decoration. Blue means a measured record, coral a projection (pale coral for the high end of a stated range), amber means "your turn", mint means right or current, rose is the human figure that stands on the bench for scale. Everything else is ink on cream. The figures stay scientific under the toy surface: every number is bound to the frozen data and opens a traceability slip, and nothing is enlarged to make it visible; a thing smaller than a pixel is marked with a ring and said in words.

**Key Characteristics:**
- Cream dotted ground, white cards, 2px ink outlines, solid ink drops (no blur).
- Rounded, friendly geometry: pill navigation, 22px cards, 14 to 16px buttons and options.
- Bricolage Grotesque at weight 800 for headings, Nunito for everything read, JetBrains Mono for paths and digits.
- Colour carries state through one fixed mapping, the same on the bench, the chips, the marks and the ruler.
- Every number is a dotted-underlined button that opens its source in place.

## Colors

A warm paper-and-ink base with five saturated state colours, each with one job.

### Primary
- **Record Blue** (`--prime`): measured records. Bench blocks of a reported record, filled table marks, ruler points, the blue square of the brand mark.
- **Deep Record Blue** (`--prime-deep`): the same blue where it must carry text or a line: the Continue and verifier buttons (white text), links, the focus ring, a pressed option's key, an open traceability button's underline.
- **Soft Record Blue** (`--prime-soft`): quiet blue fills: the selected key's table row, a pressed option, hover under a bound number, a blocked Continue button.

### Secondary
- **Projection Coral** (`--coral`): projections. Bench blocks up to the low end of a projected range, the range bracket on the ruler.
- **Pale Coral** (`--coral-soft`): the rest of a projected range: pale bench blocks up to the high end, the band under a ruler bracket, the open projection mark.

### Tertiary
- **Your-Turn Amber** (`--amber`): the reader's turn. The current track dot, the "?" pin where the next pile will stand, the amber block of the brand mark.
- **Amber Wash** (`--amber-soft`): hover on options, small buttons, track dots and the technical layer summary; a missed guess; text selection.
- **Right Mint** (`--mint`): right or current. The hot chip (the GPU-years of the step), done track dots, a right guess, the "Statement of result" label.
- **Figure Rose** (`--rose`): the scale figure on the bench.

### Neutral
- **Workbench Cream** (`--ground`): page ground, sticky head and navigation.
- **Grid Dot** (`--dot`): the 1.3px dots of the ground pattern only.
- **Card White** (`--card`): cards, pills, the stage caption strip.
- **Paper White** (`--paper`): surfaces that sit on a card: options, chips, pins, slips, fields, the back button, white text on blue.
- **Bench Tan** (`--bench`): the bench slab in the three.js stage.
- **Ink** (`--ink`): text, every outline and drop, block outlines in the shader, the RSA-2048 square.
- **Secondary Ink** (`--ink-2`): step prose, chip keys, legends, hints, table heads (about 7.6:1 on the ground).
- **Small-Print Ink** (`--ink-3`): step count, table small print, source ids, keyboard legend, dotted underline of bound numbers (about 4.9:1 on the ground).
- **Soft Rule** (`--rule`): 1.5px row rules inside tables.

### Named Rules
**The One Mapping Rule.** Blue is measured, coral is projected, pale coral is the high end of a range, amber is the reader's turn, mint is right or current, rose is the figure. The bench, the chips, the table marks and the ruler all speak the same mapping; a new surface reuses it, never re-assigns it.

**The Shape-and-Words Rule.** A failed claim or a missed guess is said by shape and words, never by an alarm colour: a missed guess is an amber wash with "Not quite.", a claim that does not hold is an open ink square.

## Typography

**Display Font:** Bricolage Grotesque Variable (system-ui fallback), weight 800
**Body Font:** Nunito Variable (system-ui fallback), weights 500 to 800
**Mono Font:** JetBrains Mono, weights 400 and 600 (ui-monospace fallback)

**Character:** a chunky, characterful grotesque for headings over a round, warm text face; together they read as a friendly lesson, while the mono keeps paths and digit strings exact. All three are self-hosted through `@fontsource` imports in `src/main.ts`.

### Hierarchy
- **Display** (Bricolage 800): the `h1` of clause 1, `text-wrap: balance`.
- **Headline** (Bricolage 800): the `h2` of every other clause.
- **Step title** (Bricolage 800): the heading of each lesson step; receives focus on step change.
- **Card title** (Bricolage 800): the heading of the values table card.
- **Brand** (Bricolage 800): the name in the running head.
- **Statement** (Nunito 700): the one citable sentence in the Statement of Result.
- **Body** (Nunito 500): prose, held to a 66ch measure.
- **Body step** (Nunito 500, in Secondary Ink): step prose; options use the same size at 800.
- **Small** (Nunito, tabular and lining figures): table cells, verdict boxes, stage caption, technical layer.
- **UI** (Nunito 800): pills, navigation links, selectors; chips at 700.
- **UI small** (Nunito 700 to 800): pins, hints, slips, legends, keyboard legend.
- **Label** (Nunito 800, .02em): field labels and table heads; Label xs for restacked cell names below 48rem.
- **Mono** (JetBrains Mono 400): source paths and footer; Mono small for source ids, ladder digits and `kbd`. The verifier fields set mono at the UI size; the seal hash is mono 600 at the label size.
- The clause number (`§1`) is a pill set at .34em of its heading, so it scales with it rather than taking a ramp step.

### Named Rules
**The Field-Label Rule.** A label names a field, a table column or a slip row. It is never a decorative tag placed above a heading.

**The Tabular Rule.** Every bound number, chip value, step count and table uses tabular figures.

## Layout

One sheet, centred, max `{spacing.sheet-max}`, inline padding `{spacing.sheet-inline}` on the dotted ground.

- **Running head:** a wrapping flex row: brand on the left (`margin-right: auto`), then the data-date pill, the key-size pill with its select, the seal pill. A 2px ink rule closes it.
- **Clause navigation:** sticky (`z-index: 4`), full bleed, cream, pill links `§n Name`, a 2px ink rule below; clauses carry `scroll-margin-top: 3.5rem`.
- **Clauses:** 2.5rem top padding; consecutive clauses separated by a 2px ink rule and 2.5rem.
- **Scene 1 heading row:** the `h1` on the left and the step track (seven dots joined by 2px ink segments) on the right; below 48rem the track drops under the heading.
- **The lesson:** a two-column grid, step panel `minmax(20rem, 25rem)` and stage `1fr`, gap `{spacing.lesson-gap}`, height `clamp(36rem, 100svh - 13rem, 54rem)`. The panel scrolls inside itself; its nav row is pushed to the bottom. Below 60rem the grid becomes one column of natural height, the panel stops scrolling, and the stage drawing gets its own height (`min(26rem, 95vw)`) so wrapped chips never squeeze it.
- **The stage:** chips row on top, the canvas filling the middle, the caption strip at the bottom behind a 2px ink rule.
- **Under the lesson:** keyboard legend, Statement of Result, values table card, technical layer.
- **From 60rem:** the verifier and the deadlines each split into two columns.
- **Below 48rem:** every table restacks each row as a small grid with named areas (values, register, ladder); the `thead` is visually hidden and each cell prints its column name from `data-label`.
- **Below 30rem:** a deadline's date moves above its quote.

## Elevation & Depth

Depth is a solid ink drop straight down, no blur, no spread: the world is neobrutalist-lite on purpose, and the drop is its chosen depth system. Pressing something pushes it down onto its drop. There are no ambient shadows, no glows and no tonal elevation. In the three.js stage depth is the isometric projection and flat face shading (top 1.0, right .82, left .66), with no lights and no cast shadows.

### Shadow Vocabulary
- **Card drop** (`--drop`: `0 5px 0` ink): cards (step panel, stage, values table).
- **Small drop** (`--drop-s`: `0 3px 0` ink): pills, current nav link, chips, options, back button, slips, the ask pin, the current track dot, the Statement box, the verifier result and buttons.
- **Pressed** (`translateY(3px)` and `0 0 0` or `0 1px 0` ink): a pressed option, an active Continue or back button; the verifier button moves 2px.

### Named Rules
**The Straight-Drop Rule.** A drop is ink, vertical and unblurred. It sits under outlined elements that can be touched or that hold a lesson; text and rules never get one.

**The Push-Down Rule.** Pressing moves the element onto its drop instead of changing its colour alone.

## Shapes

Rounded, toy-like forms, every one outlined in 2px ink (1.5px for the key select and table row rules, 2.5px for the far-frame ring). Radii grow with the size of the object: a 3px nib on a bound number's hover wash, 6px on keys and the focus ring, 8px on pins and option keys, 12px on chips, slips and fields, 14px on options and verdict boxes, 16px on buttons and the technical layer, 18px on the Statement and result boxes, 22px on cards, and full pills for navigation, the Statement label and head controls. Circles (`50%`) are marks: track dots, table marks, the ring.

On the bench, a block is a box with an ink outline drawn in the fragment shader from the face uv, about 1.5 CSS px wide and never more than .055 of the face, so a thousand blocks are one draw call and a tiny far block keeps its colour. A cut block keeps its left edge. RSA-2048 is not blocks: it is the outline of the square a single layer of its blocks would cover, in ink, solid for the low end of the range and dashed for the high end, 1.75 CSS px wide at every pixel ratio.

## Components

### Running head and seal
Brand mark (two outlined rounded squares, blue record and amber block) and name; then three pills: "Data as of" with the bound date, "Key size" with a pill select (1.5px ink, paper), and "Sealed" with the chain hash in mono. The seal's slip drops under the head, right-aligned, `min(28rem, 100% - 2rem)` wide.

### Clause navigation
Pill links with a transparent 2px border; hover shows the ink outline; the clause in view (`aria-current="location"`) is a card-white pill with the outline and small drop.

### Cards
- **Corner Style:** 22px.
- **Background:** Card White.
- **Shadow Strategy:** card drop.
- **Border:** 2px ink.
- **Internal Padding:** 1.375rem (panel), 1.25rem 1.375rem .5rem (table card).

### Step track
Seven 1.5rem circles joined by 1.125rem ink segments. Done dots are mint, the current dot grows to 2rem, turns amber, shows its number and takes the small drop (size eases .25s `cubic-bezier(.16, 1, .3, 1)`); hover washes amber. Each dot is a button labelled "Step n of 7: kind", the current one `aria-current="step"`.

### Step panel
Top bar with the count (`n / 7`, Small-Print Ink, tabular), the step title, step prose, then the Predict options when the step asks, then the nav row at the bottom and a polite hint line. Title and prose sit in a polite live region. Arrow keys step, keys 1 to 3 pick a guess. The shipped panel also carries a coloured step-kind pill directly above the step title; it is a known defect (an eyebrow over a heading), not a pattern: the step kind is already said by the track dot label and the title.

### Buttons
- **Continue:** Deep Record Blue, white text, 16px, min height 3.5rem, a "Continue" line with an arrow and a "Next: ..." sub-line; its drop is a literal `0 4px 0` ink, off the two drop tokens (drift, not a third step). While a guess is missing it is `aria-disabled`, Soft Record Blue with ink text, and the hint asks for a guess.
- **Back:** 3.5rem square, paper, small drop, arrow only (`aria-label`); disabled at step 1 (opacity .4, no drop).
- **Verifier (`act`):** Deep Record Blue, white, 14px, small drop, hover to ink; `act.small` is paper with ink text and an amber wash on hover. Disabled while checking (opacity .6, progress cursor).

### Predict options
Full-width paper rows, 14px, small drop, a numbered 1.625rem key in an 8px outlined square, label at 800. Hover is an amber wash; the chosen one (`aria-pressed="true"`) turns Soft Record Blue, its key Deep Record Blue with white digit, and it sits pressed onto its drop. The revealed answer opens with a verdict box: mint "Right.", amber wash "Not quite.", or paper for a skipped guess.

### Chips
- **Style:** paper, 2px ink, 12px, small drop, key in Secondary Ink then the value at 800 tabular.
- **State:** the hot chip (GPU-years of the step) is mint with ink key. Chips hold bound numbers; a chip's slip opens under it.

### Stage (three.js bench)
- **Drawing:** orthographic isometric camera, instanced blocks (one per GPU-year) on a Bench Tan slab, the rose figure in front of the first pile, transparent canvas over the card. No render loop: a frame is drawn on a step, a resize or during a tween.
- **Motion:** each step zooms on a log scale, `650ms + 260ms per decade`, clamped 700 to 2400ms, ease-out quartic with no overshoot; new blocks land row by row while the camera steps back. Under reduced motion it jumps.
- **Pins:** a pile's name sits in an 8px paper pin leaning up and right from its back vertex; overlapping pins hide (newest kept). The "?" pin is amber with a small drop and stands where the next pile will go. Pins and the ring are placed through an adopted `CSSStyleSheet` whose rules the scene replaces each frame, because the CSP forbids `style` attributes.
- **Far frame:** when the bench is narrower than one device pixel it is not drawn; a 2.25rem ink ring (2.5px) marks it, settling in from 7rem (.5s) when motion is allowed, and the canvas carries `data-mark`.
- **Caption and fallback:** the caption strip says in words what the bench shows; the canvas is `aria-hidden`. three.js loads in its own chunk 400px before the stage is visible. Without WebGL2, on load failure or on a lost context the stage stays in text mode: chips and caption only.

### Statement of Result
A card-white box, 18px, small drop, max 50rem, a mint "Statement of result" label pill, then the citable sentence in the Statement style.

### Traceability button and slip
Every bound number is a `button.trace` that inherits its font, with a 2px dotted Small-Print Ink underline; hover washes Soft Record Blue with a Deep Record Blue underline; open (`aria-expanded="true"`) keeps the wash with a solid underline. Activating it opens a `role="note"` slip in place: paper, 12px, small drop, rows Source, Stored value, Derived from, Fact. Escape closes it and returns focus. It is never a hover tooltip.

### Values table
`table.cert` in a focusable scroll region. Heads are labels over a 2px ink rule; rows have 1.5px Soft Rule lines; the selected key's row is Soft Record Blue with 2px ink rules above and below, never a side stripe. Marks: a 12px circle outlined in ink, filled Record Blue for measured, dashed and Pale Coral for projected. The log ruler (200x24 SVG, decades 10^0 to 10^13) puts a blue point for a record and a coral bracket over a pale band, at the real width of the range; the bracket draws in once (.6s `cubic-bezier(.3, .7, .2, 1)`, .15s delay).

### Technical layer
A card-white `details`, 16px, 2px ink, no drop; summary at 800 with a 12px ink chevron that turns 90 degrees (.18s ease-out); hover washes amber.

### Scenes 2 to 5 (no aliases)
Scenes 2 to 5 are in Brazilian Portuguese like scene 1 and use the real tokens only (`--prime`, `--rule`, `--text`); the old aliases `--stamp`, `--hair`, `--serif` and `--sans` are gone. They are not lessons: they keep their plain layout and reuse the existing parts (card, pill, chip, slip, act, field). Their row rules are 1.5px Soft Rule, like the values table, and the scene 4 quote takes the 12px chip radius. Text that comes from the sealed data stays in English and is marked `lang="en"`: the claim, who claimed it, the verdict basis and the outcome (its "Desfecho:" prefix sits outside the English span), the ladder note, the verbatim deadline quotes and, when it is a phrase rather than a date, a deadline's stored value.

- **Verifier (§2):** mono fields on paper (12px, 2px ink), a result box (18px, small drop, polite live) with states Empty, Checking ("Verificando"), Holds (filled blue disc), Does not hold and Not checked (open ink square), Nothing to check; the stamp lands once (.22s `cubic-bezier(.16, 1, .3, 1)`, from scale 1.35). The Python-port libraries keep their English labels (locked by shared test vectors); the scene says them in Portuguese through a label map and shows an unmapped label as it came.
- **Register (§3):** the data verdict keys stay in English (the marks and the counts are indexed by them) and a map in `scenes/panics.ts` gives the name shown: verificado, real, mas não é fatoração, crível, não verificado, só assintótico, boato. The marks are by shape in blue: filled circle verified, filled square real not factoring, open circle credible unverified, open triangle asymptotic only, dashed diamond rumor. An unknown verdict still throws.
- **Deadlines (§4):** a list whose date moves above its quote below 30rem. Under each English quote sits one short "Em resumo:" line in Portuguese that restates only what the quote says and carries no digit; the issuer label stays as published. The advice is in three groups: Todos, Desenvolvedores e administradores, Jornalistas.
- **Ladder (§5):** the shared table restack; "Degrau" is a rung, "escada de desafios" the ladder.

## Do's and Don'ts

### Do:
- **Do** bind every data number through `cite()` (which writes the `data` element and its traceability button); no figure is typed into prose, a chip, a pin label or a caption.
- **Do** place anything that follows the drawing through SVG attributes or the adopted stylesheet; the CSP (`style-src 'self'`) forbids `style` attributes, and three.js gets our canvas with `setSize(w, h, false)` so it writes none.
- **Do** keep the colour mapping fixed: blue measured, coral projected, pale coral the high end, amber your turn, mint right or current, rose the figure.
- **Do** outline in 2px ink and use the straight drops (`0 5px 0`, `0 3px 0`); pressing moves onto the drop.
- **Do** draw a thing at its true size; when it falls under a device pixel, hide it, ring it and say so in words.
- **Do** give every scene a text version, keyboard access and a reduced-motion path; motion runs only inside `prefers-reduced-motion: no-preference`.
- **Do** keep the 3px Deep Record Blue focus ring at a 3px offset (4px on table regions), the skip link, and live regions for step text and hints.
- **Do** hide marks and the canvas from assistive tech and say their meaning in text.

### Don't:
- **Don't** blur, spread or colour a drop, or add glows, blended gradient fills or glass (the hard-stop dot grid of the ground is the one gradient).
- **Don't** use colour alone, or an alarm colour, to say a guess missed or a claim failed.
- **Don't** enlarge a sub-pixel object to make it visible.
- **Don't** give an attack and a rumor the same mark.
- **Don't** use hover-only tooltips for provenance.
- **Don't** let a table scroll sideways below 48rem; restack it.
- **Don't** put a label above a heading as a category tag.
- **Don't** convert CPU core-years onto the GPU-years axis.
