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

/**
 * Inputs of the human-scale comparisons, each read off a locked fact (data/sources.lock.json,
 * by id); test/derived.test.ts checks that every number here appears in its fact's text. The
 * Julian year (365.25 days) is a definition, not a fact. The grain size is a choice inside the
 * locked range for sand (medium sand tops out at half a millimetre).
 */
export const HUMAN_INPUTS = {
  universe_years: { value: 13.787e9, fact: "human-age-universe" },
  electricity_twh: { value: 31779, fact: "human-world-electricity" },
  gdp_usd: { value: 118350166039396, fact: "human-world-gdp" },
  gpu_watts: { value: 700, fact: "human-h100-sxm-tdp" },
  gpu_length_m: { value: 0.2677, fact: "human-h100-pcie-length" },
  grain_m: { value: 0.5e-3, fact: "human-sand-grain-size" },
  au_m: { value: 149597870700, fact: "human-astronomical-unit" },
  sapiens_years: { value: 315e3, fact: "human-age-homo-sapiens" },
} as const;
const HOURS_PER_YEAR = 365.25 * 24;
const I = Object.fromEntries(Object.entries(HUMAN_INPUTS).map(([k, v]) => [k, v.value])) as { [K in keyof typeof HUMAN_INPUTS]: number };
const range = (f: (gpuYears: number) => number): { min: number; max: number } => ({ min: f(far.cost_gpu_years.min), max: f(far.cost_gpu_years.max) });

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
  /** RSA-2048's projected work set against things people know (low and high end of the range). */
  human: {
    /** One GPU alone: how many ages of the universe. */
    universes: range((g) => g / I.universe_years),
    /** A million GPUs together: years, and how many times the age of our species that is. */
    million_gpus_years: range((g) => g / 1e6),
    over_sapiens: range((g) => g / 1e6 / I.sapiens_years),
    sapiens_years: I.sapiens_years,
    /** The GPU power assumed for both projections (rated power of the reference card). */
    gpu_watts: I.gpu_watts,
    /** Electricity at the GPU's rated power, in years of all the electricity the world used in a year. */
    electricity_years: range((g) => (g * I.gpu_watts * HOURS_PER_YEAR) / 1e12 / I.electricity_twh),
    /** The projected dollar cost, in years of the whole world's output. */
    gdp_years: { min: far.cost_usd.min / I.gdp_usd, max: far.cost_usd.max / I.gdp_usd },
    /** All the GPUs needed to do it in one year, laid end to end, in Earth-Sun distances. */
    queue_au: range((g) => (g * I.gpu_length_m) / I.au_m),
    /** One grain of sand per GPU-year, one grain per half-millimetre cube: cubic metres of sand. */
    sand_m3: range((g) => g * I.grain_m ** 3),
    /** The public record in grains. */
    record_grains: record.reported_total,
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
  if (path.startsWith("human.")) {
    const what: Record<string, string> = {
      universes: "a projeção do RSA-2048 em GPU-anos (output/results.json) dividida pela idade do universo",
      million_gpus_years: "a projeção do RSA-2048 em GPU-anos dividida por um milhão de GPUs",
      over_sapiens: "os anos com um milhão de GPUs divididos pela idade da nossa espécie",
      sapiens_years: "a idade da nossa espécie, do fato citado",
      gpu_watts: "a potência máxima da ficha da placa de referência, do fato citado, usada nas duas projeções",
      electricity_years: "GPU-anos vezes a potência da GPU vezes as horas de um ano juliano (365,25 dias), dividido pela eletricidade usada no mundo num ano",
      gdp_years: "o custo projetado do RSA-2048 em dólares (output/results.json) dividido pelo PIB mundial de um ano",
      queue_au: "GPU-anos (uma GPU por GPU-ano, trabalhando um ano) vezes o comprimento de uma placa, dividido pela distância Terra-Sol",
      sand_m3: "GPU-anos (um grão por GPU-ano) vezes o volume de um cubo de meio milímetro, o maior grão de areia média",
      record_grains: "o total relatado do recorde público, um grão por GPU-ano",
    };
    return `calculado por ${s}: ${what[path.split(".")[1] ?? ""] ?? "a partir de output/results.json e dos fatos citados"}`;
  }
  if (path.startsWith("scale.bits_")) return `calculado por ${s}: a diferença entre dois tamanhos de chave em output/results.json, scale`;
  return `calculado por ${s} a partir de output/results.json, scale`;
}
