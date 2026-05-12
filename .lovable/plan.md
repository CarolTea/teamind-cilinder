## Objetivo

Três ajustes de conteúdo/UI e uma investigação de bug:

1. Inverter destaque visual: parcelado em destaque, à vista menor.
2. Corrigir typo "2x R$ 468,56" → "12x R$ 468,56" em `programs.laboratorio`.
3. Confirmar dados do Sprint Smart (já estão corretos no código — R$ 2.490, 12x R$ 265,16, link `T104679445G`). Apenas conferir slug e link do programa principal `programs.sprint`.
4. Corrigir o formulário de inscrição (SendPulse) que não está aparecendo na tela `LeadCapture`.

## Arquivos a alterar

### `src/lib/diagnosticEngine.ts`
- Linha 1077: trocar `"2x R$ 468,56 ou à vista com desconto"` → `"12x R$ 468,56 ou à vista com desconto"` no `programs.laboratorio.installments`.
- Verificar `programs.sprint`: garantir `price: "R$ 2.490"`, `installments: "12x R$ 265,16 ou à vista com desconto"`, `link: "https://pay.hotmart.com/T104679445G"`. (Já presentes nas linhas 1104–1105 e 1175–1176; reconfirmar a entrada principal `sprint`.)

### `src/components/diagnostic/ResultScreen.tsx` (linhas 177–188 e bloco do EntryResultView ~linha 350)
Inverter a hierarquia do bloco de preço:

- Quando há `installments`, exibir o **parcelado em destaque** (font-display, ~32px) e o `price` **à vista** abaixo, em tamanho menor (font-body, ~14px, muted).
- Quando NÃO há `installments` (ex.: "Consulte", "R$ 75/mês"), manter o `price` em destaque como hoje.
- Aplicar o mesmo padrão nos cards do `EntryResultView` (linha ~356) — hoje só mostra `card.price`. Adicionar `card.installments` em destaque quando existir.

Layout proposto (programa principal):
```text
12x R$ 468,56            ← font-display 32px (destaque)
ou R$ 4.400 à vista      ← font-body 14px muted
```

Para fazer isso de forma limpa, dividir a string `installments` atual ("12x R$ 468,56 ou à vista com desconto") em duas partes — usar apenas o "12x R$ X" e construir a linha "ou R$ Y à vista com desconto" a partir de `price`. Como todos os campos `installments` seguem o mesmo padrão, adiciono um helper `splitInstallments(installments)` que retorna `{ monthly, suffix }` por simples regex `/^(.+?)\s+ou\s+(.+)$/`.

### `src/components/diagnostic/LeadCapture.tsx` — bug do formulário não aparecer

Hoje o componente injeta `<script async src=... sp-form-id=...>` via `innerHTML` e depois substitui por `document.createElement("script")`. Isso é frágil: o loader SendPulse procura o `<script sp-form-id>` apenas na primeira carga; em remounts (StrictMode/dev) ele não re-renderiza, e o fallback de 4s mostra um link.

Plano de correção:
- Em vez de injetar `<script>` no container, usar a abordagem oficial de **div alvo**: criar `<div data-sp-form-id="…">` e carregar o loader uma única vez via `<script>` no `<head>` (lazy, com cache).
- Se o SDK SendPulse expõe `SP.forms.render({ id, container })` ou similar, chamar manualmente após o script carregar (e em cada mount).
- Manter o fallback de 4s e o botão "Já preenchi".
- Alternativa segura: substituir embed pelo iframe direto `https://forms.sendpulse.com/<FORM_ID>` em altura fixa, que é renderização garantida e não depende do loader.

Vou confirmar com o usuário se aceita o iframe como fallback definitivo (mais robusto) antes de mexer na lógica do loader.

## Fora do escopo
- Não alterar fluxo de perguntas, persistência no Supabase ou copy de programas.
- Não mudar cores/tokens — apenas hierarquia tipográfica do bloco de preço.

## Pergunta para o usuário antes de implementar
Para o formulário de inscrição (SendPulse): posso trocar pelo embed via **iframe direto** (`https://forms.sendpulse.com/<id>`)? É mais robusto que o loader JS atual e resolve o problema de não aparecer. A alternativa é manter o loader e tentar consertar o ciclo de render — mais frágil.
