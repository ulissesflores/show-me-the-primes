// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * The only doors through which numbers enter the page. Scenes 1 and 5 read the frozen
 * `output/results.json`; scene 7 reads dated facts from `data/sources.lock.json` by id
 * (they are sealed there and are not computed results); scene 6 reads the frozen
 * `data/challenge-ladder.json`; the seal reads `output/provenance.json` (site/ is not in the
 * sealed file list, so reading the seal here is not circular); scene 2 loads factored
 * examples from `data/challenges.json`; ratios between keys are computed from results.json
 * in `derived.ts`. Every rendered number keeps the path it came from.
 */
import results from "@output/results.json";
import lock from "@data/sources.lock.json";
import ladder from "@data/challenge-ladder.json";
import challenges from "@data/challenges.json";
import provenance from "@output/provenance.json";
import { derived } from "./derived";

export { results, ladder, challenges, provenance, derived };

export type SourceName = "results" | "lock" | "ladder" | "provenance" | "challenges" | "derived";

const ROOTS: Record<SourceName, unknown> = { results, lock, ladder, provenance, challenges, derived };

/** Repository path of each source, shown in the traceability slip. */
export const SOURCE_FILES: Record<SourceName, string> = {
  results: "output/results.json",
  lock: "data/sources.lock.json",
  ladder: "data/challenge-ladder.json",
  provenance: "output/provenance.json",
  challenges: "data/challenges.json",
  derived: "site/src/data/derived.ts (computed from output/results.json)",
};

/** A locked fact, looked up by its id. Throws if the id is unknown (a typo must not render). */
export function fact(id: string): (typeof lock)[number] {
  const entry = lock.find((f) => f.id === id);
  if (!entry) throw new Error(`unknown fact id: ${id}`);
  return entry;
}

/** Resolve a dotted path such as `scale.projections.0.bits` (or `lock#<id>.value`). */
export function at(source: SourceName, path: string): unknown {
  if (source === "lock") {
    const [id, ...rest] = path.split(".");
    return walk(fact(id ?? ""), rest);
  }
  return walk(ROOTS[source], path.split("."));
}

function walk(root: unknown, parts: readonly string[]): unknown {
  let node: unknown = root;
  for (const part of parts) {
    if (node === null || typeof node !== "object" || !(part in node)) {
      throw new Error(`path not found: ${parts.join(".")}`);
    }
    node = (node as Record<string, unknown>)[part];
  }
  return node;
}
