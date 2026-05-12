## Objetivo
Inserir links de compra reais (Hotmart) e valores corretos (parcelamento + à vista) nos programas Tea Mind indicados pelo usuário, e fazer com que os botões de CTA no resultado do diagnóstico abram esses links.

## Programas e dados

| Programa | Preço à vista | Parcelamento | Link Hotmart |
|---|---|---|---|
| Tea Mind Atuação com Chá | R$ 4.400,00 | 12x R$ 468,56 | https://pay.hotmart.com/N105799398X |
| Tea Mind Laboratório de Marcas de Chá | R$ 4.400,00 | 2x R$ 468,56 | https://pay.hotmart.com/N105798350Q |
| Tea Mind Full Experience | R$ 9.080,00 | 12x R$ 966,93 | https://pay.hotmart.com/N105798350Q |

## Arquivos

1. `src/lib/diagnosticEngine.ts`
   - Adicionar `link?: string` ao tipo `ProgramData`.
   - Adicionar `link?: string` ao tipo `EntryProduct`.
   - Inserir `link` nos objetos `atuacao`, `laboratorio`, `full`.
   - Atualizar campo `price` para o valor à vista.
   - Adicionar campo `installments?: string` para exibir parcelamento.

2. `src/components/diagnostic/ResultScreen.tsx`
   - Quando `program.link` existir, transformar o botão CTA em `<a>` que abre o link em nova aba.
   - Exibir `installments` abaixo do preço principal quando existir.
   - Aplicar o mesmo nos cards de `EntryResult` quando `card.link` existir.

## Nada mais será alterado.
