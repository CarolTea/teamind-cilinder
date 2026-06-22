## Nova lógica de recomendação — trilho Iniciante

Alterar apenas o trilho **"Ainda não sou da área"** (`s1 = iniciante`). Profissionais e estudantes continuam exatamente como estão hoje.

### 1. Produto principal — definido pela INTENÇÃO, não pelo investimento

| s2c (intenção) | s3 (contexto) | Produto principal |
|---|---|---|
| `inic_profissao` | qualquer | **Atuação com Chá** (Sommelier) |
| `inic_produto` | qualquer | **Laboratório de Marcas** (Tea Blender) |
| `inic_negocio` | `espaco` (espaço físico) | **Atuação com Chá** (Sommelier) |
| `inic_negocio` | `digital` (negócio de produtos) | **Laboratório de Marcas** (Tea Blender) |
| `inic_negocio` | `servico` (experiências sensoriais) | **Atuação com Chá** (Sommelier) |

O produto principal aparece sempre, mesmo quando o investimento é baixo. O card mostra preço real (R$ 4.400) e os produtos compatíveis com o orçamento aparecem como secundários abaixo.

### 2. Secundários — definidos pela faixa de INVESTIMENTO

| Faixa (`inv`) | Secundários (abaixo do principal) |
|---|---|
| `inv_micro` (até R$ 100) | Livro |
| `inv_entrada` (até R$ 300) | Livro · A Xícara de Chá Perfeita · Iced Tea Academy |
| `inv_medio` (até R$ 2k) | A Xícara de Chá Perfeita · Iced Tea Academy · Sprint Smart |
| `inv_programa` (R$ 2k–5k) | Sprint Smart · Iced Tea Academy |
| `inv_alto` (R$ 5k+) | Full Experience + combinações (Atuação, Laboratório, Iced Tea) |

### 3. Tela de resultado

- Iniciante deixa de cair na tela de "produtos de entrada" (`s5b` / `EntryResult`). Sempre vai para a tela de programa (`s5` / `ResultScreen`).
- O card principal usa um aviso suave quando o investimento declarado é menor que o preço do programa (algo como "Programa de R$ 4.400 — comece pelos secundários abaixo se quiser dar o primeiro passo agora").
- Os secundários da tabela acima substituem a lista atual de `secondary` no objeto do programa para o trilho iniciante.

### 4. O que NÃO muda

- Telas, perguntas e copy continuam idênticas.
- Tracking de eventos no funil continua igual.
- Toda a lógica de `profissional` e `estudando` em `getProgram` fica intacta.
- Persistência em `diagnostic_leads` e SendPulse continuam iguais.

---

### Detalhes técnicos

- `src/lib/diagnosticEngine.ts`
  - `getNextScreen` em `s4b`: remover o ramo que envia iniciante para `s5b`. Iniciante sempre vai para `s5`.
  - `getProgram`: substituir o bloco `if (rel === "iniciante")` por uma nova função que (a) escolhe `atuacao` ou `laboratorio` pela tabela do item 1, (b) clona o objeto e sobrescreve `secondary` pela tabela do item 2, (c) injeta uma `note` contextual quando `inv` é menor que o preço.
  - Tabela de secundários como mapa `INICIANTE_SECONDARY_BY_INV`.
- `buildEntryResult`: continua sendo usado por profissional/estudando com `inv_micro`/`inv_entrada`. Iniciante deixa de chamá-la.
- Nenhuma mudança em componentes React, schema do banco, ou edge functions.