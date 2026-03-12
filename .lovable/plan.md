

## Reescrever o diagnóstico com a lógica e aparência do cilindro

O HTML anexo tem uma lógica de fluxo, perguntas, programas e roteamento completamente diferentes do que existe hoje no React. O plano é migrar tudo — lógica e visual — mantendo a paleta de cores e tipografia da marca Tea Mind Hub.

### Principais diferenças

**Lógica:**
- O HTML usa telas separadas (não chat conversacional) com navegação por `goBack()`
- Fluxo: S1 (relação com chá) → S2a/b/c (ramificação por perfil) → S3 (pergunta de consciência dinâmica) → S4 (comprometimento, grid 2x2) → S4b (investimento) → S5 ou S5b (resultado)
- S5b é um resultado especial para baixo investimento (até R$300 / R$500)
- Programas muito mais granulares com `includes`, `tagline`, `secondary` items
- Perguntas de consciência dinâmicas por caminho (12 variações)

**Visual:**
- Container centralizado de 680px, uma tela por vez (não é chat)
- Barra de progresso fina no topo com label
- Opções com borda esquerda ao hover, label circular (A/B/C), título + descrição
- Cards de comprometimento em grid 2x2 com emojis
- Opções de investimento com faixa de preço à esquerda
- Resultado com program card (borda gradient no topo, tags de includes, preço + CTA)
- Recomendações secundárias como lista simples
- Botão "Voltar" em cada tela
- Eyebrow labels e insight boxes com borda lateral

### Arquivos alterados

1. **`src/lib/diagnosticEngine.ts`** — Reescrever completamente:
   - Novo sistema de state: `{ history, answers, currentScreen }`
   - Todas as perguntas de consciência dinâmicas (12 variações)
   - Todos os programas com `badge`, `title`, `desc`, `program`, `tagline`, `includes[]`, `price`, `cta`, `secondary[]`, `note`
   - Função `getProgram()` com roteamento completo
   - Lógica de `buildEntryResult` para baixo investimento
   - Exportar tipos e dados para os componentes

2. **`src/components/diagnostic/ConversationalFlow.tsx`** → **Renomear para `DiagnosticFlow.tsx`**:
   - Substituir chat por telas individuais com transição `fadeUp`
   - Barra de progresso fina (2px) com label
   - Botão "Voltar" com histórico
   - Renderizar eyebrow, question (com `<em>`), subtitle, insight-box, options
   - Tela de comprometimento (grid 2x2 com emojis)
   - Tela de investimento (faixas de preço)
   - Container centralizado 680px

3. **`src/components/diagnostic/ResultScreen.tsx`** — Reescrever:
   - Resultado principal com badge, título, descrição
   - Program card com gradient top border, tags de includes, preço + CTA inline
   - Lista de recomendações secundárias (nome + preço)
   - Resultado alternativo (S5b) para baixo investimento com entry cards
   - Diagnosis note e botão refazer

4. **`src/components/diagnostic/WelcomeScreen.tsx`** — Remover:
   - A tela de boas-vindas é substituída pela própria S1 do fluxo (o HTML não tem welcome screen separada, começa direto na primeira pergunta)

5. **`src/pages/Index.tsx`** — Simplificar:
   - Apenas dois stages: `"flow"` e `"result"`
   - Começa direto no fluxo (sem welcome)
   - Passa dados do resultado para `ResultScreen`

6. **`src/components/diagnostic/LeadCapture.tsx`** — Manter como está:
   - Pode ser inserido entre flow e result se desejado depois

### Paleta e tipografia mantidas
- Deep Strategic Green, Gold, Editorial Off White (já configuradas no `index.css`)
- Cormorant Garamond para títulos, Inter para corpo
- Logo Tea Mind Hub nos locais apropriados

### Detalhes técnicos relevantes
- O HTML tem ~30 programas/variações vs ~12 no engine atual — tudo será migrado
- O roteamento de programa depende de 5 variáveis: `s1`, `s2`, `s3` (consciência), `s4` (comprometimento), `inv` (investimento)
- A lógica de "entry result" para baixo investimento é uma tela separada com cards menores e bridge note

