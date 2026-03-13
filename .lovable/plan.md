

## Duas mudanças

### 1. Programas acima de R$ 4.499 — substituir botão CTA por mensagem elegante

Programas com preço ≥ R$ 4.500: `R$ 4.500`, `R$ 10.000`, e qualquer outro acima desse valor.

**No `ResultScreen.tsx` (ProgramResultView)**: Na seção de preço + CTA (linhas 78-87), adicionar lógica condicional:
- Extrair o valor numérico do `program.price` (remover "R$", pontos, espaços)
- Se valor ≥ 4500: em vez do botão, renderizar uma mensagem elegante tipo:
  > *"Nosso time de especialistas entrará em contato para desenhar a melhor jornada para você."*
  
  Com um ícone sutil (ex: `Sparkles` ou simplesmente itálico com cor accent).
- Se valor < 4500: manter o botão CTA atual.

### 2. Tela de boas-vindas / introdução ao assessment

Criar uma tela inicial (welcome screen) que aparece antes de `s1`, explicando o propósito do diagnóstico.

**Abordagem**: Adicionar um novo estágio `"welcome"` no `DiagnosticFlow`:
- Estado inicial `currentScreen` começa em `"welcome"` em vez de `"s1"`
- A tela mostra:
  - Logo Tea Mind
  - Título: algo como *"Descubra o caminho certo para você no universo do chá"*
  - Breve parágrafo explicando o propósito do assessment (2-3 frases sobre como o diagnóstico vai identificar o programa ideal)
  - Botão "Começar diagnóstico"
- Ao clicar, avança para `s1`
- Sem barra de progresso nesta tela

**Arquivos a editar:**
1. `src/components/diagnostic/ResultScreen.tsx` — lógica condicional no CTA para preços altos
2. `src/components/diagnostic/DiagnosticFlow.tsx` — adicionar tela welcome antes de s1
3. `src/lib/diagnosticEngine.ts` — ajustar `createInitialState` para começar em `"welcome"` e `getProgress` para reconhecer a tela

