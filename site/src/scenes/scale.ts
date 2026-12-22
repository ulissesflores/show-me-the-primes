// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Scene 1, Scale, as a lesson read by scrolling: beats on the left (the unit, the record, two
 * predictions, their answers, the takeaway) and an isometric bench pinned on the right where one
 * block is one GPU-year (scenes/bench3d.ts, three.js, loaded on demand). The beats carry
 * every word and number; the bench is decorative (aria-hidden) and its caption says what it
 * shows. Without WebGL the stage keeps the chips and the caption. Below the lesson: the
 * Statement of Result, the Table of Measured Values (the full text version) and the
 * technical layer. No number is typed: each one is a bound, traceable `cite`.
 */
import { at, results } from "../data/sources";
import { clause, layer, onKey, selectKey, type Clause } from "../frame";
import { BLOCK, OPTIONS, clusters, dotCount, rightOption, steps, type Cluster, type Step } from "../lib/bench";
import { rich, t, tf, type Key } from "../i18n";
import { h, s, type Child } from "../lib/dom";
import { format } from "../lib/num";
import { tableRoles } from "../lib/table";
import { cite } from "../lib/trace";

export const SCALE: Clause = { id: "scale", get short() { return t("scale.short"); } };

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

/**
 * Portuguese puts "de" between a number said in words and its noun ("1,05 trilhão de GPU-anos",
 * "1,17 bilhão de vezes") but not after digits ("900 GPU-anos"). `words` turns to words from a
 * million up (lib/num.ts), so the value decides which entry is read (`.small` or `.big`).
 */
const WORDS_FROM = 1e6;
const form = (v: unknown): "small" | "big" => (Math.abs(Number(v)) >= WORDS_FROM ? "big" : "small");
const gpuYears = (v: number): string => t(`scale.unit.gpuYears.${form(v)}`);
const times = (v: unknown): string => t(`scale.times.${form(v)}`);
const timesBare = (v: unknown): string => t(`scale.timesBare.${form(v)}`);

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
        h(doc, "span", { class: "sr-only" }, ` ${t("scale.table.measuredSr")}`)),
      h(doc, "td", { class: "n" }, cite(doc, "results", `${base}.bits`, "int")),
      h(doc, "td", {}, h(doc, "span", { class: "qty" },
        ...rich(gpu ? "scale.table.qty.gpu" : "scale.table.qty.cpu", { total: cite(doc, "results", `${base}.reported_total`, "sig3", a.source_ids) })), h(doc, "small", {}, a.hardware)),
      h(doc, "td", { class: "rul" }, gpu ? ruler(doc, point(doc, a.reported_total))
        : h(doc, "small", { class: "off" }, t("scale.table.offRuler"))),
      h(doc, "td", { class: "src" }, srcId(doc, base)),
    ));
  });
  results.scale.projections.forEach((p, i) => {
    if (p.status === "near calibration anchor") return; // RSA-270 check row lives in the technical layer
    const base = `scale.projections.${i}`;
    const big = p.cost_gpu_years.max >= 1e9;
    body.append(h(doc, "tr", { "data-bits": String(p.bits) },
      h(doc, "th", { scope: "row" }, mark(doc, false), "RSA-", cite(doc, "results", `${base}.bits`, "plain"),
        h(doc, "span", { class: "sr-only" }, ` ${t("scale.table.projectedSr")}`)),
      h(doc, "td", { class: "n" }, cite(doc, "results", `${base}.bits`, "int")),
      h(doc, "td", {}, h(doc, "span", { class: "qty" }, ...rich("scale.table.range", {
        min: cite(doc, "results", `${base}.cost_gpu_years.min`, big ? "words" : "sig3"),
        max: cite(doc, "results", `${base}.cost_gpu_years.max`, big ? "words" : "sig3"),
        unit: gpuYears(p.cost_gpu_years.max),
      })), h(doc, "small", {}, t("scale.table.unvalidated"))),
      h(doc, "td", { class: "rul" }, ruler(doc, bracket(doc, p.cost_gpu_years.min, p.cost_gpu_years.max))),
      h(doc, "td", { class: "src" }, srcId(doc, base)),
    ));
  });
  const head = h(doc, "thead", {}, h(doc, "tr", {},
    ...([0, 1, 2, 3, 4] as const).map((k) => h(doc, "th", { scope: "col" }, t(`scale.table.head.${k}`)))));
  const cap = h(doc, "div", { class: "cap" }, h(doc, "h2", { class: "cap-title" }, t("scale.table.title")),
    h(doc, "span", { class: "legend" }, h(doc, "span", {}, mark(doc, true), t("scale.table.legend.measured")),
      h(doc, "span", {}, mark(doc, false), t("scale.table.legend.projected"))));
  return h(doc, "div", { class: "measure card" }, cap,
    h(doc, "div", { class: "table-wrap", role: "region", "aria-label": t("scale.table.region"), tabindex: "0" },
      tableRoles(h(doc, "table", { class: "cert values" }, h(doc, "caption", { class: "sr-only" }, t("scale.table.caption")), head, body))),
    h(doc, "p", { class: "ruler-note" }, t("scale.table.rulerNote")));
}

