

## Plano: Tela intermediária de consciência sobre investimento + ajuste de faixas

### 1. Nova tela intermediária entre S4 (Comprometimento) e S4B (Investimento)

Criar uma tela `"s4a"` (tipo informativa, sem opções de escolha) que aparece após o comprometimento e antes do investimento.

**Conteúdo da tela:**
- Eyebrow: "Antes de continuar"
- Título: algo como *"Todo projeto de chá exige investimento — mas o mais importante é investir no lugar certo."*
- Texto explicativo (2-3 parágrafos curtos): A maioria das pessoas investe primeiro em embalagem, equipamento ou estoque — e esquece do mais importante: conhecimento e estratégia. Um negócio sem base é um negócio sem futuro. O investimento em conhecimento é o que separa quem constrói algo sólido de quem fica tentando.
- Botão "Continuar" → avança para S4B
- Sem barra de progresso diferente (usa step intermediário entre s4 e s4b)

**Arquivos:**
- `diagnosticEngine.ts`: adicionar `s4a` ao `stepMap` e `labelMap`, criar `getScreenData` para `s4a` com novo tipo `"informational"`, atualizar navegação de `s4` → `s4a` e `s4a` → `s4b`
- `DiagnosticFlow.tsx`: adicionar renderização do tipo `"informational"` (texto + botão Continuar)

### 2. Ajuste das faixas de investimento em S4B

**Novas faixas:**
- `inv_micro`: "Até R$ 100" — título e desc focados em dar o primeiro passo com o mínimo, reconhecendo que com esse valor a pessoa acessa conteúdo introdutório (livro, IA para profissionais)
- `inv_entrada`: "Até R$ 300" (mantém)
- `inv_medio`: "Até R$ 500" (mantém)
- `inv_programa`: "R$ 2k–5k" (mantém)
- `inv_alto`: "R$ 6k+" (mantém)

**Copy melhorada para cada faixa**, com tom realista sobre o que cada nível de investimento realmente entrega:
- Micro: "Quero começar com o mínimo possível" / "Ideal para dar o primeiro passo com conteúdo essencial"
- Entrada: "Posso investir um pouco mais para ter uma base sólida" / "Acesso a cursos introdutórios e ferramentas práticas"
- Médio: "Tenho um valor inicial para começar com mais profundidade" / "Formação estruturada para construir com mais segurança"
- Programa: "Estou pronta para investir de verdade na minha formação" / "Programas completos com mentoria e acompanhamento"
- Alto: "Quero o caminho mais completo e acelerado" / "Programas premium com suporte estratégico personalizado"

**Roteamento:** `inv_micro` segue a mesma lógica de `inv_entrada` (vai para s5b com produtos até R$100).

**Arquivos:**
- `diagnosticEngine.ts`: adicionar `inv_micro` na lógica, atualizar `getInvestmentRange`, atualizar options de s4b, ajustar `getNextScreen` para tratar `inv_micro`
- `diagnosticEngine.ts` (buildEntryResult): adicionar lógica para `inv_micro` — profissional recebe IAs individuais (R$75/mês), outros recebem livro (R$47)

### Resumo de arquivos

| Arquivo | Mudança |
|---------|---------|
| `src/lib/diagnosticEngine.ts` | Nova tela s4a, novo tipo informational, faixa inv_micro, copy melhorada, navegação |
| `src/components/diagnostic/DiagnosticFlow.tsx` | Renderização da tela informational (texto + botão Continuar) |

