## Plano: Filtro de preço honesto + reordenação do fluxo + sugestões clicáveis

Vou consertar 4 problemas estruturais ao mesmo tempo, porque eles se afetam mutuamente.

---

### Problema 1 — A pergunta "Em qual frente de aprofundamento?" aparece ANTES do investimento

Hoje o fluxo profissional é: S1 → S2A → **S3 (qual especialização)** → S4 (comprometimento) → S4B (investimento) → resultado.

Se a pessoa só pode pagar até R$ 100, não faz sentido ter perguntado qual especialização ela quer (custam R$ 1.530–1.997).

**Correção (em `diagnosticEngine.ts`, função `getNextScreen`):**

- Para `prof_aprofundar`, `prof_formacao` e `prof_ferramentas` (e suas equivalentes da trilha estudando), **pular S3** e ir direto para S4 → S4A → S4B.
- Após S4B, se o investimento couber no programa, mostrar uma **nova tela `s3_late`** que faz a pergunta de consciência (qual especialização / qual formação / qual IA). Só depois → resultado.
- Se o investimento NÃO couber (`inv_micro` / `inv_entrada`), pular `s3_late` e ir direto ao `s5b` (entry result), já com a mensagem honesta de "seu ideal seria X, mas para começar temos Y".
- Para `prof_crescer`, manter S3 antes (porque as sub-perguntas dependem disso e ajudam o diagnóstico independente da faixa).

**Mudanças concretas:**
- Adicionar screen `s3_late` em `getScreenData` (renderiza a mesma `consciousnessQuestions[intent]`, mas vem depois).
- Atualizar `stepMap` / `labelMap` para incluir `s3_late`.
- Em `getNextScreen`, no fim de `s4b`: decidir entre `s5`, `s3_late` ou `s5b` baseado em intent + investimento.

---

### Problema 2 — Filtro de preço está frouxo (oferece R$ 4.500 para quem só tem R$ 2k)

**Correção:** definir um teto numérico por faixa e aplicar em `getProgram`.

```
inv_micro    → teto R$ 100
inv_entrada  → teto R$ 300
inv_medio    → teto R$ 2.000
inv_programa → teto R$ 5.000
inv_alto     → sem teto
```

Na nova função `getProgram`:
1. Calcula o **programa ideal** baseado em intent + s3.
2. Se `priceOf(ideal) <= teto[inv]` → retorna ideal normalmente.
3. Se exceder → retorna um novo formato `DowngradeResult` que diz:
   > "O programa ideal para o seu objetivo é **{ideal.program}** (R$ {ideal.price}). Para o momento atual de investimento, recomendamos começar por: **{alternativa em budget}**."

`DowngradeResult` reaproveita o card do entry result + um banner no topo com o programa ideal (ainda clicável para a página de detalhe, mas sem botão de compra grande).

**Tipo novo:**
```ts
export type DowngradeResult = {
  downgrade: true;
  ideal: ProgramData;        // o que seria ideal
  reachable: EntryResult;    // o que está ao alcance agora
  message: string;           // "Seu programa ideal..."
};
export type ProgramResult = ProgramData | DualResult | DowngradeResult;
```

`isDowngradeResult()` helper, e `ResultScreen.tsx` ganha um terceiro branch.

---

### Problema 3 — Sugestões secundárias devem respeitar a faixa de preço

Hoje `programs.atuacao.secondary` lista `laboratorio` (R$4.500) e `full` (Consulte). Se a pessoa caiu no Atuação porque tinha `inv_alto`, faz sentido. Se caiu porque era a melhor opção dentro da faixa, NÃO faz.

**Correção:** trocar `secondary: SecondaryItem[]` estático por uma função `getSecondaryFor(programKey, invKey)` que devolve sempre 2-3 itens **dentro da faixa do usuário ou imediatamente próximos**, priorizando:
1. Itens de mesma categoria com preço ≤ teto.
2. Se nada da categoria couber, livro / XCP / IAs individuais como entry coerente.

Cada item já tem `slug`, então a clicabilidade vem de graça.

