---
name: Show Me the Primes
description: One dark page that reads as a lesson about the cost of breaking RSA; one block is one GPU-year, and every figure opens to show its source.
colors:
  ground: "#1d1b24"
  card: "#24212c"
  paper: "#2b2833"
  ink: "#f6f1e7"
  ink-2: "#cdc6d8"
  ink-3: "#aaa3b8"
  rule: "#4a4558"
  edge: "#76708a"
  on-fill: "#1d1b24"
  prime: "#bfe9d6"
  prime-deep: "#ffb23f"
  prime-soft: "#2c3a35"
  coral: "#ff7a59"
  coral-soft: "#6e3f34"
  amber: "#ffb23f"
  amber-soft: "#3b3122"
  mint: "#bfe9d6"
  rose: "#f6f1e7"
  bench: "#34303f"
typography:
  display:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 5.4vw, 4.75rem)"
    fontWeight: 800
    lineHeight: .98
    letterSpacing: "-.03em"
  headline:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 5.4vw, 4.75rem)"
    fontWeight: 800
    lineHeight: .98
    letterSpacing: "-.03em"
  beat-title:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 2.3vw, 2rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-.02em"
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
  beat-copy:
    fontFamily: "Nunito Variable, Nunito, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 500
    lineHeight: 1.65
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
  beat-min: "82svh"
  stage-top: "3.75rem"
  measure: "66ch"
components:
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
  beat:
    textColor: "{colors.ink-2}"
    typography: "{typography.beat-copy}"
  beat-on:
    textColor: "{colors.ink}"
  beat-no:
    textColor: "{colors.ink}"
    rounded: "{rounded.mark}"
    size: "2.25rem"
  beat-no-on:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.ground}"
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
  option-key-pressed:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.on-fill}"
  stage:
    textColor: "{colors.ink-2}"
    typography: "{typography.small}"
  chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.chip}"
    padding: ".3125rem .75rem"
  chip-hot:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.on-fill}"
  pin:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.ui-sm}"
    rounded: "{rounded.tab}"
    padding: ".125rem .5rem"
  pin-ask:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.on-fill}"
  zoom-button:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.chip}"
    size: "2.75rem"
  verdict-ok:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.on-fill}"
    rounded: "{rounded.option}"
    padding: ".625rem .875rem"
  verdict-miss:
    backgroundColor: "{colors.amber-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.option}"
  statement:
    textColor: "{colors.ink}"
    typography: "{typography.statement}"
    width: "48rem"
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
    textColor: "{colors.on-fill}"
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

**Creative North Star: "The Lesson in the Dark"**

The page is one dark world, top to bottom: ink ground (`#1d1b24`), cream text, no paper, no white card, no dotted ground and no light band between chapters. It started as the style of the "Como funciona" chapter (the old "machine" band) and since 2026-12-08 it is the style of the whole page. Chapters are split by a 2px rule in the control-border colour. Both lessons read the same way: beats scroll on the left, one stage stays fixed on the right (on top of the beats on a phone) and changes with the beat being read. "Como funciona" draws a 2D field of dots; "Quão longe" draws an isometric bench that stacks one block per GPU-year until the scale itself becomes the argument. There are no drops: depth is a border, a slightly lighter surface, or nothing.

Since 2026-12-10 the page is told as one story with a beginning, a middle and an end, and the details set apart. The beginning is the opening that calms. The middle ("Meio: como sabemos") is how RSA works, how far the public records are and which panics were real. The end ("Fim") is what to do, closed by "Fim da história". After a double rule come the details ("Detalhes à parte"): the full register, the verifier and the challenges. Each story chapter ends with the way on to the next one.

Colour is state, not decoration. Mint means measured (a reported record), coral a projection (a dark coral for the high end of a stated range), amber means "your turn" and every action (links, focus, the verifier button, the "?" of a guess, a pressed option), cream is the human figure that stands on the bench for scale. Everything else is cream text on ink. The figures stay scientific under the toy surface: every number is bound to the frozen data and opens a traceability slip, and nothing is enlarged to make it visible; a thing smaller than a pixel is marked with a ring and said in words.

