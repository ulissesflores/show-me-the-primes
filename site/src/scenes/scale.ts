// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Scene 1, Scale, as a lesson: a step panel on the left (how it works, the record, two
 * predictions, their answers, the takeaway) and an isometric bench on the right where one
 * block is one GPU-year (scenes/bench3d.ts, three.js, loaded on demand). The panel carries
 * every word and number; the bench is decorative (aria-hidden) and its caption says what it
 * shows. Without WebGL the stage keeps the chips and the caption. Below the lesson: the
 * Statement of Result, the Table of Measured Values (the full text version) and the
 * technical layer. No number is typed: each one is a bound, traceable `cite`.
 */
import { results } from "../data/sources";
import { clause, layer, onKey, selectKey, type Clause } from "../frame";
import { BLOCK, OPTIONS, clusters, rightOption, steps, type Cluster, type Step } from "../lib/bench";
import { h, s, type Child } from "../lib/dom";
import { tableRoles } from "../lib/table";
import { cite } from "../lib/trace";

export const SCALE: Clause = { id: "scale", short: "Scale" };

const DECADES = 13; // ruler spans 10^0 .. 10^13 GPU-years; RSA-2048's upper bound is below 10^13
const RULER_W = 200;
const RULER_H = 24;
const PAD = 4;

const x = (gpuYears: number): number => PAD + (Math.log10(gpuYears) / DECADES) * (RULER_W - 2 * PAD);

/** Log ruler with decade ticks; `mark` draws the value on it. Decorative: the table cell holds the text. */
function ruler(doc: Document, mark: SVGElement[]): SVGElement {
  const ticks: SVGElement[] = [];
  for (let d = 0; d <= DECADES; d += 1) {
    const tx = PAD + (d / DECADES) * (RULER_W - 2 * PAD);
    ticks.push(s(doc, "line", { x1: tx, x2: tx, y1: d % 3 === 0 ? 12 : 16, y2: 20, class: "tick" }));
  }
  return s(doc, "svg", { viewBox: `0 0 ${RULER_W} ${RULER_H}`, width: RULER_W, height: RULER_H, class: "ruler", "aria-hidden": "true" },
    s(doc, "line", { x1: PAD, x2: RULER_W - PAD, y1: 20, y2: 20, class: "base" }), ...ticks, ...mark);
}

const point = (doc: Document, v: number): SVGElement[] => [s(doc, "circle", { cx: x(v), cy: 20, r: 3.5, class: "pt" })];

/** Bracket at the real width of the stated range (it may be under a pixel wide: drawn as is). */
function bracket(doc: Document, lo: number, hi: number): SVGElement[] {
  const a = x(lo);
  const b = x(hi);
  return [
    s(doc, "rect", { x: a, y: 9, width: Math.max(b - a, 0), height: 11, class: "band" }),
    s(doc, "path", { d: `M${a + 2},8 H${a} V21 H${a + 2} M${b - 2},8 H${b} V21 H${b - 2}`, class: "br", pathLength: 1 }),
  ];
}

/** Short source id in the table (anchors.0); every number's slip carries the full path. */
const srcId = (doc: Document, path: string): HTMLElement => h(doc, "code", {}, path.replace(/^scale\./, ""));

const mark = (doc: Document, measured: boolean): HTMLElement =>
  h(doc, "span", { class: measured ? "mk mk-measured" : "mk mk-projected", "aria-hidden": "true" });