`programs[*].secondary` continua como fallback estático para casos default.

---

### Problema 4 — Sugestões não são clicáveis

**Correção em duas partes:**

**a) Criar a rota interna `/programa/:slug`**
- Novo arquivo `src/pages/ProgramDetail.tsx`: página simples que recebe `:slug`, faz lookup em `programs` (e numa pequena tabela de produtos não-programa: livro, xcp, ias individuais) e renderiza usando o mesmo `ProgramResultView`. Inclui botão "Voltar para o diagnóstico".
- Adicionar `<Route path="/programa/:slug" element={<ProgramDetail />} />` em `src/App.tsx`.

**b) Tornar os cards secundários clicáveis**
- Em `ResultScreen.tsx`, trocar a `<div>` da seção "Você também pode começar por aqui" por `<Link to={`/programa/${item.slug}`}>` quando `slug` existe. Adicionar ícone de seta e hover state.
- Mesma coisa nos cards do `EntryResultView` (livro, XCP, IAs) — adicionar `slug` neles e linkar.

---

### Problema 5 — Trilha do estudante deve ser igual à do profissional

**Correção:**
- Em `getNextScreen`, quando `s1 === "estudando"`, encaminhar para `s2a` (mesma tela do profissional) em vez de `s2b`.
- Remover/manter S2B só como deprecated (não é roteada mais, mas mantida no código por hora para não quebrar nada).
- Em `getProgram`, o bloco `rel === "estudando"` passa a usar a mesma lógica que `rel === "profissional"`.
- A pergunta "Sou profissional / Estou estudando / Iniciante" do S1 continua, porque ainda informa a comunicação (linguagem usada nas telas, badge, etc.) — mas o roteamento de intent é o mesmo.

---

### Arquivos a tocar

| Arquivo | O quê |
|---|---|
| `src/lib/diagnosticEngine.ts` | Nova tela `s3_late`; novo tipo `DowngradeResult`; `getProgram` reescrito com filtro de preço numérico; `getSecondaryFor` dinâmico; `getNextScreen` reordenado; estudando → mesmo fluxo do profissional |
| `src/components/diagnostic/DiagnosticFlow.tsx` | Renderizar `s3_late` (reutiliza o branch `options`); atualizar progress |
| `src/components/diagnostic/ResultScreen.tsx` | Branch para `DowngradeResult` (banner do ideal + entry cards); secundários como `<Link>` clicáveis; cards do EntryResult clicáveis |
| `src/pages/ProgramDetail.tsx` (novo) | Página `/programa/:slug` reusando `ProgramResultView` |
| `src/pages/Index.tsx` | Atualizar tipo `ProgramResult` no estado para incluir `DowngradeResult` e ajustar o `recommended_program` enviado ao Supabase |
| `src/App.tsx` | Rota `/programa/:slug` |

### O que NÃO muda
- Design visual, cores, tipografia, animações
- Tela S1, S4 (comprometimento), S4A (informativa), S4B (investimento)
- Conteúdo dos programas (descrições, includes, forWhom)
- Tabela `diagnostic_leads` no Supabase
- Trilha "iniciante" mantém suas telas próprias (S2C) por hora — você disse "depois faremos os outros públicos", então só mexo no profissional + estudante agora

### Resultado esperado
- Profissional com `inv_medio` que pediu "fazer outra formação" → recebe `DowngradeResult`: "Seu ideal é Atuação com Chá (R$ 4.500). Para R$ 2k, comece pelas IAs ou pela Especialização em Eventos (R$ 1.530)" — com cards clicáveis.
- Profissional com `inv_alto` que pediu "aprofundar" → S4B → `s3_late` (qual especialização?) → resultado normal com Full Experience ou a especialização escolhida.
- Profissional com `inv_micro` que pediu "aprofundar" → S4B → pula `s3_late` direto para entry result (IAs / livro) com mensagem honesta.
- Card "Tea Mind Laboratório de Marcas" no resultado vira link → `/programa/laboratorio-de-marcas`.