**Key Characteristics:**
- One dark ground, `color-scheme: dark`; since 2026-12-07 no cards, since 2026-12-08 no light world. Chapters are split by a 2px rule (`--edge`).
- Rounded, friendly geometry: pill navigation, 12 to 14px options, chips and buttons, a round beat number.
- Bricolage Grotesque at weight 800 for headings, Nunito for everything read, JetBrains Mono for paths and digits.
- Colour carries state through one fixed mapping, the same on the bench, the chips, the marks and the ruler.
- Every number is a dotted-underlined button that opens its source in place.
- Both lessons are read by scrolling; a guess or a control never blocks the scroll.

## Colors

An ink ground with cream text and four state colours, each with one job. Contrast was calculated with the WCAG relative-luminance formula.

### Primary
- **Measured Mint** (`--prime`, same value as `--mint`, `#bfe9d6`): measured records. Bench blocks of a reported record, filled table marks, ruler points, the stamp and marks of a verified claim, the mint square of the brand mark.
- **Action Amber** (`--prime-deep`, same value as `--amber`, `#ffb23f`): the reader's action. Links, the focus ring, the Verificar button (dark text), the "?" pin where the next pile will stand, a pressed option's border and key, the active beat number, the amber block of the brand mark.
- **Selected Wash** (`--prime-soft`, `#2c3a35`): quiet fills: the selected key's table row, a pressed option, hover under a bound number.

### Secondary
- **Projection Coral** (`--coral`, `#ff7a59`): projections. Bench blocks up to the low end of a projected range, the range bracket on the ruler.
- **High-End Coral** (`--coral-soft`, `#6e3f34`): the rest of a projected range: dark coral bench blocks up to the high end, the band under a ruler bracket, the open projection mark.

### Tertiary
- **Amber Wash** (`--amber-soft`, `#3b3122`): hover on options, small buttons and the technical layer summary; a missed guess.
- **Right Mint** (`--mint`): right or current. The hot chip (the GPU-years of the beat), a right guess, the takeaway and answer beat tags, the closing rectangle of the RSA field.
- **Figure Cream** (`--rose`, `#f6f1e7`): the scale figure on the bench, cream like the dots of the RSA field.

### Neutral
- **Ink Ground** (`--ground`, `#1d1b24`): page ground, sticky head and navigation, the fixed stage on a phone.
- **Card** (`--card`, `#24212c`): raised surfaces: pills, the current nav link, option keys, zoom buttons, the card colour handed to the far-dot shader.
- **Paper** (`--paper`, `#2b2833`): fields, options, chips, pins, slips, the zoom strip, kbd; also the text colour on amber buttons.
- **Bench Slab** (`--bench`, `#34303f`): the slab in the three.js stage.
- **Cream Ink** (`--ink`, `#f6f1e7`): text, the beat number ring, the far-frame ring, hover fill of the verifier button.
- **Secondary Ink** (`--ink-2`, `#cdc6d8`): beat copy not yet read, chip keys, legends, hints, table heads, the stage caption.
- **Small-Print Ink** (`--ink-3`, `#aaa3b8`): table small print, source ids, keyboard legend, list markers, dotted underline of bound numbers.
- **Edge** (`--edge`, `#76708a`): borders of controls and chapter rules (`--line` is `2px solid var(--edge)`), the scrollbar thumb.
- **Soft Rule** (`--rule`, `#4a4558`): 1.5px row rules inside tables, caption rules, the rule between the two scroll chapters.
- **On-Fill** (`--on-fill`, `#1d1b24`): text on a light fill (amber, mint, cream): the hot chip, the "?" pin, a right verdict, a pressed option's key, text selection. The shader outline of blocks uses it too.

### Contrast (calculated 2026-12-08, WCAG 2.x)
| Pair | On ground `#1d1b24` | On card `#24212c` | On paper `#2b2833` |
|---|---|---|---|
| Ink `#f6f1e7` | 15.1:1 | 14.0:1 | 12.8:1 |
| Secondary Ink `#cdc6d8` | 10.3:1 | 9.5:1 | 8.7:1 |
| Small-Print Ink `#aaa3b8` | 7.0:1 | 6.5:1 | 5.9:1 |
| Amber `#ffb23f` | 9.5:1 | 8.8:1 | 8.0:1 |
| Mint `#bfe9d6` | 12.8:1 | 11.9:1 | 10.9:1 |
| Coral `#ff7a59` | 6.6:1 | 6.2:1 | 5.6:1 |
| Edge `#76708a` (control border) | 3.6:1 | 3.4:1 | 3.1:1 |

