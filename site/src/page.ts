// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/** The whole page, in reading order; separate from main.ts so tests can build it. */
import { foot, head, keySizes, selectKey, trackClauses } from "./frame";
import { h } from "./lib/dom";
import { CALM, calmScene } from "./scenes/calm";
import { CHALLENGES, challengesScene } from "./scenes/challenges";
import { PANICS, panicsScene } from "./scenes/panics";
import { RSA, rsaScene } from "./scenes/rsa";
import { SCALE, scaleScene } from "./scenes/scale";
import { TODO, todoScene } from "./scenes/todo";
import { VERIFY, verifyScene } from "./scenes/verify";

/**
 * One story, in reading order: calm first, then how RSA works, how far the public records are
 * from today's keys, which panics were real and what to do; checking it yourself and the open
 * challenges close the page as an appendix.
 */
export const NAV = [CALM, RSA, SCALE, PANICS, TODO, VERIFY, CHALLENGES] as const;

/** The chapters built by `clause()` (each opens with a Statement of Result); the opening and RSA have their own frame. */
export const CLAUSES = [SCALE, PANICS, TODO, VERIFY, CHALLENGES] as const;

export function buildPage(doc: Document, win: Window): HTMLElement {
  const sheet = h(doc, "div", { class: "sheet" },
    head(doc, NAV),
    calmScene(doc),
    rsaScene(doc),
    scaleScene(doc),
    panicsScene(doc),
    todoScene(doc),
    verifyScene(doc),
    challengesScene(doc),
    foot(doc),
  );
  const page = h(doc, "div", { class: "page" }, sheet);
  queueMicrotask(() => {
    trackClauses(doc, win);
    selectKey(doc, keySizes().at(-1)?.bits ?? 0);
  });
  return page;
}