function table(doc: Document): HTMLElement {
  const body = h(doc, "tbody", {});
  results.scale.anchors.forEach((a, i) => {
    const gpu = a.unit === "GPU-years";
    const base = `scale.anchors.${i}`;
    body.append(h(doc, "tr", { "data-bits": String(a.bits) },
      h(doc, "th", { scope: "row" }, mark(doc, true), cite(doc, "results", `${base}.name`, "text", a.source_ids),
        h(doc, "span", { class: "sr-only" }, " (reported measurement)")),
      h(doc, "td", { class: "n" }, cite(doc, "results", `${base}.bits`, "int")),
      h(doc, "td", {}, h(doc, "span", { class: "qty" }, cite(doc, "results", `${base}.reported_total`, "sig3", a.source_ids), " ",
        cite(doc, "results", `${base}.unit`, "text")), h(doc, "small", {}, a.hardware)),
      h(doc, "td", { class: "rul" }, gpu ? ruler(doc, point(doc, a.reported_total))
        : h(doc, "small", { class: "off" }, "CPU core-years: not placed on the GPU ruler")),
      h(doc, "td", { class: "src" }, srcId(doc, base)),
    ));
  });
  results.scale.projections.forEach((p, i) => {
    if (p.status === "near calibration anchor") return; // RSA-270 check row lives in the technical layer
    const base = `scale.projections.${i}`;
    const big = p.cost_gpu_years.max >= 1e9;
    body.append(h(doc, "tr", { "data-bits": String(p.bits) },
      h(doc, "th", { scope: "row" }, mark(doc, false), "RSA-", cite(doc, "results", `${base}.bits`, "plain"),
        h(doc, "span", { class: "sr-only" }, " (projection, extrapolation)")),
      h(doc, "td", { class: "n" }, cite(doc, "results", `${base}.bits`, "int")),
      h(doc, "td", {}, h(doc, "span", { class: "qty" }, cite(doc, "results", `${base}.cost_gpu_years.min`, big ? "words" : "sig3"), " to ",
        cite(doc, "results", `${base}.cost_gpu_years.max`, big ? "words" : "sig3"), " GPU-years"),
        h(doc, "small", {}, "extrapolation, not validated")),
      h(doc, "td", { class: "rul" }, ruler(doc, bracket(doc, p.cost_gpu_years.min, p.cost_gpu_years.max))),
      h(doc, "td", { class: "src" }, srcId(doc, base)),
    ));
  });
  const head = h(doc, "thead", {}, h(doc, "tr", {},
    ...["Item", "Bits", "Reported or projected cost", "GPU-years, log ruler", "Source"].map((t) => h(doc, "th", { scope: "col" }, t))));
  const cap = h(doc, "div", { class: "cap" }, h(doc, "h2", { class: "cap-title" }, "Every number of the lesson, in one table"),
    h(doc, "span", { class: "legend" }, h(doc, "span", {}, mark(doc, true), "reported measurement"),
      h(doc, "span", {}, mark(doc, false), "projection (extrapolation)")));
  return h(doc, "div", { class: "measure card" }, cap,
    h(doc, "div", { class: "table-wrap", role: "region", "aria-label": "Table of measured values", tabindex: "0" },
      tableRoles(h(doc, "table", { class: "cert values" }, h(doc, "caption", { class: "sr-only" }, "Table of measured values: records and projections"), head, body))),
    h(doc, "p", { class: "ruler-note" }, "Ruler: GPU-years on a log scale, one tick per factor of ten. ",
      "A dot is a single reported value; a bracket is the stated range, drawn at its real width even when that is a hairline."));
}

function technical(doc: Document): HTMLDetailsElement {
  const m = "scale.model";
  return layer(doc, "Technical layer: how the projections are made, and how to cite them",
    h(doc, "p", {}, "Model: ", cite(doc, "results", `${m}.formula`, "text"), ", with c = ", cite(doc, "results", `${m}.c`, "exact"), "."),
    h(doc, "p", {}, "Status: ", cite(doc, "results", `${m}.extrapolation`, "text"), "."),
    h(doc, "p", {}, "GPU models: ", cite(doc, "results", `${m}.note_gpu_models`, "text"), "."),
    h(doc, "p", {}, "CPU class: ", cite(doc, "results", `${m}.cpu_extrapolation`, "text"), "."),
    h(doc, "p", {}, "Cite as: Show Me the Primes, output/results.json, key scale; the seal in the header identifies the frozen version."),
  );
}

/* ---------- the lesson ---------- */

const anchorAt = (bits: number): number => results.scale.anchors.findIndex((a) => a.bits === bits);
const projAt = (bits: number): number => results.scale.projections.findIndex((p) => p.bits === bits && p.status !== "near calibration anchor");

/** A key's name, bound: records by their stored name, projections as "RSA-" + bound bits. */
function keyName(doc: Document, bits: number): Child[] {
  const a = anchorAt(bits);
  if (a >= 0) return [cite(doc, "results", `scale.anchors.${a}.name`, "text", results.scale.anchors[a]?.source_ids ?? [])];
  return ["RSA-", cite(doc, "results", `scale.projections.${projAt(bits)}.bits`, "plain")];
}

const TAGS: Record<Step["kind"], string> = { how: "How it works", record: "The record", predict: "Predict", reveal: "The answer", takeaway: "Takeaway" };
const NEXT: Record<Step["kind"], string> = { how: "the record", record: "your guess", predict: "the answer", reveal: "your next guess", takeaway: "" };

