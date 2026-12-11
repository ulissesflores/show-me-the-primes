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
import { h, s, type Child } from "../lib/dom";
import { format } from "../lib/num";
import { tableRoles } from "../lib/table";
import { cite } from "../lib/trace";

export const SCALE: Clause = { id: "scale", short: "Quão longe" };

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
 * million up (lib/num.ts), so the value decides.
 */
const de = (v: number): string => (Math.abs(v) >= 1e6 ? " de" : "");
const gpuYears = (v: number): string => `${de(v)} GPU-anos`;
const times = (v: unknown): string => `${de(Number(v))} vezes mais`;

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
        h(doc, "span", { class: "sr-only" }, " (medição relatada)")),
      h(doc, "td", { class: "n" }, cite(doc, "results", `${base}.bits`, "int")),
      h(doc, "td", {}, h(doc, "span", { class: "qty" }, cite(doc, "results", `${base}.reported_total`, "sig3", a.source_ids), " ",
        gpu ? "GPU-anos" : "anos-núcleo de CPU"), h(doc, "small", {}, a.hardware)),
      h(doc, "td", { class: "rul" }, gpu ? ruler(doc, point(doc, a.reported_total))
        : h(doc, "small", { class: "off" }, "anos-núcleo de CPU: fora da régua de GPU")),
      h(doc, "td", { class: "src" }, srcId(doc, base)),
    ));
  });
  results.scale.projections.forEach((p, i) => {
    if (p.status === "near calibration anchor") return; // RSA-270 check row lives in the technical layer
    const base = `scale.projections.${i}`;
    const big = p.cost_gpu_years.max >= 1e9;
    body.append(h(doc, "tr", { "data-bits": String(p.bits) },
      h(doc, "th", { scope: "row" }, mark(doc, false), "RSA-", cite(doc, "results", `${base}.bits`, "plain"),
        h(doc, "span", { class: "sr-only" }, " (projeção, extrapolação)")),
      h(doc, "td", { class: "n" }, cite(doc, "results", `${base}.bits`, "int")),
      h(doc, "td", {}, h(doc, "span", { class: "qty" }, cite(doc, "results", `${base}.cost_gpu_years.min`, big ? "words" : "sig3"), " a ",
        cite(doc, "results", `${base}.cost_gpu_years.max`, big ? "words" : "sig3"), gpuYears(p.cost_gpu_years.max)),
        h(doc, "small", {}, "extrapolação, não validada")),
      h(doc, "td", { class: "rul" }, ruler(doc, bracket(doc, p.cost_gpu_years.min, p.cost_gpu_years.max))),
      h(doc, "td", { class: "src" }, srcId(doc, base)),
    ));
  });
  const head = h(doc, "thead", {}, h(doc, "tr", {},
    ...["Item", "Bits", "Custo relatado ou projetado", "GPU-anos, régua logarítmica", "Fonte"].map((t) => h(doc, "th", { scope: "col" }, t))));
  const cap = h(doc, "div", { class: "cap" }, h(doc, "h2", { class: "cap-title" }, "Todos os números da aula, numa tabela só"),
    h(doc, "span", { class: "legend" }, h(doc, "span", {}, mark(doc, true), "medição relatada"),
      h(doc, "span", {}, mark(doc, false), "projeção (extrapolação)")));
  return h(doc, "div", { class: "measure card" }, cap,
    h(doc, "div", { class: "table-wrap", role: "region", "aria-label": "Tabela de valores medidos", tabindex: "0" },
      tableRoles(h(doc, "table", { class: "cert values" }, h(doc, "caption", { class: "sr-only" }, "Tabela de valores medidos: recordes e projeções"), head, body))),
    h(doc, "p", { class: "ruler-note" }, "Régua: GPU-anos em escala logarítmica, um traço a cada fator de dez. ",
      "Um ponto é um valor relatado; um colchete é a faixa declarada, desenhada na largura real mesmo quando vira um fio."));
}

