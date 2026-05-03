## Regras (consolidadas)

**Trilha "Ainda não sou da área" (iniciante)** — pode acessar APENAS:
- Livro Meu Negócio de Chá (R$ 47)
- A Xícara de Chá Perfeita (R$ 297)
- Atuar com Chá (R$ 4.500)
- Marca de Chá / Laboratório (R$ 4.500)
- Full Experience (Consulte)
- Smart Sprint (R$ 4.500)

→ Filtrado por interesse e capacidade de investimento. **Nunca** mostrar especializações (Eventos/Harmonização/Neuro) nem IAs.

**Trilhas "Profissional" e "Estou estudando"** — nunca mostrar XCP. Atuar/Marca/Full só aparecem quando o usuário pede explicitamente outra formação (`prof_formacao`). Para `estud_*`, recomendar Especializações, IAs, Sprint ou Arquitetura conforme objetivo + investimento.

## Mudanças em `src/lib/diagnosticEngine.ts`

### 1. `getProgram` — bloco INICIANTE (linhas 1344-1351)

Aplicar guarda de orçamento. Programas (R$ 4.500+) só se `inv === "inv_programa"` ou `"inv_alto"`. Caso contrário, cair no `buildEntryResult` (rota via `getNextScreen`).

```ts
if (rel === "iniciante") {
  const canAffordProgram = inv === "inv_programa" || inv === "inv_alto";
  if (int === "inic_profissao") {
    if (canAffordProgram) return programs.atuacao;
  }
  if (int === "inic_produto") {
    if (canAffordProgram) return programs.laboratorio;
  }
  if (int === "inic_negocio") {
    if (inv === "inv_alto") return programs.arquitetura;
    if (inv === "inv_programa") return programs.estud_negocio_confusa; // Sprint
  }
  // sem orçamento p/ programa → entry result (Livro+XCP) com bridge
}
```

Para garantir que o caso "sem orçamento" caia no entry, ajustar `getNextScreen` (passo 2) para rotear `inv_medio` de iniciantes para `s5b`.

### 2. `getNextScreen` — passo `s4b` (linha 595-598)

Iniciante com `inv_medio` (até R$ 2k) precisa ir para entry (não cabe nenhum programa de R$ 4.500). Profissional/Estudando com `inv_medio` segue para `s5` normal.

```ts
if (currentScreen === "s4b") {
  const rel = state.answers.s1;
  const isLowInv = chosenValue === "inv_micro" || chosenValue === "inv_entrada";
  const iniciantSemOrcamento = rel === "iniciante" && chosenValue === "inv_medio";
  return { nextScreen: (isLowInv || iniciantSemOrcamento) ? "s5b" : "s5", answerKey: "inv" };
}
```

### 3. `getProgram` — trilha ESTUDANDO (linhas 1301-1339)

Hoje `estudando` é tratado igual a `profissional`. Pela regra, `estudando` **nunca** deve receber Atuar/Marca/Full a menos que o usuário escolha `prof_formacao` (que não existe na trilha estudando — em `s2b` as opções são `estud_profissao/produto/negocio`).

Separar o bloco:

```ts
if (rel === "profissional") {
  // mantém lógica atual (prof_aprofundar, prof_crescer, prof_formacao, prof_ferramentas)
  ...
}

if (rel === "estudando") {
  // estud_profissao → Especialização Eventos (ou Harmonização) conforme orçamento
  // estud_produto → Especialização Neurogastronomia / Harmonização + IAs como secundário
  // estud_negocio → Sprint Smart (R$ 4.500) se inv_programa+; Arquitetura se inv_alto
  if (int === "estud_profissao") {
    if (inv === "inv_alto") return programs.full;
    return programs.esp_eventos; // R$ 1.530 — encaixa em inv_medio
  }
  if (int === "estud_produto") {
    if (inv === "inv_alto") return programs.full;
    return programs.esp_neuro; // R$ 1.997 — encaixa em inv_medio
  }
  if (int === "estud_negocio") {
    if (inv === "inv_alto") return programs.arquitetura;
    return programs.estud_negocio_confusa; // Sprint Smart
  }
}
```

### 4. `buildEntryResult` (linhas 1358-1441)

**Profissional/Estudando (inv_micro/inv_entrada):** já mostra IAs — manter, pois IAs são permitidas para profissionais. Garantir que XCP **nunca** apareça aqui (já não aparece — confirmado).

**Iniciante:** atualizar para incluir o caso `inv_medio` e adicionar bridge sobre Atuar/Marca como próximo passo.

```ts
// Bloco final (rel === "iniciante" implícito)
const wantsProfissao = int === "inic_profissao";
const wantsProduto = int === "inic_produto";
const proxPrograma = wantsProfissao
  ? "Atuar com Chá (R$ 4.500)"
  : wantsProduto
  ? "Marca de Chá (R$ 4.500)"
  : "Sprint Smart (R$ 4.500)";

return {
  title: "Todo grande projeto começa com um primeiro passo honesto.",
  desc: "Antes de entrar no mercado de chá, entender como ele funciona é o investimento mais inteligente — e acessível — que você pode fazer hoje.",
  cards: inv === "inv_micro" ? [livro] : [xcp, livro],
  bridge: `Quando estiver pronta para o próximo nível, ${proxPrograma} é o caminho natural para transformar essa base em atuação real.`,
};
```

## Resumo do que muda
- Iniciante nunca vê especializações nem IAs (já não vê — confirmado, mas a guarda de investimento faltava).
- Iniciante com orçamento <R$ 2k cai sempre no entry (Livro/XCP) com bridge contextual.
- Estudando nunca vê Atuar/Marca/Full nem XCP — recebe Especializações, IAs, Sprint ou Arquitetura.
- Profissional mantém lógica atual (intacta).

Nada além desses 4 pontos será tocado.