/** What the bench shows at each step, in words (the canvas itself is hidden from assistive tech). */
export function benchSay(step: Step): string {
  switch (step.kind) {
    case "how": return "The bench holds the first GPU record: one block per GPU-year, and the last block is cut. The pink figure is there for scale.";
    case "record": return "A second, larger pile joins it: the public record.";
    case "predict": return step.guess === "mid"
      ? "The place for the next pile stays empty until you guess."
      : "The whole bench is in view. Guess before the camera moves.";
    case "reveal": return step.frame === "far"
      ? "The camera steps back until the square on the floor fits: solid line for the low end of the range, dashed for the high end. The whole bench is the ringed speck, smaller than one pixel; nothing is enlarged."
      : "The camera steps back. The new pile is solid up to the low end of the projected range and pale up to the high end.";
    case "takeaway": return "The square on the floor is the work for the key in use today; the ringed speck is everything drawn before it.";
  }
}

type Guesses = { mid?: number; far?: number };

/** Title and body of one step: plain words and bound numbers only. */
function stepCopy(doc: Document, step: Step, guesses: Guesses): { title: Child[]; body: HTMLElement[] } {
  const P = (...c: Child[]): HTMLElement => h(doc, "p", { class: "prose" }, ...c);
  const sc = results.scale;
  const first = sc.anchors.findIndex((a) => a.unit === "GPU-years");
  const rec = anchorAt(Math.max(...sc.anchors.filter((a) => a.unit === "GPU-years").map((a) => a.bits)));
  const mid = projAt(1024);
  const far = projAt(2048);
  const ids = (i: number): string[] => sc.anchors[i]?.source_ids ?? [];
  const verdict = (which: "mid" | "far"): HTMLElement => {
    const g = guesses[which];
    const right = rightOption(which);
    if (g === undefined) return h(doc, "p", { class: "verdict skipped" }, "You skipped the guess. The answer is below.");
    const ok = g === right;
    return h(doc, "p", { class: ok ? "verdict ok" : "verdict miss" },
      h(doc, "strong", {}, ok ? "Right. " : "Not quite. "),
      `You guessed “${OPTIONS[which][g]?.label.toLowerCase()}”; the model says “${OPTIONS[which][right]?.label.toLowerCase()}”.`);
  };
  switch (step.kind) {
    case "how":
      return {
        title: ["One block is one GPU-year"],
        body: [
          P("Breaking an RSA key is one huge, fixed pile of arithmetic. We measure the pile in GPU-years: one graphics processor working for a whole year. On this bench, each block is one of them."),
          P(...keyName(doc, sc.anchors[first]!.bits), ", a key of ", cite(doc, "results", `scale.anchors.${first}.bits`, "int"), " bits, took about ",
            cite(doc, "results", `scale.anchors.${first}.reported_total`, "sig3", ids(first)), " GPU-years. The last block is cut, because the total is not a whole year."),
        ],
      };
    case "record":
      return {
        title: ["The largest key broken in public"],
        body: [
          P(...keyName(doc, sc.anchors[rec]!.bits), ", ", cite(doc, "results", `scale.anchors.${rec}.bits`, "int"), " bits, was factored with about ",
            cite(doc, "results", `scale.anchors.${rec}.reported_total`, "sig3", ids(rec)), " GPU-years of work, as reported by the team that did it."),
          P("Many GPUs for one year or one GPU for many years: the bench counts the same work either way."),
        ],
      };
    case "predict":
      return step.guess === "mid"
        ? {
          title: ["RSA-", cite(doc, "results", `scale.projections.${mid}.bits`, "plain"), " is only ", cite(doc, "derived", "scale.bits_record_to_mid", "int"),
            " bits longer than the record. How much more work?"],
          body: [P("Guess first; then the bench shows what the model projects. Being wrong is part of the lesson.")],
        }
        : {
          title: ["RSA-", cite(doc, "results", `scale.projections.${far}.bits`, "plain"), ", the size in use today, is ", cite(doc, "derived", "scale.bits_mid_to_far", "int"),
            " bits longer again. How much more work than RSA-", cite(doc, "results", `scale.projections.${mid}.bits`, "plain"), "?"],
          body: [P("The first jump was small in bits and large in work. Guess how the second one grows.")],
        };
    case "reveal":
      return step.guess === "mid"
        ? {
          title: ["About ", cite(doc, "derived", "scale.mid_over_record.min", "sig3"), " to ", cite(doc, "derived", "scale.mid_over_record.max", "sig3"), " times as much"],
          body: [
            verdict("mid"),
            P("The model projects ", cite(doc, "results", `scale.projections.${mid}.cost_gpu_years.min`, "sig3"), " to ",
              cite(doc, "results", `scale.projections.${mid}.cost_gpu_years.max`, "sig3"), " GPU-years for RSA-", cite(doc, "results", `scale.projections.${mid}.bits`, "plain"),
              ": solid blocks up to the low end of its stated range, pale ones for the rest of it."),
          ],
        }
        : {
          title: ["About ", cite(doc, "derived", "scale.far_over_mid", "words"), " times as much"],
          body: [
            verdict("far"),
            P(cite(doc, "results", `scale.projections.${far}.cost_gpu_years.min`, "words"), " to ", cite(doc, "results", `scale.projections.${far}.cost_gpu_years.max`, "words"),
              " GPU-years. No bench holds that: laid out in one layer at the same scale, the blocks would cover the square on the floor."),
            P("Zoomed out until that square fits, the whole bench of the first steps is smaller than one pixel. The ring marks where it is; nothing is enlarged."),
          ],
        };
    case "takeaway":
      return {
        title: ["Has RSA been broken? Not RSA-", cite(doc, "results", `scale.projections.${far}.bits`, "plain"), "."],
        body: [
          P("The largest RSA number factored in public is ", ...keyName(doc, sc.anchors[rec]!.bits), ", at about ",
            cite(doc, "results", `scale.anchors.${rec}.reported_total`, "sig3", ids(rec)), " GPU-years. The key in use today is projected at about ",
            cite(doc, "derived", "scale.far_over_mid", "words"), " times the work of RSA-", cite(doc, "results", `scale.projections.${mid}.bits`, "plain"), "."),
          P("Smaller keys are another story, and so is data recorded today to be decrypted later. ",
            h(doc, "a", { href: "#todo" }, "What is really at risk, and what to do"), "."),
        ],
      };
  }
}

