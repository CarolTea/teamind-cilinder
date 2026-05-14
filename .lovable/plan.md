# Plano

## O que vou corrigir
- Ajustar o envio do formulário para tratar falha de gravação corretamente, em vez de avançar silenciosamente para a próxima etapa.
- Adicionar estado de carregamento e feedback de erro/sucesso no formulário para deixar claro quando os dados foram realmente enviados.
- Validar o payload salvo no backend e conferir se o fluxo só vai para o resultado depois da gravação concluída com sucesso.

## O que encontrei
- O formulário chama `handleLeadSubmit` corretamente.
- Hoje o código faz o insert, mas não checa o `error` retornado pela operação.
- Mesmo se a gravação falhar, o fluxo executa `setStage("result")`, então parece que “não enviou” e ainda assim segue adiante.
- O backend está disponível e a tabela de leads existe com inserção pública habilitada.

## Implementação
1. Atualizar `src/pages/Index.tsx`
   - Criar `isSubmitting` e `submitError`.
   - Checar a resposta de `supabase.from("diagnostic_leads").insert(...)`.
   - Só navegar para `result` quando não houver erro.
   - Exibir log e mensagem útil quando a gravação falhar.

2. Atualizar `src/components/diagnostic/LeadCapture.tsx`
   - Receber `isLoading` e mensagem de erro.
   - Desabilitar o botão e evitar duplo envio.
   - Mostrar feedback visível abaixo do formulário quando o envio falhar.

3. Validar o comportamento
   - Confirmar no preview que o submit dispara de fato.
   - Confirmar que, em sucesso, o lead é salvo e o fluxo avança.
   - Confirmar que, em falha, o usuário permanece no formulário com feedback claro.

## Detalhes técnicos
- Arquivos previstos: `src/pages/Index.tsx`, `src/components/diagnostic/LeadCapture.tsx`.
- Sem mudanças de banco neste passo, a menos que a validação revele um problema estrutural novo.
- Vou manter o fluxo atual e corrigir apenas a lógica de envio e feedback.