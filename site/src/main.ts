// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
// Entry point: builds the certificate (frame + clauses in reading order) with DOM calls only.
import "@fontsource-variable/source-serif-4/opsz.css";
import "@fontsource/public-sans/latin-500.css";
import "@fontsource/public-sans/latin-600.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-600.css";
import "./style.css";
import { buildPage } from "./page";

const main = document.getElementById("main");
if (main) {
  main.replaceChildren(buildPage(document, window));
}
