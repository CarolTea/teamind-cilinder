## O que vou corrigir

Hoje o formulário do diagnóstico foi reescrito como um formulário React puro e **só salva no backend (Supabase)** — a integração com a SendPulse foi removida em uma iteração anterior. Por isso os leads não aparecem mais lá.

Vou reintegrar a SendPulse mantendo também o backup no backend.

## Como vai funcionar

1. Usuário preenche Nome / Email / Telefone no formulário atual.
2. Ao clicar em **ENVIAR**, o app dispara em paralelo:
   - `POST` para a API da SendPulse, criando/atualizando o contato na mailing list configurada.
   - `INSERT` no `diagnostic_leads` (backup com respostas do diagnóstico).
3. Só avança para a tela de resultado **depois que o envio para a SendPulse retorna sucesso**. Se a SendPulse falhar, mostro a mensagem de erro e mantenho o usuário no formulário (o backup no Supabase ocorre mesmo assim, então nenhum lead é perdido).

## Implementação técnica

1. **Edge Function `send-to-sendpulse`** (`supabase/functions/send-to-sendpulse/index.ts`)
   - Recebe `{ name, email, phone, answers, recommended_program }`.
   - Faz OAuth client_credentials na SendPulse (`https://api.sendpulse.com/oauth/access_token`) usando `SENDPULSE_CLIENT_ID` e `SENDPULSE_CLIENT_SECRET`.
   - Chama `POST /addressbooks/{SENDPULSE_BOOK_ID}/emails` com o contato e variáveis (Nome, Telefone, Programa).
   - Retorna `{ ok: true }` ou `{ ok: false, error }` com CORS habilitado.

2. **Secrets (a serem adicionados)**
   - `SENDPULSE_CLIENT_ID`
   - `SENDPULSE_CLIENT_SECRET`
   - `SENDPULSE_BOOK_ID` (ID da mailing list de destino)

3. **`src/pages/Index.tsx`**
   - No `handleLeadSubmit`, chamar `supabase.functions.invoke("send-to-sendpulse", { body: ... })` em paralelo com o `insert` no `diagnostic_leads`.
   - Só `setStage("result")` quando a SendPulse retornar `ok: true`.
   - Mensagens de erro distintas para falha de SendPulse vs. falha de backend.

4. **`src/components/diagnostic/LeadCapture.tsx`**
   - Sem mudanças visuais. Continua exibindo `errorMessage` e estado `isLoading` que já existem.

## Validação

- Conferir no preview que o envio dispara as duas requisições.
- Confirmar nos logs da edge function que a SendPulse responde 2xx e o contato aparece na mailing list.
- Confirmar que falhas mostram a mensagem correta e o usuário não avança.

## Observação

Para a edge function funcionar, vou pedir os 3 secrets acima após sua aprovação. Eles ficam só no backend — não são expostos no navegador.
