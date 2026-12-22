// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptScale } from "../pt-BR/scale";

/** es text: scale. */
export const esScale: Readonly<Record<keyof typeof ptScale, string>> = {
  // The bench's guesses (lib/bench.ts)
  "bench.option.mid.0": "Alrededor de dos veces más",
  "bench.option.mid.1": "Alrededor de diez veces más",
  "bench.option.mid.2": "Alrededor de treinta veces más",
  "bench.option.far.0": "Alrededor de mil veces más",
  "bench.option.far.1": "Alrededor de un millón de veces más",
  "bench.option.far.2": "Alrededor de mil millones de veces más",

  // The section
  "scale.short": "Qué tan lejos",
  "scale.title": "¿Alguien rompió el RSA en público?",
  "scale.statement": "El RSA-{far}, en público, no. El mayor número del desafío RSA factorizado en público es el {name} ({bits} bits). Según los datos publicados, se necesitaron alrededor de {total} GPU-años.",

  // Units said after a number: "de" goes between a number said in words (a million or more) and its noun
  "scale.unit.gpuYears.small": "GPU-años",
  "scale.unit.gpuYears.big": "de GPU-años",
  "scale.times.small": "veces más",
  "scale.times.big": "de veces más",
  "scale.timesBare.small": "veces",
  "scale.timesBare.big": "de veces",

  // The table of measured values
  "scale.table.measuredSr": "(medición publicada)",
  "scale.table.projectedSr": "(proyección, extrapolación)",
  "scale.table.qty.gpu": "{total} GPU-años",
  "scale.table.qty.cpu": "{total} años-núcleo de CPU",
  "scale.table.offRuler": "años-núcleo de CPU: fuera de la escala de GPU",
  "scale.table.range": "{min} a {max} {unit}",
  "scale.table.unvalidated": "extrapolación, no validada",
  "scale.table.head.0": "Elemento",
  "scale.table.head.1": "Bits",
  "scale.table.head.2": "Coste publicado o proyectado",
  "scale.table.head.3": "GPU-años, escala logarítmica",
  "scale.table.head.4": "Fuente",
  "scale.table.title": "Todos los números de la lección, en una sola tabla",
  "scale.table.legend.measured": "medición publicada",
  "scale.table.legend.projected": "proyección (extrapolación)",
  "scale.table.region": "Tabla de valores medidos",
  "scale.table.caption": "Tabla de valores medidos: récords y proyecciones",
  "scale.table.rulerNote": "Escala logarítmica en GPU-años, con una marca por cada factor de diez. Un punto representa un valor publicado y un corchete, el intervalo declarado, dibujado con su anchura real aunque apenas se vea como una línea.",

  // The technical layer
  "scale.tech.summary": "Capa técnica: cómo se hacen las proyecciones y cómo citarlas",
  "scale.tech.model": "Modelo: {formula}, con c = {c}.",
  "scale.tech.status": "Situación: {text}.",
  "scale.tech.gpuModels": "Modelos de tarjeta gráfica (GPU): {text}.",
  "scale.tech.cpuClass": "Clase de CPU: {text}.",
  "scale.tech.cite": "Cómo citar: Show Me the Primes, output/results.json, clave scale; el sello del encabezado identifica la versión congelada.",

  // The lesson: tags and what the bench shows
  "scale.tag.how": "La unidad",
  "scale.tag.record": "El récord",
  "scale.tag.predict": "Tu estimación",
  "scale.tag.reveal": "La respuesta",
  "scale.tag.takeaway": "Conclusión",
  "scale.bench.how": "La mesa de trabajo muestra el primer récord logrado con GPU: un bloque por GPU-año, con el último bloque recortado. La figura de color claro sirve de referencia para apreciar la escala.",
  "scale.bench.record": "Llega una segunda pila, más grande: el récord público.",
  "scale.bench.predictMid": "El lugar de la siguiente pila queda vacío hasta que hagas tu estimación.",
  "scale.bench.predictFar": "La mesa de trabajo entera está a la vista. Haz tu estimación antes de que la cámara se mueva.",
  "scale.bench.revealFar": "La cámara retrocede hasta que se ve entero el cuadrado del suelo, cubierto de puntos. Cada punto representa muchos GPU-años (la línea junto a los botones indica cuántos). Los puntos son de color sólido hasta el límite inferior del intervalo y de color claro hasta el superior. La mesa de trabajo entera es ahora el puntito dentro del anillo, más pequeño que un píxel. No se ha ampliado nada. Acércate con el botón de más, una potencia de diez cada vez, hasta llegar a la mesa de trabajo.",
  "scale.bench.revealMid": "La cámara retrocede. La nueva pila es de color sólido hasta el límite inferior del intervalo proyectado y de color claro hasta el superior.",
  "scale.bench.takeaway": "Los puntos del cuadrado representan el trabajo necesario para la clave que se usa hoy. El puntito del anillo representa todo lo que se dibujó antes. Los botones de más y de menos permiten acercarse hasta la mesa de trabajo y volver a alejarse.",

  // The verdict on a guess
  "scale.verdict.skipped": "No hiciste ninguna estimación. La respuesta está abajo.",
  "scale.verdict.ok": "Acertaste.",
  "scale.verdict.miss": "Casi.",
  "scale.verdict.guess": "Tu estimación fue «{guess}». El modelo indica «{answer}».",

  // The beats
  "scale.how.title": "Un bloque es un GPU-año",
  "scale.how.p1": "Con el mejor método clásico conocido, el GNFS, factorizar una clave RSA requiere una enorme pila de cálculos. Medimos esa pila en GPU-años: un GPU-año equivale al trabajo de una tarjeta gráfica (GPU) durante un año entero. En esta mesa de trabajo, cada bloque es un GPU-año. Una computadora cuántica atacaría de otro modo y este cálculo no se aplica a ella.",
  "scale.how.p2": "Factorizar {name}, una clave de {bits} bits, llevó alrededor de {total} GPU-años. El último bloque aparece recortado porque el total no es un número entero de GPU-años.",
  "scale.record.title": "El mayor número del desafío RSA factorizado en público",
  "scale.record.p1": "{name}, de {bits} bits, se factorizó con alrededor de {total} GPU-años de trabajo, según el equipo que lo hizo.",
  "scale.record.p2": "El GPU-año suma el tiempo de uso de las tarjetas: muchas GPU durante un año o una GPU durante muchos años dan los mismos bloques. En la práctica, juntar más GPU no acorta el plazo en la misma proporción, y los distintos modelos de tarjeta no rinden igual.",
  "scale.predictMid.title": "RSA-{bits} tiene solo {gap} bits más que el récord. ¿Cuánto trabajo más?",
  "scale.predictMid.p1": "Haz primero tu estimación. Después, la mesa de trabajo mostrará lo que proyecta el modelo. Equivocarse forma parte de la lección.",
  "scale.predictFar.title": "RSA-{far}, el tamaño que se usa hoy, tiene {gap} bits más. ¿Cuánto trabajo más que el RSA-{mid}?",
  "scale.predictFar.p1": "El primer salto fue pequeño en bits y grande en trabajo. ¿Cuánto crees que aumentará el trabajo en el segundo?",
  "scale.revealMid.title": "Aproximadamente entre {min} y {max} {times}",
  "scale.revealMid.p1": "El modelo proyecta entre {min} y {max} {unit} para el RSA-{bits}: bloques de color sólido hasta el límite inferior del intervalo declarado y de color claro en el resto del intervalo.",
  "scale.revealFar.title": "Alrededor de {n} {times}",
  "scale.revealFar.p1": "De {min} a {max} {unit}. Eso no cabe en ninguna mesa de trabajo: en una sola capa, a la misma escala, los bloques cubrirían el cuadrado del suelo. Cada punto del cuadrado representa muchos bloques. Los botones de más y de menos multiplican o dividen la escala por diez en cada paso, hasta que un punto equivale a un GPU-año.",
  "scale.revealFar.p2": "Cuando la cámara se aleja lo suficiente para que se vea todo el cuadrado, la mesa de trabajo de los primeros pasos ocupa menos de un píxel. El anillo señala dónde está. No se ha ampliado nada.",
  "scale.takeaway.title": "¿Alguien factorizó el RSA-{bits} en público? No.",
  "scale.takeaway.p1": "El mayor número del desafío RSA factorizado en público es el {name}, con alrededor de {total} GPU-años. Según la proyección, factorizar la clave que se usa hoy requeriría alrededor de {n} {times} el trabajo necesario para el RSA-{mid}.",
  "scale.takeaway.p2": "Esto se refiere al registro público. No demuestra que todos los sistemas con RSA sean seguros ni es motivo para aplazar la transición a la criptografía poscuántica. El coste proyectado de factorizar claves más cortas, como las de {bits} bits que aún quedan en sistemas antiguos, es mucho menor. Estas claves están entre las primeras que hay que cambiar. También son prioritarios los datos que se almacenan hoy para descifrarlos después. {link}.",
  "scale.takeaway.link": "Qué está en riesgo de verdad y qué hacer",

  // The chips over the stage
  "scale.chips.aria": "Sobre esta clave",
  "scale.chip.key": "Clave",
  "scale.chip.gpuYears": "GPU-años",
  "scale.chip.status": "Situación",
  "scale.chip.factored": "factorización publicada",
  "scale.chip.guessFirst": "primero tu estimación",
  "scale.chip.projection": "proyección",
  "scale.chip.cost": "Coste indicativo",
  "scale.chip.projectionUnvalidated": "proyección, no validada",
  "scale.chip.range": "{min} a {max}",

  // The stage and the powers-of-ten dive
  "scale.stage.ask": "?",
  "scale.zoom.out": "Alejar una potencia de diez",
  "scale.zoom.in": "Acercar una potencia de diez",
  "scale.zoom.replay": "Repetir el retroceso, de la mesa de trabajo al cuadrado entero",
  "scale.zoom.group": "Zoom en el cuadrado del RSA-2048",
  "scale.dot.bench": "Mesa de trabajo: 1 bloque = 1 GPU-año. El suelo de alrededor es el cuadrado del RSA-2048, con 1 punto = 1 GPU-año.",
  "scale.dot.line": "1 punto = {unit} · el cuadrado tiene {count}",
  "scale.dot.unit.one": "1 GPU-año",
  "scale.dot.unit.small": "{n} GPU-años",
  "scale.dot.unit.big": "{n} de GPU-años",
  "scale.dot.count.small": "{min} a {max} puntos",
  "scale.dot.count.big": "{min} a {max} de puntos",

  // The keys line under the lesson
  "scale.keys.pick": "{keys} elegir una estimación",
  "scale.keys.zoom": "{keys} zoom en el cuadrado del RSA-2048",
  "scale.keys.source": "Haz clic en cualquier número para ver la fuente.",

  // RSA-2048 in human terms
  "scale.human.title": "A escala humana: el trabajo proyectado para el RSA-2048",
  "scale.human.intro": "Estas comparaciones ilustran una extrapolación clásica que nadie ha validado para ese tamaño de clave. El intervalo abarca solo dos proyecciones, sin reflejar toda la incertidumbre. Los costes económicos son indicativos y nadie ha demostrado que sea posible realizar un cálculo de esa magnitud.",
  "scale.human.universes": "Una GPU sola tardaría de {min} a {max} veces la edad del universo.",
  "scale.human.millionGpus": "Un millón de GPU trabajando juntas, con paralelismo perfecto (que en la práctica no existe), tardarían de {min} a {max} de años: de {smin} a {smax} veces el tiempo que lleva existiendo nuestra especie, unos {years} años.",
  "scale.human.electricity": "Solo en electricidad, suponiendo {watts} W por GPU en ambas proyecciones (la potencia máxima de la tarjeta de referencia) y sin contar el resto del equipo, se consumiría el equivalente a entre {min} y {max} años de consumo eléctrico mundial.",
  "scale.human.gdp": "El dinero: de {min} a {max} años de todo lo que produce el mundo, el PIB mundial entero.",
  "scale.human.queue": "Si se colocaran en fila, una junto a otra, las GPU necesarias para terminar en un año con paralelismo perfecto cubrirían entre {min} y {max} veces la distancia de la Tierra al Sol.",
  "scale.human.sand": "Si cada grano de arena representara una GPU trabajando durante un año, el récord público equivaldría a una pizca de {grains} granos y la clave que se usa hoy, a entre {min} y {max} metros cúbicos de arena, grano a grano.",
  "scale.human.limits": "Estas imágenes describen únicamente esta extrapolación clásica. No estiman cuánto costaría un ataque cuántico ni cuánto tiempo falta para que sea posible, y no dan margen para aplazar la migración.",
  "scale.human.note": "Al seleccionar cada cifra, se muestran el cálculo y la fuente. Se indican los límites inferior y superior del intervalo, como en la proyección. Los cálculos están en site/src/data/derived.ts.",

  // What did not hold: the failed registered predictions
  "scale.failed.title": "Lo que no se confirmó",
  "scale.failed.p1": "Escribimos las predicciones antes de ejecutarlas, y algunas fallaron. Esperábamos que la ley de coste de nuestro modelo siguiera una escalera de factorizaciones que ejecutamos nosotros, con números mucho menores que cualquier clave en uso. No la siguió: el coste real crece más despacio de lo que dice esa ley. También esperábamos que un modelo de GPU más nuevo fuera claramente más rápido que uno más antiguo con el mismo programa; el más antiguo terminó antes, pero el programa recurrió a un ajuste por defecto en ambas, así que esa prueba no clasifica las dos GPU.",
  "scale.failed.p2": "Qué cambia: las bandas de coste para claves de {mid} y {far} bits no tienen detrás una comprobación de su forma. Léanse como un suelo de la incertidumbre, no como una estimación validada.",
  "scale.failed.p3": "Los números y todas las predicciones registradas, las que se confirmaron y las que no, están en {link}.",
  "scale.failed.link": "los resultados del repositorio",
};
