## Objetivo
Eliminar os códigos internos (`sim_area`, `embriao`, `inv_medio`, `atuacao_cha`…) do painel `/admin` e mostrar texto que qualquer pessoa entenda. Além disso, incluir na tabela de leads **quanto a pessoa pode investir**.

## O que muda

### 1. Dicionário único de rótulos (novo arquivo `src/lib/answerLabels.ts`)
As perguntas e opções já existem em `src/lib/diagnosticEngine.ts` (telas principais com `key` + `title`, e sub-perguntas com `key` + `label`). Vou criar um módulo que:
- percorre essas definições e monta um mapa `stepId → { key → texto legível }`;
- expõe `labelForAnswer(stepId, key)` (retorna o texto da opção, ou o próprio código se não encontrar);
- expõe `labelForStep(stepId)` (pergunta em linguagem curta, ex.: "Perfil", "Objetivo", "Quanto pode investir");
- expõe `labelForProgram(code)` (ex.: `atuacao_cha` → "Tea Mind Atuação com Chá", `xcp` → "Xícara de Chá Perfeita") reaproveitando os nomes já cadastrados nos produtos.

Assim os textos ficam sempre iguais aos que o usuário viu no diagnóstico, sem lista duplicada e sem risco de ficar desatualizada.

### 2. Página `/admin` (`src/pages/Admin.tsx`)
- **Funil**: títulos das etapas em linguagem clara (já existe parcialmente) — revisar para remover "S1 —", "S3b_0" etc., usando `labelForStep`.
- **Respostas por pergunta**: cada barra passa a mostrar o texto da opção em vez do código (`sim_area` → "Sim — trabalho em saúde, bem-estar ou afins"). Multi-seleção continua separada por vírgula, cada item traduzido.
- **Tabela de leads**:
  - "Perfil" e "O que quer" passam a usar o dicionário (sem códigos crus no fallback quando possível);
  - **nova coluna "Pode investir"** com a faixa em reais (ex.: `inv_medio` → "R$ 300 a R$ 2.000"), lida de `answers` (`s4b` / campo de investimento; para trilhas com sub-pergunta de orçamento, usar a faixa respondida ali como fallback);
  - "Recomendado" mostra o nome comercial do programa em vez do código.
- **CSV**: mesmas colunas traduzidas + coluna de investimento.

### 3. Backend
Nenhuma mudança: a edge function `admin-dashboard-stats` já devolve `answers` completo. Nenhuma alteração de schema.

## Fora de escopo
- Não muda o fluxo do diagnóstico, perguntas, preços ou lógica de recomendação.
- Não muda o que é gravado no banco — apenas a apresentação no painel.

## Detalhe técnico
Os códigos continuam sendo o que fica salvo no banco; a tradução é feita só na camada de apresentação. Se aparecer um código novo sem tradução, o painel mostra o código como último recurso (nunca fica em branco).
