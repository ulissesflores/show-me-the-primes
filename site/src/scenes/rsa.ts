// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Chapter, How RSA works (Como funciona): the second piece of the page, after the opening, that builds a
 * toy RSA key from two primes the reader picks. Its own layout: an ink band, the text in six
 * beats on the left and one field of n dots on the right that rearranges itself as the text
 * scrolls (two prime edges -> the p × q rectangle -> a clock of n positions -> jumps that lock
 * and unlock a letter -> an attacker trying rows until the rectangle closes).
 *
 * Every number here is a toy, computed in the browser by lib/rsa-toy.ts and written into
 * <output> elements; none comes from the sealed repository, so none is a bound `cite`. The
 * copy itself holds no digit (test/scenes.test.ts). The canvas is decorative (aria-hidden): the
 * beats carry every word and number. Without a 2D canvas or an IntersectionObserver (tests,
 * old browsers) the beats read as plain text and the stage stays hidden.
 */
import type { Clause } from "../frame";
import { layer } from "../frame";
import { h, type Child } from "../lib/dom";
import { pluralForm, rich, t, tf } from "../i18n";
import { LETTERS, TOY_PRIMES, makeKey, modPowHops, trialDivision, type ToyKey } from "../lib/rsa-toy";

export const RSA: Clause = { id: "rsa", get short() { return t("rsa.nav.short"); } };

const DEFAULT = { p: 61, q: 53, letter: "A" };

/** Everything the beats and the stage show, recomputed whenever the reader changes a choice. */
interface Model {
  key: ToyKey;
  letter: string;
  m: number;
  c: number;
  lock: number[]; // m, then each value the square-and-multiply walk lands on, ending at c
  unlock: number[]; // c ... m
  tries: { divisor: number; remainder: number }[];
}

function model(p: number, q: number, letter: string): Model {
  const key = makeKey(p, q);
  const m = letter.charCodeAt(0);
  const lock = modPowHops(m, key.e, key.n);
  const unlock = modPowHops(lock.result, key.d, key.n);
  return {
    key, letter, m, c: lock.result,
    lock: [m, ...lock.hops.map((x) => x.value)],
    unlock: [lock.result, ...unlock.hops.map((x) => x.value)],
    tries: trialDivision(key.n),
  };
}

/* ---------- The stage: one field of n dots on a 2D canvas ---------- */

const INK = "#1d1b24";
const CREAM = "#f6f1e7";
const AMBER = "#ffb23f";
const MINT = "#bfe9d6";
const MONO = '600 13px "JetBrains Mono", ui-monospace, monospace';
const LABEL = '800 15px "Nunito Variable", Nunito, system-ui, sans-serif';

// Tones: 0 cream, 1 amber (the reader's choice), 2 mint (current / right).
const COLOURS = [CREAM, AMBER, MINT] as const;

interface Layout {
  x: Float32Array;
  y: Float32Array;
  a: Float32Array; // alpha
  tone: Uint8Array;
  r: number;
}

/** Positions of n dots in rows of `cols`, centred in the box; `rows` defaults to what n needs. */
function grid(n: number, cols: number, w: number, h: number, pad: number): { at: (i: number) => [number, number]; step: number; box: [number, number, number, number] } {
  const rows = Math.ceil(n / cols);
  const step = Math.min((w - 2 * pad) / Math.max(cols - 1, 1), (h - 2 * pad) / Math.max(rows - 1, 1));
  const x0 = (w - step * (cols - 1)) / 2;
  const y0 = (h - step * (rows - 1)) / 2;
  return { at: (i) => [x0 + (i % cols) * step, y0 + Math.floor(i / cols) * step], step, box: [x0, y0, step * (cols - 1), step * (rows - 1)] };
}

function ringAt(n: number, w: number, h: number): { at: (v: number) => [number, number]; cx: number; cy: number; R: number } {
  const cx = w / 2;
  const cy = h / 2;
  const R = Math.min(w, h) / 2 - 34;
  return { at: (v) => [cx + R * Math.sin((2 * Math.PI * v) / n), cy - R * Math.cos((2 * Math.PI * v) / n)], cx, cy, R };
}

function blank(n: number): Layout {
  return { x: new Float32Array(n), y: new Float32Array(n), a: new Float32Array(n), tone: new Uint8Array(n), r: 2 };
}