/** The chips over the stage: the key of the step and what is known about it. */
function chips(doc: Document, step: Step): HTMLElement {
  const chip = (label: string, hot: boolean, ...value: Child[]): HTMLElement =>
    h(doc, "li", { class: hot ? "chip hot" : "chip" }, h(doc, "span", { class: "chip-k" }, label), h(doc, "span", { class: "chip-v" }, ...value));
  const list = h(doc, "ul", { class: "chips", "aria-label": "About this key" });
  const a = anchorAt(step.bits);
  list.append(chip("Key", false, ...keyName(doc, step.bits)));
  if (a >= 0) {
    const ids = results.scale.anchors[a]?.source_ids ?? [];
    list.append(chip("GPU-years", true, cite(doc, "results", `scale.anchors.${a}.reported_total`, "sig3", ids)), chip("Status", false, "factored, reported"));
    return list;
  }
  const p = projAt(step.bits);
  const big = (results.scale.projections[p]?.cost_gpu_years.max ?? 0) >= 1e9;
  if (step.kind === "predict") {
    list.append(chip("GPU-years", true, "your guess first"), chip("Status", false, "projection"));
    return list;
  }
  const base = `scale.projections.${p}`;
  list.append(
    chip("GPU-years", true, cite(doc, "results", `${base}.cost_gpu_years.min`, big ? "words" : "sig3"), " to ", cite(doc, "results", `${base}.cost_gpu_years.max`, big ? "words" : "sig3")),
    chip("Cost", false, cite(doc, "results", `${base}.cost_usd.min`, "usdWords"), " to ", cite(doc, "results", `${base}.cost_usd.max`, "usdWords")),
    chip("Status", false, "projection, not validated"),
  );
  return list;
}

const arrow = (doc: Document, dir: "left" | "right"): SVGElement =>
  s(doc, "svg", { viewBox: "0 0 20 20", width: 20, height: 20, class: "arrow", "aria-hidden": "true" },
    s(doc, "path", { d: dir === "right" ? "M4 10 H15 M10.5 5 L15.5 10 L10.5 15" : "M16 10 H5 M9.5 5 L4.5 10 L9.5 15" }));

