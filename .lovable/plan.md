## Objetivo
Fazer o formulário aparecer usando o código do anexo, em vez do loader genérico que não está renderizando no app.

## O que vou alterar
### `src/components/diagnostic/LeadCapture.tsx`
- Substituir a estratégia atual baseada em `loader.js + sp-form-id`.
- Inserir a estrutura do formulário do anexo no componente, preservando:
  - classes `sp-*`
  - estilos inline do bloco `<style>`
  - campos `Nome`, `Email` e `Telefone`
  - botão `ENVIAR`
  - script `default-handler.js`
- Montar o embed de forma compatível com React, usando um container dedicado e injeção controlada do HTML/script para evitar que o React descarte o código do SendPulse.
- Manter o botão `Já preenchi — ver meu diagnóstico` como avanço manual, já que o formulário externo não devolve um callback confiável para o fluxo atual.
- Manter fallback de abertura em nova aba se o script externo não inicializar.

## Ajuste técnico importante
O anexo mostra que esse formulário não é o mesmo embed simples por `sp-form-id`; ele usa um embed inline próprio, com `default-handler.js` e identificadores/classes específicas (`sp-id="253351"`). Então a correção será migrar para esse formato exato.

## Validação
- Confirmar no preview que os campos aparecem visualmente dentro do card.
- Verificar se o script externo carrega sem deixar a área em branco.
- Confirmar que o layout continua responsivo e que o botão manual de avanço permanece funcionando.

## Observação
Se o HTML do `.docx` estiver truncado e faltar algum atributo crítico de envio, eu uso a versão mais fiel possível do anexo para renderização visual primeiro; se ainda faltar o endpoint de submissão, aí o próximo passo será pedir o arquivo `.html` puro para restaurar 100% do comportamento de envio.