/** Beat 1 and 2: the p × q rectangle; at beat 1 only its top row (p) and left column (q) show. */
function rectangle(k: ToyKey, w: number, h: number, edgesOnly: boolean): Layout {
  const L = blank(k.n);
  const g = grid(k.n, k.p, w, h, 72);
  for (let i = 0; i < k.n; i++) {
    const [x, y] = g.at(i);
    const edge = i < k.p || i % k.p === 0;
    L.x[i] = x; L.y[i] = y;
    L.a[i] = edgesOnly ? (edge ? 1 : 0) : edge ? 1 : .62;
    L.tone[i] = edge ? 1 : 0;
  }
  L.r = Math.max(.7, Math.min(4.5, g.step * .3));
  return L;
}

/** Beat 3 to 5: the clock. Dot v sits at position v of n, 0 at the top. */
function clock(k: ToyKey, w: number, h: number, alpha: number): Layout {
  const L = blank(k.n);
  const ring = ringAt(k.n, w, h);
  for (let v = 0; v < k.n; v++) {
    const [x, y] = ring.at(v);
    L.x[v] = x; L.y[v] = y; L.a[v] = alpha;
  }
  L.r = 1.1;
  return L;
}

// Beat 6 leaves room above the dots for the attacker's message and below for the score of tries.
const ATTACK_PAD = 64;

/**
 * Beat 6, a try that fails: the dots line up in rows whose width is a multiple of `d` (as close to
 * square as that allows), so the groups of `d`, in alternating shades, stack as clean vertical bands
 * instead of a diagonal shimmer; the dots left over close the ragged last row in amber.
 */
function groups(k: ToyKey, d: number, w: number, h: number): Layout {
  const L = blank(k.n);
  const side = Math.round(Math.sqrt(k.n));
  const g = grid(k.n, d * Math.max(1, Math.round(side / d)), w, h, ATTACK_PAD);
  const full = k.n - (k.n % d);
  for (let i = 0; i < k.n; i++) {
    const [x, y] = g.at(i);
    L.x[i] = x; L.y[i] = y;
    L.a[i] = i >= full ? 1 : Math.floor(i / d) % 2 ? .22 : .8;
    L.tone[i] = i >= full ? 1 : 0;
  }
  L.r = Math.max(.7, Math.min(4.5, g.step * .3));
  return L;
}

/** Beat 6, the try that closes: nothing is left over, and the dots fall into rows of `d`, the rectangle found again. */
function rows(k: ToyKey, d: number, w: number, h: number): Layout {
  const L = blank(k.n);
  const g = grid(k.n, d, w, h, ATTACK_PAD);
  for (let i = 0; i < k.n; i++) {
    const [x, y] = g.at(i);
    L.x[i] = x; L.y[i] = y; L.a[i] = .8; L.tone[i] = 2;
  }
  L.r = Math.max(.7, Math.min(4.5, g.step * .3));
  return L;
}

const ease = (t: number): number => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

interface Stage {
  show(beat: number, animate: boolean): void;
  setModel(m: Model): void;
  replay(): void;
}

