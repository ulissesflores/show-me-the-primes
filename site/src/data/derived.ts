// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Numbers the lesson needs that are not stored anywhere: ratios and bit differences between
 * a record and the projections. They are computed here, once, from the frozen
 * `output/results.json` (never typed), bound like any other number (source "derived"), and
 * their slips say what they were computed from. Keys are looked up by bit size, so a change
 * in the order of the rows cannot point a ratio at the wrong key.
 */
import results from "@output/results.json";

const anchor = (bits: number): (typeof results.scale.anchors)[number] => {
  const a = results.scale.anchors.find((x) => x.bits === bits);
  if (!a) throw new Error(`no record with ${bits} bits`);
  return a;
};
const projection = (bits: number): (typeof results.scale.projections)[number] => {
  const p = results.scale.projections.find((x) => x.bits === bits && x.status !== "near calibration anchor");
  if (!p) throw new Error(`no projection for ${bits} bits`);
  return p;
};

/** The largest GPU record (the public record) and the two projections the lesson asks about. */
const gpuRecords = results.scale.anchors.filter((a) => a.unit === "GPU-years");
const record = gpuRecords.reduce((best, a) => (a.bits > best.bits ? a : best));
const mid = projection(1024);
const far = projection(2048);

export const derived = {
  scale: {
    record_bits: record.bits,
    /** How many times the record's reported work the RSA-1024 projection is (low and high end). */
    mid_over_record: { min: mid.cost_gpu_years.min / anchor(record.bits).reported_total, max: mid.cost_gpu_years.max / anchor(record.bits).reported_total },
    /**
     * RSA-2048 over RSA-1024 under the same model. Both bands come from the same per-GPU-model
     * anchors, so low end over low end equals high end over high end: one ratio, not a range.
     */
    far_over_mid: far.cost_gpu_years.min / mid.cost_gpu_years.min,
    far_over_mid_high: far.cost_gpu_years.max / mid.cost_gpu_years.max,
    bits_record_to_mid: mid.bits - record.bits,
    bits_mid_to_far: far.bits - mid.bits,
  },
} as const;

/** What each derived path was computed from, for the traceability slip. */
export function derivedFrom(path: string): string {
  const s = "site/src/data/derived.ts";
  if (path.startsWith("scale.mid_over_record")) {
    return `calculado por ${s}: a projeção do RSA-1024 (output/results.json, scale.projections) dividida pelo total relatado do maior recorde em GPU (scale.anchors)`;
  }
  if (path.startsWith("scale.far_over_mid")) {
    return `calculado por ${s}: a projeção do RSA-2048 dividida pela do RSA-1024, ponta baixa por ponta baixa; as duas vêm do mesmo modelo e dos mesmos recordes, então as pontas altas dão a mesma razão`;
  }
  if (path.startsWith("scale.bits_")) return `calculado por ${s}: a diferença entre dois tamanhos de chave em output/results.json, scale`;
  return `calculado por ${s} a partir de output/results.json, scale`;
}
