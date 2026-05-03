## Reverter mudanças do filtro de R$ 2.000 em `src/lib/diagnosticEngine.ts`

Restaurar exatamente o estado anterior da última correção, em três pontos:

**1. `getNextScreen` (s4b)** — voltar a:
```ts
if (currentScreen === "s4b") {
  const isLowInv = chosenValue === "inv_micro" || chosenValue === "inv_entrada";
  return { nextScreen: isLowInv ? "s5b" : "s5", answerKey: "inv" };
}
```

**2. `getProgram` (bloco iniciante)** — voltar a:
```ts
if (rel === "iniciante") {
  if (int === "inic_profissao") return programs.atuacao;
  if (int === "inic_produto") return programs.laboratorio;
  if (int === "inic_negocio") {
    if (inv === "inv_alto") return programs.arquitetura;
    return programs.estud_negocio_confusa;
  }
}
```

**3. `buildEntryResult`** — remover os produtos `espEventos`, `espHarm`, `espNeuro`, `comboIAs` que adicionei, remover o branch `inv_medio` dentro do bloco profissional/estudando, e remover o branch `inv_medio` para iniciante. Restaurar exatamente como estava antes (apenas `livro` e `xcp` declarados, e a lógica original de IAs).

Nada além desses três pontos será tocado.