function mountStage(canvas: HTMLCanvasElement, say: HTMLElement, win: Window, initial: Model): Stage | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  let M = initial;
  let beat = 0;
  let w = 0;
  let hgt = 0;
  let dpr = 1;
  let cur: Layout = blank(M.key.n);
  let from: Layout = cur;
  let to: Layout = cur;
  let t0 = 0;
  let dur = 1;
  let frame = 0;
  // Overlays drawn over the dots for the current beat: hop path, labels, attacker's counter.
  let walkT0 = 0;
  let walkMs = 0;
  let trial = -1;
  let trialTimer = 0;

  const reduced = (): boolean => win.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  const target = (b: number, tryIdx = 0): Layout => {
    if (b <= 0) return rectangle(M.key, w, hgt, true);
    if (b === 1) return rectangle(M.key, w, hgt, false);
    if (b <= 4) return clock(M.key, w, hgt, b === 2 ? .8 : .45);
    const t = M.tries[Math.min(Math.max(tryIdx, 0), M.tries.length - 1)];
    if (!t) return rows(M.key, M.key.p, w, hgt);
    return t.remainder === 0 ? rows(M.key, t.divisor, w, hgt) : groups(M.key, t.divisor, w, hgt);
  };

  const lerp = (t: number): void => {
    const n = M.key.n;
    for (let i = 0; i < n; i++) {
      // Stagger: the dots set off one after another, so a morph reads as a flow, not a jump.
      const d = Math.min(1, Math.max(0, (t * 1.35 - (i / n) * .35)));
      const e = ease(d);
      cur.x[i] = from.x[i]! + (to.x[i]! - from.x[i]!) * e;
      cur.y[i] = from.y[i]! + (to.y[i]! - from.y[i]!) * e;
      cur.a[i] = from.a[i]! + (to.a[i]! - from.a[i]!) * e;
      cur.tone[i] = e > .5 ? to.tone[i]! : from.tone[i]!;
    }
    cur.r = from.r + (to.r - from.r) * ease(t);
  };

  const dots = (): void => {
    const n = M.key.n;
    for (let tone = 0; tone < 3; tone++) {
      ctx.fillStyle = COLOURS[tone]!;
      for (const band of [.25, .5, .75, 1]) {
        ctx.globalAlpha = band;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const a = cur.a[i]!;
          if (cur.tone[i] !== tone || a <= band - .25 || a > band) continue;
          ctx.moveTo(cur.x[i]! + cur.r, cur.y[i]!);
          ctx.arc(cur.x[i]!, cur.y[i]!, cur.r, 0, 2 * Math.PI);
        }
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };

  const text = (s: string, x: number, y: number, colour: string, font = MONO, align: CanvasTextAlign = "center"): void => {
    ctx.font = font;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = colour;
    ctx.fillText(s, x, y);
  };

  const marker = (x: number, y: number, colour: string, label: string, ring: ReturnType<typeof ringAt>): void => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    // Label outside the ring, along the radius.
    const dx = x - ring.cx;
    const dy = y - ring.cy;
    const len = Math.hypot(dx, dy) || 1;
    text(label, x + (dx / len) * 22, y + (dy / len) * 18, colour, MONO, dx > 6 ? "left" : dx < -6 ? "right" : "center");
  };

  /** The jumps of square-and-multiply as chords across the clock, drawn up to time `now`. */
  const hops = (now: number, values: number[], head: string, endLabel: string, startLabel: string): boolean => {
    const ring = ringAt(M.key.n, w, hgt);
    const per = walkMs / Math.max(values.length - 1, 1);
    const done = reduced() ? values.length - 1 : Math.max(0, Math.min(values.length - 1, (now - walkT0) / per));
    ctx.lineWidth = 1.5;
    for (let j = 0; j < Math.floor(done); j++) {
      const [x1, y1] = ring.at(values[j]!);
      const [x2, y2] = ring.at(values[j + 1]!);
      ctx.strokeStyle = CREAM;
      ctx.globalAlpha = .28 + .5 * ((j + 1) / values.length);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    let hx: number;
    let hy: number;
    const j = Math.floor(done);
    if (j < values.length - 1) {
      const f = ease(done - j);
      const [x1, y1] = ring.at(values[j]!);
      const [x2, y2] = ring.at(values[j + 1]!);
      hx = x1 + (x2 - x1) * f; hy = y1 + (y2 - y1) * f;
      ctx.strokeStyle = head; ctx.globalAlpha = 1; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(hx, hy); ctx.stroke();
    } else {
      [hx, hy] = ring.at(values.at(-1)!);
    }
    ctx.globalAlpha = 1;
    const [sx, sy] = ring.at(values[0]!);
    marker(sx, sy, beat === 3 ? AMBER : CREAM, startLabel, ring);
    const finished = j >= values.length - 1;
    if (finished) marker(hx, hy, MINT, endLabel, ring);
    else {
      ctx.fillStyle = head; ctx.beginPath(); ctx.arc(hx, hy, 5, 0, 2 * Math.PI); ctx.fill();
    }
    text(tf("rsa.stage.hops", { done: Math.min(j, values.length - 1), total: values.length - 1 }), ring.cx, ring.cy + 26, CREAM, MONO);
    return !finished;
  };

  /** The tries so far as a row of divisors under the dots: spent ones dim, the current one bright, the one that closes in mint. */
  const score = (upTo: number): void => {
    ctx.font = MONO;
    const gap = 10;
    const items = M.tries.slice(0, upTo + 1).map((t, i) => ({ s: String(t.divisor), wd: ctx.measureText(String(t.divisor)).width, t, i }));
    const lines: (typeof items)[] = [[]];
    let width = 0;
    for (const it of items) {
      if (width + it.wd > w - 32 && lines.at(-1)!.length) { lines.push([]); width = 0; }
      lines.at(-1)!.push(it);
      width += it.wd + gap;
    }
    const y0 = hgt - 16 - (lines.length - 1) * 18;
    lines.forEach((line, row) => {
      const total = line.reduce((acc, it) => acc + it.wd + gap, -gap);
      let x = (w - total) / 2;
      for (const it of line) {
        const last = it.i === upTo;
        ctx.globalAlpha = last ? 1 : .45;
        text(it.s, x, y0 + row * 18, it.t.remainder === 0 ? MINT : last ? CREAM : CREAM, MONO, "left");
        if (!last || it.t.remainder !== 0) {
          // A spent try is struck through: it left dots over.
          if (!last) { ctx.strokeStyle = CREAM; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 1, y0 + row * 18); ctx.lineTo(x + it.wd + 1, y0 + row * 18); ctx.stroke(); }
        }
        x += it.wd + gap;
      }
    });
    ctx.globalAlpha = 1;
  };

  const overlay = (now: number): boolean => {
    const k = M.key;
    if (beat <= 1) {
      const g = grid(k.n, k.p, w, hgt, 72);
      const [x0, y0, bw, bh] = g.box;
      text(tf("rsa.stage.p", { p: k.p }), x0 + bw / 2, y0 - 20, AMBER, LABEL);
      text(tf("rsa.stage.q", { q: k.q }), x0 - 18, y0 + bh / 2, AMBER, LABEL, "right");
      if (beat === 1) text(`n = ${k.p} × ${k.q} = ${k.n}`, w / 2, Math.min(hgt - 14, y0 + bh + 24), CREAM, LABEL);
      return false;
    }
    if (beat === 2) {
      const ring = ringAt(k.n, w, hgt);
      text(`n = ${k.n}`, ring.cx, ring.cy - 12, CREAM, '800 30px "Bricolage Grotesque Variable", system-ui, sans-serif');
      text(`e = ${k.e}`, ring.cx, ring.cy + 22, CREAM, LABEL);
      text("0", ring.cx, ring.cy - ring.R - 16, CREAM, MONO);
      return false;
    }
    if (beat === 3) {
      const ring = ringAt(k.n, w, hgt);
      text(`c = m^${k.e} mod ${k.n}`, ring.cx, ring.cy - 6, CREAM, LABEL);
      return hops(now, M.lock, MINT, `c = ${M.c}`, `${M.letter} = ${M.m}`);
    }
    if (beat === 4) {
      const ring = ringAt(k.n, w, hgt);
      text(`m = c^${k.d} mod ${k.n}`, ring.cx, ring.cy - 6, CREAM, LABEL);
      return hops(now, M.unlock, MINT, `${M.letter} = ${M.m}`, `c = ${M.c}`);
    }
    // Beat 6: what this try left over, the score of every try so far and, when one closes, the rectangle's outline.
    const at = Math.max(trial, 0);
    const t = M.tries[at];
    if (!t) return false;
    const closed = t.remainder === 0;
    if (closed) {
      const g = grid(k.n, t.divisor, w, hgt, ATTACK_PAD);
      const [x0, y0, bw, bh] = g.box;
      // The outline fades in as the dots settle, so it never frames a field still in motion.
      ctx.globalAlpha = reduced() ? 1 : Math.min(1, Math.max(0, (now - t0) / dur)) ** 3;
      ctx.strokeStyle = MINT; ctx.lineWidth = 2.5;
      ctx.strokeRect(x0 - g.step / 2 - 3, y0 - g.step / 2 - 3, bw + g.step + 6, bh + g.step + 6);
      ctx.globalAlpha = 1;
    }
    const msg = closed ? tf("rsa.stage.groups.closed", { d: t.divisor, n: k.n, other: k.n / t.divisor })
      : tf(pluralForm(t.remainder) === "one" ? "rsa.stage.groups.left.one" : "rsa.stage.groups.left.other", { d: t.divisor, r: t.remainder });
    text(msg, w / 2, 22, closed ? MINT : AMBER, LABEL);
    score(at);
    return false;
  };

  const draw = (now: number): void => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, hgt);
    const t = reduced() ? 1 : Math.min(1, (now - t0) / dur);
    lerp(t);
    dots();
    const walking = overlay(now);
    frame = t < 1 || walking ? win.requestAnimationFrame(draw) : 0;
  };

  const kick = (): void => {
    if (!frame) frame = win.requestAnimationFrame(draw);
  };

  const morph = (next: Layout, ms: number): void => {
    from = { x: cur.x.slice(), y: cur.y.slice(), a: cur.a.slice(), tone: cur.tone.slice(), r: cur.r };
    to = next;
    t0 = win.performance.now();
    dur = ms;
    kick();
  };

  const stopTrial = (): void => {
    if (trialTimer) win.clearTimeout(trialTimer);
    trialTimer = 0;
  };

  /**
   * Walk the attacker through the tries, slow at first so the first leftovers can be read, then
   * faster (each wait about four fifths of the last, never under a sixth of a second), and a
   * longer morph for the try that closes, so the rectangle is seen falling back into place.
   */
  const runTrial = (): void => {
    stopTrial();
    if (reduced()) {
      trial = M.tries.length - 1;
      morph(target(5, trial), 1);
      return;
    }
    trial = 0;
    morph(target(5, 0), 700);
    let wait = 1300;
    const next = (): void => {
      if (beat !== 5 || trial >= M.tries.length - 1) return;
      trial++;
      const closes = trial === M.tries.length - 1;
      morph(target(5, trial), closes ? 1100 : Math.min(420, wait * .7));
      if (closes) return;
      wait = Math.max(170, wait * .8);
      trialTimer = win.setTimeout(next, wait);
    };
    trialTimer = win.setTimeout(next, wait);
  };

  const enter = (b: number, animate: boolean): void => {
    beat = b;
    stopTrial();
    walkT0 = win.performance.now() + (animate ? 700 : 0);
    walkMs = b === 3 ? 2600 : 4200;
    say.textContent = SAY[b]?.(M) ?? "";
    if (b === 5) runTrial();
    else morph(target(b), animate ? 1200 : 1);
  };

  const resize = (): void => {
    const box = canvas.getBoundingClientRect();
    dpr = Math.min(win.devicePixelRatio || 1, 2);
    w = box.width;
    hgt = box.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(hgt * dpr);
    const t = target(beat, trial);
    cur = { x: t.x.slice(), y: t.y.slice(), a: t.a.slice(), tone: t.tone.slice(), r: t.r };
    from = cur; to = t; t0 = 0; dur = 1;
    kick();
  };
  const RO = (win as Window & typeof globalThis).ResizeObserver;
  if (RO) new RO(resize).observe(canvas);
  resize();

  return {
    show: (b, animate) => enter(b, animate && !reduced()),
    setModel: (m) => {
      const grew = m.key.n !== M.key.n;
      M = m;
      if (grew) {
        // A new n is a new field of dots: start it from its own layout, then morph as usual.
        const t = target(beat, trial);
        cur = { x: t.x.slice(), y: t.y.slice(), a: t.a.slice(), tone: t.tone.slice(), r: t.r };
      }
      enter(beat, !reduced());
    },
    replay: () => enter(beat, !reduced()),
  };
}

