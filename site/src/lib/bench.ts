// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Geometry of the scale bench (scene 1), kept free of three.js so it can be tested: one
 * block is one GPU-year. Records are solid blocks (a fractional total cuts the last block);
 * a projection is solid up to the low end of its stated range and pale up to the high end;
 * RSA-2048 is only an outline on the floor, the square its blocks would cover in one layer.
 * Every count comes from output/results.json; nothing here is typed.
 */
import { derived, results } from "../data/sources";

/** Block pitch on the bench (world units) and block size inside it. */
export const PITCH = 1;
export const BLOCK = { w: 0.78, h: 0.9, d: 0.78 } as const;
const GAP = 3; // empty pitches between two clusters on the bench

export type Kind = "record" | "projection";

export interface Cluster {
  readonly bits: number;
  readonly name: string;
  readonly kind: Kind;
  /** Solid work: the reported total, or the low end of a projection. */
  readonly solid: number;
  /** Pale work: the rest of a projection's range (0 for a record). */
  readonly pale: number;
  readonly cols: number;
  /** Bench position of the cluster's first block (x) and its column count, in pitches. */
  readonly x0: number;
}

export interface Block {
  readonly x: number;
  readonly z: number;
  /** 1 for a whole block; less for the cut last block of a fractional record. */
  readonly width: number;
  readonly pale: boolean;
}

const colsFor = (n: number): number => Math.max(5, Math.ceil(Math.sqrt(n)));

/** The clusters on the bench, left to right: every GPU record, then the RSA-1024 projection. */
export function clusters(): Cluster[] {
  const out: Cluster[] = [];
  let x = 0;
  const push = (c: Omit<Cluster, "cols" | "x0">): void => {
    const cols = colsFor(Math.ceil(c.solid + c.pale));
    out.push({ ...c, cols, x0: x });
    x += cols + GAP;
  };
  for (const a of results.scale.anchors) {
    if (a.unit === "GPU-years") push({ bits: a.bits, name: a.name, kind: "record", solid: a.reported_total, pale: 0 });
  }
  const mid = results.scale.projections.find((p) => p.bits === 1024);
  if (mid) {
    push({ bits: mid.bits, name: `RSA-${mid.bits}`, kind: "projection", solid: mid.cost_gpu_years.min,
      pale: mid.cost_gpu_years.max - mid.cost_gpu_years.min });
  }
  return out;
}

/** The far projection (RSA-2048): drawn only as the outline of its square, low and high end. */
export function farSquare(): { bits: number; name: string; min: number; max: number; sideMin: number; sideMax: number } {
  const far = results.scale.projections.reduce((a, b) => (b.bits > a.bits ? b : a));
  const { min, max } = far.cost_gpu_years;
  return { bits: far.bits, name: `RSA-${far.bits}`, min, max, sideMin: Math.sqrt(min) * PITCH, sideMax: Math.sqrt(max) * PITCH };
}

/**
 * Blocks of one cluster, row by row from the back. A block is solid while the work it
 * stands for is inside the solid total; only a record ends in a cut block, because a
 * projection's partial year belongs to its range, which the pale blocks already show.
 */
export function blocks(c: Cluster): Block[] {
  const total = Math.ceil(c.solid + c.pale);
  const out: Block[] = [];
  for (let k = 0; k < total; k += 1) {
    const pale = c.pale > 0 && k >= Math.floor(c.solid);
    const end = pale ? c.solid + c.pale : c.solid;
    const width = k + 1 > end ? end - k : 1;
    out.push({ x: (c.x0 + (k % c.cols)) * PITCH, z: Math.floor(k / c.cols) * PITCH, width, pale });
  }
  return out;
}

/** Axis-aligned box on the bench (world units). */
export interface Box { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number; readonly y1: number }

export function clusterBox(c: Cluster): Box {
  const rows = Math.ceil(Math.ceil(c.solid + c.pale) / c.cols);
  return { x0: c.x0 * PITCH - 0.5, x1: (c.x0 + c.cols) * PITCH - 0.5, z0: -0.5, z1: rows * PITCH - 0.5, y1: BLOCK.h };
}

export function union(boxes: readonly Box[]): Box {
  return {
    x0: Math.min(...boxes.map((b) => b.x0)), x1: Math.max(...boxes.map((b) => b.x1)),
    z0: Math.min(...boxes.map((b) => b.z0)), z1: Math.max(...boxes.map((b) => b.z1)),
    y1: Math.max(...boxes.map((b) => b.y1)),
  };
}

/**
 * Where a pile not yet shown will stand: its first three columns and two rows. The camera
 * frames it while the reader guesses, so the "?" sits on the bench, not off screen.
 */
export function askBox(c: Cluster): Box {
  return { x0: c.x0 * PITCH - 0.5, x1: (c.x0 + 3) * PITCH - 0.5, z0: -0.5, z1: 2 * PITCH - 0.5, y1: BLOCK.h };
}

/** What the camera frames at a step on the bench (the far frame is the RSA-2048 square). */
export function stepBox(all: readonly Cluster[], s: Step & { frame: { clusters: number } }): Box {
  const ask = s.kind === "predict" && s.guess === "mid" ? all[s.shown] : undefined;
  return union([...all.slice(0, s.frame.clusters).map(clusterBox), ...(ask ? [askBox(ask)] : [])]);
}

