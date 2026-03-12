

## Dois problemas a corrigir

### 1. Profissional vendo Livro em vez de IAs no `buildEntryResult`

O `buildEntryResult` (linha 624-631) ainda mostra `livro` e `xcp` para profissionais. Precisa substituir por produtos de IA:

**Novos produtos de IA a definir:**
- Tea Mind | Sensory AI — Mensal R$ 75 / Anual R$ 600
- Tea Mind | Blender AI — Mensal R$ 75 / Anual R$ 600
- Tea Mind | Business AI — Mensal R$ 75 / Anual R$ 600
- Combo 3 IAs — R$ 998/ano

**Mudança em `buildEntryResult`** (linhas 624-631): Para `rel === "profissional"`, substituir cards por IAs individuais + combo. Título e descrição ajustados para profissionais ("ferramentas de IA para ampliar sua atuação").

### 2. Botão flutuante de WhatsApp na última tela do diagnóstico

O botão está condicionado a `s4b`, que é a tela de investimento. Quando o usuário escolhe uma opção em `s4b`, o componente `DiagnosticFlow` é desmontado e substituído por `LeadCapture` → `ResultScreen`. Portanto `s4b` **já é** a última tela do diagnóstico.

Possível causa: o botão pode não estar aparecendo visualmente por estar atrás do conteúdo ou fora da viewport. Vou verificar se o botão precisa de ajuste de posicionamento, OU se o usuário quer o botão na tela de **resultado** (que é outro componente).

**Solução mais provável:** o usuário quer o botão na tela de resultado também. Adicionar o botão flutuante de WhatsApp no `ResultScreen.tsx`.

### Arquivos a editar

1. **`src/lib/diagnosticEngine.ts`** — Criar produtos de IA, substituir bloco profissional em `buildEntryResult`
2. **`src/components/diagnostic/ResultScreen.tsx`** — Adicionar botão flutuante de WhatsApp