On-Fill text: on amber 9.5:1, on mint 12.8:1, on cream 15.1:1. Paper text on an amber button 8.0:1. Small-Print Ink on the selected row (`--prime-soft`) 4.9:1. All text is at or above 4.5:1 and every control border at or above 3:1; none fails.

### Named Rules
**The One Mapping Rule.** Mint is measured, coral is projected, dark coral is the high end of a range, amber is the reader's turn and every action, mint is also right or current, cream is the figure. The bench, the chips, the table marks and the ruler all speak the same mapping; a new surface reuses it, never re-assigns it. Mint carries two meanings (measured, right) on purpose; they never share a surface.

**The Shape-and-Words Rule.** A failed claim or a missed guess is said by shape and words, never by an alarm colour: a missed guess is an amber wash with "Not quite.", a claim that does not hold is an open ink square.

**The On-Fill Rule.** Text on a light fill is `--on-fill`, never cream; cream text never sits on amber, mint or cream.

**Light world retired 2026-12-08.** The cream ground with its dot grid, the white paper surfaces, the record blue and the solid ink drops are gone from the code. Only this note keeps their history.

## Typography

**Display Font:** Bricolage Grotesque Variable (system-ui fallback), weight 800
**Body Font:** Nunito Variable (system-ui fallback), weights 500 to 800
**Mono Font:** JetBrains Mono, weights 400 and 600 (ui-monospace fallback)

**Character:** a chunky, characterful grotesque for headings over a round, warm text face; together they read as a friendly lesson, while the mono keeps paths and digit strings exact. All three are self-hosted through `@fontsource` imports in `src/main.ts`.

### Hierarchy
- **Display** (Bricolage 800): the page `h1`, in the opening chapter "Calma", `text-wrap: balance`.
- **Headline** (Bricolage 800): the `h2` of every other chapter, at the same size as the display (the beat `h3` is the next step down).
- **Beat title** (Bricolage 800): the `h3` of each beat in the two scroll chapters. It does not take focus on a beat change: reading moves it, not the keyboard.
- **Card title** (Bricolage 800): the heading of the values table card.
- **Brand** (Bricolage 800): the name in the running head.
- **Statement** (Nunito 700): the one citable sentence in the Statement of Result.
- **Body** (Nunito 500): prose, held to a 66ch measure.
- **Beat copy** (Nunito 500, Secondary Ink until the beat is read, then Ink): beat prose at 1.0625rem, 34rem measure; options use 1rem at 800.
- **Small** (Nunito, tabular and lining figures): table cells, verdict boxes, stage caption (Secondary Ink), technical layer.
- **UI** (Nunito 800): pills, navigation links, selectors; chips at 700.
- **UI small** (Nunito 700 to 800): pins, hints, slips, legends, keyboard legend.
- **Label** (Nunito 800, .02em): field labels and table heads; Label xs for restacked cell names below 48rem.
- **Mono** (JetBrains Mono 400): source paths and footer; Mono small for source ids, ladder digits and `kbd`. The verifier fields set mono at the UI size; the seal hash is mono 600 at the label size.
- Chapters carry no number (no `§`); the navigation names them.

### Named Rules
**The Field-Label Rule.** A label names a field, a table column or a slip row. It is never a decorative tag placed above a heading.

**The Tabular Rule.** Every bound number, chip value, beat number and table uses tabular figures.

## Layout

One sheet, centred, max `{spacing.sheet-max}`, inline padding `{spacing.sheet-inline}`, on the ink ground.

