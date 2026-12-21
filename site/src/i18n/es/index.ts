// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import { esSite } from "./site";
import { esShell } from "./shell";
import { esStory } from "./story";
import { esRsa } from "./rsa";
import { esScale } from "./scale";
import { esRegister } from "./register";

/** Every es entry. */
export const ES = { ...esSite, ...esShell, ...esStory, ...esRsa, ...esScale, ...esRegister } as const;
