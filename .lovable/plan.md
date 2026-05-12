## Objetivo

Adicionar o curso **Iced Tea Academy: Inteligência e Arquitetura de Chás Gelados** ao engine de diagnóstico. Curso universal (todos os perfis), filtrado pelo preço.

## Dados do produto

| Campo | Valor |
|---|---|
| Nome | Iced Tea Academy: Inteligência e Arquitetura de Chás Gelados |
| À vista | R$ 287,00 |
| Parcelamento | 12x R$ 30,56 |
| Link | https://pay.hotmart.com/T104512387W |
| Slug | iced-tea-academy |

## Regra de exibição (resumo das respostas)

> "Sempre que mais de um produto estiver dentro da faixa de preço escolhida, mostrar o de valor mais alto e os outros como opção. Apenas quem respondeu dentro da faixa de investimento na qual é possível pagar o curso. Pode ser mostrado como secundário ou opção nos outros casos."

Aplicação por faixa (R$ 287 cabe em **inv_entrada** = R$100–300 e em qualquer faixa superior):

| Faixa | Cabe? | Comportamento |
|---|---|---|
| `inv_micro` (até R$100) | Não cabe | Não mostrar |
| `inv_entrada` (R$100–300) | **Cabe — é o mais caro da faixa** | Vira o **principal** no entry result; XCP (R$197) e Livro (R$44) viram opções |
| `inv_medio` (R$300–2k) | Cabe (e abaixo do teto) | Aparece como **opção secundária** quando o resultado principal não é ele |
| `inv_programa` / `inv_alto` | Cabe | Aparece como **opção secundária** sutil em programas relevantes; sem alterar o principal |

Vale para **todos os perfis** (`profissional`, `estudando`, `iniciante`).

## Arquivos a alterar

### `src/lib/diagnosticEngine.ts`

1. **Adicionar `programs.iced_tea`** com:
   - badge: "Curso de Especialização"
   - title, desc, longDescription, includes, forWhom, howItWorks (texto fornecido pelo usuário)
   - price `R$ 287`, installments `12x R$ 30,56 ou à vista com desconto`, link Hotmart
   - secondary: XCP + Livro (entry options menores)
   - slug: `iced-tea-academy`

2. **Adicionar EntryProduct `icedTea`** dentro de `buildEntryResult` (mesma estrutura de `livro` e `xcp`).

3. **Atualizar `buildEntryResult` para `inv_entrada`:**
   - **Iniciante**: `cards: [icedTea, xcp, livro]` (Iced Tea como principal por ser o mais caro da faixa).
   - **Profissional/Estudando**: já recebem IAs como cards principais; adicionar Iced Tea como **4ª opção** apenas em `inv_entrada` (preço cabe).

4. **Adicionar Iced Tea como secundária em programas relevantes** (sem trocar o principal):
   - `programs.atuacao.secondary` → adicionar `{ name: "Iced Tea Academy", price: "R$ 287", slug: "iced-tea-academy" }`
   - `programs.laboratorio.secondary` → idem
   - `programs.full.secondary` → idem
   - `programs.esp_eventos`, `esp_harm`, `esp_neuro` → idem (especializações da faixa estudando/profissional `inv_medio`)
   - `programs.estud_negocio_confusa` (Sprint) → idem

   Isso atende "pode ser mostrado como opção nos outros casos".

### `src/components/diagnostic/ResultScreen.tsx`

Pequeno ajuste no `EntryResultView`: o botão CTA dos cards já existe, mas hoje é `<button>` sem ação. Transformar em `<a target="_blank">` quando `card.link` existir (mesmo padrão já implementado no `ProgramResultView`). Sem isso, o link do Iced Tea (e do Livro/XCP no entry) não funciona.

## Fora do escopo

- Não alterar fluxo de perguntas, sub-perguntas ou navegação.
- Não alterar pricing ou copy de outros programas.
- Não alterar persistência no Supabase.
