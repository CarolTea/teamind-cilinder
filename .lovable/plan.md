

## Botão "Refazer diagnóstico" na tela de resultado

Adicionar um botão discreto na parte inferior da `ResultScreen` que reseta o fluxo para a tela de boas-vindas.

### Mudanças

**`src/pages/Index.tsx`**
- Criar função `handleRestart` que reseta `stage` para `"welcome"`, limpa `answers`, `result` e `userName`
- Passar `onRestart={handleRestart}` para `ResultScreen`

**`src/components/diagnostic/ResultScreen.tsx`**
- Receber prop `onRestart`
- Adicionar botão "Refazer diagnóstico" no footer, antes do texto institucional, com ícone `RotateCcw` e estilo `ghost`