- **Running head:** a wrapping flex row: brand on the left (`margin-right: auto`), then the data-date pill, the key-size pill with its select, the seal pill. A 2px edge rule closes it.
- **Chapter navigation:** sticky (`z-index: 4`), full bleed, ink ground, a 2px edge rule below. Two parts: the story's track (Calma, Como funciona, Quão longe, Pânicos, O que fazer) and, pushed to the far end behind a 2px Soft Rule, the appendix under the label "Para conferir" (Registro, Confira, Desafios). Below 48rem the whole bar is one row that scrolls sideways and brings the current chapter into view; chapters carry `scroll-margin-top: 3.5rem`.
- **Chapters:** consecutive chapters separated by a 2px edge rule. Order: the opening that calms, how RSA works, how far the real key is, panics, what to do; then the appendix (Registro, Confira, Desafios). No chapter is a lighter band.
- **Acts:** an act opens with a full-width break between chapters (`div.act-break`), never a label over a heading: a 3px cream rule and the act's name in Bricolage 800 before "Como funciona" (Meio: como sabemos) and "O que fazer" (Fim); before the register a 6px double edge rule, more air above, and the name in Secondary Ink (Detalhes à parte). The opening has no break: the top of the page is the beginning.
- **The lesson (Quão longe):** read by scrolling, like "Como funciona". A grid of beats on the left (`minmax(18rem, 30rem)`) and the stage on the right (`1fr`), column gap `clamp(1.5rem, 4vw, 4.5rem)`. Seven beats, each at least 82svh tall and vertically centred; the last is 100svh with extra bottom padding so the stage stays fixed while it is read. The stage (`figure.stage.rig`) is `position: sticky`, `top: 3.75rem`, height `100svh - 5rem`.
- **Reading line:** the beat that crosses the middle of the screen (an IntersectionObserver band from 48% to 52% of the viewport) gets `data-on`, drives the stage and moves the header key selector to its key. Changing the selector scrolls to that key's first beat. Without IntersectionObserver the beats and the stage simply stack (`data-mode="text"`).
- **DOM order:** the stage comes after the beats, so Tab reaches the chips and the zoom after the last beat; the grid draws it on the right (or on top on a phone). Before this order Tab met the stage first, showing a beat not yet read.
- **Below 60rem:** one column. The stage is fixed under the nav (`top: 3.25rem`) at 58svh on the ground colour, with a ground-coloured strip above it to hide the gap under the nav; the reading line moves to the band 30% to 72% of the screen (the text that shows under the stage); beats are 62svh and start at the top; the stage caption clamps to three lines.
- **Under the lesson:** keyboard legend, RSA-2048 in human terms, Statement of Result, values table, technical layer.
- **From 60rem:** the verifier and the deadlines each split into two columns.
- **Below 48rem:** every table restacks each row as a small grid with named areas (values, ladder); the `thead` is visually hidden and each cell prints its column name from `data-label`.
- **Below 30rem:** a deadline's date moves above its quote.

## Elevation & Depth

There are no drops. `--drop` and `--drop-s` are set to `none`, so every element that still names them (pills, options, chips, pins, slips, buttons) draws no shadow. Depth is a 2px edge border and a step in surface lightness: ground, card, paper, bench slab. The one `box-shadow` that draws is a ground-coloured strip above the fixed stage on a phone, which hides the gap under the nav; it is not depth. In the three.js stage depth is the isometric projection and flat face shading (top 1.0, right .82, left .66), with no lights and no cast shadows.

### Named Rules
**The Flat Rule.** No blur, no spread, no glow, no gradient and no drop. A raised thing is told by its border and a lighter surface.

**The Press Rule.** The verifier button and the `again` buttons move 2px down while pressed; a pressed option shows an amber border and key instead of moving.

## Shapes

Rounded, toy-like forms, every control outlined in 2px `--edge` (the beat number ring and the `again` buttons are cream; 1.5px for the key select and table row rules, 2.5px for the far-frame ring). Radii grow with the size of the object: a 3px nib on a bound number's hover wash, 6px on keys and the focus ring, 8px on pins and option keys, 12px on chips, slips and fields, 14px on options and verdict boxes, 16px on buttons and the technical layer, and full pills for navigation and head controls. Circles (`50%`) are marks: the beat number, table marks, the ring.

