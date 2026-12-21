// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
import type { ptShell } from "../pt-BR/shell";

/** es text: shell. */
export const esShell: Readonly<Record<keyof typeof ptShell, string>> = {
  // frame: running head, clause wrapper, footer
  "frame.seal": "Sellado",
  "frame.asof": "Datos de",
  "frame.keyLabel": "Tamaño de la clave",
  "frame.keyOption": "{name} · {bits} bits",
  "frame.statementLabel": "Resultado en una frase",
  "frame.foot.trace": "Trazabilidad: {files}",
  "frame.foot.privacy": "Conteo anónimo de visitas, sin cookies, hecho por el alojamiento (Vercel Web Analytics) en este mismo dominio. Ningún otro rastreador.",

  // nav: chapter track and clause names
  "nav.sections": "Secciones",
  "nav.story": "La historia",
  "nav.appendix": "Para comprobar",
  "nav.calm": "Calma",
  "nav.todo": "Qué hacer",
  "nav.challenges": "Desafíos",

  // page: act breaks, the line to the next chapter, the end of the story
  "page.act.rsa": "Desarrollo: cómo lo sabemos",
  "page.act.todo": "Final",
  "page.act.registro": "Detalles aparte",
  "page.next.rsa": "A continuación: qué tan lejos queda el récord público de factorización",
  "page.next.scale": "A continuación: qué alarmas eran reales",
  "page.next.panics": "A continuación: qué hacer",
  "page.end.k": "Fin de la historia",
  "page.end.text": "Lo que quedó aparte: el registro de cada afirmación, con un resumen nuestro y el enlace de cada fuente, un verificador para comprobar una factorización y los desafíos que siguen abiertos.",
  "page.end.link": "Para comprobar: el registro completo",

  // trace: slip labels and what backs a value
  "trace.row.file": "Archivo",
  "trace.row.value": "Valor almacenado",
  "trace.row.derived": "De dónde viene",
  "trace.row.fact": "Hecho",
  "trace.fact.row": "{id} · capturado el {date} · {link}",
  "trace.fact.link": "página de la fuente",
  "trace.derived.ladder": "generado una sola vez por scripts/generate_ladder.py con la fuente de aleatoriedad segura del sistema operativo y luego congelado; no es un hecho con fuente",
  "trace.derived.provenance": "calculado por run_all.py sobre los archivos sellados que figuran en SHA256SUMS",
  "trace.derived.projectionBits": "el tamaño de clave para el que se hace esta proyección: una entrada de src/twoprimes/scale.py, no un resultado",
  "trace.derived.projection": "calculado por src/twoprimes/scale.py: el modelo de scale.model aplicado a los récords de calibración",
  "trace.derived.model": "el modelo de src/twoprimes/scale.py, ajustado a los récords de calibración",
  "trace.derived.claims": "contado por src/twoprimes/claims.py sobre el registro de data/claims.json",
  "trace.derived.read": "leído de {file}",

  // derived: what each computed number was computed from
  "derived.by": "calculado con {file}: {what}",
  "derived.midOverRecord": "calculado con {file}: la proyección de RSA-1024 (output/results.json, scale.projections) dividida entre el total publicado para el mayor récord con GPU (scale.anchors)",
  "derived.farOverMid": "calculado con {file}: la proyección de RSA-2048 dividida entre la de RSA-1024, tomando el límite inferior de cada intervalo. Ambas proceden del mismo modelo y de los mismos récords, así que sus límites superiores dan la misma razón",
  "derived.bits": "calculado con {file}: la diferencia entre dos tamaños de clave en output/results.json, scale",
  "derived.fallback": "calculado con {file} a partir de output/results.json, scale",
  "derived.what.universes": "la proyección de RSA-2048 en GPU-años (output/results.json) dividida entre la edad del universo",
  "derived.what.million_gpus_years": "la proyección de RSA-2048 en GPU-años dividida entre un millón de GPU",
  "derived.what.over_sapiens": "los años con un millón de GPU divididos entre la edad de nuestra especie",
  "derived.what.sapiens_years": "la edad de nuestra especie, tomada del hecho citado",
  "derived.what.gpu_watts": "la potencia máxima de la ficha técnica de la tarjeta de referencia, tomada del hecho citado y usada en las dos proyecciones",
  "derived.what.electricity_years": "GPU-años por la potencia de la GPU por las horas de un año juliano (365,25 días), dividido entre la electricidad que se usa en el mundo en un año",
  "derived.what.gdp_years": "el coste proyectado de RSA-2048 en dólares (output/results.json) dividido entre el PIB mundial de un año",
  "derived.what.queue_au": "GPU-años (una GPU por cada GPU-año, trabajando un año) por la longitud de una tarjeta, dividido entre la distancia Tierra-Sol",
  "derived.what.sand_m3": "GPU-años (un grano por GPU-año) por el volumen de un cubo de medio milímetro de lado, el tamaño máximo de un grano de arena de granulometría media",
  "derived.what.record_grains": "el total publicado para el récord público, un grano por GPU-año",
  "derived.what.other": "a partir de output/results.json y de los hechos citados",
};
