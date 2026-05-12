## Problema

O embed atual usa `<iframe src="https://forms.sendpulse.com/...">`, mas o SendPulse responde com `Content-Security-Policy: frame-ancestors 'self'` — ou seja, o navegador **bloqueia** o carregamento do formulário em qualquer site que não seja o próprio sendpulse.com. Por isso a área aparece em branco.

A solução é usar o loader oficial (que renderiza o formulário inline na página, sem iframe externo).

## Mudança

### `src/components/diagnostic/LeadCapture.tsx`

Substituir o bloco do iframe por:

1. Um `<div ref={containerRef}>` vazio onde o SendPulse vai injetar o formulário.
2. Um `useEffect` que, ao montar:
   - Cria `<script async src="//web.webformscr.com/apps/fc3/build/loader.js" sp-form-id="d1846bb1bc7c9cdf9912aafef53c8b526b701e26ab424ca0b4da26f05d529f14">` e o anexa **dentro do container** (o loader procura esse atributo no DOM e renderiza o form ao lado).
   - Na limpeza, remove o script e esvazia o container (evita duplicação em remounts/StrictMode).
3. Mantém o botão "Já preenchi — ver meu diagnóstico" como avanço manual (o SendPulse não dispara callback no app).
4. Mantém o fallback com link para abrir o formulário em nova aba caso o script falhe (timer de ~5s checando se algo foi injetado no container).

Sem mudanças em `Index.tsx`, `diagnosticEngine.ts`, ou no fluxo. Apenas o componente `LeadCapture`.

## Observação

O loader do SendPulse não notifica o app quando o usuário envia o formulário. Por isso o botão "Já preenchi" continua sendo a forma do usuário avançar para o resultado. A persistência no Supabase via `diagnostic_leads` continua acontecendo (com nome/email/whatsapp vazios, como já está hoje quando o usuário usa esse botão).
