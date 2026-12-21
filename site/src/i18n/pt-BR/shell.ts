// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/** Brazilian Portuguese source text: shell. */
export const ptShell = {
  // frame: running head, clause wrapper, footer
  "frame.seal": "Selado",
  "frame.asof": "Dados de",
  "frame.keyLabel": "Tamanho da chave",
  "frame.keyOption": "{name} · {bits} bits",
  "frame.statementLabel": "Resultado em uma frase",
  "frame.foot.trace": "Rastreabilidade: {files}",
  "frame.foot.privacy": "Contagem anônima de visitas, sem cookie, feita pela hospedagem (Vercel Web Analytics) neste mesmo domínio. Nenhum outro rastreador.",

  // nav: chapter track and clause names
  "nav.sections": "Seções",
  "nav.story": "A história",
  "nav.appendix": "Para conferir",
  "nav.calm": "Calma",
  "nav.todo": "O que fazer",
  "nav.challenges": "Desafios",

  // page: act breaks, the line to the next chapter, the end of the story
  "page.act.rsa": "Meio: como sabemos",
  "page.act.todo": "Fim",
  "page.act.registro": "Detalhes à parte",
  "page.next.rsa": "A seguir: quão longe está a maior quebra feita em público",
  "page.next.scale": "A seguir: quais pânicos eram reais",
  "page.next.panics": "A seguir: o que fazer",
  "page.end.k": "Fim da história",
  "page.end.text": "O que ficou à parte: o registro de cada afirmação, com um resumo nosso e o link de cada fonte, um verificador para conferir uma fatoração e os desafios ainda em aberto.",
  "page.end.link": "Para conferir: o registro inteiro",

  // trace: slip labels and what backs a value
  "trace.row.file": "Arquivo",
  "trace.row.value": "Valor guardado",
  "trace.row.derived": "De onde vem",
  "trace.row.fact": "Fato",
  "trace.fact.row": "{id} · capturado em {date} · {link}",
  "trace.fact.link": "página da fonte",
  "trace.derived.ladder": "gerado uma única vez por scripts/generate_ladder.py com a fonte aleatória segura do sistema operacional e então congelado; não é um fato com fonte",
  "trace.derived.provenance": "calculado por run_all.py sobre os arquivos selados listados em SHA256SUMS",
  "trace.derived.projectionBits": "o tamanho de chave para o qual esta projeção é feita: uma entrada de src/twoprimes/scale.py, não um resultado",
  "trace.derived.projection": "calculado por src/twoprimes/scale.py: o modelo em scale.model aplicado aos recordes de calibração",
  "trace.derived.model": "o modelo de src/twoprimes/scale.py, ajustado aos recordes de calibração",
  "trace.derived.claims": "contado por src/twoprimes/claims.py sobre o registro em data/claims.json",
  "trace.derived.read": "lido de {file}",

  // derived: what each computed number was computed from
  "derived.by": "calculado por {file}: {what}",
  "derived.midOverRecord": "calculado por {file}: a projeção do RSA-1024 (output/results.json, scale.projections) dividida pelo total relatado do maior recorde em GPU (scale.anchors)",
  "derived.farOverMid": "calculado por {file}: a projeção do RSA-2048 dividida pela do RSA-1024, ponta baixa por ponta baixa; as duas vêm do mesmo modelo e dos mesmos recordes, então as pontas altas dão a mesma razão",
  "derived.bits": "calculado por {file}: a diferença entre dois tamanhos de chave em output/results.json, scale",
  "derived.fallback": "calculado por {file} a partir de output/results.json, scale",
  "derived.what.universes": "a projeção do RSA-2048 em GPU-anos (output/results.json) dividida pela idade do universo",
  "derived.what.million_gpus_years": "a projeção do RSA-2048 em GPU-anos dividida por um milhão de GPUs",
  "derived.what.over_sapiens": "os anos com um milhão de GPUs divididos pela idade da nossa espécie",
  "derived.what.sapiens_years": "a idade da nossa espécie, do fato citado",
  "derived.what.gpu_watts": "a potência máxima da ficha da placa de referência, do fato citado, usada nas duas projeções",
  "derived.what.electricity_years": "GPU-anos vezes a potência da GPU vezes as horas de um ano juliano (365,25 dias), dividido pela eletricidade usada no mundo num ano",
  "derived.what.gdp_years": "o custo projetado do RSA-2048 em dólares (output/results.json) dividido pelo PIB mundial de um ano",
  "derived.what.queue_au": "GPU-anos (uma GPU por GPU-ano, trabalhando um ano) vezes o comprimento de uma placa, dividido pela distância Terra-Sol",
  "derived.what.sand_m3": "GPU-anos (um grão por GPU-ano) vezes o volume de um cubo de meio milímetro, o maior grão de areia média",
  "derived.what.record_grains": "o total relatado do recorde público, um grão por GPU-ano",
  "derived.what.other": "a partir de output/results.json e dos fatos citados",
} as const;
