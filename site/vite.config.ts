// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import { languagePages } from "./build/pages";

const repo = (path: string): string => fileURLToPath(new URL(`../${path}`, import.meta.url));
const pkg = (path: string): string => fileURLToPath(new URL(`node_modules/${path}`, import.meta.url));

// Fields of data/sources.lock.json the page may carry. The working fields (capture file name,
// reason a page could not be fetched, open question, who reported it) stay in the repository
// and never reach the bundle.
const PUBLIC_FACT_FIELDS = ["id", "fact", "value", "quote", "url", "class", "accessed", "status", "wayback_url", "sha256"];

function publicLockFields(): Plugin {
  return {
    name: "public-lock-fields",
    enforce: "pre",
    transform(code, id) {
      if (!id.endsWith("/data/sources.lock.json")) return null;
      const facts = JSON.parse(code) as Record<string, unknown>[];
      const projected = facts.map((f) => Object.fromEntries(PUBLIC_FACT_FIELDS.map((k) => [k, f[k] ?? null])));
      return { code: JSON.stringify(projected), map: null };
    },
  };
}

// Full licence texts of the third-party code and fonts shipped in the build, written to
// dist/licenses/ (the chunks keep only the short headers).
const THIRD_PARTY_LICENSES: Record<string, string> = {
  "three.js-MIT.txt": "three/LICENSE",
  "bricolage-grotesque-OFL-1.1.txt": "@fontsource-variable/bricolage-grotesque/LICENSE",
  "nunito-OFL-1.1.txt": "@fontsource-variable/nunito/LICENSE",
  "heebo-OFL-1.1.txt": "@fontsource-variable/heebo/LICENSE",
  "jetbrains-mono-OFL-1.1.txt": "@fontsource/jetbrains-mono/LICENSE",
};

function thirdPartyLicenses(): Plugin {
  return {
    name: "third-party-licenses",
    apply: "build",
    generateBundle() {
      for (const [name, path] of Object.entries(THIRD_PARTY_LICENSES)) {
        this.emitFile({ type: "asset", fileName: `licenses/${name}`, source: readFileSync(pkg(path), "utf8") });
      }
    },
  };
}

// The site reads the frozen repository outputs directly (single source): `@data` is the
// repository's `data/`, `@output` its `output/`. Nothing is copied into `site/`.
export default defineConfig({
  plugins: [publicLockFields(), thirdPartyLicenses(), languagePages()],
  resolve: { alias: { "@data": repo("data"), "@output": repo("output") } },
  server: { fs: { allow: [repo("")] } },
  // Keep third-party licence headers (three.js, MIT) in the bundled chunks.
  build: { target: "es2022", sourcemap: false, assetsInlineLimit: 0, rolldownOptions: { output: { comments: { legal: true, annotation: false, jsdoc: false } } } },
  test: { include: ["test/**/*.test.ts"], environment: "node" },
});