/** What the stage shows at each beat, said in the caption strip under it. */
const SAY: ((m: Model) => string)[] = [
  (m) => tf("rsa.say.0", { p: m.key.p, q: m.key.q }),
  (m) => tf("rsa.say.1", { q: m.key.q, p: m.key.p, n: m.key.n }),
  (m) => tf("rsa.say.2", { n: m.key.n, e: m.key.e }),
  (m) => tf("rsa.say.3", { letter: m.letter, m: m.m, hops: m.lock.length - 1, c: m.c }),
  (m) => tf("rsa.say.4", { d: m.key.d, hops: m.unlock.length - 1, c: m.c, m: m.m }),
  (m) => tf("rsa.say.5", { tries: m.tries.length, small: Math.min(m.key.p, m.key.q) }),
];

/* ---------- The beats: words, toy numbers in <output>, the reader's choices ---------- */

/** A toy number the beats show; `key` picks it out of the model when the reader changes a choice. */
function out(doc: Document, key: string): HTMLOutputElement {
  return h(doc, "output", { class: "toy", "data-k": key, "aria-live": "off" });
}

function choice(doc: Document, id: string, label: string, values: readonly (string | number)[], value: string | number): HTMLElement {
  const select = h(doc, "select", { id, name: id });
  for (const v of values) select.append(h(doc, "option", { value: String(v) }, String(v)));
  select.value = String(value);
  return h(doc, "span", { class: "pick" }, h(doc, "label", { for: id }, label), select);
}