/** The isometric bench and what goes over it; three.js starts when it comes near the viewport. */
function stage(doc: Document, all: readonly Cluster[]): {
  el: HTMLElement; show: (step: Step, animate: boolean) => void;
} {
  const canvas = h(doc, "canvas", { class: "bench", "aria-hidden": "true" });
  const pins = all.map((c, i) => h(doc, "span", { class: "pin", "data-i": String(i), hidden: "" }, c.name));
  const ask = h(doc, "span", { class: "pin ask", "data-i": "ask", hidden: "" }, "?");
  const ring = h(doc, "span", { class: "ring", hidden: "" });
  const view = h(doc, "div", { class: "stage-view" }, canvas, h(doc, "div", { class: "pins", "aria-hidden": "true" }, ...pins, ask, ring));
  const chipSlot = h(doc, "div", { class: "chip-slot" });
  const say = h(doc, "figcaption", { class: "stage-say prose" });
  const fig = h(doc, "figure", { class: "stage card", "data-mode": "text" }, chipSlot, view, say);

  // Pins and the ring follow the drawing through a stylesheet the page owns (CSSOM), so no
  // element ever carries a style attribute (style-src 'self').
  let sheet: CSSStyleSheet | null = null;
  try {
    const win = doc.defaultView as (Window & typeof globalThis) | null;
    if (win?.CSSStyleSheet && "adoptedStyleSheets" in doc) {
      sheet = new win.CSSStyleSheet();
      doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
    }
  } catch {
    sheet = null; // pins stay hidden; the chips and the caption carry the content
  }

  let current: Step | null = null;
  let bench: Awaited<ReturnType<typeof import("./bench3d").mountBench>> = null;
  const reduced = (): boolean => doc.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  const show = (step: Step, animate: boolean): void => {
    current = step;
    chipSlot.replaceChildren(chips(doc, step));
    say.textContent = benchSay(step);
    if (bench) bench.show(step, animate && !reduced());
  };

  const mount = async (): Promise<void> => {
    const css = doc.defaultView?.getComputedStyle(doc.documentElement);
    const tok = (name: string, fallback: string): string => css?.getPropertyValue(name).trim() || fallback;
    try {
      const { mountBench } = await import("./bench3d");
      bench = await mountBench(canvas, all, {
        record: tok("--prime", "#2f6bff"), projection: tok("--coral", "#ff7a59"), pale: tok("--coral-soft", "#ffd9cc"),
        bench: tok("--bench", "#f1e6cf"), ink: tok("--ink", "#1d1b24"), figure: tok("--rose", "#ffb8c9"),
      });
    } catch {
      bench = null; // three.js failed to load or to start: the chips and caption stay
    }
    if (!bench) return;
    bench.onDraw((f) => {
      if (!current || !sheet) return;
      const rules: string[] = [];
      const st = current;
      // Newest pile first: a label that would overlap one already placed is hidden (on a
      // small screen the older piles shrink together; the chips and the caption still name them).
      const placed: [number, number, number, number][] = [];
      for (let i = all.length - 1; i >= 0; i -= 1) {
        const c = all[i]!;
        const pin = pins[i]!;
        pin.hidden = !(i < st.shown && st.frame !== "far");
        if (pin.hidden) continue;
        // The back vertex of the pile is its highest point on screen; the label leans up and
        // right from it (style.css .pin:not(.ask): 8 px left, 4 px up), away from the previous pile.
        const [px, py] = f.project(c.x0 - 0.5, BLOCK.h, -0.5);
        const r: [number, number, number, number] = [px - 12, py - pin.offsetHeight - 8, px - 4 + pin.offsetWidth, py];
        if (placed.some((q) => r[0] < q[2] && q[0] < r[2] && r[1] < q[3] && q[1] < r[3])) {
          pin.hidden = true;
          continue;
        }
        placed.push(r);
        rules.push(`.pins [data-i="${i}"]{translate:${px.toFixed(1)}px ${py.toFixed(1)}px}`);
      }
      const nextC = all[st.shown];
      ask.hidden = !(st.kind === "predict" && st.guess === "mid" && nextC);
      if (!ask.hidden && nextC) {
        const [px, py] = f.project(nextC.x0 + 1, 1.4, 0.5); // centre of askBox, where the pile will stand
        rules.push(`.pins [data-i="ask"]{translate:${px.toFixed(1)}px ${py.toFixed(1)}px}`);
      }
      ring.hidden = !(st.frame === "far" && f.benchPx < 1);
      if (!ring.hidden) {
        const last = all.at(-1)!;
        const [px, py] = f.project((last.x0 + last.cols) / 2, 0, 3);
        rules.push(`.pins .ring{translate:${px.toFixed(1)}px ${py.toFixed(1)}px}`);
        canvas.setAttribute("data-mark", `${Math.round(px)},${Math.round(py)}`);
      } else canvas.removeAttribute("data-mark");
      sheet.replaceSync(rules.join("\n"));
    });
    fig.setAttribute("data-mode", "webgl");
    if (current) bench.show(current, false);
  };
  // A lost GPU context leaves a blank canvas: fall back to the chips and the caption.
  canvas.addEventListener("webglcontextlost", () => fig.setAttribute("data-mode", "text"));
  const IO = (doc.defaultView as (Window & typeof globalThis) | null)?.IntersectionObserver as typeof IntersectionObserver | undefined;
  if (IO) {
    const io = new IO((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      void mount();
    }, { rootMargin: "400px 0px" });
    queueMicrotask(() => io.observe(fig));
  }
  return { el: fig, show };
}

