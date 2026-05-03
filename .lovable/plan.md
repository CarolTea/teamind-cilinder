## Corrigir filtro de investimento no caminho "Ainda não sou da área"

### Problema
No fluxo de iniciante, escolher "até R$ 2.000" (`inv_medio`) resulta em recomendação de programa de R$ 4.500. A função `getProgram` ignora `inv` para `rel === "iniciante"` e `getNextScreen` só envia `inv_micro`/`inv_entrada` ao entry result.

### Mudanças

**1. `src/lib/diagnosticEngine.ts` — `getNextScreen` (s4b)**
Incluir `inv_medio` na rota `s5b` (entry result), junto de `inv_micro` e `inv_entrada`. Apenas `inv_programa` e `inv_alto` seguem para `s5` (programas completos).

**2. `src/lib/diagnosticEngine.ts` — `buildEntryResult`**
Adicionar branch para `iniciante` com `inv_medio`: sugerir Especializações (Eventos R$ 1.530, Harmonização R$ 1.530, Neurogastronomia R$ 1.997) ou Combo IAs (R$ 998/ano), com bridge honesto explicando que o programa completo (R$ 4.500) é o passo natural seguinte.

Manter o comportamento atual de `inv_micro`/`inv_entrada` para iniciante (Livro / XCP).

Para `profissional`/`estudando` com `inv_medio`, também passar a sugerir especializações dentro da faixa em vez de apenas IAs.

**3. `src/lib/diagnosticEngine.ts` — `getProgram` (bloco iniciante)**
Como `inv_medio` agora roteia para `s5b`, o bloco já só recebe `inv_programa`/`inv_alto`. Adicionar guarda explícita: para `inv_alto` em `inic_profissao`/`inic_produto`, encaminhar para `programs.full` (premium); manter R$ 4.500 para `inv_programa`.

### Resultado
Quem define teto de R$ 2.000 nunca mais vê programa de R$ 4.500 como recomendação principal — recebe especialização/IA dentro da faixa, com ponte honesta para o próximo nível.