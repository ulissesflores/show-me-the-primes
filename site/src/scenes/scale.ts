// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Scene 1, Scale: the Table of Measured Values. Records are reported totals; projections
 * are labelled extrapolations with their stated range. Only GPU-years go on the log ruler:
 * CPU core-years are listed, never converted. Below it, a field of dots, one per GPU-year:
 * a three.js plate where WebGL is available (scenes/plate3d.ts), the SVG rows otherwise.
 */
import { results } from "../data/sources";
import { clause, layer, onKey, selectKey, type Clause } from "../frame";
import { h, s } from "../lib/dom";
import { clusterFor, clusters, type Cluster } from "../lib/plate";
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
  const cap = h(doc, "div", { class: "cap" }, h(doc, "span", { class: "lab" }, "Table of measured values"),
    h(doc, "span", { class: "legend" }, h(doc, "span", {}, mark(doc, true), "reported measurement"),
      h(doc, "span", {}, mark(doc, false), "projection (extrapolation)")));
  return h(doc, "div", { class: "measure" }, cap,
    h(doc, "div", { class: "table-wrap", role: "region", "aria-label": "Table of measured values", tabindex: "0" },
      tableRoles(h(doc, "table", { class: "cert values" }, h(doc, "caption", { class: "sr-only" }, "Table of measured values: records and projections"), head, body))));
}

const COLS = 50;
const PITCH = 7;

/** One dot per GPU-year; a fractional year is a clipped dot; projected years are open, the range dashed. */
function dotGroup(doc: Document, key: string, filled: number, ranged: number, measured: boolean): SVGElement {
  const total = Math.ceil(filled + ranged);
  const rows = Math.ceil(total / COLS);
  const dots: SVGElement[] = [];
  for (let k = 0; k < total; k += 1) {
    const cx = 4 + (k % COLS) * PITCH;
    const cy = 4 + Math.floor(k / COLS) * PITCH;
    // Only a projection has a range; a measured total ends in a filled (possibly cut) dot.
    const inRange = ranged > 0 && k >= Math.floor(filled);
    const cls = !inRange ? (measured ? "d d-m" : "d d-p") : "d d-r";
    const end = inRange ? filled + ranged : filled;
    const frac = k + 1 > end ? end - k : 1;
    if (frac < 1) {
      const clip = `clip-${key}-${k}`;
      dots.push(s(doc, "clipPath", { id: clip }, s(doc, "rect", { x: cx - 3, y: cy - 3, width: 6 * frac, height: 6 })));
      dots.push(s(doc, "circle", { cx, cy, r: 2.4, class: cls, "clip-path": `url(#${clip})` }));
    } else {
      dots.push(s(doc, "circle", { cx, cy, r: 2.4, class: cls }));
    }
  }
  const height = rows * PITCH + 2;
  return s(doc, "svg", { viewBox: `0 0 ${COLS * PITCH + 2} ${height}`, width: COLS * PITCH + 2, height, class: "dots", "aria-hidden": "true" }, ...dots);
}

/** What the plate shows at each step, in words: the numbers stay in the rows below it. */
export function plateSay(c: Cluster | undefined): string {
  if (!c) return "This key's record is in CPU core-years, which are never placed on the GPU plate; the plate stays on the smallest GPU record.";
  if (c.outline) {
    return "A projection too large to draw: only its outline, the solid circle for the low end of the stated range and the dashed one for the high end. "
      + "The clouds of the steps before it are too small to show at this scale: the small ring marks where they are, and nothing is enlarged.";
  }
  if (!c.measured) return "A projection: open dots up to the low end of the stated range, dashed dots for the rest of it. The records are the small discs at the left.";
  return Number.isInteger(c.filled)
    ? "A reported record: every dot is drawn, filled."
    : "A reported record: every dot is drawn, filled; the last one is cut, because the total is not a whole number of years.";
}

/**
 * The three.js plate: one disc per GPU-year row, the camera stepping back as the key grows.
 * The canvas is decorative (aria-hidden); the step buttons, the spoken legend and the rows
 * below carry the same content. three.js loads only when the figure comes near the viewport.
 */
