

## Mostrar botão WhatsApp apenas na última tela do diagnóstico

Mudança simples: condicionar a renderização do botão flutuante ao `state.currentScreen` ser `"s4b"` (investimento — última tela antes do resultado).

### Arquivo: `src/components/diagnostic/DiagnosticFlow.tsx`

Na linha 209, envolver o bloco do WhatsApp com `{state.currentScreen === "s4b" && ( ... )}`.

