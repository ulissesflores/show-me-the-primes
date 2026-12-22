// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/** Brazilian Portuguese source text: scale. */
export const ptScale = {
  // The bench's guesses (lib/bench.ts)
  "bench.option.mid.0": "Cerca de duas vezes mais",
  "bench.option.mid.1": "Cerca de dez vezes mais",
  "bench.option.mid.2": "Cerca de trinta vezes mais",
  "bench.option.far.0": "Cerca de mil vezes mais",
  "bench.option.far.1": "Cerca de um milhão de vezes mais",
  "bench.option.far.2": "Cerca de um bilhão de vezes mais",

  // The section
  "scale.short": "Quão longe",
  "scale.title": "Alguém quebrou o RSA em público?",
  "scale.statement": "Em público, o RSA-{far} não. O maior número de desafio RSA fatorado em público é o {name} ({bits} bits), relatado com cerca de {total} GPU-anos.",

  // Units said after a number: "de" goes between a number said in words (a million or more) and its noun
  "scale.unit.gpuYears.small": "GPU-anos",
  "scale.unit.gpuYears.big": "de GPU-anos",
  "scale.times.small": "vezes mais",
  "scale.times.big": "de vezes mais",
  "scale.timesBare.small": "vezes",
  "scale.timesBare.big": "de vezes",

  // The table of measured values
  "scale.table.measuredSr": "(medição relatada)",
  "scale.table.projectedSr": "(projeção, extrapolação)",
  "scale.table.qty.gpu": "{total} GPU-anos",
  "scale.table.qty.cpu": "{total} anos-núcleo de CPU",
  "scale.table.offRuler": "anos-núcleo de CPU: fora da régua de GPU",
  "scale.table.range": "{min} a {max} {unit}",
  "scale.table.unvalidated": "extrapolação, não validada",
  "scale.table.head.0": "Item",
  "scale.table.head.1": "Bits",
  "scale.table.head.2": "Custo relatado ou projetado",
  "scale.table.head.3": "GPU-anos, régua logarítmica",
  "scale.table.head.4": "Fonte",
  "scale.table.title": "Todos os números da aula, numa tabela só",
  "scale.table.legend.measured": "medição relatada",
  "scale.table.legend.projected": "projeção (extrapolação)",
  "scale.table.region": "Tabela de valores medidos",
  "scale.table.caption": "Tabela de valores medidos: recordes e projeções",
  "scale.table.rulerNote": "Régua: GPU-anos em escala logarítmica, um traço a cada fator de dez. Um ponto é um valor relatado; um colchete é a faixa declarada, desenhada na largura real mesmo quando vira um fio.",

  // The technical layer
  "scale.tech.summary": "Camada técnica: como as projeções são feitas e como citá-las",
  "scale.tech.model": "Modelo: {formula}, com c = {c}.",
  "scale.tech.status": "Situação: {text}.",
  "scale.tech.gpuModels": "Modelos de GPU: {text}.",
  "scale.tech.cpuClass": "Classe de CPU: {text}.",
  "scale.tech.cite": "Como citar: Show Me the Primes, output/results.json, chave scale; o selo no cabeçalho identifica a versão congelada.",

  // The lesson: tags and what the bench shows
  "scale.tag.how": "A unidade",
  "scale.tag.record": "O recorde",
  "scale.tag.predict": "Palpite",
  "scale.tag.reveal": "A resposta",
  "scale.tag.takeaway": "Conclusão",
  "scale.bench.how": "A bancada mostra o primeiro recorde feito com GPUs: um bloco por GPU-ano, e o último bloco vem cortado. O bonequinho claro está ali para dar a escala.",
  "scale.bench.record": "Chega uma segunda pilha, maior: o recorde público.",
  "scale.bench.predictMid": "O lugar da próxima pilha fica vazio até você dar o palpite.",
  "scale.bench.predictFar": "A bancada inteira está à vista. Dê o palpite antes de a câmera se mexer.",
  "scale.bench.revealFar": "A câmera recua até caber o quadrado no chão, coberto de pontos: cada ponto junta muitos GPU-anos (quantos, diz a linha ao lado dos botões). Pontos cheios até a ponta baixa da faixa, claros até a ponta alta. A bancada inteira virou o pontinho dentro do anel, menor que um pixel; nada foi ampliado. Aproxime com o botão de mais: uma potência de dez por vez, até a bancada.",
  "scale.bench.revealMid": "A câmera recua. A pilha nova é cheia até a ponta baixa da faixa projetada e clara até a ponta alta.",
  "scale.bench.takeaway": "Os pontos do quadrado são o trabalho para a chave usada hoje; o pontinho no anel é tudo o que foi desenhado antes. Os botões de mais e de menos mergulham até a bancada e voltam.",

  // The verdict on a guess
  "scale.verdict.skipped": "Você pulou o palpite. A resposta está abaixo.",
  "scale.verdict.ok": "Acertou.",
  "scale.verdict.miss": "Quase.",
  "scale.verdict.guess": "Você chutou “{guess}”; o modelo diz “{answer}”.",

  // The beats
  "scale.how.title": "Um bloco é um GPU-ano",
  "scale.how.p1": "Com o melhor método clássico conhecido, o GNFS, fatorar uma chave RSA é uma pilha enorme de contas. Medimos essa pilha em GPU-anos: uma placa de vídeo (GPU) trabalhando um ano inteiro. Nesta bancada, cada bloco é um GPU-ano. Um computador quântico atacaria de outro jeito, e esta conta não vale para ele.",
  "scale.how.p2": "{name}, uma chave de {bits} bits, levou cerca de {total} GPU-anos. O último bloco vem cortado porque o total não fecha um ano inteiro.",
  "scale.record.title": "O maior número de desafio RSA fatorado em público",
  "scale.record.p1": "{name}, de {bits} bits, foi fatorado com cerca de {total} GPU-anos de trabalho, segundo a equipe que fez.",
  "scale.record.p2": "O GPU-ano soma o tempo de uso das placas: muitas GPUs por um ano ou uma GPU por muitos anos dão os mesmos blocos. Na prática, juntar mais GPUs não encurta o prazo na mesma proporção, e modelos diferentes de placa não rendem igual.",
  "scale.predictMid.title": "RSA-{bits} tem só {gap} bits a mais que o recorde. Quanto trabalho a mais?",
  "scale.predictMid.p1": "Chute primeiro; depois a bancada mostra o que o modelo projeta. Errar faz parte da aula.",
  "scale.predictFar.title": "RSA-{far}, o tamanho usado hoje, tem mais {gap} bits. Quanto trabalho a mais que o RSA-{mid}?",
  "scale.predictFar.p1": "O primeiro salto foi pequeno em bits e grande em trabalho. Chute quanto cresce o segundo.",
  "scale.revealMid.title": "Cerca de {min} a {max} {times}",
  "scale.revealMid.p1": "O modelo projeta {min} a {max} {unit} para o RSA-{bits}: blocos cheios até a ponta baixa da faixa declarada e claros no resto dela.",
  "scale.revealFar.title": "Cerca de {n} {times}",
  "scale.revealFar.p1": "{min} a {max} {unit}. Nenhuma bancada comporta isso: numa camada só, na mesma escala, os blocos cobririam o quadrado no chão. Cada ponto do quadrado junta muitos blocos; os botões de mais e de menos trocam a escala de dez em dez, até um ponto valer um GPU-ano.",
  "scale.revealFar.p2": "Com a câmera longe o bastante para caber esse quadrado, a bancada inteira dos primeiros passos fica menor que um pixel. O anel marca onde ela está; nada foi ampliado.",
  "scale.takeaway.title": "Alguém fatorou o RSA-{bits} em público? Não.",
  "scale.takeaway.p1": "O maior número de desafio RSA fatorado em público é o {name}, com cerca de {total} GPU-anos. A chave usada hoje está projetada em cerca de {n} {times} o trabalho do RSA-{mid}.",
  "scale.takeaway.p2": "Isso vale para o registro público: não prova que todo sistema com RSA está seguro, nem é motivo para adiar a troca para a criptografia pós-quântica. Chaves menores, como as de {bits} bits que ainda restam em sistemas antigos, têm custo projetado muito menor e estão entre as primeiras a trocar; dados gravados hoje para serem decifrados depois também. {link}.",
  "scale.takeaway.link": "O que está em risco de verdade e o que fazer",

  // The chips over the stage
  "scale.chips.aria": "Sobre esta chave",
  "scale.chip.key": "Chave",
  "scale.chip.gpuYears": "GPU-anos",
  "scale.chip.status": "Situação",
  "scale.chip.factored": "fatorada, relatada",
  "scale.chip.guessFirst": "seu palpite primeiro",
  "scale.chip.projection": "projeção",
  "scale.chip.cost": "Custo indicativo",
  "scale.chip.projectionUnvalidated": "projeção, não validada",
  "scale.chip.range": "{min} a {max}",

  // The stage and the powers-of-ten dive
  "scale.stage.ask": "?",
  "scale.zoom.out": "Afastar uma potência de dez",
  "scale.zoom.in": "Aproximar uma potência de dez",
  "scale.zoom.replay": "Repetir o recuo, da bancada ao quadrado inteiro",
  "scale.zoom.group": "Zoom no quadrado do RSA-2048",
  "scale.dot.bench": "Bancada: 1 bloco = 1 GPU-ano. O chão em volta é o quadrado do RSA-2048, com 1 ponto = 1 GPU-ano.",
  "scale.dot.line": "1 ponto = {unit} · o quadrado tem {count}",
  "scale.dot.unit.one": "1 GPU-ano",
  "scale.dot.unit.small": "{n} GPU-anos",
  "scale.dot.unit.big": "{n} de GPU-anos",
  "scale.dot.count.small": "{min} a {max} pontos",
  "scale.dot.count.big": "{min} a {max} de pontos",

  // The keys line under the lesson
  "scale.keys.pick": "{keys} escolher palpite",
  "scale.keys.zoom": "{keys} zoom no quadrado do RSA-2048",
  "scale.keys.source": "Clique em qualquer número para ver a fonte.",

  // RSA-2048 in human terms
  "scale.human.title": "Em escala humana: o trabalho projetado para o RSA-2048",
  "scale.human.intro": "Estas comparações ilustram uma extrapolação clássica que ninguém validou nesse tamanho. A faixa cobre só duas projeções, não toda a incerteza; os custos em dinheiro são indicativos, e ninguém mostrou que um cálculo desse porte seria possível.",
  "scale.human.universes": "Uma GPU sozinha levaria {min} a {max} vezes a idade do universo.",
  "scale.human.millionGpus": "Um milhão de GPUs juntas, com paralelismo perfeito (que na prática não existe), levariam {min} a {max} de anos: {smin} a {smax} vezes o tempo que a nossa espécie existe, cerca de {years} anos.",
  "scale.human.electricity": "Só a eletricidade, supondo {watts} W por GPU nas duas projeções (a potência máxima da placa de referência) e sem contar o resto do equipamento: {min} a {max} anos de toda a eletricidade que o mundo usa num ano.",
  "scale.human.gdp": "O dinheiro: {min} a {max} anos de tudo o que o mundo produz, o PIB mundial inteiro.",
  "scale.human.queue": "Para terminar em um ano com paralelismo perfeito, as GPUs enfileiradas, uma encostada na outra, dariam {min} a {max} vezes a distância da Terra ao Sol.",
  "scale.human.sand": "Se cada grão de areia fosse uma GPU trabalhando um ano: o recorde público é uma pitada de {grains} grãos; a chave usada hoje é {min} a {max} metros cúbicos de areia, grão a grão.",
  "scale.human.limits": "Essas imagens descrevem só esta extrapolação clássica. Não estimam o custo de um ataque quântico nem o prazo até ele, e não dão margem para adiar a migração.",
  "scale.human.note": "Cada número abre a conta e a fonte. Faixa baixa e alta, como na projeção; as contas estão em site/src/data/derived.ts.",

  // What did not hold: the failed registered predictions
  "scale.failed.title": "O que não se confirmou",
  "scale.failed.p1": "Escrevemos as previsões antes de rodar, e algumas falharam. Esperávamos que a lei de custo do nosso modelo acompanhasse uma escada de fatorações que nós mesmos rodamos, com números bem menores que qualquer chave em uso. Não acompanhou: o custo real cresce mais devagar do que essa lei diz. Esperávamos também que um modelo de GPU mais novo fosse claramente mais rápido que um mais antigo no mesmo programa; o mais antigo terminou antes, mas o programa caiu num ajuste padrão nas duas, então esse teste não classifica as duas GPUs.",
  "scale.failed.p2": "O que isso muda: as faixas de custo para chaves de {mid} e {far} bits não têm por trás um teste da sua forma. Leia-as como um piso da incerteza, não como estimativa validada.",
  "scale.failed.p3": "Os números e todas as previsões registradas, as que se confirmaram e as que não, estão {link}.",
  "scale.failed.link": "nos resultados do repositório",
} as const;
