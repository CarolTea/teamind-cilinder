

## Tea Mind Business Hub — Diagnóstico Interativo

### Visão geral
Experiência conversacional adaptativa de diagnóstico profissional para o mercado de chá. Funciona como uma conversa inteligente — não um quiz — que identifica o momento da pessoa e recomenda o programa ideal do Tea Mind Business Hub.

### Estrutura de telas

**1. Tela de boas-vindas**
- Headline elegante: "Descubra seu próximo passo no mercado de chá"
- Subtítulo curto reforçando autoridade do Tea Mind
- Botão "Começar meu diagnóstico"

**2. Fluxo conversacional (6 níveis)**
Interface tipo chat/conversa onde cada pergunta aparece como uma "mensagem" com opções clicáveis (cards ou botões). Ao selecionar, a resposta aparece como "mensagem do usuário" e a próxima etapa surge suavemente.

- **Nível 1** — Momento no universo do chá (3 opções) → mensagem contextual personalizada
- **Nível 2** — Direção de interesse (5 opções, diferentes por path 1A/1B/1C) → intersticial contextual
- **Nível 3** — Estágio real (5 opções, universal)
- **Nível 4** — Tipo de projeto (5 opções, bifurcado por interesse: experiências, produto ou negócio)
- **Nível 5** — Comprometimento (5 opções)
- **Nível 6** — Capacidade de investimento (4 faixas)

Transições suaves com animações. Mensagens intersticiais elegantes entre etapas.

**3. Tela de captura de lead**
- Antes do resultado: pedir nome e email
- Texto: "Para receber seu diagnóstico completo, informe seus dados"
- Dados salvos via Supabase (tabela `diagnostic_leads`)

**4. Tela de resultado/diagnóstico**
Quatro blocos:
1. **Seu momento** — diagnóstico curto e personalizado
2. **Próximo passo** — explicação estratégica
3. **Programa recomendado** — card com nome, descrição, preço e CTA principal (link externo, placeholder por enquanto)
4. **Outros caminhos** — 1-2 alternativas menores com CTAs secundários

Frase de autoridade abaixo do CTA principal.

### Motor de decisão (client-side)
Lógica de scoring baseada nas 6 respostas para determinar 1 dos 6 perfis:
- Explorador → A Xícara de Chá Perfeita (R$297) + Livro (R$47)
- Futuro profissional → Tea Mind Experiências (R$4.500) + Sommelier (R$3.500)
- Criador de produto → Lab Marcas (R$4.500) + Tea Blender (R$3.500)
- Empreendedor confuso → Sprint Negócios (R$3.500)
- Negócio travado → Reestruturação (R$4.500)
- Empreendedor de escala → Arquitetura do Negócio (R$10.000)

### Backend (Supabase)
- Tabela `diagnostic_leads`: id, name, email, answers (jsonb), recommended_profile, recommended_program, created_at
- Captura de lead antes de mostrar resultado

### Design
- Interface conversacional (não formulário)
- Tipografia elegante, espaçamento generoso
- Animações suaves de transição
- Cards com visual premium para resultados
- CTAs com verbos de ação (nunca "Comprar")
- 100% em português brasileiro
- Responsivo (mobile-first)
- Cores e fontes: placeholder refinado, ajustável quando brand guide for fornecido

### Páginas/Rotas
- `/` — Tela de boas-vindas + fluxo diagnóstico
- `/resultado` — Tela de resultado (acessível após completar)

