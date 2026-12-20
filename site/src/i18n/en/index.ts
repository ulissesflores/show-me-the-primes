// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import { enSite } from "./site";
import { enShell } from "./shell";
import { enStory } from "./story";
import { enRsa } from "./rsa";
import { enScale } from "./scale";
import { enRegister } from "./register";

/** Every en entry. */
export const EN = { ...enSite, ...enShell, ...enStory, ...enRsa, ...enScale, ...enRegister } as const;
