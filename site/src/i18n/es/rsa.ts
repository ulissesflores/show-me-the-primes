// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptRsa } from "../pt-BR/rsa";

/** es text: rsa. */
export const esRsa: Readonly<Record<keyof typeof ptRsa, string>> = {
  "rsa.nav.short": "Cómo funciona",

  "rsa.head.title": "Cómo funciona el RSA",
  "rsa.head.lede": "Antes de medir cuánto cuesta romperlo, mira qué es lo que se rompe. Desplázate por la página: la misma nube de puntos se convierte en una clave, cifra una letra, la descifra y después resiste un ataque.",
  "rsa.head.toyNote": "Números de juguete, calculados en tu navegador a partir de los primos que elijas. No vienen del repositorio sellado y no son una clave de verdad.",

  "rsa.pick.p": "Primer primo (p)",
  "rsa.pick.q": "Segundo primo (q)",
  "rsa.pick.letter": "Letra",

  "rsa.btn.lock": "Volver a cifrar",
  "rsa.btn.unlock": "Volver a descifrar",
  "rsa.btn.attack": "Atacar de nuevo",

  "rsa.keyLive": "Clave nueva: n = {n}, e = {e}, d = {d}.",
  "rsa.fixedNote": "Coincidencia: con estos primos, la letra {letter} queda igual después de cifrarla. El RSA de los libros de texto tiene algunos puntos así. En la práctica, el RSA mezcla el mensaje antes de cifrarlo, por lo que esos puntos dejan de importar.",

  "rsa.beat.0.title": "Dos primos, guardados en secreto",
  "rsa.beat.0.intro": "Todo empieza con dos números primos que solo conoce el dueño de la clave. Elige los dos:",
  "rsa.beat.0.sides": "En escena, cada primo es un lado de un rectángulo de puntos: un lado con {p} puntos, el otro con {q}.",

  "rsa.beat.1.title": "Multiplicar es fácil",
  "rsa.beat.1.fill": "Rellena el rectángulo: {q} filas de {p} puntos. La cuenta es {eq}. Para una computadora esa multiplicación es instantánea, incluso con primos de cientos de dígitos.",

  "rsa.beat.2.title": "El número que todos ven",
  "rsa.beat.2.public": "Ahora las paredes desaparecen. El dueño publica solo la cuenta, {eqN}, y un segundo número, {eqE}. Esa pareja es la clave pública. Los puntos se vuelven un reloj de {n} posiciones, donde toda cuenta da la vuelta, como las horas después del mediodía.",
  "rsa.beat.2.lost": "Fíjate en lo que se perdió: mirando solo el reloj, no hay forma de ver de qué rectángulo venían los puntos.",

  "rsa.beat.3.title": "Cifrar: avanzar a saltos por el reloj",
  "rsa.beat.3.intro": "Elige una letra para cifrar:",
  "rsa.beat.3.lock": "La computadora guarda la letra {letter} como el número {eqM}. Cifrar consiste en elevar m a la potencia e, módulo n: un producto de e copias de m, dando siempre la vuelta al reloj. Nadie lo hace multiplicación por multiplicación: al elevar al cuadrado y multiplicar, bastan {hops} saltos. La letra cifrada es {eqC}.",

  "rsa.beat.4.title": "Descifrar: con la clave secreta",
  "rsa.beat.4.unlock": "Para volver hace falta otro exponente, {eqD}. Sale de {eqPhi}, una cuenta que exige conocer los dos primos. Con d, el mismo baile de {hops} saltos lleva {eqC} de vuelta a {eqM}: la letra {letter}.",

  "rsa.beat.5.title": "Por qué factorizar es el cuello de botella",
  "rsa.beat.5.tries": "Quien no tiene los primos ve solo {eqN}. Para hallar d, necesita volver a encontrar los lados del rectángulo: separar los puntos en grupos de dos, de tres, de cinco y así sucesivamente, hasta encontrar un tamaño de grupo con el que no sobre ningún punto. Aquí hicieron falta {tries} intentos. Con grupos de {small} no sobró nada y los puntos volvieron a formar el rectángulo.",
  "rsa.beat.5.cost": "Con primos de juguete esto es instantáneo; cambia los primos de arriba y mira cómo cambian los intentos. Una clave de verdad tiene cientos de dígitos, y los intentos crecen tan deprisa que incluso los mejores métodos conocidos cuestan años de cómputo, más cuanto mayor es la clave: la sección {link} mide cuánto cuesta. Factorizar es el camino que mide esta página; las claves mal generadas o los sistemas mal configurados pueden caer por otros caminos.",
  "rsa.beat.5.costLink": "Qué tan lejos",
  "rsa.beat.5.bridge": "Cuánto cuesta con una clave de verdad",

  "rsa.stage.p": "p = {p}",
  "rsa.stage.q": "q = {q}",
  "rsa.stage.hops": "{done} / {total} saltos",
  "rsa.stage.groups.closed": "con grupos de {d}: no sobra nada · {n} = {d} × {other}",
  "rsa.stage.groups.left.one": "con grupos de {d}: sobra {r}",
  "rsa.stage.groups.left.other": "con grupos de {d}: sobran {r}",

  "rsa.say.0": "Los lados del rectángulo: p = {p} puntos y q = {q} puntos.",
  "rsa.say.1": "{q} filas de {p}: n = {n} puntos.",
  "rsa.say.2": "Los mismos {n} puntos, ahora un reloj. Clave pública: n = {n}, e = {e}.",
  "rsa.say.3": "{letter} = {m} cifrada en {hops} saltos: c = {c}.",
  "rsa.say.4": "Con d = {d}, {hops} saltos llevan c = {c} de vuelta a {m}.",
  "rsa.say.5": "El atacante prueba grupos de distintos tamaños, uno por cada número primo: {tries} intentos hasta que no sobra nada con grupos de {small}.",

  "rsa.layer.title": "Capa técnica: lo que esta simulación simplifica",
  "rsa.layer.0": "Es el RSA de los libros de texto, una letra cada vez y sin la mezcla (relleno o padding, como OAEP) que el RSA aplica en la práctica antes de cifrar. Por eso sirve para entender la idea, pero nunca para proteger nada.",
  "rsa.layer.1": "El exponente público e es el primer número de una lista corta (que empieza por diecisiete, como en el ejemplo clásico de los libros) que no tiene divisor común con (p − 1)(q − 1), difiere de su propio inverso y deja el menor número de letras fijas. El exponente secreto d es el inverso de e módulo (p − 1)(q − 1), calculado con el algoritmo extendido de Euclides.",
  "rsa.layer.2": "Los saltos representan el método de elevar al cuadrado y multiplicar: el primer bit del exponente solo coloca la base. A partir de ahí, se eleva al cuadrado una vez por bit y se hace una multiplicación adicional por cada bit igual a uno. Por eso cifrar y descifrar es rápido incluso con exponentes enormes.",
  "rsa.layer.3": "El ataque que se muestra es la división por tanteo, el más simple que existe. Los récords de la sección Qué tan lejos usan la criba general de cuerpos de números (GNFS), mucho más rápida, y aun así cara.",
};
