// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptRsa } from "../pt-BR/rsa";

/** en text: rsa. */
export const enRsa: Readonly<Record<keyof typeof ptRsa, string>> = {
  "rsa.nav.short": "How it works",

  "rsa.head.title": "How RSA works",
  "rsa.head.lede": "Before measuring what it costs to break it, see what gets broken. Scroll the page: the same cloud of dots becomes a key, locks a letter, unlocks it and then withstands an attack.",
  "rsa.head.toyNote": "Toy numbers, computed in your browser from the primes you choose. They do not come from the sealed repository and are not a real key.",

  "rsa.pick.p": "First prime, p",
  "rsa.pick.q": "Second prime, q",
  "rsa.pick.letter": "Letter",

  "rsa.btn.lock": "Lock again",
  "rsa.btn.unlock": "Unlock again",
  "rsa.btn.attack": "Attack again",

  "rsa.keyLive": "New key: n = {n}, e = {e}, d = {d}.",
  "rsa.fixedNote": "Coincidence: with these primes, the letter {letter} maps to itself. Textbook RSA has a few points like that; real RSA scrambles the message before locking, and they stop mattering.",

  "rsa.beat.0.title": "Two primes, kept secret",
  "rsa.beat.0.intro": "It all starts with two prime numbers that only the key’s owner knows. Pick the two:",
  "rsa.beat.0.sides": "On the stage, each prime is one side of a rectangle of dots: one side with {p} dots, the other with {q}.",

  "rsa.beat.1.title": "Multiplying is easy",
  "rsa.beat.1.fill": "Fill the rectangle: {q} rows of {p} dots. The count is {eq}. For a computer this multiplication is instant, even with primes hundreds of digits long.",

  "rsa.beat.2.title": "The number everyone sees",
  "rsa.beat.2.public": "Now the walls disappear. The owner publishes only the count, {eqN}, and a second number, {eqE}. That pair is the public key. The dots turn into a clock of {n} positions, where every calculation wraps around, like the hours after noon.",
  "rsa.beat.2.lost": "Notice what was lost: looking only at the clock, you cannot tell which rectangle the dots came from.",

  "rsa.beat.3.title": "Locking: hopping around the clock",
  "rsa.beat.3.intro": "Pick a letter to lock:",
  "rsa.beat.3.lock": "The computer stores the letter {letter} as the number {eqM}. Locking is raising m to the power e, modulo n: a product of e copies of m, always wrapping around the clock. Nobody does it multiplication by multiplication: by squaring and multiplying, {hops} hops are enough. The locked letter is {eqC}.",

  "rsa.beat.4.title": "Unlocking: with the secret key",
  "rsa.beat.4.unlock": "To get back you need another exponent, {eqD}. It comes from {eqPhi}, a calculation that requires knowing both primes. With d, the same dance of {hops} hops takes {eqC} back to {eqM}: the letter {letter}.",

  "rsa.beat.5.title": "Why factoring is the bottleneck",
  "rsa.beat.5.tries": "Whoever lacks the primes sees only {eqN}. To find d, they have to recover the sides of the rectangle: split the dots into groups of two, of three, of five, and so on, until some group size leaves nothing over. Here it took {tries} tries; with groups of {small} nothing was left over, and the dots became the rectangle again.",
  "rsa.beat.5.cost": "With toy primes this is instant; change the primes above and watch the tries change. A real key has hundreds of digits, and the tries grow so fast that even the best known methods cost years of computing, more the larger the key: the {link} section measures the cost. Factoring is the path this page measures; badly generated keys or badly configured systems can fall by other paths.",
  "rsa.beat.5.costLink": "How far",
  "rsa.beat.5.bridge": "What it costs on a real key",

  "rsa.stage.p": "p = {p}",
  "rsa.stage.q": "q = {q}",
  "rsa.stage.hops": "{done} / {total} hops",
  "rsa.stage.groups.closed": "groups of {d}: nothing left over · {n} = {d} × {other}",
  "rsa.stage.groups.left.one": "groups of {d}: {r} left over",
  "rsa.stage.groups.left.other": "groups of {d}: {r} left over",

  "rsa.say.0": "The sides of the rectangle: p = {p} dots and q = {q} dots.",
  "rsa.say.1": "{q} rows of {p}: n = {n} dots.",
  "rsa.say.2": "The same {n} dots, now a clock. Public key: n = {n}, e = {e}.",
  "rsa.say.3": "{letter} = {m} locked in {hops} hops: c = {c}.",
  "rsa.say.4": "With d = {d}, {hops} hops take c = {c} back to {m}.",
  "rsa.say.5": "The attacker tries groups of each prime: {tries} tries until nothing is left over with {small}.",

  "rsa.layer.title": "Technical layer: what this simulation simplifies",
  "rsa.layer.0": "It is textbook RSA, one letter at a time and without the scrambling (padding, such as OAEP) that real RSA applies before locking. So it serves to see the idea, never to protect anything.",
  "rsa.layer.1": "The public exponent e is the first on a short list (seventeen first, as in the classic textbook example) that has no common divisor with (p − 1)(q − 1), is not its own inverse and leaves the fewest letters fixed. The secret exponent d is the inverse of e modulo (p − 1)(q − 1), computed by the extended Euclidean algorithm.",
  "rsa.layer.2": "The hops are the square-and-multiply method: the first bit of the exponent only puts the base in place; after it, one square per bit and one extra multiplication for each bit equal to one. That is why locking and unlocking are fast even with enormous exponents.",
  "rsa.layer.3": "The attack shown is trial division, the simplest there is. The records in the How far section use the number field sieve (GNFS), which is much faster, and still expensive.",
};
