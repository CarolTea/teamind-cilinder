## Plano: Reestruturação completa da trilha profissional

### 1. Nova S2A — 4 caminhos para profissionais

Substituir as 3 opções atuais (`prof_ferramentas`, `prof_marca`, `prof_negocio`) por **4 novos caminhos**:

| Key | Título | Descrição |
|---|---|---|
| `prof_aprofundar` | Quero me aprofundar e me especializar | Ampliar repertório técnico e diferenciar minha presença no mercado com especializações |
| `prof_crescer` | Quero crescer ou estruturar meu negócio | Já tenho algo rodando e preciso de estratégia, organização e direção comercial |
| `prof_formacao` | Quero fazer outra formação completa | Tornar-me Sommelier ou Tea Blender com formação profissionalizante |
| `prof_ferramentas` | Quero ferramentas de IA para o meu dia a dia | IAs aplicadas: análise sensorial, formulação de blends, estratégia de negócio |

### 2. Nova S3 por caminho profissional

**`prof_aprofundar`** → S3 com 3 especializações como opções (ordem: Eventos, Harmonização, Neurogastronomia por último, conforme solicitado):
- `esp_eventos` — Especialização em Eventos com Chá (R$ 1.530)
- `esp_harm` — Especialização em Harmonização (R$ 1.530)
- `esp_neuro` — Especialização em Neurogastronomia (R$ 1.997)

A escolha define o programa principal mostrado no resultado.

**`prof_crescer`** → mantém a S3 atual de `prof_negocio` (posicionamento/vendas/estrutura/escala) com sub-perguntas existentes. Resultado direciona para **Tea Mind Arquitetura Comercial** (em vez de Sprint Smart) quando comprometimento/investimento for alto; mantém Sprint Smart para casos de reorganização inicial.

**`prof_formacao`** → S3 nova: "Qual caminho de formação faz mais sentido pra você?"
- `form_sommelier` — Atuar com chá (Sommelier)
- `form_blender` — Criar minha linha de produtos (Tea Blender)
- `form_ambos` — Ainda não decidi / quero ver os dois

**`prof_ferramentas`** → mantém S3 atual (ia/esp/eventos), mas simplifica: sempre leva para resultado das IAs.

### 3. Novo resultado: programa duplo lado a lado

Quando o usuário escolhe `form_ambos` (ou cai em casos onde os dois programas se aplicam), o `ResultScreen` mostra **dois cards de programa em paralelo** em vez de um só:
- Card A: Tea Mind Atuação com Chá (Sommelier) — R$ 4.500
- Card B: Tea Mind Laboratório de Marcas de Chá (Tea Blender) — R$ 4.500

**Mudanças técnicas:**
- Adicionar tipo `ProgramDualResult = { programs: ProgramData[] }`
- `getProgram()` pode retornar `ProgramData | { dual: true; programs: ProgramData[] }`
- `ResultScreen` detecta o caso dual e renderiza dois cards verticalmente (mobile) ou lado a lado em md+ com versão compacta de cada (badge, título, subtítulo, "para quem é" reduzido, includes principais, preço, dois botões: Comprar + Falar com equipe)

### 4. Roteamento por investimento (mantendo faixas atuais)

Lógica nova em `getProgram()` para profissionais:

| Caminho | inv_micro/entrada | inv_medio | inv_programa (R$2k–5k) | inv_alto (R$6k+) |
|---|---|---|---|---|
| prof_aprofundar | EntryResult (livro/IAs) | Especialização escolhida (R$1.530–1.997) | Especialização escolhida | Full Experience |
| prof_crescer | EntryResult (Business AI) | Sprint Smart (R$ 4.500) — único caminho viável | Sprint Smart | **Arquitetura Comercial** |
| prof_formacao | EntryResult (livro/IAs) | EntryResult (não dá pra fazer formação completa) | Atuação ou Laboratório (escolha do usuário) | Full Experience ou dual |
| prof_ferramentas | IAs avulsas (R$75/mês) | Combo IAs (R$998/ano) | Combo + 1 especialização | Full Experience |

Para `inv_medio` em `prof_crescer` e `prof_formacao`, a tela de entrada (s5b) ganha bridge específico explicando que o investimento mínimo viável para esse caminho é maior — sugerindo livro/curso introdutório como ponte.

### 5. Sugestões clicáveis em "Você também pode começar por aqui"

Cada item em `program.secondary` ganha um campo opcional `slug` que aponta para uma rota interna. Ao clicar, navega para uma página de detalhe do programa.

**Novas rotas e páginas:**
- `/programa/atuacao-com-cha` — Tea Mind Atuação com Chá
- `/programa/laboratorio-de-marcas` — Tea Mind Laboratório de Marcas
- `/programa/full-experience` — Tea Mind Full Experience
- `/programa/sprint-smart` — Tea Mind Sprint Smart
- `/programa/arquitetura-comercial` — Tea Mind Arquitetura Comercial
- `/programa/especializacao-neurogastronomia`
- `/programa/especializacao-eventos`
- `/programa/especializacao-harmonizacao`
- `/programa/ias` — Combo Sensory + Blend + Business AI
- `/programa/livro` — Livro Como Criar Sua Empresa de Chá
- `/programa/xicara-perfeita` — A Xícara de Chá Perfeita

**Implementação:**
- Criar `src/data/programDetails.ts` centralizando o conteúdo rico de cada programa (reaproveita constantes já existentes: `ATUACAO_FOR_WHOM`, `LAB_FOR_WHOM`, `FULL_FOR_WHOM`, etc.)
- Criar componente `src/pages/ProgramDetail.tsx` que lê o slug pela URL e renderiza o conteúdo (mesmo visual do resultado atual mas em página própria, com botão "Voltar ao diagnóstico" e botões Comprar + Falar com equipe)
- Adicionar rotas em `src/App.tsx`
- Atualizar todos os `secondary` em `programs` para incluir o `slug` correspondente
- No `ResultScreen.tsx`, transformar cada item de `secondary` em `<Link to={...}>` com hover state mais visível (cursor pointer, seta indicativa)

### 6. EntryResult (s5b) com itens clicáveis

Os cards de produto em `EntryResult` (livro, XCP, IAs) também ganham `slug` e ficam clicáveis para a respectiva página de detalhe.

### Resumo de arquivos

| Arquivo | Mudança |
|---|---|
| `src/lib/diagnosticEngine.ts` | Nova S2A (4 caminhos), novas S3 (`prof_aprofundar`, `prof_formacao`), tipo `ProgramData.secondary` ganha `slug?: string`, `EntryProduct` ganha `slug?: string`, retorno de `getProgram()` pode ser dual, novos programas para especializações roteadas por escolha, lógica de routing reescrita por inv |
| `src/data/programDetails.ts` (novo) | Mapa slug → conteúdo rico do programa |
| `src/pages/ProgramDetail.tsx` (novo) | Página de detalhe lendo `:slug` da rota |
| `src/App.tsx` | Adicionar rota `/programa/:slug` |
| `src/components/diagnostic/ResultScreen.tsx` | Suporte a resultado dual (dois cards), `secondary` clicável via `<Link>`, `EntryResult` cards clicáveis |
| `src/components/diagnostic/DiagnosticFlow.tsx` | Pequenos ajustes se necessário (sem mudança estrutural) |

### O que NÃO muda
- Trilhas `estudando` e `iniciante` (faremos depois, conforme solicitado)
- Faixas de investimento (mantidas)
- Welcome (s0), S1, S4, S4a, S4b
- Visual, cores, tipografia
- Lead capture e persistência