On the bench, a block is a box with a dark outline (`--on-fill`) drawn in the fragment shader from the face uv, about 1.5 CSS px wide and never more than .055 of the face, so a thousand blocks are one draw call and a tiny far block keeps its colour. A cut block keeps its left edge. RSA-2048 is not blocks: it is the outline of the square a single layer of its blocks would cover, drawn in `--ink` (the block outline colour is the ground's and would vanish on it), solid for the low end of the range and dashed for the high end, 1.75 CSS px wide at every pixel ratio.

## Components

### Running head and seal
Brand mark (two outlined rounded squares, mint record and amber block) and name; then three pills: "Data as of" with the bound date, "Key size" with a pill select (1.5px cream, paper), and "Sealed" with the chain hash in mono. The seal's slip drops under the head, right-aligned, `min(28rem, 100% - 2rem)` wide.

### Chapter navigation
Pill links by name with a transparent 2px border; hover shows the edge outline; the chapter in view (`aria-current="location"`) is a card pill with an amber outline. In the story's track a short 2px rule joins each chapter to the one before; chapters already passed (`data-read`) turn mint, and so does the rule after them, so the track shows how far the story has gone. The appendix links are 700 in Secondary Ink after a small Small-Print Ink label, "Para conferir".

### The way on and the end
Each story chapter but the last ends with `p.next`: a 1.5px Soft Rule, then an amber link in Bricolage 800 ("A seguir: ...") with a down chevron drawn in CSS, at least 2.75rem tall. "O que fazer" ends with `div.story-end`: a 3px mint rule, "Fim da história" in Bricolage 800, one line on what was left apart, and the link to the register.

### Cards (retired 2026-12-07)
No content sits in a card any more. `.card` is a 2px edge rule on top, with no fill, border or drop; the Statement, stage measure, technical layers (between rules), verifier result and deadlines follow the same grammar. The card drop is gone from the code.

### Beats
One `li.beat` per step, in an `ol.beats`. Each holds a round number (2.25rem, 2px cream ring, `aria-hidden`), a tag line (`beat-tag`: "A unidade", "O recorde", "Palpite", "A resposta", "Conclusão"; amber for a guess, mint for an answer or a takeaway, Secondary Ink otherwise), the `h3` and the prose. The beat being read carries `data-on`: its number fills amber with dark text and grows to 1.08, and its prose turns from Secondary Ink to Ink. Beat copy sits at a 34rem measure. The shipped beat also carries a coloured tag line directly above its heading; it is a known defect against the Field-Label Rule (an eyebrow over a heading), kept because it is the only sign of which beats ask for a guess.

### Options and the guess
A guess beat holds three `button.opt` in a group labelled by its heading, with `aria-pressed`. A guess never blocks the scroll: a skipped one is answered by a paper verdict, "Você pulou o palpite. A resposta está abaixo.", in the answer beat. Keys 1 to 3 pick an option while focus is inside that beat; the choice rebuilds that beat and the answer beat and keeps focus on the chosen option.

### Buttons
- **Verifier (`act`):** Action Amber, Paper text (8.0:1), 14px, 2px edge, hover to cream with On-Fill text; `act.small` is paper with cream text and an amber wash on hover. Disabled while checking (opacity .6, progress cursor). Pressed it moves 2px down.
- **Zoom (`zbtn`):** 2.75rem square, card, 12px, 2px edge; minus, plus and replay. Disabled at its limit (opacity .4).
- **Again (`again`, "Trancar de novo" and its kin in the RSA chapter):** transparent with a 2px cream outline, 14px; hover fills cream with ground text; pressed it moves 2px down.

### Option rows
Full-width paper rows, 14px, 2px edge, a numbered 1.625rem key in an 8px outlined card square, label at 800. Hover is an amber wash; the chosen one (`aria-pressed="true"`) turns Selected Wash with an amber border, its key amber with On-Fill digit. The answer beat opens with a verdict box: mint with On-Fill text "Right.", amber wash "Not quite.", or paper for a skipped guess.

### Chips
- **Style:** paper, 2px edge, 12px, key in Secondary Ink then the value at 800 tabular.
- **State:** the hot chip (GPU-years of the beat) is mint with On-Fill text and key. Chips hold bound numbers; a chip's slip opens under it.

### Stage (three.js bench)
- **Frame:** `figure.stage.rig`, fixed (sticky) at the right on desktop and on top below 60rem. A top rule, chips row, the canvas filling the middle, the zoom strip (paper, shown only on the far frame) and the caption (`figcaption`, Secondary Ink, 1.5px soft rule above). Its beat drives it through `show`; the same beat observed again does not rebuild the chips, so a reader tabbing through them keeps focus.
- **Drawing:** orthographic isometric camera, instanced blocks (one per GPU-year) on a Bench Slab, the cream figure in front of the first pile, transparent canvas over the ground. No render loop: a frame is drawn on a beat, a resize or during a tween.
- **Motion:** each beat zooms on a log scale, `650ms + 260ms per decade`, clamped 700 to 2400ms, ease-out quartic with no overshoot; new blocks land row by row while the camera steps back. Under reduced motion it jumps.
- **Zoom:** on the far frame, `+` and `-` (or the buttons) move the camera by a power of ten over the RSA-2048 square; a line says what one dot stands for and how many fill the square, and a screen reader hears it only when the camera stops. Replay steps back from the bench to the whole square.
- **Pins:** a pile's name sits in an 8px paper pin leaning up and right from its back vertex; overlapping pins hide (newest kept). The "?" pin is amber with On-Fill text and stands where the next pile will go. Pins and the ring are placed through an adopted `CSSStyleSheet` whose rules the scene replaces each frame, because the CSP forbids `style` attributes.
- **Far frame:** when the bench is narrower than one device pixel it is not drawn; a 2.25rem cream ring (2.5px) marks it, settling in from 7rem (.5s) when motion is allowed, and the canvas carries `data-mark`.
- **Caption and fallback:** the caption says in words what the bench shows; the canvas is `aria-hidden`. three.js loads in its own chunk 400px before the stage is visible. Without WebGL2, on load failure or on a lost context the stage stays in text mode: chips and caption only.

### Statement of Result
No box: max 48rem on the ground, a "Statement of result" label in Secondary Ink, then the citable sentence in the Statement style.

### Traceability button and slip
Every bound number is a `button.trace` that inherits its font, with a 2px dotted Small-Print Ink underline (7.0:1); hover washes Selected Wash with an amber underline; open (`aria-expanded="true"`) keeps the wash with a solid underline. Activating it opens a `role="note"` slip in place: paper, 12px, 2px edge, rows Source, Stored value, Derived from, Fact. Escape closes it and returns focus. It is never a hover tooltip.

### Values table
`table.cert` in a focusable scroll region. Heads are labels over a 2px edge rule; rows have 1.5px Soft Rule lines; the selected key's row is Selected Wash with 2px mint rules above and below, never a side stripe. Marks: a 12px circle outlined in cream, filled Measured Mint for measured, dashed and High-End Coral for projected. The log ruler (200x24 SVG, decades 10^0 to 10^13) puts a mint point for a record and a coral bracket over a pale band, at the real width of the range; the bracket draws in once (.6s `cubic-bezier(.3, .7, .2, 1)`, .15s delay).

### Technical layer
A `details` between two 2px edge rules, no fill, no radius; summary at 800 with a cream chevron that turns 90 degrees (.18s ease-out); hover washes amber.

### Scenes 2 to 5 (no aliases)
Scenes 2 to 5 are in Brazilian Portuguese like scene 1 and use the real tokens only (`--prime`, `--rule`, `--text`); the old aliases `--stamp`, `--hair`, `--serif` and `--sans` are gone. They are not lessons: they keep their plain layout and reuse the existing parts (pill, chip, slip, act, field). Their row rules are 1.5px Soft Rule, like the values table. Text that comes from the sealed data stays in English and is marked `lang="en"`: the claim, who claimed it, the verdict basis and the outcome (its "Desfecho" label sits outside the English span), the ladder note, the verbatim deadline quotes and, when it is a phrase rather than a date, a deadline's stored value.

- **Verifier (Confira):** mono fields on paper (12px, 2px edge), a result area under a 2px edge rule (polite live) with states Empty, Checking ("Verificando"), Holds (filled mint disc), Does not hold and Not checked (open cream square), Nothing to check; the stamp lands once (.22s `cubic-bezier(.16, 1, .3, 1)`, from scale 1.35). The Python-port libraries keep their English labels (locked by shared test vectors); the scene says them in Portuguese through a label map and shows an unmapped label as it came.
- **Panics in the story (Pânicos):** no table. One row per verdict (`li.vgroup`), real attacks first and rumors last: the mark, the Portuguese name and the bound count on the left (13 to 17rem), the plain meaning (Secondary Ink, no digit) and one mark button per claim on the right. A mark button is 2.75rem square around a 22px mark, with a transparent 2px border, an edge outline on hover and a card fill with an amber outline while open. It opens that claim in place, in a paper panel (14px, 2px edge) under the row: the date and who, the label "Texto da fonte, em inglês", the claim and a link to its entry in the register. Below 48rem the row is one column.
- **Register (Registro, in the appendix):** one stacked entry per claim (`li.entry#claim-<id>`), in two columns from 60rem, split by 1.5px Soft Rules: the date and the verdict (mark and name) on one line, the claim, who claimed it, then "Base" and "Desfecho" labels outside their English text. An entry reached by its link gets a 2px mint outline. The data verdict keys stay in English (the marks and the counts are indexed by them) and a map in `scenes/panics.ts` gives the name shown: verificado, real, mas não é fatoração, crível, não verificado, só assintótico, boato. The marks are by shape in mint: filled circle verified, filled square real not factoring, open circle credible unverified, open triangle asymptotic only, dashed diamond rumor. An unknown verdict still throws.
- **Deadlines (O que fazer):** a list whose date moves above its quote below 30rem. Under each English quote sits one short "Em resumo:" line in Portuguese that restates only what the quote says and carries no digit; the issuer label stays as published. The advice is in three groups: Todos, Desenvolvedores e administradores, Jornalistas.
- **Ladder (Desafios):** the shared table restack; "Degrau" is a rung, "escada de desafios" the ladder.

### Chapter: how RSA works (same world, since 2026-12-08)
The second chapter, right after the opening "Calma"; no chapter carries a number. It was once an ink band inside a cream page and set the grammar that now holds everywhere. Six beats scroll on the left (number ring that fills amber when active, Beat title, copy in Secondary Ink that turns cream when read); one 2D canvas on the right stays fixed (`.rig`, sticky, `aria-hidden`) with a caption under it that says in words what the canvas shows. One field of n dots for the whole piece: two rows of primes -> the p x q rectangle -> the clock of n positions -> hops of square-and-multiply to lock and unlock -> the attacker cutting the field into groups of each prime in turn (rows whose width is a multiple of the group, so groups stack as vertical bands in alternating shades, the leftover dots in amber at the end of the last row), with a score of struck-through tries under the dots and a pace that speeds up, until a group leaves nothing over and the dots settle into the rectangle, whose mint outline fades in as they land. Beside "Atacar de novo" a link, "Quanto custa numa chave de verdade", leads to the scale chapter; the bridge is in words only, no try count for a real key. Colour mapping stays the page's: amber = the reader's choice (p, q, the letter), mint = current or right (the closing rectangle, the arrival point). Toy numbers sit in `<output class="toy">` in mono; the copy itself carries no digit outside them and `.formula`. Without a 2D canvas or IntersectionObserver the beats read as plain text and the stage is hidden; reduced motion jumps to each beat's end state. Below 60rem the stage is fixed under the nav at 46svh and the active beat is picked by the same reading line as the scale chapter, 30% to 72% of the screen.

## Do's and Don'ts

### Do:
- **Do** bind every data number through `cite()` (which writes the `data` element and its traceability button); no figure is typed into prose, a chip, a pin label or a caption.
- **Do** place anything that follows the drawing through SVG attributes or the adopted stylesheet; the CSP (`style-src 'self'`) forbids `style` attributes, and three.js gets our canvas with `setSize(w, h, false)` so it writes none.
- **Do** keep the colour mapping fixed: mint measured, coral projected, dark coral the high end, amber your turn and every action, mint right or current, cream the figure.
- **Do** outline controls in 2px `--edge` (3.6:1 on the ground) and keep surfaces flat; the surface steps are ground, card, paper.
- **Do** put On-Fill text on amber, mint and cream fills.
- **Do** draw a thing at its true size; when it falls under a device pixel, hide it, ring it and say so in words.
- **Do** give every scene a text version, keyboard access and a reduced-motion path; motion runs only inside `prefers-reduced-motion: no-preference`.
- **Do** keep the 3px amber focus ring at a 3px offset (4px on table regions), the skip link, and live regions for hints, the verifier result and the zoom line. Let the beats be reachable by scrolling and by Tab; the stage follows them in DOM order.
- **Do** hide marks and the canvas from assistive tech and say their meaning in text.

### Don't:
- **Don't** add drops, blur, glows, gradient fills or glass; the page has no gradient at all.
- **Don't** bring back a light surface (paper, white card, cream band); the page is one dark world.
- **Don't** put cream text on amber or mint, or block the scroll on a guess.
- **Don't** use colour alone, or an alarm colour, to say a guess missed or a claim failed.
- **Don't** enlarge a sub-pixel object to make it visible.
- **Don't** give an attack and a rumor the same mark.
- **Don't** use hover-only tooltips for provenance.
- **Don't** let a table scroll sideways below 48rem; restack it.
- **Don't** put a label above a heading as a category tag.
- **Don't** convert CPU core-years onto the GPU-years axis.
