## Problema

Quem responde **A — "Sou profissional do chá"** segue por um caminho com 4 trilhas profissionais (aprofundar, crescer, formação, IAs) e recebe resultados de programas avançados.

Quem responde **B — "Estou estudando ou me formando"** vai para um fluxo separado (s2b) com perguntas mais introdutórias e, em investimentos baixos, recebe o livro ou **A Xícara de Chá Perfeita** — um curso introdutório que não faz sentido para quem já está estudando chá.

A intenção da Tea Mind é que A e B sejam tratados como o mesmo perfil: pessoas que já têm base no chá e estão buscando o próximo passo profissional.

## Plano

### 1. Unificar A e B no mesmo fluxo

Em `src/lib/diagnosticEngine.ts`:

- **Roteamento (`getNextScreen`, screen `s1`)**: tanto `profissional` quanto `estudando` passam a ir para `s2a` (mesma pergunta de "O que você quer construir a partir daí?"). Apenas `iniciante` continua indo para `s2c`.
- **Remover `s2b`** das telas e das opções relacionadas (não será mais usada). Manter o código de `estud_*` apenas como fallback morto ou removê-lo.
- **`getProgram`**: tratar `rel === "estudando"` igual a `rel === "profissional"` — usar a mesma árvore de decisão (prof_aprofundar, prof_crescer, prof_formacao, prof_ferramentas).

### 2. Ajustar a tela de boas-vindas / S1

A opção B continua existindo, mas o copy da descrição pode ser sutilmente ajustado para refletir que ela leva ao mesmo lugar:

- A — "Sou profissional do chá" (mantida)
- B — "Estou estudando ou me formando" (mantida, mesmo destino)
- C — "Ainda não sou da área" (mantida, fluxo iniciante separado)

Sem mudança visual além disso.

### 3. Ajustar resultados de baixo investimento (`buildEntryResult`)

O ramo `rel === "estudando"` que oferece **Livro + Xícara de Chá Perfeita** é eliminado — quem já estuda não recebe mais o XCP. Como agora "estudando" segue a mesma rota de "profissional", caem no mesmo bloco que oferece **as IAs** (Sensory / Blend / Business) como ponto de entrada acessível, com bridge contextual conforme a trilha escolhida em s2a.

O ramo `iniciante` continua oferecendo Livro + XCP (faz sentido para quem ainda não é da área).

### 4. Sub-perguntas (s3b)

As sub-perguntas atuais já estão chaveadas por `${intent}_${s3Answer}` usando intents `prof_*`. Como agora "estudando" também usa `prof_*`, elas funcionam automaticamente — nada a fazer.

### 5. Limpeza

- Remover do código a tela `s2b` e as `consciousnessQuestions` `estud_profissao`, `estud_produto`, `estud_negocio` (não serão mais alcançadas).
- Remover o programa `estud_negocio_confusa` da rota (continua existindo no objeto `programs` apenas se referenciado em outro lugar; caso contrário também pode ser removido).

## Critério de aceite

- Clicar em A ou em B na tela inicial leva para a mesma pergunta seguinte (s2a — "O que você quer construir a partir daí?").
- Os resultados finais para A e B são idênticos quando as respostas subsequentes forem idênticas.
- Em investimentos baixos (até R$ 300), nem A nem B recebem mais a recomendação do curso "A Xícara de Chá Perfeita" — recebem as IAs como ponto de entrada.
- C (iniciante) continua com seu fluxo próprio e continua recebendo Livro + XCP em investimentos baixos.