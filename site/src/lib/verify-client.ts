// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Main-thread side of the verifier: validates the input, hands it to a fresh Web Worker
 * and kills the worker if it does not answer in time, so no input can freeze the page.
 */
import { MAX_DIGITS, type VerifyResult } from "./verify";

export const DEFAULT_TIMEOUT_MS = 20_000;

export interface WorkerRequest {
  readonly n: string;
  readonly p: string;
}

export type WorkerReply =
  | { readonly status: "done"; readonly result: VerifyResult }
  | { readonly status: "invalid"; readonly message: string }
  | { readonly status: "error"; readonly message: string };

export type ClientReply = WorkerReply | { readonly status: "timeout"; readonly message: string };

/** The part of `Worker` the client uses; injectable so the timeout path can be tested. */
export interface WorkerLike {
  onmessage: ((event: MessageEvent<WorkerReply>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  postMessage(message: WorkerRequest): void;
  terminate(): void;
}

export const defaultWorkerFactory = (): WorkerLike =>
  new Worker(new URL("./verify.worker.ts", import.meta.url), { type: "module" }) as unknown as WorkerLike;

/** Cheap checks done before any worker starts: digits only and the shared size limit. */
export function precheck(n: string, p: string): string | null {
  for (const [what, text] of [["N", n], ["p", p]] as const) {
    if (!/^[0-9]+$/.test(text)) return `${what} deve ter só dígitos, de zero a nove`;
    if (text.length > MAX_DIGITS) return `${what} tem mais de ${MAX_DIGITS} dígitos`;
  }
  return null;
}

export function verifyInWorker(
  n: string,
  p: string,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
  factory: () => WorkerLike = defaultWorkerFactory,
): Promise<ClientReply> {
  const problem = precheck(n, p);
  if (problem !== null) return Promise.resolve({ status: "invalid", message: problem });
  return new Promise((resolve) => {
    let worker: WorkerLike;
    try {
      worker = factory();
    } catch {
      // No worker (blocked by policy or unsupported): report it instead of hanging on "Verificando".
      resolve({ status: "error", message: "Este navegador não conseguiu iniciar o verificador em segundo plano" });
      return;
    }
    const finish = (reply: ClientReply): void => {
      clearTimeout(timer);
      worker.terminate();
      resolve(reply);
    };
    const timer = setTimeout(
      () => finish({ status: "timeout", message: `Sem resposta em ${timeoutMs / 1000} s; interrompido` }),
      timeoutMs,
    );
    worker.onmessage = (event) => finish(event.data);
    worker.onerror = () => finish({ status: "error", message: "O verificador em segundo plano falhou" });
    worker.postMessage({ n, p });
  });
}
