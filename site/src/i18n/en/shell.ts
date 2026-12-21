// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptShell } from "../pt-BR/shell";

/** en text: shell. */
export const enShell: Readonly<Record<keyof typeof ptShell, string>> = {
  // frame: running head, clause wrapper, footer
  "frame.seal": "Sealed",
  "frame.asof": "Data as of",
  "frame.keyLabel": "Key size",
  "frame.keyOption": "{name} · {bits} bits",
  "frame.statementLabel": "Result in one sentence",
  "frame.foot.trace": "Traceability: {files}",
  "frame.foot.privacy": "Anonymous, cookie-free visit counting, done by the host (Vercel Web Analytics) on this same domain. No other tracker.",

  // nav: chapter track and clause names
  "nav.sections": "Sections",
  "nav.story": "The story",
  "nav.appendix": "To check",
  "nav.calm": "Stay calm",
  "nav.todo": "What to do",
  "nav.challenges": "Challenges",

  // page: act breaks, the line to the next chapter, the end of the story
  "page.act.rsa": "Middle: how we know",
  "page.act.todo": "End",
  "page.act.registro": "Details set apart",
  "page.next.rsa": "Next: how far away the largest break made in public is",
  "page.next.scale": "Next: which panics were real",
  "page.next.panics": "Next: what to do",
  "page.end.k": "End of the story",
  "page.end.text": "What was set apart: the register of every claim, with a summary of ours and the link to each source, a verifier to check a factorization, and the challenges still open.",
  "page.end.link": "To check: the whole register",

  // trace: slip labels and what backs a value
  "trace.row.file": "File",
  "trace.row.value": "Stored value",
  "trace.row.derived": "Where it comes from",
  "trace.row.fact": "Fact",
  "trace.fact.row": "{id} · captured on {date} · {link}",
  "trace.fact.link": "source page",
  "trace.derived.ladder": "generated once by scripts/generate_ladder.py with the operating system’s secure random source and then frozen; not a sourced fact",
  "trace.derived.provenance": "computed by run_all.py over the sealed files listed in SHA256SUMS",
  "trace.derived.projectionBits": "the key size this projection is made for: an input of src/twoprimes/scale.py, not a result",
  "trace.derived.projection": "computed by src/twoprimes/scale.py: the model in scale.model applied to the calibration records",
  "trace.derived.model": "the model of src/twoprimes/scale.py, fitted to the calibration records",
  "trace.derived.claims": "counted by src/twoprimes/claims.py over the register in data/claims.json",
  "trace.derived.read": "read from {file}",

  // derived: what each computed number was computed from
  "derived.by": "computed by {file}: {what}",
  "derived.midOverRecord": "computed by {file}: the RSA-1024 projection (output/results.json, scale.projections) divided by the reported total of the largest GPU record (scale.anchors)",
  "derived.farOverMid": "computed by {file}: the RSA-2048 projection divided by the RSA-1024 one, low end by low end; both come from the same model and the same records, so the high ends give the same ratio",
  "derived.bits": "computed by {file}: the difference between two key sizes in output/results.json, scale",
  "derived.fallback": "computed by {file} from output/results.json, scale",
  "derived.what.universes": "the RSA-2048 projection in GPU-years (output/results.json) divided by the age of the universe",
  "derived.what.million_gpus_years": "the RSA-2048 projection in GPU-years divided by a million GPUs",
  "derived.what.over_sapiens": "the years with a million GPUs divided by the age of our species",
  "derived.what.sapiens_years": "the age of our species, from the cited fact",
  "derived.what.gpu_watts": "the maximum power from the reference card’s spec sheet, from the cited fact, used in both projections",
  "derived.what.electricity_years": "GPU-years times the GPU’s power times the hours in a Julian year (365.25 days), divided by the electricity the world uses in a year",
  "derived.what.gdp_years": "the projected cost of RSA-2048 in dollars (output/results.json) divided by one year of world GDP",
  "derived.what.queue_au": "GPU-years (one GPU per GPU-year, working for a year) times the length of a card, divided by the Earth–Sun distance",
  "derived.what.sand_m3": "GPU-years (one grain per GPU-year) times the volume of a cube half a millimeter on a side, the largest grain of medium sand",
  "derived.what.record_grains": "the reported total of the public record, one grain per GPU-year",
  "derived.what.other": "from output/results.json and the cited facts",
};