/** The lesson: track, step panel, stage, and the keys that drive them. */
function lesson(doc: Document): { track: HTMLElement; body: HTMLElement; keys: HTMLElement } {
  const all = clusters();
  const list = steps(all);
  const guesses: Guesses = {};
  let at = 0;

  const track = h(doc, "ol", { class: "track", "aria-label": "Lesson steps" });
  const dots = list.map((st, i) => {
    const b = h(doc, "button", { type: "button", class: "dot", "data-step": String(i), "aria-label": `Step ${i + 1} of ${list.length}: ${TAGS[st.kind]}` },
      h(doc, "span", { "aria-hidden": "true" }, String(i + 1)));
    b.addEventListener("click", () => go(i, true));
    track.append(h(doc, "li", {}, b));
    return b;
  });

  const tag = h(doc, "span", { class: "tag" });
  const count = h(doc, "span", { class: "count" });
  const title = h(doc, "h2", { class: "step-title", id: "scale-step-title", tabindex: "-1" });
  const copy = h(doc, "div", { class: "step-copy" });
  const options = h(doc, "div", { class: "options", role: "group", "aria-labelledby": "scale-step-title" });
  const back = h(doc, "button", { type: "button", class: "btn back", "aria-label": "Previous step" }, arrow(doc, "left"));
  const nextLabel = h(doc, "span", { class: "next-sub" });
  const next = h(doc, "button", { type: "button", class: "btn go" }, h(doc, "span", { class: "go-main" }, "Continue", arrow(doc, "right")), nextLabel);
  const hint = h(doc, "p", { class: "go-hint", "aria-live": "polite" });
  const live = h(doc, "div", { class: "step-live", "aria-live": "polite" }, title, copy);
  const panel = h(doc, "div", { class: "panel card", role: "region", "aria-label": "Lesson step" },
    h(doc, "div", { class: "panel-top" }, tag, count), live, options, h(doc, "div", { class: "nav" }, back, next), hint);
  const st = stage(doc, all);

  const needsGuess = (i: number): boolean => {
    const s0 = list[i];
    return s0?.kind === "predict" && s0.guess !== undefined && guesses[s0.guess] === undefined;
  };

  const render = (): void => {
    const step = list[at]!;
    tag.textContent = TAGS[step.kind];
    tag.dataset["kind"] = step.kind;
    count.textContent = `${at + 1} / ${list.length}`;
    const c = stepCopy(doc, step, guesses);
    title.replaceChildren(...c.title.filter((x): x is Node | string => Boolean(x)));
    copy.replaceChildren(...c.body);
    options.replaceChildren();
    options.hidden = step.kind !== "predict";
    if (step.kind === "predict" && step.guess) {
      const which = step.guess;
      OPTIONS[which].forEach((o, k) => {
        const b = h(doc, "button", { type: "button", class: "opt", "aria-pressed": String(guesses[which] === k) },
          h(doc, "span", { class: "opt-key", "aria-hidden": "true" }, String(k + 1)), o.label);
        b.addEventListener("click", () => pick(k));
        options.append(b);
      });
    }
    dots.forEach((d, i) => {
      d.dataset["state"] = i < at ? "done" : i === at ? "now" : "todo";
      if (i === at) d.setAttribute("aria-current", "step");
      else d.removeAttribute("aria-current");
    });
    back.disabled = at === 0;
    const last = at === list.length - 1;
    next.hidden = last;
    nextLabel.textContent = last ? "" : `Next: ${NEXT[step.kind] || "the takeaway"}`;
    if (step.kind === "reveal" && step.frame === "far") nextLabel.textContent = "Next: the takeaway";
    const blocked = needsGuess(at);
    next.setAttribute("aria-disabled", String(blocked));
    hint.textContent = blocked ? "Pick a guess first (keys one to three), then continue." : "";
  };

  const go = (i: number, animate: boolean): void => {
    if (i < 0 || i >= list.length) return;
    at = i;
    render();
    st.show(list[at]!, animate);
    selectKey(doc, list[at]!.bits);
  };
  const pick = (k: number): void => {
    const step = list[at]!;
    if (step.kind !== "predict" || !step.guess) return;
    guesses[step.guess] = k;
    render();
    options.querySelectorAll<HTMLButtonElement>(".opt")[k]?.focus();
  };

  back.addEventListener("click", () => go(at - 1, true));
  next.addEventListener("click", () => {
    if (needsGuess(at)) {
      hint.textContent = "Pick a guess first (keys one to three), then continue.";
      return;
    }
    go(at + 1, true);
  });

  const body = h(doc, "div", { class: "lesson" }, panel, st.el);
  body.addEventListener("keydown", (event) => {
    const t = event.target as HTMLElement | null;
    if (event.altKey || event.ctrlKey || event.metaKey || t?.closest("input, textarea, select, .slip")) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      next.click();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(at - 1, true);
    } else if (/^[1-3]$/.test(event.key) && list[at]?.kind === "predict") {
      event.preventDefault();
      pick(Number(event.key) - 1);
    }
  });
  // The header's key selector, when the reader changes it, moves the lesson to that key's
  // first step (records the lesson does not show, in CPU core-years, leave it where it is).
  doc.addEventListener("change", (event) => {
    const t = event.target as HTMLSelectElement | null;
    if (t?.id !== "key-size") return;
    const bits = Number(t.value);
    if (list[at]?.bits === bits) return;
    const i = list.findIndex((x) => x.bits === bits);
    if (i >= 0) go(i, true);
  });
  render();
  st.show(list[0]!, false);

  const keys = h(doc, "p", { class: "keys" },
    h(doc, "span", {}, h(doc, "kbd", {}, "←"), h(doc, "kbd", {}, "→"), " step"),
    h(doc, "span", {}, h(doc, "kbd", {}, "1"), h(doc, "kbd", {}, "2"), h(doc, "kbd", {}, "3"), " pick a guess"),
    h(doc, "span", {}, "Every number opens to show its source."));
  return { track, body, keys };
}

