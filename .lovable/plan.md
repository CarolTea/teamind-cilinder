

## Correção do Motor de Decisão — Tea Mind Business Hub

### Problema
O motor atual ignora a classe do usuário (nível 1). Um profissional pode cair no perfil "Explorador" e receber recomendação de curso básico. Isso destrói a credibilidade do diagnóstico.

### Causa raiz
`computeResult()` usa uma cadeia de `if/else` que não prioriza `user_class`. O fallback padrão é sempre "explorador" com produto iniciante, independentemente de o usuário ter dito "Sou profissional".

### Mudanças necessárias

#### 1. Reestruturar `diagnosticEngine.ts` — Motor de decisão

**Novo conceito: `user_class`** derivado da resposta nível 1:
- `l1 === 0` → `profissional`
- `l1 === 1` → `tornando_se_profissional`
- `l1 === 2` → `iniciante`

**Novos programas** a adicionar:
- Especialização em Neurogastronomia — R$1.997
- Harmonização com Chá — R$1.530
- Eventos com Chá — R$1.530

**Nova lógica de fluxo** — O nível 2 muda significativamente:

Para profissionais/tornando-se (`l1 === 0 ou 1`):
- Opções: aprofundar conhecimento, criar experiências, desenvolver produtos, estruturar negócio
- Se "aprofundar" → nível 4 pergunta área (neurogastronomia, harmonização, eventos, todas)
- Se "produtos" → nível 4 pergunta se já criou blends (sim/não bifurca tea_blender vs lab_marcas)
- Se "negócio" → nível 4 pergunta estágio do negócio (ideia/projeto/vendas/escala)

Para iniciantes (`l1 === 2`):
- Opções: aprender sobre chá, trabalhar com chá, usar na profissão, criar produtos, construir negócio
- "aprender" → direto para Xícara de Chá Perfeita
- "produtos" → pergunta blends vs marca

**Regras de bloqueio obrigatórias:**
- `profissional` ou `tornando_se_profissional` → NUNCA recomendar Xícara ou Livro
- Investimento funciona como teto: nunca recomendar acima do valor indicado

**Nova `computeResult()`**: Lógica em duas jornadas principais (profissional vs iniciante), com validação final que impede incoerência.

#### 2. Adaptar fluxo dinâmico — `ConversationalFlow.tsx`

O fluxo não é mais fixo em 6 níveis. Dependendo do caminho, pode ter 3-5 etapas. A função `getStep()` já lida com isso, mas `TOTAL_LEVELS` precisa ser removido como constante fixa — a barra de progresso deve ser baseada em "etapas restantes estimadas" ou removida.

Mudança: usar um sistema de `stepId` em vez de `level` numérico fixo, ou calcular dinamicamente quantos passos restam.

#### 3. Adaptar `ResultScreen.tsx`

Ajuste mínimo — o componente já renderiza o resultado genérico. Só precisa lidar com os novos programas. Profissional recebe label "Profissional em Expansão" em vez de "Explorador".

#### 4. `Index.tsx`

Sem mudanças — já orquestra tudo via `computeResult`.

### Resumo dos arquivos alterados
- `src/lib/diagnosticEngine.ts` — Reescrita principal: novos programas, nova lógica de `getStep()`, nova `computeResult()` com `user_class`, regras de bloqueio, filtro de investimento
- `src/components/diagnostic/ConversationalFlow.tsx` — Adaptar para fluxo dinâmico (número variável de etapas, barra de progresso adaptativa)
- Sem mudanças em `ResultScreen.tsx`, `LeadCapture.tsx`, `WelcomeScreen.tsx` ou `Index.tsx`

