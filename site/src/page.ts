// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/** The whole certificate, in reading order; separate from main.ts so tests can build it. */
import { foot, head, keySizes, selectKey, trackClauses } from "./frame";
import { h } from "./lib/dom";
import { CHALLENGES, challengesScene } from "./scenes/challenges";
import { PANICS, panicsScene } from "./scenes/panics";
import { SCALE, scaleScene } from "./scenes/scale";
import { TODO, todoScene } from "./scenes/todo";
import { VERIFY, verifyScene } from "./scenes/verify";

/** Clauses in reading order; the clause numbers follow this order, not the internal scene ids. */
export const CLAUSES = [SCALE, VERIFY, PANICS, TODO, CHALLENGES] as const;

export function buildPage(doc: Document, win: Window): HTMLElement {
  const sheet = h(doc, "div", { class: "sheet" },
    head(doc, CLAUSES),
    scaleScene(doc),
    verifyScene(doc),
    panicsScene(doc),
    todoScene(doc),
    challengesScene(doc),
    foot(doc),
  );
  const page = h(doc, "div", { class: "page guil" }, sheet);
  queueMicrotask(() => {
    trackClauses(doc, win);
    selectKey(doc, keySizes().at(-1)?.bits ?? 0);
  });
  return page;
}
