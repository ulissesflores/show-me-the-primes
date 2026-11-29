// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Geometry of the scale plate: one dot per GPU-year, packed in a disc whose area grows with
 * the count (a sunflower spiral), the discs standing side by side on one baseline.
 *
 * Pure functions, no WebGL: the three.js renderer (scenes/plate3d.ts) draws what this
 * module computes, and the tests check it without a GPU. Every count comes from
 * output/results.json; nothing here is a number of its own except the drawing constants.
 */
import { results } from "../data/sources";

/** Dot kinds, the same marks as the SVG field: reported, projected, inside the stated range. */
export const MEASURED = 0;
export const PROJECTED = 1;
export const RANGE = 2;

/** Spiral spacing: about one dot per square unit, a dot is DOT units wide. */
const SPACING = 0.6;
export const DOT = 0.7;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
/** Above this many GPU-years the dots are not drawn: the disc is shown as its outline only. */
export const DRAW_LIMIT = 1e5;

export interface Cluster {
  readonly name: string;
  readonly bits: number;
  /** GPU-years drawn as reported (measured) or as the low end of a projection. */
  readonly filled: number;
  /** GPU-years between the low and the high end of a projection's stated range. */
  readonly ranged: number;
  readonly measured: boolean;
  /** True when the count is too large to draw: only the outline circles are shown. */
  readonly outline: boolean;
  readonly cx: number;
  readonly cy: number;
  /** Radius that holds `filled` dots, and the one that holds `filled + ranged`. */
  readonly rMin: number;
  readonly rMax: number;
}

/** Radius of the disc that holds `n` dots of the spiral. */
export const radius = (n: number): number => SPACING * Math.sqrt(Math.max(n, 0)) + DOT / 2;

/** The GPU-year rows of the scale, smallest first, laid out left to right on y = 0. */
export function clusters(): Cluster[] {
  const rows: Omit<Cluster, "cx" | "cy" | "rMin" | "rMax">[] = [];
  for (const a of results.scale.anchors) {
    if (a.unit !== "GPU-years") continue; // CPU core-years are never placed on a GPU scale
    rows.push({ name: a.name, bits: a.bits, filled: a.reported_total, ranged: 0, measured: true, outline: false });
  }
  for (const p of results.scale.projections) {
    if (p.status === "near calibration anchor") continue;
    const { min, max } = p.cost_gpu_years;
    rows.push({ name: `RSA-${p.bits}`, bits: p.bits, filled: min, ranged: max - min, measured: false, outline: max >= DRAW_LIMIT });
  }
  rows.sort((a, b) => a.filled + a.ranged - (b.filled + b.ranged));
  const out: Cluster[] = [];
  let left = 0;
  for (const r of rows) {
    const rMin = radius(r.filled);
    const rMax = radius(r.filled + r.ranged);
    const cx = left + rMax;
    out.push({ ...r, cx, cy: rMax, rMin, rMax });
    left = cx + rMax + Math.max(1.5, rMax * 0.35);
  }
  return out;
}

/** Dot positions, kinds and visible fraction (the last dot of 13.5 is half a dot). */
export function dots(c: Cluster): { xy: Float32Array; kind: Float32Array; frac: Float32Array } {
  const total = c.outline ? 0 : Math.ceil(c.filled + c.ranged);
  const xy = new Float32Array(total * 2);
  const kind = new Float32Array(total);
  const frac = new Float32Array(total);
  for (let k = 0; k < total; k += 1) {
    const r = SPACING * Math.sqrt(k + 0.5);
    xy[2 * k] = c.cx + r * Math.cos(k * GOLDEN);
    xy[2 * k + 1] = c.cy + r * Math.sin(k * GOLDEN);
    // Only a projection has a range; a measured total ends in a filled (possibly cut) dot.
    const inRange = c.ranged > 0 && k >= Math.floor(c.filled);
    kind[k] = !inRange ? (c.measured ? MEASURED : PROJECTED) : RANGE;
    // Same rule as the SVG field: a dot is whole unless it is the last one of a fractional total.
    const end = inRange ? c.filled + c.ranged : c.filled;
    frac[k] = k + 1 > end ? end - k : 1;
  }
  return { xy, kind, frac };
}

export interface View {
  readonly x: number;
  readonly y: number;
  /** Half of the visible height, in world units. */
  readonly half: number;
}

/**
 * Smallest half-height of a view, in world units: the first record is shown small on a wide
 * sheet (a dot about one twenty-eighth of the canvas height), not blown up to fill it.
 */
export const MIN_HALF = 10;

/**
 * The view that frames every disc up to and including `target`, for a canvas of the given
 * aspect, standing on the bottom of the frame. Larger discs are not drawn at this step (the
 * renderer hides them), so none is cut.
 */
export function viewFor(all: readonly Cluster[], target: Cluster, aspect: number): View {
  const left = 0;
  const right = target.cx + target.rMax;
  const top = Math.max(...all.filter((c) => c.cx <= target.cx).map((c) => 2 * c.rMax));
  const margin = 1.15;
  const half = Math.max(MIN_HALF, Math.max(top / 2, (right - left) / 2 / aspect) * margin);
  // The baseline (y = 0) keeps the same small gap above the frame's bottom edge at every step,
  // so a small first record stands on the ground line instead of floating mid-sheet.
  return { x: (left + right) / 2, y: half - ((margin - 1) / 2) * top, half };
}

/** Width in CSS pixels of a disc of radius `r` in view `v` on a canvas `heightPx` tall. */
export const pixels = (r: number, v: View, heightPx: number): number => (2 * r * heightPx) / (2 * v.half);

/** The disc a key size points at: its own, or the smallest one for a size with no GPU-year disc. */
export function clusterFor(all: readonly Cluster[], bits: number): Cluster | undefined {
  return all.find((c) => c.bits === bits) ?? all[0];
}