function beat(doc: Document, i: number, title: string, ...body: Child[]): HTMLLIElement {
  return h(doc, "li", { class: "beat", "data-beat": String(i) },
    h(doc, "div", { class: "beat-in" },
      h(doc, "span", { class: "beat-no", "aria-hidden": "true" }, String(i + 1)),
      h(doc, "h3", {}, title),
      ...body));
}

const p = (doc: Document, ...parts: Child[]): HTMLParagraphElement => h(doc, "p", { class: "beat-copy" }, ...parts);

export function rsaScene(doc: Document): HTMLElement {
  const win = doc.defaultView;
  let M = model(DEFAULT.p, DEFAULT.q, DEFAULT.letter);

  const pickP = choice(doc, "rsa-p", t("rsa.pick.p"), TOY_PRIMES, DEFAULT.p);
  const pickQ = choice(doc, "rsa-q", t("rsa.pick.q"), TOY_PRIMES, DEFAULT.q);
  const pickL = choice(doc, "rsa-letter", t("rsa.pick.letter"), LETTERS, DEFAULT.letter);
  const keyLive = h(doc, "p", { class: "sr-only", "aria-live": "polite" });
  const replayLock = h(doc, "button", { type: "button", class: "again" }, t("rsa.btn.lock"));
  const replayUnlock = h(doc, "button", { type: "button", class: "again" }, t("rsa.btn.unlock"));
  const replayAttack = h(doc, "button", { type: "button", class: "again" }, t("rsa.btn.attack"));
  const fixedNote = p(doc, ...rich("rsa.fixedNote", { letter: out(doc, "letter") }));
  fixedNote.classList.add("aside");

  /** A formula span (outputs and notation glued: language-neutral, so it stays in code). */
  const eq = (...parts: Child[]): HTMLElement => h(doc, "span", { class: "eq" }, ...parts);

  const beats = h(doc, "ol", { class: "beats" },
    beat(doc, 0, t("rsa.beat.0.title"),
      p(doc, t("rsa.beat.0.intro")),
      h(doc, "div", { class: "picks" }, pickP, pickQ),
      p(doc, ...rich("rsa.beat.0.sides", { p: out(doc, "p"), q: out(doc, "q") })),
      keyLive),
    beat(doc, 1, t("rsa.beat.1.title"),
      p(doc, ...rich("rsa.beat.1.fill", {
        q: out(doc, "q"), p: out(doc, "p"),
        eq: eq("n = ", out(doc, "p"), " × ", out(doc, "q"), " = ", out(doc, "n")),
      }))),
    beat(doc, 2, t("rsa.beat.2.title"),
      p(doc, ...rich("rsa.beat.2.public", {
        eqN: eq("n = ", out(doc, "n")), eqE: eq("e = ", out(doc, "e")), n: out(doc, "n"),
      })),
      p(doc, t("rsa.beat.2.lost"))),
    beat(doc, 3, t("rsa.beat.3.title"),
      p(doc, t("rsa.beat.3.intro")),
      h(doc, "div", { class: "picks" }, pickL),
      p(doc, ...rich("rsa.beat.3.lock", {
        letter: out(doc, "letter"), eqM: eq("m = ", out(doc, "m")), hops: out(doc, "lockHops"), eqC: eq("c = ", out(doc, "c")),
      })),
      fixedNote,
      replayLock),
    beat(doc, 4, t("rsa.beat.4.title"),
      p(doc, ...rich("rsa.beat.4.unlock", {
        eqD: eq("d = ", out(doc, "d")),
        eqPhi: eq(h(doc, "span", { class: "formula" }, "(p − 1) × (q − 1)"), " = ", out(doc, "phi")),
        hops: out(doc, "unlockHops"), eqC: eq("c = ", out(doc, "c")), eqM: eq("m = ", out(doc, "m")), letter: out(doc, "letter"),
      })),
      replayUnlock),
    beat(doc, 5, t("rsa.beat.5.title"),
      p(doc, ...rich("rsa.beat.5.tries", {
        eqN: eq("n = ", out(doc, "n")), tries: out(doc, "tries"), small: out(doc, "small"),
      })),
      p(doc, ...rich("rsa.beat.5.cost", { link: h(doc, "a", { href: "#scale" }, t("rsa.beat.5.costLink")) })),
      h(doc, "div", { class: "beat-acts" }, replayAttack, h(doc, "a", { class: "bridge", href: "#scale" }, t("rsa.beat.5.bridge")))),
  );

  const canvas = h(doc, "canvas", { class: "rig-canvas", "aria-hidden": "true" });
  const say = h(doc, "p", { class: "rig-say", "aria-hidden": "true" });
  const rig = h(doc, "figure", { class: "rig", "aria-hidden": "true" }, canvas, say);
  const body = h(doc, "div", { class: "machine-body", "data-mode": "text" }, rig, beats);

  /** Write the model into every <output> and the fixed-point note. */
  const fill = (): void => {
    const k = M.key;
    const vals: Record<string, string | number> = {
      p: k.p, q: k.q, n: k.n, e: k.e, d: k.d, phi: k.phi, letter: M.letter, m: M.m, c: M.c,
      lockHops: M.lock.length - 1, unlockHops: M.unlock.length - 1, tries: M.tries.length, small: Math.min(k.p, k.q),
    };
    for (const o of body.querySelectorAll<HTMLOutputElement>("output[data-k]")) o.value = String(vals[o.dataset["k"] ?? ""] ?? "");
    fixedNote.hidden = M.c !== M.m;
  };
  fill();

  let stage: Stage | null = null;
  const selP = pickP.querySelector("select")!;
  const selQ = pickQ.querySelector("select")!;
  const selL = pickL.querySelector("select")!;
  const update = (moved: HTMLSelectElement): void => {
    // The two primes must differ: if the reader picks the other one's prime, move the other one along.
    if (selP.value === selQ.value) {
      const other = moved === selP ? selQ : selP;
      const i = TOY_PRIMES.indexOf(Number(other.value));
      other.value = String(TOY_PRIMES[(i + 1) % TOY_PRIMES.length]);
    }
    M = model(Number(selP.value), Number(selQ.value), selL.value);
    fill();
    if (moved !== selL) keyLive.textContent = tf("rsa.keyLive", { n: M.key.n, e: M.key.e, d: M.key.d });
    stage?.setModel(M);
  };
  for (const sel of [selP, selQ, selL]) sel.addEventListener("change", () => update(sel));
  for (const b of [replayLock, replayUnlock, replayAttack]) b.addEventListener("click", () => stage?.replay());

  // The stage only runs where it can draw and follow the scroll; elsewhere the beats are the page.
  const IO = (win as (Window & typeof globalThis) | null)?.IntersectionObserver as typeof IntersectionObserver | undefined;
  if (win && IO) {
    const items = [...beats.querySelectorAll<HTMLLIElement>("li.beat")];
    const activate = (i: number): void => {
      items.forEach((li, j) => li.toggleAttribute("data-on", j === i));
      stage?.show(i, true);
    };
    const start = new IO((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      start.disconnect();
      stage = mountStage(canvas, say, win, M);
      if (!stage) return;
      body.setAttribute("data-mode", "canvas");
      const follow = new IO((entries) => {
        for (const e of entries) if (e.isIntersecting) activate(items.indexOf(e.target as HTMLLIElement));
      }, {
        // The beat being read sits mid-screen; on narrow screens the stage pins over the top half,
        // so the reading line moves down to the text that shows under it. Picked once per load.
        rootMargin: win.matchMedia?.("(max-width: 59.99rem)").matches ? "-70% 0px -28% 0px" : "-48% 0px -48% 0px",
      });
      items.forEach((li) => follow.observe(li));
      activate(0);
    }, { rootMargin: "300px 0px" });
    queueMicrotask(() => start.observe(body));
  }

  return h(doc, "section", { id: RSA.id, class: "machine", "aria-labelledby": "rsa-title" },
    h(doc, "div", { class: "machine-in" },
      h(doc, "header", { class: "machine-head" },
        h(doc, "h2", { id: "rsa-title" }, t("rsa.head.title")),
        h(doc, "p", { class: "machine-lede" }, t("rsa.head.lede")),
        h(doc, "p", { class: "toy-note" }, t("rsa.head.toyNote"))),
      body,
      layer(doc, t("rsa.layer.title"),
        h(doc, "p", {}, t("rsa.layer.0")),
        h(doc, "p", {}, t("rsa.layer.1")),
        h(doc, "p", {}, t("rsa.layer.2")),
        h(doc, "p", {}, t("rsa.layer.3")))),
  );
}
