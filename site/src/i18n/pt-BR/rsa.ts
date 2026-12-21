// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Carlos Ulisses Flores (Codex Hash Ltda.)
/** Brazilian Portuguese source text: rsa. */
export const ptRsa = {
  "rsa.nav.short": "Como funciona",

  "rsa.head.title": "Como o RSA funciona",
  "rsa.head.lede": "Antes de medir quanto custa quebrar, veja o que se quebra. Role a página: a mesma nuvem de pontos vira uma chave, tranca uma letra, destranca e depois resiste a um ataque.",
  "rsa.head.toyNote": "Números de brinquedo, calculados no seu navegador a partir dos primos que você escolher. Não vêm do repositório selado e não são uma chave de verdade.",

  "rsa.pick.p": "Primeiro primo, p",
  "rsa.pick.q": "Segundo primo, q",
  "rsa.pick.letter": "Letra",

  "rsa.btn.lock": "Trancar de novo",
  "rsa.btn.unlock": "Destrancar de novo",
  "rsa.btn.attack": "Atacar de novo",

  "rsa.keyLive": "Chave nova: n = {n}, e = {e}, d = {d}.",
  "rsa.fixedNote": "Coincidência: com estes primos, a letra {letter} cai nela mesma. O RSA de livro tem alguns pontos assim; o RSA de verdade embaralha a mensagem antes de trancar, e eles deixam de importar.",

  "rsa.beat.0.title": "Dois primos, guardados em segredo",
  "rsa.beat.0.intro": "Tudo começa com dois números primos que só o dono da chave conhece. Escolha os dois:",
  "rsa.beat.0.sides": "No palco, cada primo é um lado de um retângulo de pontos: um lado com {p} pontos, o outro com {q}.",

  "rsa.beat.1.title": "Multiplicar é fácil",
  "rsa.beat.1.fill": "Preencha o retângulo: {q} fileiras de {p} pontos. A contagem é {eq}. Para um computador essa multiplicação é instantânea, mesmo com primos de centenas de dígitos.",

  "rsa.beat.2.title": "O número que todo mundo vê",
  "rsa.beat.2.public": "Agora as paredes somem. O dono publica só a contagem, {eqN}, e um segundo número, {eqE}. Essa dupla é a chave pública. Os pontos viram um relógio de {n} posições, onde toda conta dá a volta, como as horas depois do meio-dia.",
  "rsa.beat.2.lost": "Repare no que se perdeu: olhando só o relógio, não dá para ver de que retângulo os pontos vieram.",

  "rsa.beat.3.title": "Trancar: pular pelo relógio",
  "rsa.beat.3.intro": "Escolha uma letra para trancar:",
  "rsa.beat.3.lock": "O computador guarda a letra {letter} como o número {eqM}. Trancar é elevar m à potência e, módulo n: um produto de e cópias de m, sempre dando a volta no relógio. Ninguém faz isso multiplicação por multiplicação: elevando ao quadrado e multiplicando, bastam {hops} pulos. A letra trancada é {eqC}.",

  "rsa.beat.4.title": "Destrancar: com a chave secreta",
  "rsa.beat.4.unlock": "Para voltar é preciso outro expoente, {eqD}. Ele sai de {eqPhi}, uma conta que exige conhecer os dois primos. Com d, a mesma dança de {hops} pulos leva {eqC} de volta a {eqM}: a letra {letter}.",

  "rsa.beat.5.title": "Por que fatorar é o gargalo",
  "rsa.beat.5.tries": "Quem não tem os primos vê só {eqN}. Para achar d, precisa reencontrar os lados do retângulo: separar os pontos em grupos de dois, de três, de cinco, e assim por diante, até um tamanho de grupo não deixar sobra. Aqui foram {tries} tentativas; com grupos de {small} não sobrou nada, e os pontos voltaram a ser o retângulo.",
  "rsa.beat.5.cost": "Com primos de brinquedo isso é instantâneo; troque os primos lá em cima e veja as tentativas mudarem. Uma chave de verdade tem centenas de dígitos, e as tentativas crescem tão depressa que até os melhores métodos conhecidos custam anos de computação, mais quanto maior a chave: a seção {link} mede quanto custa. Fatorar é o caminho que esta página mede; chaves mal geradas ou sistemas mal configurados podem cair por outros caminhos.",
  "rsa.beat.5.costLink": "Quão longe",
  "rsa.beat.5.bridge": "Quanto custa numa chave de verdade",

  "rsa.stage.p": "p = {p}",
  "rsa.stage.q": "q = {q}",
  "rsa.stage.hops": "{done} / {total} pulos",
  "rsa.stage.groups.closed": "grupos de {d}: não sobra nada · {n} = {d} × {other}",
  "rsa.stage.groups.left.one": "grupos de {d}: sobra {r}",
  "rsa.stage.groups.left.other": "grupos de {d}: sobram {r}",

  "rsa.say.0": "Os lados do retângulo: p = {p} pontos e q = {q} pontos.",
  "rsa.say.1": "{q} fileiras de {p}: n = {n} pontos.",
  "rsa.say.2": "Os mesmos {n} pontos, agora um relógio. Chave pública: n = {n}, e = {e}.",
  "rsa.say.3": "{letter} = {m} trancada em {hops} pulos: c = {c}.",
  "rsa.say.4": "Com d = {d}, {hops} pulos levam c = {c} de volta a {m}.",
  "rsa.say.5": "O atacante tenta grupos de cada primo: {tries} tentativas até não sobrar nada com {small}.",

  "rsa.layer.title": "Camada técnica: o que esta simulação simplifica",
  "rsa.layer.0": "É o RSA de livro, uma letra por vez e sem o embaralhamento (padding, como o OAEP) que o RSA de verdade aplica antes de trancar. Assim, ele serve para ver a ideia, nunca para proteger nada.",
  "rsa.layer.1": "O expoente público e é o primeiro de uma lista curta (dezessete primeiro, como no exemplo clássico dos livros) que não tem divisor em comum com (p − 1)(q − 1), difere do próprio inverso e deixa o menor número de letras paradas. O expoente secreto d é o inverso de e módulo (p − 1)(q − 1), calculado pelo algoritmo de Euclides estendido.",
  "rsa.layer.2": "Os pulos são o método de elevar ao quadrado e multiplicar: o primeiro bit do expoente só põe a base no lugar; depois dele, um quadrado por bit e uma multiplicação a mais por bit igual a um. É por isso que trancar e destrancar são rápidos mesmo com expoentes enormes.",
  "rsa.layer.3": "O ataque mostrado é a divisão por tentativa, o mais simples que existe. Os recordes da seção Quão longe usam o crivo de corpo numérico (GNFS), muito mais rápido, e mesmo assim caro.",
} as const;