function technical(doc: Document): HTMLDetailsElement {
  const m = "scale.model";
  return layer(doc, "Camada técnica: como as projeções são feitas e como citá-las",
    h(doc, "p", {}, "Modelo: ", cite(doc, "results", `${m}.formula`, "text"), ", com c = ", cite(doc, "results", `${m}.c`, "exact"), "."),
    h(doc, "p", {}, "Situação: ", cite(doc, "results", `${m}.extrapolation`, "text"), "."),
    h(doc, "p", {}, "Modelos de GPU: ", cite(doc, "results", `${m}.note_gpu_models`, "text"), "."),
    h(doc, "p", {}, "Classe de CPU: ", cite(doc, "results", `${m}.cpu_extrapolation`, "text"), "."),
    h(doc, "p", {}, "Como citar: Show Me the Primes, output/results.json, chave scale; o selo no cabeçalho identifica a versão congelada."),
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

const TAGS: Record<Step["kind"], string> = { how: "A unidade", record: "O recorde", predict: "Palpite", reveal: "A resposta", takeaway: "Conclusão" };

/** What the bench shows at each step, in words (the canvas itself is hidden from assistive tech). */
export function benchSay(step: Step): string {
  switch (step.kind) {
    case "how": return "A bancada mostra o primeiro recorde feito com GPUs: um bloco por GPU-ano, e o último bloco vem cortado. O bonequinho claro está ali para dar a escala.";
    case "record": return "Chega uma segunda pilha, maior: o recorde público.";
    case "predict": return step.guess === "mid"
      ? "O lugar da próxima pilha fica vazio até você dar o palpite."
      : "A bancada inteira está à vista. Dê o palpite antes de a câmera se mexer.";
    case "reveal": return step.frame === "far"
      ? "A câmera recua até caber o quadrado no chão, coberto de pontos: cada ponto junta muitos GPU-anos (quantos, diz a linha ao lado dos botões). Pontos cheios até a ponta baixa da faixa, claros até a ponta alta. A bancada inteira virou o pontinho dentro do anel, menor que um pixel; nada foi ampliado. Aproxime com o botão de mais: uma potência de dez por vez, até a bancada."
      : "A câmera recua. A pilha nova é cheia até a ponta baixa da faixa projetada e clara até a ponta alta.";
    case "takeaway": return "Os pontos do quadrado são o trabalho para a chave usada hoje; o pontinho no anel é tudo o que foi desenhado antes. Os botões de mais e de menos mergulham até a bancada e voltam.";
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
    if (g === undefined) return h(doc, "p", { class: "verdict skipped" }, "Você pulou o palpite. A resposta está abaixo.");
    const ok = g === right;
    return h(doc, "p", { class: ok ? "verdict ok" : "verdict miss" },
      h(doc, "strong", {}, ok ? "Acertou. " : "Quase. "),
      `Você chutou “${OPTIONS[which][g]?.label.toLowerCase()}”; o modelo diz “${OPTIONS[which][right]?.label.toLowerCase()}”.`);
  };
  switch (step.kind) {
    case "how":
      return {
        title: ["Um bloco é um GPU-ano"],
        body: [
          P("Com o melhor método clássico conhecido, o GNFS, fatorar uma chave RSA é uma pilha enorme de contas. Medimos essa pilha em GPU-anos: uma placa de vídeo (GPU) trabalhando um ano inteiro. Nesta bancada, cada bloco é um GPU-ano. Um computador quântico atacaria de outro jeito, e esta conta não vale para ele."),
          P(...keyName(doc, sc.anchors[first]!.bits), ", uma chave de ", cite(doc, "results", `scale.anchors.${first}.bits`, "int"), " bits, levou cerca de ",
            cite(doc, "results", `scale.anchors.${first}.reported_total`, "sig3", ids(first)), " GPU-anos. O último bloco vem cortado porque o total não fecha um ano inteiro."),
        ],
      };
    case "record":
      return {
        title: ["O maior número de desafio RSA fatorado em público"],
        body: [
          P(...keyName(doc, sc.anchors[rec]!.bits), ", de ", cite(doc, "results", `scale.anchors.${rec}.bits`, "int"), " bits, foi fatorado com cerca de ",
            cite(doc, "results", `scale.anchors.${rec}.reported_total`, "sig3", ids(rec)), " GPU-anos de trabalho, segundo a equipe que fez."),
          P("O GPU-ano soma o tempo de uso das placas: muitas GPUs por um ano ou uma GPU por muitos anos dão os mesmos blocos. Na prática, juntar mais GPUs não encurta o prazo na mesma proporção, e modelos diferentes de placa não rendem igual."),
        ],
      };
    case "predict":
      return step.guess === "mid"
        ? {
          title: ["RSA-", cite(doc, "results", `scale.projections.${mid}.bits`, "plain"), " tem só ", cite(doc, "derived", "scale.bits_record_to_mid", "int"),
            " bits a mais que o recorde. Quanto trabalho a mais?"],
          body: [P("Chute primeiro; depois a bancada mostra o que o modelo projeta. Errar faz parte da aula.")],
        }
        : {
          title: ["RSA-", cite(doc, "results", `scale.projections.${far}.bits`, "plain"), ", o tamanho usado hoje, tem mais ", cite(doc, "derived", "scale.bits_mid_to_far", "int"),
            " bits. Quanto trabalho a mais que o RSA-", cite(doc, "results", `scale.projections.${mid}.bits`, "plain"), "?"],
          body: [P("O primeiro salto foi pequeno em bits e grande em trabalho. Chute quanto cresce o segundo.")],
        };
    case "reveal":
      return step.guess === "mid"
        ? {
          title: ["Cerca de ", cite(doc, "derived", "scale.mid_over_record.min", "sig3"), " a ", cite(doc, "derived", "scale.mid_over_record.max", "sig3"), times(at("derived", "scale.mid_over_record.max"))],
          body: [
            verdict("mid"),
            P("O modelo projeta ", cite(doc, "results", `scale.projections.${mid}.cost_gpu_years.min`, "sig3"), " a ",
              cite(doc, "results", `scale.projections.${mid}.cost_gpu_years.max`, "sig3"), gpuYears(sc.projections[mid]!.cost_gpu_years.max), " para o RSA-", cite(doc, "results", `scale.projections.${mid}.bits`, "plain"),
              ": blocos cheios até a ponta baixa da faixa declarada e claros no resto dela."),
          ],
        }
        : {
          title: ["Cerca de ", cite(doc, "derived", "scale.far_over_mid", "words"), times(at("derived", "scale.far_over_mid"))],
          body: [
            verdict("far"),
            P(cite(doc, "results", `scale.projections.${far}.cost_gpu_years.min`, "words"), " a ", cite(doc, "results", `scale.projections.${far}.cost_gpu_years.max`, "words"),
              gpuYears(sc.projections[far]!.cost_gpu_years.max), ". Nenhuma bancada comporta isso: numa camada só, na mesma escala, os blocos cobririam o quadrado no chão. Cada ponto do quadrado junta muitos blocos; os botões de mais e de menos trocam a escala de dez em dez, até um ponto valer um GPU-ano."),
            P("Com a câmera longe o bastante para caber esse quadrado, a bancada inteira dos primeiros passos fica menor que um pixel. O anel marca onde ela está; nada foi ampliado."),
          ],
        };
    case "takeaway":
      return {
        title: ["Alguém fatorou o RSA-", cite(doc, "results", `scale.projections.${far}.bits`, "plain"), " em público? Não."],
        body: [
          P("O maior número de desafio RSA fatorado em público é o ", ...keyName(doc, sc.anchors[rec]!.bits), ", com cerca de ",
            cite(doc, "results", `scale.anchors.${rec}.reported_total`, "sig3", ids(rec)), " GPU-anos. A chave usada hoje está projetada em cerca de ",
            cite(doc, "derived", "scale.far_over_mid", "words"), times(at("derived", "scale.far_over_mid")).replace(" mais", ""), " o trabalho do RSA-", cite(doc, "results", `scale.projections.${mid}.bits`, "plain"), "."),
          P("Isso vale para o registro público: não prova que todo sistema com RSA está seguro, nem é motivo para adiar a troca para a criptografia pós-quântica. Chaves menores, como as de ", cite(doc, "results", `scale.projections.${mid}.bits`, "plain"), " bits que ainda restam em sistemas antigos, têm custo projetado muito menor e estão entre as primeiras a trocar; dados gravados hoje para serem decifrados depois também. ",
            h(doc, "a", { href: "#todo" }, "O que está em risco de verdade e o que fazer"), "."),
        ],
      };
  }
}

/** The chips over the stage: the key of the step and what is known about it. */
function chips(doc: Document, step: Step): HTMLElement {
  const chip = (label: string, hot: boolean, ...value: Child[]): HTMLElement =>
    h(doc, "li", { class: hot ? "chip hot" : "chip" }, h(doc, "span", { class: "chip-k" }, label), h(doc, "span", { class: "chip-v" }, ...value));
  const list = h(doc, "ul", { class: "chips", "aria-label": "Sobre esta chave" });
  const a = anchorAt(step.bits);
  list.append(chip("Chave", false, ...keyName(doc, step.bits)));
  if (a >= 0) {
    const ids = results.scale.anchors[a]?.source_ids ?? [];
    list.append(chip("GPU-anos", true, cite(doc, "results", `scale.anchors.${a}.reported_total`, "sig3", ids)), chip("Situação", false, "fatorada, relatada"));
    return list;
  }
  const p = projAt(step.bits);
  const big = (results.scale.projections[p]?.cost_gpu_years.max ?? 0) >= 1e9;
  if (step.kind === "predict") {
    list.append(chip("GPU-anos", true, "seu palpite primeiro"), chip("Situação", false, "projeção"));
    return list;
  }
  const base = `scale.projections.${p}`;
  list.append(
    chip("GPU-anos", true, cite(doc, "results", `${base}.cost_gpu_years.min`, big ? "words" : "sig3"), " a ", cite(doc, "results", `${base}.cost_gpu_years.max`, big ? "words" : "sig3")),
    chip("Custo indicativo", false, cite(doc, "results", `${base}.cost_usd.min`, "usdWords"), " a ", cite(doc, "results", `${base}.cost_usd.max`, "usdWords")),
    chip("Situação", false, "projeção, não validada"),
  );
  return list;
}

/** The isometric bench and what goes over it; three.js starts when it comes near the viewport. */
function stage(doc: Document, all: readonly Cluster[]): {
  el: HTMLElement; show: (step: Step, animate: boolean) => void; zoom: (delta: 1 | -1) => void;
} {
  const canvas = h(doc, "canvas", { class: "bench", "aria-hidden": "true" });
  const pins = all.map((c, i) => h(doc, "span", { class: "pin", "data-i": String(i), hidden: "" }, c.name));
  const ask = h(doc, "span", { class: "pin ask", "data-i": "ask", hidden: "" }, "?");
  const ring = h(doc, "span", { class: "ring", hidden: "" });
  const view = h(doc, "div", { class: "stage-view" }, canvas, h(doc, "div", { class: "pins", "aria-hidden": "true" }, ...pins, ask, ring));
  const chipSlot = h(doc, "div", { class: "chip-slot" });
  const say = h(doc, "figcaption", { class: "stage-say prose" });
  // The powers-of-ten dive over the RSA-2048 square: farther, closer, and what one dot is now.
  // Outside .prose (it carries digits): every number in it is computed from results.json.
  const zoomOut = h(doc, "button", { type: "button", class: "zbtn", "aria-label": "Afastar uma potência de dez" }, "−");
  const zoomIn = h(doc, "button", { type: "button", class: "zbtn", "aria-label": "Aproximar uma potência de dez" }, "+");
  const replay = h(doc, "button", { type: "button", class: "zbtn", "aria-label": "Repetir o recuo, da bancada ao quadrado inteiro" }, "↻");
  // The visible line changes level by level during the slow pull-back; a screen reader hears
  // only where the camera stops (zoomLive), not every power of ten on the way.
  const zoomSay = h(doc, "p", { class: "zoom-say", "aria-hidden": "true" });
  const zoomLive = h(doc, "p", { class: "sr-only", "aria-live": "polite" });
  const zoomBar = h(doc, "div", { class: "zoom", role: "group", "aria-label": "Zoom no quadrado do RSA-2048", hidden: "" },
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
  const unit = per === 1 ? "1 GPU-ano" : `${format(per, per >= 1e6 ? "words" : "int")}${gpuYears(per)}`;
  const n = `${format(min, "words")} a ${format(max, "words")}${de(max)} pontos`;
  return atBench ? `Bancada: 1 bloco = 1 GPU-ano. O chão em volta é o quadrado do RSA-2048, com 1 ponto = 1 GPU-ano.`
    : `1 ponto = ${unit} · o quadrado tem ${n}`;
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
      h(doc, "p", { class: "beat-tag", "data-kind": step.kind }, TAGS[step.kind]),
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
    const t = event.target as HTMLElement | null;
    if (event.altKey || event.ctrlKey || event.metaKey || t?.closest("input, textarea, select, .slip")) return;
    const i = items.indexOf(t?.closest<HTMLLIElement>("li.beat") as HTMLLIElement);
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
    const t = event.target as HTMLSelectElement | null;
    if (t?.id !== "key-size") return;
    const bits = Number(t.value);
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

  const keys = h(doc, "p", { class: "keys" },
    h(doc, "span", {}, h(doc, "kbd", {}, "1"), h(doc, "kbd", {}, "2"), h(doc, "kbd", {}, "3"), " escolher palpite"),
    h(doc, "span", {}, h(doc, "kbd", {}, "+"), h(doc, "kbd", {}, "−"), " zoom no quadrado do RSA-2048"),
    h(doc, "span", {}, "Clique em qualquer número para ver a fonte."));
  return { body, keys };
}

/** RSA-2048's projected work in human terms: every number a bound cite backed by its locked fact. */
function humanScale(doc: Document): HTMLElement {
  const H = "human";
  const r = (key: string, how: "int" | "sig3" | "words", fact: string): Child[] =>
    [cite(doc, "derived", `${H}.${key}.min`, how, [fact]), " a ", cite(doc, "derived", `${H}.${key}.max`, how, [fact])];
  const li = (...c: Child[]): HTMLElement => h(doc, "li", { class: "prose" }, ...c);
  return h(doc, "div", { class: "human card" },
    h(doc, "h2", { class: "cap-title" }, "Em escala humana: o trabalho projetado para o RSA-2048"),
    h(doc, "p", { class: "prose" }, "Estas comparações ilustram uma extrapolação clássica que ninguém validou nesse tamanho. A faixa cobre só duas projeções, não toda a incerteza; os custos em dinheiro são indicativos, e ninguém mostrou que um cálculo desse porte seria possível."),
    h(doc, "ul", { class: "human-list" },
      li("Uma GPU sozinha levaria ", ...r("universes", "int", "human-age-universe"), " vezes a idade do universo."),
      li("Um milhão de GPUs juntas, com paralelismo perfeito (que na prática não existe), levariam ", ...r("million_gpus_years", "words", "human-age-homo-sapiens"), " de anos: ",
        ...r("over_sapiens", "sig3", "human-age-homo-sapiens"), " vezes o tempo que a nossa espécie existe, cerca de ",
        cite(doc, "derived", `${H}.sapiens_years`, "int", ["human-age-homo-sapiens"]), " anos."),
      li("Só a eletricidade, supondo ", cite(doc, "derived", `${H}.gpu_watts`, "int", ["human-h100-sxm-tdp"]), " W por GPU nas duas projeções (a potência máxima da placa de referência) e sem contar o resto do equipamento: ", ...r("electricity_years", "int", "human-world-electricity"),
        " anos de toda a eletricidade que o mundo usa num ano."),
      li("O dinheiro: ", ...r("gdp_years", "int", "human-world-gdp"), " anos de tudo o que o mundo produz, o PIB mundial inteiro."),
      li("Para terminar em um ano com paralelismo perfeito, as GPUs enfileiradas, uma encostada na outra, dariam ", ...r("queue_au", "sig3", "human-astronomical-unit"),
        " vezes a distância da Terra ao Sol."),
      li("Se cada grão de areia fosse uma GPU trabalhando um ano: o recorde público é uma pitada de ",
        cite(doc, "derived", `${H}.record_grains`, "sig3"), " grãos; a chave usada hoje é ", ...r("sand_m3", "sig3", "human-sand-grain-size"),
        " metros cúbicos de areia, grão a grão."),
    ),
    h(doc, "p", { class: "prose" }, "Essas imagens descrevem só esta extrapolação clássica. Não estimam o custo de um ataque quântico nem o prazo até ele, e não dão margem para adiar a migração."),
    h(doc, "p", { class: "ruler-note" }, "Cada número abre a conta e a fonte. Faixa baixa e alta, como na projeção; as contas estão em site/src/data/derived.ts."));
}

export function scaleScene(doc: Document): HTMLElement {
  const anchors = results.scale.anchors;
  const top = anchors.reduce((best, a, i) => (a.bits > (anchors[best]?.bits ?? 0) ? i : best), 0);
  const far = results.scale.projections.findIndex((p) => p.bits === Math.max(...results.scale.projections.map((q) => q.bits)));
  const statement = [
    "Em público, o RSA-", cite(doc, "results", `scale.projections.${far}.bits`, "plain"), " não. O maior número de desafio RSA fatorado em público é o ",
    cite(doc, "results", `scale.anchors.${top}.name`, "text"), " (", cite(doc, "results", `scale.anchors.${top}.bits`, "int"),
    " bits), relatado com cerca de ", cite(doc, "results", `scale.anchors.${top}.reported_total`, "sig3", anchors[top]?.source_ids ?? []),
    " GPU-anos.",
  ];
  const l = lesson(doc);
  const measure = table(doc);
  const section = clause(doc, SCALE, "Alguém quebrou o RSA em público?", statement, l.body, l.keys, humanScale(doc), measure, technical(doc));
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
