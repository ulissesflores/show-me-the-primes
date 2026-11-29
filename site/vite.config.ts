// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const repo = (path: string): string => fileURLToPath(new URL(`../${path}`, import.meta.url));

// The site reads the frozen repository outputs directly (single source): `@data` is the
// repository's `data/`, `@output` its `output/`. Nothing is copied into `site/`.
export default defineConfig({
  resolve: { alias: { "@data": repo("data"), "@output": repo("output") } },
  server: { fs: { allow: [repo("")] } },
  // Keep third-party licence headers (three.js, MIT) in the bundled chunks.
  build: { target: "es2022", sourcemap: false, assetsInlineLimit: 0, rolldownOptions: { output: { comments: { legal: true, annotation: false, jsdoc: false } } } },
  test: { include: ["test/**/*.test.ts"], environment: "node" },
});
