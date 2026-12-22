// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptScale } from "../pt-BR/scale";

/** en text: scale. */
export const enScale: Readonly<Record<keyof typeof ptScale, string>> = {
  // The bench's guesses (lib/bench.ts)
  "bench.option.mid.0": "About twice as much",
  "bench.option.mid.1": "About ten times as much",
  "bench.option.mid.2": "About thirty times as much",
  "bench.option.far.0": "About a thousand times as much",
  "bench.option.far.1": "About a million times as much",
  "bench.option.far.2": "About a billion times as much",

  // The section
  "scale.short": "How far",
  "scale.title": "Has anyone broken RSA in public?",
  "scale.statement": "Not RSA-{far}, not in public. The largest RSA challenge number factored in public is {name} ({bits} bits), reported at about {total} GPU-years.",

  // Units said after a number: English needs no linking word, so the small and big forms are the same
  "scale.unit.gpuYears.small": "GPU-years",
  "scale.unit.gpuYears.big": "GPU-years",
  "scale.times.small": "times as much",
  "scale.times.big": "times as much",
  "scale.timesBare.small": "times",
  "scale.timesBare.big": "times",

  // The table of measured values
  "scale.table.measuredSr": "(reported measurement)",
  "scale.table.projectedSr": "(projection, extrapolation)",
  "scale.table.qty.gpu": "{total} GPU-years",
  "scale.table.qty.cpu": "{total} CPU core-years",
  "scale.table.offRuler": "CPU core-years: off the GPU ruler",
  "scale.table.range": "{min} to {max} {unit}",
  "scale.table.unvalidated": "extrapolation, not validated",
  "scale.table.head.0": "Item",
  "scale.table.head.1": "Bits",
  "scale.table.head.2": "Reported or projected cost",
  "scale.table.head.3": "GPU-years, logarithmic scale",
  "scale.table.head.4": "Source",
  "scale.table.title": "All the numbers of the lesson, in one table",
  "scale.table.legend.measured": "reported measurement",
  "scale.table.legend.projected": "projection (extrapolation)",
  "scale.table.region": "Table of measured values",
  "scale.table.caption": "Table of measured values: records and projections",
  "scale.table.rulerNote": "Ruler: GPU-years on a logarithmic scale, one tick for every factor of ten. A dot is a reported value; a bracket is the stated range, drawn at its real width even when it becomes a thread.",

  // The technical layer
  "scale.tech.summary": "Technical layer: how the projections are made and how to cite them",
  "scale.tech.model": "Model: {formula}, with c = {c}.",
  "scale.tech.status": "Status: {text}.",
  "scale.tech.gpuModels": "GPU models: {text}.",
  "scale.tech.cpuClass": "CPU class: {text}.",
  "scale.tech.cite": "How to cite: Show Me the Primes, output/results.json, key scale; the seal in the header identifies the frozen version.",

  // The lesson: tags and what the bench shows
  "scale.tag.how": "The unit",
  "scale.tag.record": "The record",
  "scale.tag.predict": "Guess",
  "scale.tag.reveal": "The answer",
  "scale.tag.takeaway": "Takeaway",
  "scale.bench.how": "The bench shows the first record made with GPUs: one block per GPU-year, and the last block is cut off. The little light figure is there to give the scale.",
  "scale.bench.record": "A second, larger pile arrives: the public record.",
  "scale.bench.predictMid": "The spot for the next pile stays empty until you make your guess.",
  "scale.bench.predictFar": "The whole bench is in view. Make your guess before the camera moves.",
  "scale.bench.revealFar": "The camera pulls back until the square on the floor fits, covered with dots: each dot gathers many GPU-years (how many is on the line beside the buttons). Dots are solid up to the low end of the range and light up to the high end. The whole bench has become the tiny dot inside the ring, smaller than a pixel; nothing was enlarged. Zoom in with the plus button: one power of ten at a time, down to the bench.",
  "scale.bench.revealMid": "The camera pulls back. The new pile is solid up to the low end of the projected range and light up to the high end.",
  "scale.bench.takeaway": "The dots of the square are the work for the key used today; the tiny dot in the ring is everything drawn before. The plus and minus buttons dive down to the bench and back.",

  // The verdict on a guess
  "scale.verdict.skipped": "You skipped the guess. The answer is below.",
  "scale.verdict.ok": "Right.",
  "scale.verdict.miss": "Almost.",
  "scale.verdict.guess": "You guessed “{guess}”; the model says “{answer}”.",

  // The beats
  "scale.how.title": "One block is one GPU-year",
  "scale.how.p1": "With the best known classical method, GNFS, factoring an RSA key is an enormous pile of calculations. We measure that pile in GPU-years: one graphics card (GPU) working a whole year. On this bench, each block is one GPU-year. A quantum computer would attack in a different way, and this calculation does not apply to it.",
  "scale.how.p2": "{name}, a {bits}-bit key, took about {total} GPU-years. The last block is cut off because the total does not make a whole year.",
  "scale.record.title": "The largest RSA challenge number factored in public",
  "scale.record.p1": "{name}, of {bits} bits, was factored with about {total} GPU-years of work, according to the team that did it.",
  "scale.record.p2": "The GPU-year adds up the time the cards are in use: many GPUs for one year or one GPU for many years give the same blocks. In practice, adding more GPUs does not shorten the time in the same proportion, and different card models do not perform the same.",
  "scale.predictMid.title": "RSA-{bits} has only {gap} more bits than the record. How much more work?",
  "scale.predictMid.p1": "Guess first; then the bench shows what the model projects. Being wrong is part of the lesson.",
  "scale.predictFar.title": "RSA-{far}, the size used today, has {gap} more bits. How much more work than RSA-{mid}?",
  "scale.predictFar.p1": "The first jump was small in bits and large in work. Guess how much the second grows.",
  "scale.revealMid.title": "About {min} to {max} {times}",
  "scale.revealMid.p1": "The model projects {min} to {max} {unit} for RSA-{bits}: blocks solid up to the low end of the stated range and light for the rest of it.",
  "scale.revealFar.title": "About {n} {times}",
  "scale.revealFar.p1": "{min} to {max} {unit}. No bench holds that: in a single layer, at the same scale, the blocks would cover the square on the floor. Each dot of the square gathers many blocks; the plus and minus buttons change the scale by powers of ten, until one dot is worth one GPU-year.",
  "scale.revealFar.p2": "With the camera far enough to fit that square, the whole bench from the first steps is smaller than a pixel. The ring marks where it is; nothing was enlarged.",
  "scale.takeaway.title": "Has anyone factored RSA-{bits} in public? No.",
  "scale.takeaway.p1": "The largest RSA challenge number factored in public is {name}, with about {total} GPU-years. The key used today is projected at about {n} {times} the work of RSA-{mid}.",
  "scale.takeaway.p2": "That holds for the public record: it does not prove that every system using RSA is safe, nor is it a reason to postpone the switch to post-quantum cryptography. Smaller keys, such as the {bits}-bit ones still left in old systems, have a much lower projected cost and are among the first to replace; so is data recorded today to be decrypted later. {link}.",
  "scale.takeaway.link": "What is really at risk and what to do",

  // The chips over the stage
  "scale.chips.aria": "About this key",
  "scale.chip.key": "Key",
  "scale.chip.gpuYears": "GPU-years",
  "scale.chip.status": "Status",
  "scale.chip.factored": "factored, reported",
  "scale.chip.guessFirst": "your guess first",
  "scale.chip.projection": "projection",
  "scale.chip.cost": "Indicative cost",
  "scale.chip.projectionUnvalidated": "projection, not validated",
  "scale.chip.range": "{min} to {max}",

  // The stage and the powers-of-ten dive
  "scale.stage.ask": "?",
  "scale.zoom.out": "Zoom out one power of ten",
  "scale.zoom.in": "Zoom in one power of ten",
  "scale.zoom.replay": "Replay the pull-back, from the bench to the whole square",
  "scale.zoom.group": "Zoom on the RSA-2048 square",
  "scale.dot.bench": "Bench: 1 block = 1 GPU-year. The floor around it is the RSA-2048 square, with 1 dot = 1 GPU-year.",
  "scale.dot.line": "1 dot = {unit} · the square has {count}",
  "scale.dot.unit.one": "1 GPU-year",
  "scale.dot.unit.small": "{n} GPU-years",
  "scale.dot.unit.big": "{n} GPU-years",
  "scale.dot.count.small": "{min} to {max} dots",
  "scale.dot.count.big": "{min} to {max} dots",

  // The keys line under the lesson
  "scale.keys.pick": "{keys} choose a guess",
  "scale.keys.zoom": "{keys} zoom on the RSA-2048 square",
  "scale.keys.source": "Click any number to see its source.",

  // RSA-2048 in human terms
  "scale.human.title": "On a human scale: the work projected for RSA-2048",
  "scale.human.intro": "These comparisons illustrate a classical extrapolation that no one has validated at that size. The range covers only two projections, not all the uncertainty; the money costs are indicative, and no one has shown that a calculation of that size would be possible.",
  "scale.human.universes": "A single GPU would take {min} to {max} times the age of the universe.",
  "scale.human.millionGpus": "A million GPUs together, with perfect parallelism (which does not exist in practice), would take {min} to {max} years: {smin} to {smax} times as long as our species has existed, about {years} years.",
  "scale.human.electricity": "Electricity alone, assuming {watts} W per GPU in both projections (the maximum power of the reference card) and not counting the rest of the equipment: {min} to {max} years of all the electricity the world uses in a year.",
  "scale.human.gdp": "The money: {min} to {max} years of everything the world produces, the entire world GDP.",
  "scale.human.queue": "To finish in one year with perfect parallelism, the GPUs lined up, one touching the next, would stretch {min} to {max} times the distance from the Earth to the Sun.",
  "scale.human.sand": "If each grain of sand were a GPU working for a year: the public record is a pinch of {grains} grains; the key used today is {min} to {max} cubic meters of sand, grain by grain.",
  "scale.human.limits": "These images describe only this classical extrapolation. They do not estimate the cost of a quantum attack or the time until one, and they give no room to postpone the migration.",
  "scale.human.note": "Each number opens its calculation and its source. Low and high range, as in the projection; the calculations are in site/src/data/derived.ts.",

  // What did not hold: the failed registered predictions
  "scale.failed.title": "What did not hold",
  "scale.failed.p1": "We wrote our predictions down before running them, and some failed. We expected the cost law of our model to fit a ladder of factorizations we ran ourselves, on numbers far smaller than any key in use. It did not: the real cost grows more slowly than that law says. We also expected a newer GPU model to be clearly faster than an older one on the same program; the older one finished sooner, but the program fell back to a default setting on both, so that test does not rank the two GPUs.",
  "scale.failed.p2": "What this changes: the cost bands for {mid}-bit and {far}-bit keys have no check of their shape behind them. Read them as a lower bound on the uncertainty, not as a validated estimate.",
  "scale.failed.p3": "The numbers and every registered prediction, the ones that held and the ones that did not, are in {link}.",
  "scale.failed.link": "the repository's findings",
};
