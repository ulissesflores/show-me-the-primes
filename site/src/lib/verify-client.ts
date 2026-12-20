// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/**
 * Main-thread side of the verifier: validates the input, hands it to a fresh Web Worker
 * and kills the worker if it does not answer in time, so no input can freeze the page.
 */
import { t, tf, type Key } from "../i18n";
import { MAX_DIGITS, type VerifyResult } from "./verify";

export const DEFAULT_TIMEOUT_MS = 20_000;

export interface WorkerRequest {
  readonly n: string;
  readonly p: string;
}

/** What the worker posts: a result, or a dictionary key that the page turns into text (the worker carries no wording). */
export type WorkerReply =
  | { readonly status: "done"; readonly result: VerifyResult }
  | { readonly status: "invalid" | "error"; readonly message: Key };

/** What the page shows: a result, or a message already in the page's language. */
export type ClientReply =
  | { readonly status: "done"; readonly result: VerifyResult }
  | { readonly status: "invalid" | "error" | "timeout"; readonly message: string };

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
    if (!/^[0-9]+$/.test(text)) return tf("verify.err.digits", { what });
    if (text.length > MAX_DIGITS) return tf("verify.err.tooLong", { what, max: MAX_DIGITS });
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
      // No worker (blocked by policy or unsupported): report it instead of hanging on "verifying".
      resolve({ status: "error", message: t("verify.err.noWorker") });
      return;
    }
    const finish = (reply: ClientReply): void => {
      clearTimeout(timer);
      worker.terminate();
      resolve(reply);
    };
    const timer = setTimeout(
      () => finish({ status: "timeout", message: tf("verify.err.timeout", { seconds: timeoutMs / 1000 }) }),
      timeoutMs,
    );
    worker.onmessage = (event) => finish(event.data.status === "done" ? event.data : { status: event.data.status, message: t(event.data.message) });
    worker.onerror = () => finish({ status: "error", message: t("verify.err.failed") });
    worker.postMessage({ n, p });
  });
}