export function scaleScene(doc: Document): HTMLElement {
  const anchors = results.scale.anchors;
  const top = anchors.reduce((best, a, i) => (a.bits > (anchors[best]?.bits ?? 0) ? i : best), 0);
  const far = results.scale.projections.findIndex((p) => p.bits === Math.max(...results.scale.projections.map((q) => q.bits)));
  const statement = [
    "Not RSA-", cite(doc, "results", `scale.projections.${far}.bits`, "plain"), ". The largest RSA number factored in public is ",
    cite(doc, "results", `scale.anchors.${top}.name`, "text"), " (", cite(doc, "results", `scale.anchors.${top}.bits`, "int"),
    " bits), reported at about ", cite(doc, "results", `scale.anchors.${top}.reported_total`, "sig3", anchors[top]?.source_ids ?? []),
    " GPU-years.",
  ];
  const l = lesson(doc);
  const measure = table(doc);
  const section = clause(doc, 1, SCALE, "Has RSA been broken?", statement, l.track, l.body, l.keys, measure, technical(doc));
  section.classList.add("lesson-clause");
  // The lesson comes first; the Statement of Result (the sentence to cite) follows it, above the table.
  const stmt = section.querySelector(":scope > .stmt");
  if (stmt) section.insertBefore(stmt, measure);
  onKey(doc, (bits) => {
    section.querySelectorAll<HTMLTableRowElement>("tr[data-bits]").forEach((tr) => {
      if (Number(tr.dataset["bits"]) === bits) tr.setAttribute("data-key", "on");
      else tr.removeAttribute("data-key");
    });
  });
  return section;
}
