

## Plano: Ajustes completos no Cilindro Tea Mind

Este é um conjunto grande de mudanças de copy, novas sub-perguntas e ajustes de lógica. Organizado por arquivo.

---

### Arquivo 1: `src/lib/diagnosticEngine.ts`

**Copy updates (sem mudança de lógica):**

1. **S1** — Remover subtítulo, atualizar opção C desc
2. **S2A** — Atualizar subtítulo, opções A (título+desc), B (título+desc), C (desc)
3. **S2B** — Atualizar question ("principal intenção"), subtítulo, opção A desc, opção B título
4. **S2C** — Atualizar opção A (título+desc), B (título+desc), C (desc)
5. **S3 consciousness questions:**
   - `prof_ferramentas`: question, subtitle, opções ia/esp/eventos (desc e título de eventos)
   - `prof_marca`: question, insight, opções prototipo (título+desc) e vendendo (título+desc)
   - `prof_negocio`: insight, opções posicionamento (título+desc), vendas (título+desc), estrutura (título+desc)
   - `inic_produto`: insight, opção embriao (desc), clara (título+desc)
   - `inic_negocio`: opção digital (título+desc), servico (título)
6. **S4** — question e subtitle atualizados
7. **S4B** — subtitle atualizado
8. **inv_alto range** — "R$ 5k+" → "R$ 6k+"

**Nova funcionalidade — Sub-perguntas (S3b):**

Adicionar um novo tipo de tela `"subquestions"` que aparece entre S3 e S4 para certos caminhos:
- **prof_negocio** quando escolhe `estrutura` ou `escala`: 5 perguntas sequenciais
- **inic_produto** quando escolhe `clara`: 7 perguntas sequenciais
- **inic_produto** quando escolhe `embriao`: 7 perguntas sequenciais

Implementação:
- Criar um mapa de sub-perguntas por contexto (chave = `s3_answer + intent`)
- Cada sub-pergunta tem: pergunta, opções (algumas com múltipla escolha)
- As respostas são salvas em `state.answers.subquestions` como array/objeto
- Novo screen type `"subquestion"` com navegação interna (próxima/anterior sub-pergunta)
- Não alteram roteamento — apenas enriquecem dados salvos no lead

**Navegação atualizada:**
- `getNextScreen` para S3: se o caminho tem sub-perguntas, ir para `"s3b"` em vez de `"s4"`
- `getNextScreen` para S3b: ir para `"s4"`

**Novos tipos necessários:**
```typescript
export type SubQuestion = {
  question: string;
  multiSelect?: boolean;
  options: { key: string; label: string }[];
};
```

**CTA para programas >= R$ 4.499:**
- No `ResultScreen.tsx`, ajustar a lógica existente: em vez de substituir por mensagem de texto, mostrar botão verde "Quero saber mais — entrar em contato"
- Aplicar também para `price === "Consulte"`

---

### Arquivo 2: `src/components/diagnostic/DiagnosticFlow.tsx`

- Atualizar welcome screen: eyebrow → "Diagnóstico Estratégico Tea Mind", título → "Descubra qual dos nossos programas é mais adequado para o seu perfil no mercado do chá.", desc → "Para quem deseja atuar, desenvolver projetos ou empreender."
- Adicionar renderização do novo tipo `"subquestion"`: tela com pergunta individual, opções (single ou multi-select), botão "Próxima" e "Voltar"
- A sub-pergunta mostra um indicador de progresso interno (ex: "3 de 5")

---

### Arquivo 3: `src/components/diagnostic/ResultScreen.tsx`

- Alterar lógica de CTA premium: em vez de mostrar mensagem com Sparkles, mostrar botão verde "Quero saber mais — entrar em contato"
- Aplicar para `parsePriceValue >= 4499` OU `price === "Consulte"`

---

### Resumo de arquivos

| Arquivo | Tipo de mudança |
|---------|----------------|
| `src/lib/diagnosticEngine.ts` | Copy updates + sub-perguntas + navegação |
| `src/components/diagnostic/DiagnosticFlow.tsx` | Welcome copy + renderização sub-perguntas |
| `src/components/diagnostic/ResultScreen.tsx` | CTA verde para programas premium |

### O que NÃO muda
- Lógica de roteamento principal (S1→S2→S3→S4→S4B→S5/S5B)
- Design visual, cores e tipografia
- Estrutura dos programas completos (S5)
- Botão "Refazer diagnóstico"