function technical(doc: Document): HTMLDetailsElement {
  const m = "scale.model";
  return layer(doc, t("scale.tech.summary"),
    h(doc, "p", {}, ...rich("scale.tech.model", { formula: cite(doc, "results", `${m}.formula`, "text"), c: cite(doc, "results", `${m}.c`, "exact") })),
    h(doc, "p", {}, ...rich("scale.tech.status", { text: cite(doc, "results", `${m}.extrapolation`, "text") })),
    h(doc, "p", {}, ...rich("scale.tech.gpuModels", { text: cite(doc, "results", `${m}.note_gpu_models`, "text") })),
    h(doc, "p", {}, ...rich("scale.tech.cpuClass", { text: cite(doc, "results", `${m}.cpu_extrapolation`, "text") })),
    h(doc, "p", {}, t("scale.tech.cite")),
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

/** The same name as one node, for a slot in a sentence (a fragment dissolves into its parent). */
function keyNode(doc: Document, bits: number): DocumentFragment {
  const frag = doc.createDocumentFragment();
  frag.append(...keyName(doc, bits).filter((c): c is Node | string => Boolean(c)));
  return frag;
}

const tag = (kind: Step["kind"]): string => t(`scale.tag.${kind}`);

/** What the bench shows at each step, in words (the canvas itself is hidden from assistive tech). */
export function benchSay(step: Step): string {
  switch (step.kind) {
    case "how": return t("scale.bench.how");
    case "record": return t("scale.bench.record");
    case "predict": return t(step.guess === "mid" ? "scale.bench.predictMid" : "scale.bench.predictFar");
    case "reveal": return t(step.frame === "far" ? "scale.bench.revealFar" : "scale.bench.revealMid");
    case "takeaway": return t("scale.bench.takeaway");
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
    if (g === undefined) return h(doc, "p", { class: "verdict skipped" }, t("scale.verdict.skipped"));
    const ok = g === right;
    return h(doc, "p", { class: ok ? "verdict ok" : "verdict miss" },
      h(doc, "strong", {}, `${t(ok ? "scale.verdict.ok" : "scale.verdict.miss")} `),
      tf("scale.verdict.guess", {
        guess: OPTIONS[which][g]?.label.toLowerCase() ?? "",
        answer: OPTIONS[which][right]?.label.toLowerCase() ?? "",
      }));
  };
  const bitsOf = (i: number): Child => cite(doc, "results", `scale.projections.${i}.bits`, "plain");
  switch (step.kind) {
    case "how":
      return {
        title: [t("scale.how.title")],
        body: [
          P(t("scale.how.p1")),
          P(...rich("scale.how.p2", {
            name: keyNode(doc, sc.anchors[first]!.bits),
            bits: cite(doc, "results", `scale.anchors.${first}.bits`, "int"),
            total: cite(doc, "results", `scale.anchors.${first}.reported_total`, "sig3", ids(first)),
          })),
        ],
      };
    case "record":
      return {
        title: [t("scale.record.title")],
        body: [
          P(...rich("scale.record.p1", {
            name: keyNode(doc, sc.anchors[rec]!.bits),
            bits: cite(doc, "results", `scale.anchors.${rec}.bits`, "int"),
            total: cite(doc, "results", `scale.anchors.${rec}.reported_total`, "sig3", ids(rec)),
          })),
          P(t("scale.record.p2")),
        ],
      };
    case "predict":
      return step.guess === "mid"
        ? {
          title: rich("scale.predictMid.title", { bits: bitsOf(mid), gap: cite(doc, "derived", "scale.bits_record_to_mid", "int") }),
          body: [P(t("scale.predictMid.p1"))],
        }
        : {
          title: rich("scale.predictFar.title", { far: bitsOf(far), gap: cite(doc, "derived", "scale.bits_mid_to_far", "int"), mid: bitsOf(mid) }),
          body: [P(t("scale.predictFar.p1"))],
        };
    case "reveal":
      return step.guess === "mid"
        ? {
          title: rich("scale.revealMid.title", {
            min: cite(doc, "derived", "scale.mid_over_record.min", "sig3"),
            max: cite(doc, "derived", "scale.mid_over_record.max", "sig3"),
            times: times(at("derived", "scale.mid_over_record.max")),
          }),
          body: [
            verdict("mid"),
            P(...rich("scale.revealMid.p1", {
              min: cite(doc, "results", `scale.projections.${mid}.cost_gpu_years.min`, "sig3"),
              max: cite(doc, "results", `scale.projections.${mid}.cost_gpu_years.max`, "sig3"),
              unit: gpuYears(sc.projections[mid]!.cost_gpu_years.max),
              bits: bitsOf(mid),
            })),
          ],
        }
        : {
          title: rich("scale.revealFar.title", { n: cite(doc, "derived", "scale.far_over_mid", "words"), times: times(at("derived", "scale.far_over_mid")) }),
          body: [
            verdict("far"),
            P(...rich("scale.revealFar.p1", {
              min: cite(doc, "results", `scale.projections.${far}.cost_gpu_years.min`, "words"),
              max: cite(doc, "results", `scale.projections.${far}.cost_gpu_years.max`, "words"),
              unit: gpuYears(sc.projections[far]!.cost_gpu_years.max),
            })),
            P(t("scale.revealFar.p2")),
          ],
        };
    case "takeaway":
      return {
        title: rich("scale.takeaway.title", { bits: bitsOf(far) }),
        body: [
          P(...rich("scale.takeaway.p1", {
            name: keyNode(doc, sc.anchors[rec]!.bits),
            total: cite(doc, "results", `scale.anchors.${rec}.reported_total`, "sig3", ids(rec)),
            n: cite(doc, "derived", "scale.far_over_mid", "words"),
            times: timesBare(at("derived", "scale.far_over_mid")),
            mid: bitsOf(mid),
          })),
          P(...rich("scale.takeaway.p2", { bits: bitsOf(mid), link: h(doc, "a", { href: "#todo" }, t("scale.takeaway.link")) })),
        ],
      };
  }
}

/** The chips over the stage: the key of the step and what is known about it. */
function chips(doc: Document, step: Step): HTMLElement {
  const chip = (label: string, hot: boolean, ...value: Child[]): HTMLElement =>
    h(doc, "li", { class: hot ? "chip hot" : "chip" }, h(doc, "span", { class: "chip-k" }, label), h(doc, "span", { class: "chip-v" }, ...value));
  const list = h(doc, "ul", { class: "chips", "aria-label": t("scale.chips.aria") });
  const a = anchorAt(step.bits);
  list.append(chip(t("scale.chip.key"), false, ...keyName(doc, step.bits)));
  if (a >= 0) {
    const ids = results.scale.anchors[a]?.source_ids ?? [];
    list.append(chip(t("scale.chip.gpuYears"), true, cite(doc, "results", `scale.anchors.${a}.reported_total`, "sig3", ids)),
      chip(t("scale.chip.status"), false, t("scale.chip.factored")));
    return list;
  }
  const p = projAt(step.bits);
  const big = (results.scale.projections[p]?.cost_gpu_years.max ?? 0) >= 1e9;
  if (step.kind === "predict") {
    list.append(chip(t("scale.chip.gpuYears"), true, t("scale.chip.guessFirst")), chip(t("scale.chip.status"), false, t("scale.chip.projection")));
    return list;
  }
  const base = `scale.projections.${p}`;
  list.append(
    chip(t("scale.chip.gpuYears"), true, ...rich("scale.chip.range", {
      min: cite(doc, "results", `${base}.cost_gpu_years.min`, big ? "words" : "sig3"),
      max: cite(doc, "results", `${base}.cost_gpu_years.max`, big ? "words" : "sig3"),
    })),
    chip(t("scale.chip.cost"), false, ...rich("scale.chip.range", {
      min: cite(doc, "results", `${base}.cost_usd.min`, "usdWords"),
      max: cite(doc, "results", `${base}.cost_usd.max`, "usdWords"),
    })),
    chip(t("scale.chip.status"), false, t("scale.chip.projectionUnvalidated")),
  );
  return list;
}

/** The isometric bench and what goes over it; three.js starts when it comes near the viewport. */
function stage(doc: Document, all: readonly Cluster[]): {
  el: HTMLElement; show: (step: Step, animate: boolean) => void; zoom: (delta: 1 | -1) => void;
} {
  const canvas = h(doc, "canvas", { class: "bench", "aria-hidden": "true" });
  const pins = all.map((c, i) => h(doc, "span", { class: "pin", "data-i": String(i), hidden: "" }, c.name));
  const ask = h(doc, "span", { class: "pin ask", "data-i": "ask", hidden: "" }, t("scale.stage.ask"));
  const ring = h(doc, "span", { class: "ring", hidden: "" });
  const view = h(doc, "div", { class: "stage-view" }, canvas, h(doc, "div", { class: "pins", "aria-hidden": "true" }, ...pins, ask, ring));
  const chipSlot = h(doc, "div", { class: "chip-slot" });
  const say = h(doc, "figcaption", { class: "stage-say prose" });
  // The powers-of-ten dive over the RSA-2048 square: farther, closer, and what one dot is now.
  // Outside .prose (it carries digits): every number in it is computed from results.json.
  const zoomOut = h(doc, "button", { type: "button", class: "zbtn", "aria-label": t("scale.zoom.out") }, "−");
  const zoomIn = h(doc, "button", { type: "button", class: "zbtn", "aria-label": t("scale.zoom.in") }, "+");
  const replay = h(doc, "button", { type: "button", class: "zbtn", "aria-label": t("scale.zoom.replay") }, "↻");
  // The visible line changes level by level during the slow pull-back; a screen reader hears
  // only where the camera stops (zoomLive), not every power of ten on the way.
  const zoomSay = h(doc, "p", { class: "zoom-say", "aria-hidden": "true" });
  const zoomLive = h(doc, "p", { class: "sr-only", "aria-live": "polite" });
  const zoomBar = h(doc, "div", { class: "zoom", role: "group", "aria-label": t("scale.zoom.group"), hidden: "" },
    zoomOut, zoomIn, replay, zoomSay, zoomLive);
  const fig = h(doc, "figure", { class: "stage card", "data-mode": "text" }, chipSlot, view, zoomBar, say);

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

  const zoom = (delta: 1 | -1): void => {
    if (current?.frame === "far") bench?.zoom(delta, !reduced());
  };
  zoomIn.addEventListener("click", () => zoom(1));
  zoomOut.addEventListener("click", () => zoom(-1));
  replay.addEventListener("click", () => {
    if (current?.frame === "far") bench?.replay(!reduced());
  });

  const show = (step: Step, animate: boolean): void => {
    current = step;
    zoomBar.hidden = !(bench && step.frame === "far");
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
        record: tok("--prime", "#bfe9d6"), projection: tok("--coral", "#ff7a59"), pale: tok("--coral-soft", "#6e3f34"),
        bench: tok("--bench", "#34303f"), ink: tok("--on-fill", "#1d1b24"), outline: tok("--ink", "#f6f1e7"), figure: tok("--rose", "#f6f1e7"), card: tok("--card", "#24212c"),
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
        pin.hidden = !(i < st.shown && (st.frame !== "far" || f.benchPx > 200));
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
      ring.hidden = !(st.frame === "far" && f.benchPx < 24);
      if (!ring.hidden) {
        const last = all.at(-1)!;
        const [px, py] = f.project((last.x0 + last.cols) / 2, 0, 3);
        rules.push(`.pins .ring{translate:${px.toFixed(1)}px ${py.toFixed(1)}px}`);
        canvas.setAttribute("data-mark", `${Math.round(px)},${Math.round(py)}`);
      } else canvas.removeAttribute("data-mark");
      sheet.replaceSync(rules.join("\n"));
      zoomBar.hidden = st.frame !== "far";
      fig.setAttribute("data-settled", String(f.settled));
      if (f.level !== null) {
        const text = dotSay(f.level, f.settled && f.zoomAt >= f.zoomMax);
        if (zoomSay.textContent !== text) zoomSay.textContent = text;
        if (f.settled) {
          zoomOut.disabled = f.zoomAt <= 0;
          zoomIn.disabled = f.zoomAt >= f.zoomMax;
          if (zoomLive.textContent !== text) zoomLive.textContent = text;
        }
      }
    });
    fig.setAttribute("data-mode", "webgl");
    if (current) show(current, false);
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
  return { el: fig, show, zoom };
}

/** What one dot stands for at a dive level, and how many fill the square: "1 ponto = 10 milhões de GPU-anos · …". */
export function dotSay(level: number, atBench: boolean): string {
  const { per, min, max } = dotCount(level);
  if (atBench) return t("scale.dot.bench");
  const unit = per === 1 ? t("scale.dot.unit.one") : tf(`scale.dot.unit.${form(per)}`, { n: format(per, per >= WORDS_FROM ? "words" : "int") });
  const count = tf(`scale.dot.count.${form(max)}`, { min: format(min, "words"), max: format(max, "words") });
  return tf("scale.dot.line", { unit, count });
}

/**
 * The lesson as scroll, like the RSA chapter: one beat per step on the left, the bench pinned on
 * the right. The beat read mid-screen drives the bench and the header selector. A guess never
 * blocks the scroll: a skipped one is answered "Você pulou o palpite" in the answer beat.
 */
function lesson(doc: Document): { body: HTMLElement; keys: HTMLElement } {
  const all = clusters();
  const list = steps(all);
  const guesses: Guesses = {};
  const win = doc.defaultView;
  const st = stage(doc, all);
  st.el.classList.add("rig");
  let at = 0;

  const items = list.map((step, i) => h(doc, "li", { class: "beat", "data-beat": String(i), "data-kind": step.kind }));
  const fill = (i: number): void => {
    const step = list[i]!;
    const c = stepCopy(doc, step, guesses);
    const parts: Child[] = [
      h(doc, "span", { class: "beat-no", "aria-hidden": "true" }, String(i + 1)),
      h(doc, "p", { class: "beat-tag", "data-kind": step.kind }, tag(step.kind)),
      h(doc, "h3", { id: `scale-beat-${i}` }, ...c.title),
      ...c.body,
    ];
    if (step.kind === "predict" && step.guess) {
      const which = step.guess;
      parts.push(h(doc, "div", { class: "options", role: "group", "aria-labelledby": `scale-beat-${i}` },
        ...OPTIONS[which].map((o, k) => {
          const b = h(doc, "button", { type: "button", class: "opt", "aria-pressed": String(guesses[which] === k) },
            h(doc, "span", { class: "opt-key", "aria-hidden": "true" }, String(k + 1)), o.label);
          b.addEventListener("click", () => pick(i, k));
          return b;
        })));
    }
    items[i]!.replaceChildren(h(doc, "div", { class: "beat-in" }, ...parts));
  };
  const pick = (i: number, k: number): void => {
    const step = list[i]!;
    if (step.kind !== "predict" || !step.guess) return;
    guesses[step.guess] = k;
    fill(i);
    if (list[i + 1]?.kind === "reveal") fill(i + 1);
    items[i]!.querySelectorAll<HTMLButtonElement>(".opt")[k]?.focus();
  };
  const activate = (i: number, animate = true): void => {
    // The same beat again (the observer fires on any crossing) must not rebuild the stage's
    // chips: a reader tabbing through them would lose focus, and the dive would restart.
    if (i < 0 || i >= list.length || i === at) return;
    at = i;
    items.forEach((li, j) => li.toggleAttribute("data-on", j === i));
    st.show(list[i]!, animate);
    selectKey(doc, list[i]!.bits);
  };
  list.forEach((_, i) => fill(i));
  items[0]!.toggleAttribute("data-on", true);
  st.show(list[0]!, false);

  const body = h(doc, "div", { class: "machine-body", "data-mode": "text" }, st.el, h(doc, "ol", { class: "beats" }, ...items));
  body.addEventListener("keydown", (event) => {
    const el = event.target as HTMLElement | null;
    if (event.altKey || event.ctrlKey || event.metaKey || el?.closest("input, textarea, select, .slip")) return;
    const i = items.indexOf(el?.closest<HTMLLIElement>("li.beat") as HTMLLIElement);
    if (/^[1-3]$/.test(event.key) && list[i]?.kind === "predict") {
      event.preventDefault();
      pick(i, Number(event.key) - 1);
    } else if (["+", "=", "-"].includes(event.key) && list[at]?.frame === "far") {
      event.preventDefault();
      st.zoom(event.key === "-" ? -1 : 1);
    }
  });
  // The header's key selector, when the reader changes it, scrolls to that key's first beat
  // (records the lesson does not show, in CPU core-years, leave it where it is).
  doc.addEventListener("change", (event) => {
    const sel = event.target as HTMLSelectElement | null;
    if (sel?.id !== "key-size") return;
    const bits = Number(sel.value);
    if (list[at]?.bits === bits) return;
    const i = list.findIndex((x) => x.bits === bits);
    if (i < 0) return;
    activate(i);
    const reduced = win?.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true;
    items[i]!.scrollIntoView?.({ block: "center", behavior: reduced ? "auto" : "smooth" });
  });

  // Where the page can follow the scroll, the stage pins and the beat being read drives it;
  // elsewhere the beats and the stage simply stack. Same reading line as the RSA chapter.
  const IO = (win as (Window & typeof globalThis) | null)?.IntersectionObserver as typeof IntersectionObserver | undefined;
  if (win && IO) {
    body.setAttribute("data-mode", "canvas");
    // The pinned stage goes after the beats in the DOM (the grid still draws it at the right, or
    // on top on a phone): Tab reaches its number and zoom buttons after the last beat, which keeps
    // the RSA-2048 square on it. Before the beats, Tab met them showing a beat not yet read and
    // never reached the zoom at all (it is hidden until the far beats).
    body.append(st.el);
    const follow = new IO((entries) => {
      for (const e of entries) if (e.isIntersecting) activate(items.indexOf(e.target as HTMLLIElement));
    }, { rootMargin: win.matchMedia?.("(max-width: 59.99rem)").matches ? "-70% 0px -28% 0px" : "-48% 0px -48% 0px" });
    queueMicrotask(() => items.forEach((li) => follow.observe(li)));
  }

  const kbds = (...labels: string[]): DocumentFragment => {
    const frag = doc.createDocumentFragment();
    frag.append(...labels.map((k) => h(doc, "kbd", {}, k)));
    return frag;
  };
  const keys = h(doc, "p", { class: "keys" },
    h(doc, "span", {}, ...rich("scale.keys.pick", { keys: kbds("1", "2", "3") })),
    h(doc, "span", {}, ...rich("scale.keys.zoom", { keys: kbds("+", "−") })),
    h(doc, "span", {}, t("scale.keys.source")));
  return { body, keys };
}

/** RSA-2048's projected work in human terms: every number a bound cite backed by its locked fact. */
function humanScale(doc: Document): HTMLElement {
  const H = "human";
  /** The low and high end of one derived range, each a bound number backed by its locked fact. */
  const r = (key: string, how: "int" | "sig3" | "words", fact: string, min = "min", max = "max"): Record<string, Child> =>
    ({ [min]: cite(doc, "derived", `${H}.${key}.min`, how, [fact]), [max]: cite(doc, "derived", `${H}.${key}.max`, how, [fact]) });
  const li = (key: Key, slots: Record<string, Child>): HTMLElement => h(doc, "li", { class: "prose" }, ...rich(key, slots));
  return h(doc, "div", { class: "human card" },
    h(doc, "h2", { class: "cap-title" }, t("scale.human.title")),
    h(doc, "p", { class: "prose" }, t("scale.human.intro")),
    h(doc, "ul", { class: "human-list" },
      li("scale.human.universes", r("universes", "int", "human-age-universe")),
      li("scale.human.millionGpus", {
        ...r("million_gpus_years", "words", "human-age-homo-sapiens"),
        ...r("over_sapiens", "sig3", "human-age-homo-sapiens", "smin", "smax"),
        years: cite(doc, "derived", `${H}.sapiens_years`, "int", ["human-age-homo-sapiens"]),
      }),
      li("scale.human.electricity", {
        watts: cite(doc, "derived", `${H}.gpu_watts`, "int", ["human-h100-sxm-tdp"]),
        ...r("electricity_years", "int", "human-world-electricity"),
      }),
      li("scale.human.gdp", r("gdp_years", "int", "human-world-gdp")),
      li("scale.human.queue", r("queue_au", "sig3", "human-astronomical-unit")),
      li("scale.human.sand", { grains: cite(doc, "derived", `${H}.record_grains`, "sig3"), ...r("sand_m3", "sig3", "human-sand-grain-size") }),
    ),
    h(doc, "p", { class: "prose" }, t("scale.human.limits")),
    h(doc, "p", { class: "ruler-note" }, t("scale.human.note")));
}

/** What did not hold: the failed registered predictions, in words (the numbers live in docs/findings.md). */
function failed(doc: Document): HTMLElement {
  const sc = results.scale;
  const bitsOf = (bits: number): Child => cite(doc, "results", `scale.projections.${sc.projections.findIndex((q) => q.bits === bits && q.status !== "near calibration anchor")}.bits`, "plain");
  return h(doc, "div", { class: "failed card" },
    h(doc, "h2", { class: "cap-title" }, t("scale.failed.title")),
    h(doc, "p", { class: "prose" }, t("scale.failed.p1")),
    h(doc, "p", { class: "prose" }, ...rich("scale.failed.p2", { mid: bitsOf(1024), far: bitsOf(2048) })),
    h(doc, "p", { class: "prose" }, ...rich("scale.failed.p3", {
      link: h(doc, "a", { href: "https://github.com/ulissesflores/show-me-the-primes/blob/main/docs/findings.md#what-did-not-hold" }, t("scale.failed.link")),
    })));
}

export function scaleScene(doc: Document): HTMLElement {
  const anchors = results.scale.anchors;
  const top = anchors.reduce((best, a, i) => (a.bits > (anchors[best]?.bits ?? 0) ? i : best), 0);
  const far = results.scale.projections.findIndex((p) => p.bits === Math.max(...results.scale.projections.map((q) => q.bits)));
  const statement = rich("scale.statement", {
    far: cite(doc, "results", `scale.projections.${far}.bits`, "plain"),
    name: cite(doc, "results", `scale.anchors.${top}.name`, "text"),
    bits: cite(doc, "results", `scale.anchors.${top}.bits`, "int"),
    total: cite(doc, "results", `scale.anchors.${top}.reported_total`, "sig3", anchors[top]?.source_ids ?? []),
  });
  const l = lesson(doc);
  const measure = table(doc);
  const section = clause(doc, SCALE, t("scale.title"), statement, l.body, l.keys, humanScale(doc), failed(doc), measure, technical(doc));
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
