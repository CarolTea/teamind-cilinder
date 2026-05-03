## Plano: Faixas de investimento explícitas + formulário SendPulse

### 1) Tornar as faixas de valor visíveis e consistentes em S4B

Hoje as opções de investimento usam textos descritivos ("Quero começar com o mínimo possível", "Posso investir um pouco mais...") sem mostrar valores em reais. O filtro numérico já existe internamente (`inv_micro` ≤ R$100, `inv_entrada` ≤ R$300, `inv_medio` ≤ R$2k, `inv_programa` R$2k–5k, `inv_alto` R$6k+), mas o usuário não vê isso ao escolher — então responde sem critério e depois acha que o sistema "errou a faixa".

**Correção em `src/lib/diagnosticEngine.ts`, dentro do screen `s4b`:** acrescentar a faixa de valor ao `title` (ou como prefixo/badge no `desc`) de cada opção, mantendo o tom acolhedor:

- `inv_micro` → "Até R$ 100 — começar com o mínimo possível"
- `inv_entrada` → "R$ 100 a R$ 300 — uma base sólida para começar"
- `inv_medio` → "R$ 300 a R$ 2.000 — começar com mais profundidade"
- `inv_programa` → "R$ 2.000 a R$ 5.000 — formação completa com mentoria"
- `inv_alto` → "R$ 5.000+ — caminho premium e acelerado"

Esse texto aparece igual para qualquer rota (profissional, estudante, iniciante), garantindo o filtro honesto que já implementamos.

### 2) Substituir o formulário interno pelo embed do SendPulse

Hoje `src/components/diagnostic/LeadCapture.tsx` tem nome/email/whatsapp + envio para `diagnostic_leads`. Trocar pelo widget do SendPulse fornecido:

```html
<script src="//web.webformscr.com/apps/fc3/build/loader.js" async
  sp-form-id="d1846bb1bc7c9cdf9912aafef53c8b526b701e26ab424ca0b4da26f05d529f14"></script>
```

**Como vou implementar:**

- Reescrever `LeadCapture.tsx` para renderizar apenas o container do SendPulse: cabeçalho ("Seu diagnóstico está pronto"), parágrafo, e uma `<div>` onde o script injeta o formulário. O script é carregado dinamicamente em `useEffect` (criando uma `<script>` no body) e removido no cleanup, com `sp-form-id` como atributo. Isso evita conflitos com SPA / hot reload.
- Como o SendPulse não nos dá callback nativo de submit, vou adicionar um botão discreto **"Já preenchi — ver meu diagnóstico"** abaixo do formulário, que dispara `onSubmit("", "", "")` e leva para a tela de resultado. (O lead fica registrado no SendPulse; o diagnóstico em si não precisa do dado para renderizar.)
- Em `src/pages/Index.tsx`, manter a chamada `handleLeadSubmit`, mas tornar o `insert` no Supabase **opcional**: se nome/email vierem vazios (caso SendPulse), pular o insert e ir direto para `setStage("result")`. Assim não criamos linhas vazias em `diagnostic_leads`.

### Arquivos a tocar

| Arquivo | O quê |
|---|---|
| `src/lib/diagnosticEngine.ts` | Reescrever os 5 títulos de S4B com faixa em R$ |
| `src/components/diagnostic/LeadCapture.tsx` | Trocar form interno pelo embed SendPulse + botão "ver meu diagnóstico" |
| `src/pages/Index.tsx` | Pular insert no Supabase quando dados vierem vazios |

### O que NÃO muda

- Lógica de filtro / `getProgram` / `DowngradeResult` — o numérico já está correto, só estamos expondo
- Tabela `diagnostic_leads` (continua existindo para uso futuro)
- Visual, fontes, cores, animações
- Demais telas do diagnóstico
