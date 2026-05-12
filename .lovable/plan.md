## Diagnóstico do problema

Encontrei o bug exato. O fluxo de "Estou estudando ou me formando" foi unificado com o de "Sou profissional" (ambos vão para a tela `s2a` com as opções `prof_aprofundar`, `prof_crescer`, `prof_formacao`, `prof_ferramentas`).

Porém o motor de recomendação (`getProgram` em `src/lib/diagnosticEngine.ts`) só trata essas opções `prof_*` quando `s1 === "profissional"`. Para `s1 === "estudando"`, o código procura intenções antigas `estud_profissao / estud_produto / estud_negocio` que **não aparecem mais** na tela. Resultado: a função cai no `programs.default` no fim do arquivo — que é justamente "Tea Mind Atuação com Chá / Sommelier de Chá / R$ 4.500", a tela errada que você viu.

Foi por isso que, mesmo escolhendo "Quero me aprofundar" → "Eventos com Chá", o resultado veio como Sommelier R$ 4.500.

## Correção

### `src/lib/diagnosticEngine.ts` — função `getProgram`

Unificar `estudando` ao mesmo bloco de `profissional`, já que ambos passam pelas mesmas opções:

- `prof_aprofundar` + `esp_eventos` → `programs.esp_eventos` (Especialização em Eventos com Chá)
- `prof_aprofundar` + `esp_harm` → `programs.esp_harm`
- `prof_aprofundar` + `esp_neuro` → `programs.esp_neuro`
- `prof_crescer` → Sprint Smart ou Arquitetura
- `prof_formacao` → Atuação / Laboratório / dual
- `prof_ferramentas` → IAs combo
- Investimento `inv_alto` continua promovendo para Full / Arquitetura conforme já existe

O bloco antigo `if (rel === "estudando") { ... estud_* }` será removido (é código morto — essas chaves não chegam mais ao motor depois da unificação de telas).

Sem mudanças em outras telas, no fluxo, no formulário ou no `ResultScreen`. Nada de novo: só consertar o roteamento de recomendação.

## Validação

Refazer o fluxo: Estudando → Quero me aprofundar → Eventos com Chá → qualquer comprometimento → investimento R$ 300–2.000. Resultado esperado: card "Especialização em Eventos com Chá" com o preço e textos corretos vindos de `programs.esp_eventos`, não mais o card genérico de R$ 4.500.

## Observação técnica

Não vou mexer em preços, textos dos programas ou no que já está cadastrado em `programs`. Os textos errados que você viu eram só o `programs.default` sendo exibido por engano. Assim que o roteamento mandar para o programa correto (`esp_eventos`), os textos certos aparecem automaticamente.