function plate(doc: Document, fig: HTMLElement): HTMLElement {
  const all = clusters();
  const canvas = h(doc, "canvas", { class: "plate", "aria-hidden": "true" });
  const say = h(doc, "p", { class: "plate-say", "aria-live": "polite" });
  const steps = h(doc, "div", { class: "plate-steps", role: "group", "aria-label": "Step the plate through the key sizes" });
  const buttons = all.map((c) => {
    const b = h(doc, "button", { type: "button", "aria-pressed": "false", "data-bits": String(c.bits) }, c.name);
    b.addEventListener("click", () => selectKey(doc, c.bits)); // focus stays on the button
    steps.append(b);
    return b;
  });
  let bits = 0;
  let view: Awaited<ReturnType<typeof import("./plate3d").mountPlate>> = null;
  const reduced = (): boolean => doc.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const own = (): Cluster | undefined => all.find((c) => c.bits === bits);
  onKey(doc, (next) => {
    bits = next;
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset["bits"]) === bits)));
    say.textContent = plateSay(own());
    const target = clusterFor(all, bits);
    if (view && target) view.show(target, !reduced());
  });

  const mount = async (): Promise<void> => {
    const ink = doc.defaultView?.getComputedStyle(doc.documentElement);
    const tokens = { stamp: ink?.getPropertyValue("--stamp").trim() || "#2e4fa3", ink: ink?.getPropertyValue("--ink").trim() || "#14213d" };
    try {
      const { mountPlate } = await import("./plate3d");
      view = await mountPlate(canvas, all, tokens);
    } catch {
      view = null; // three.js failed to load or to start: the SVG rows stay
    }
    if (!view) return;
    fig.setAttribute("data-mode", "webgl");
    const target = clusterFor(all, bits);
    if (target) view.show(target, false);
  };
  // A lost GPU context leaves a blank canvas: fall back to the SVG rows.
  canvas.addEventListener("webglcontextlost", () => fig.setAttribute("data-mode", "svg"));
  const IO = (doc.defaultView as (Window & typeof globalThis) | null)?.IntersectionObserver as typeof IntersectionObserver | undefined;
  if (IO) {
    const io = new IO((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      void mount();
    }, { rootMargin: "400px 0px" });
    queueMicrotask(() => io.observe(fig));
  }
  return h(doc, "div", { class: "plate-wrap" }, canvas, steps, say);
}

function dotField(doc: Document): HTMLElement {
  const gpuAnchors = results.scale.anchors.map((a, i) => ({ a, i })).filter(({ a }) => a.unit === "GPU-years");
  const fig = h(doc, "figure", { class: "dotfield", "data-mode": "svg" },
    h(doc, "figcaption", {}, h(doc, "span", { class: "lab" }, "One dot is one GPU-year"),
      " Filled dots are reported work; open dots are a projection, and the dashed ones its stated range."));
  fig.append(plate(doc, fig));
  for (const { a, i } of gpuAnchors) {
    fig.append(h(doc, "div", { class: "dotrow" },
      h(doc, "p", {}, cite(doc, "results", `scale.anchors.${i}.name`, "text"), ": ",
        cite(doc, "results", `scale.anchors.${i}.reported_total`, "sig3", a.source_ids), " GPU-years"),
      dotGroup(doc, `a${i}`, a.reported_total, 0, true)));
  }
  results.scale.projections.forEach((p, i) => {
    const base = `scale.projections.${i}`;
    if (p.status === "near calibration anchor") return;
    if (p.cost_gpu_years.max < 1e5) {
      fig.append(h(doc, "div", { class: "dotrow" },
        h(doc, "p", {}, "RSA-", cite(doc, "results", `${base}.bits`, "plain"), ": ",
          cite(doc, "results", `${base}.cost_gpu_years.min`, "sig3"), " to ", cite(doc, "results", `${base}.cost_gpu_years.max`, "sig3"), " GPU-years"),
        dotGroup(doc, `p${i}`, p.cost_gpu_years.min, p.cost_gpu_years.max - p.cost_gpu_years.min, false)));
    } else {
      fig.append(h(doc, "p", { class: "dotrow off" }, "RSA-", cite(doc, "results", `${base}.bits`, "plain"), " would need ",
        cite(doc, "results", `${base}.cost_gpu_years.min`, "words"), " to ", cite(doc, "results", `${base}.cost_gpu_years.max`, "words"),
        " dots. They cannot be drawn on this page or on any page."));
    }
  });
  return fig;
}

function technical(doc: Document): HTMLDetailsElement {
  const m = "scale.model";
  return layer(doc, "Technical layer: how the projections are made, and how to cite them",
    h(doc, "p", {}, "Model: ", cite(doc, "results", `${m}.formula`, "text"), ", with c = ", cite(doc, "results", `${m}.c`, "exact"), "."),
    h(doc, "p", {}, "Status: ", cite(doc, "results", `${m}.extrapolation`, "text"), "."),
    h(doc, "p", {}, "GPU models: ", cite(doc, "results", `${m}.note_gpu_models`, "text"), "."),
    h(doc, "p", {}, "CPU class: ", cite(doc, "results", `${m}.cpu_extrapolation`, "text"), "."),
    h(doc, "p", {}, "Cite as: Show Me the Primes, output/results.json, key scale; the seal in the running head identifies the frozen version."),
  );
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
  const section = clause(doc, 1, SCALE, "Has RSA been broken?", statement,
    h(doc, "p", { class: "prose lede" },
      "Each figure below is either a reported measurement or a labelled extrapolation, and each one opens to show where it came from. ",
      "The records climb slowly. The distance from the last record to the keys in use today is not one more clever trick: it is a wall of work."),
    table(doc),
    h(doc, "p", { class: "ruler-note" }, "Ruler: GPU-years on a log scale, one tick per factor of ten, from one GPU-year to ten trillion. ",
      "A dot is a single reported value; a bracket is the stated range, drawn at its real width even when that is a hairline."),
    dotField(doc),
    technical(doc),
  );
  onKey(doc, (bits) => {
    section.querySelectorAll<HTMLTableRowElement>("tr[data-bits]").forEach((tr) => {
      if (Number(tr.dataset["bits"]) === bits) tr.setAttribute("data-key", "on");
      else tr.removeAttribute("data-key");
    });
  });
  return section;
}
