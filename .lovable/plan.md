
## Problema

Mesmo após a última iteração:
1. **Formulário SendPulse não aparece** na tela de captura de lead.
2. **Sugestões "Você também pode começar por aqui"** não estão se comportando como clicáveis no preview.

## Causa raiz

### 1. SendPulse não renderiza
O script atual cria `<script src="//web.webformscr.com/.../loader.js" sp-form-id="...">` e o anexa ao container via `appendChild`. Esse loader foi desenhado para ser lido **no parse inicial do HTML**: ele varre o DOM por tags `<script sp-form-id="...">` que existam no momento da execução e injeta o form ao lado delas. Quando injetamos o script depois (via React), o loader às vezes:
- já foi cacheado pelo navegador e não re-executa o varredor;
- executa antes do React montar o nó pai, perdendo o ponto de inserção;
- ao desmontar/remontar (StrictMode em dev) duplica/limpa o estado interno.

Resultado: container fica vazio (altura mínima de 200px só, sem conteúdo).

### 2. Sugestões parecem estáticas
As sugestões já são `<button>` no código, mas:
- não têm cursor/affordance forte (parecem "linhas de info");
- ficam `disabled` silenciosamente quando o slug não bate (alguns slugs no engine podem não ter um `ProgramData` correspondente em `programs`);
- não exibem feedback visível ao clicar (a tela troca o conteúdo mas o usuário não percebe).

## Plano

### A) Embed SendPulse robusto — `src/components/diagnostic/LeadCapture.tsx`

Substituir a injeção atual pela abordagem oficial em duas etapas:

1. Renderizar **diretamente no JSX** (via `dangerouslySetInnerHTML` em um wrapper) o marcador exato esperado pelo SendPulse:
   ```html
   <script async src="//web.webformscr.com/apps/fc3/build/loader.js" sp-form-id="d18..."></script>
   ```
   Esse marcador precisa estar no DOM **antes** do loader executar.

2. Carregar o `loader.js` programaticamente **apenas uma vez** (guard global `window.__sp_loader_loaded`) e, se já carregado, chamar `window.SP?.forms?.render?.()` (API exposta pelo loader) para forçar a re-varredura quando o componente montar de novo.

3. Adicionar um **fallback visível**: se após 3s nada apareceu dentro do container, mostrar um link "Abrir formulário em nova janela" apontando para a URL pública do form do SendPulse, garantindo que ninguém fique travado.

4. Manter o botão "Já preenchi — ver meu diagnóstico" como atalho.

### B) Sugestões clicáveis com affordance clara — `src/components/diagnostic/ResultScreen.tsx`

1. Adicionar `cursor-pointer`, hover mais forte (sombra + borda accent), e ícone `ArrowRight` **sempre visível** (não só quando target existe).
2. Adicionar pequeno texto auxiliar "Clique para ver detalhes" abaixo do título da seção.
3. Garantir que **todo item secundário tenha um `slug` válido** mapeável: auditar `src/lib/diagnosticEngine.ts` e confirmar que cada `slug` em `secondary` corresponde a uma chave em `programs`. Corrigir os que não baterem (criar entradas mínimas de `ProgramData` para os slugs faltantes — ex.: `livro`, `xicara-perfeita`, `ia-sensory`, `ia-blender`, `ia-business` se ainda não tiverem ficha completa).
4. Ao clicar, além de trocar o programa exibido e dar `scrollTo(top)`, aplicar uma animação curta de fade no card para deixar claro que o conteúdo mudou.

### C) Limpeza opcional do warning de ref
O console mostra: *"Function components cannot be given refs"* em `ResultScreen` / `ProgramResultView`. É causado pelo `AnimatePresence` passando ref para componentes funcionais sem `forwardRef`. Não quebra nada, mas vamos envolver `ResultScreen` e `ProgramResultView` com `React.forwardRef` para silenciar o aviso.

## Critério de aceite

- Ao chegar na tela "Seu diagnóstico está pronto", o formulário SendPulse aparece em até ~2s; se falhar, surge link de fallback.
- Cada sugestão na seção "Você também pode começar por aqui" mostra seta, muda visualmente no hover e, ao clicar, troca o card principal para o programa escolhido (com scroll ao topo).
- Sem warnings de `forwardRef` no console.