/** The bench slab under every cluster, with a margin of one pitch. */
export function benchBox(all: readonly Cluster[]): Box {
  const u = union(all.map(clusterBox));
  return { x0: u.x0 - PITCH, x1: u.x1 + PITCH, z0: u.z0 - PITCH, z1: u.z1 + PITCH, y1: 0 };
}

/** The isometric view direction (from the target towards the camera) and the camera's axes. */
export const VIEW_DIR = norm([1, 1.15, 1]);
const RIGHT = norm([1, 0, -1]);
const UP = norm(cross(VIEW_DIR, RIGHT)); // the camera's up: positive y, square to the view and to RIGHT

type V3 = [number, number, number];
function norm(v: readonly number[]): V3 { const l = Math.hypot(...v); return [v[0]! / l, v[1]! / l, v[2]! / l]; }
function cross(a: readonly number[], b: readonly number[]): V3 {
  return [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
}
const dot = (a: readonly number[], b: readonly number[]): number => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;

export const CAMERA_UP: V3 = UP;

/**
 * Orthographic view that holds `box` with a margin: the target (centre of the projected
 * box) and the half-height of the frustum, for a viewport of the given aspect (w / h).
 */
export function fitView(box: Box, aspect: number, margin = 1.15): { target: V3; half: number } {
  const corners: V3[] = [];
  for (const x of [box.x0, box.x1]) for (const y of [0, box.y1]) for (const z of [box.z0, box.z1]) corners.push([x, y, z]);
  const r = corners.map((c) => dot(c, RIGHT));
  const u = corners.map((c) => dot(c, UP));
  const v = corners.map((c) => dot(c, VIEW_DIR));
  const rc = (Math.min(...r) + Math.max(...r)) / 2;
  const uc = (Math.min(...u) + Math.max(...u)) / 2;
  const vc = (Math.min(...v) + Math.max(...v)) / 2;
  const target: V3 = [0, 1, 2].map((i) => RIGHT[i]! * rc + UP[i]! * uc + VIEW_DIR[i]! * vc) as V3;
  const halfH = (Math.max(...u) - Math.min(...u)) / 2;
  const halfW = (Math.max(...r) - Math.min(...r)) / 2;
  return { target, half: Math.max(halfH, halfW / aspect) * margin };
}

/** On-screen size, in CSS pixels, of a world length seen across a frustum of half-height `half`. */
export const pixels = (world: number, half: number, cssHeight: number): number => (world / (2 * half)) * cssHeight;

/** The lesson's steps. The words live in scenes/scale.ts; here, what the bench shows. */
export type StepKind = "how" | "record" | "predict" | "reveal" | "takeaway";
export interface Step {
  readonly kind: StepKind;
  /** Key the step is about (the selector and the table follow it). */
  readonly bits: number;
  /** How many clusters are on the bench, from the left. */
  readonly shown: number;
  /** The camera frames these clusters, or the far square. */
  readonly frame: { readonly clusters: number } | "far";
  /** For a prediction: which guess this is. */
  readonly guess?: "mid" | "far";
}

export function steps(all: readonly Cluster[]): Step[] {
  const first = all[0];
  const record = all.filter((c) => c.kind === "record").at(-1);
  const mid = all.find((c) => c.kind === "projection");
  if (!first || !record || !mid) throw new Error("the bench needs a GPU record, the public record and the RSA-1024 projection");
  const n = all.length;
  const nRecords = all.indexOf(record) + 1;
  const far = farSquare().bits;
  return [
    { kind: "how", bits: first.bits, shown: 1, frame: { clusters: 1 } },
    { kind: "record", bits: record.bits, shown: nRecords, frame: { clusters: nRecords } },
    { kind: "predict", bits: mid.bits, shown: nRecords, frame: { clusters: nRecords }, guess: "mid" },
    { kind: "reveal", bits: mid.bits, shown: n, frame: { clusters: n }, guess: "mid" },
    { kind: "predict", bits: far, shown: n, frame: { clusters: n }, guess: "far" },
    { kind: "reveal", bits: far, shown: n, frame: "far", guess: "far" },
    { kind: "takeaway", bits: far, shown: n, frame: "far" },
  ];
}

/** A guess: a multiplier in words. Which one is right is computed, never typed. */
export interface Option { readonly factor: number; readonly label: string }

export const OPTIONS: Record<"mid" | "far", readonly Option[]> = {
  mid: [
    { factor: 2, label: "Cerca de duas vezes mais" },
    { factor: 10, label: "Cerca de dez vezes mais" },
    { factor: 30, label: "Cerca de trinta vezes mais" },
  ],
  far: [
    { factor: 1e3, label: "Cerca de mil vezes mais" },
    { factor: 1e6, label: "Cerca de um milhão de vezes mais" },
    { factor: 1e9, label: "Cerca de um bilhão de vezes mais" },
  ],
};

/** The model's answer to each guess: the derived ratio (geometric middle of a range). */
export function answer(which: "mid" | "far"): number {
  const s = derived.scale;
  return which === "mid" ? Math.sqrt(s.mid_over_record.min * s.mid_over_record.max) : s.far_over_mid;
}

/** Index of the option closest to the model's answer, on a log scale. */
export function rightOption(which: "mid" | "far"): number {
  const target = Math.log10(answer(which));
  const d = OPTIONS[which].map((o) => Math.abs(Math.log10(o.factor) - target));
  return d.indexOf(Math.min(...d));
}
