## Objetivo
Mostrar, na tabela de leads do painel `/admin`, **o que cada pessoa quer** (intenção: criar negócio, fazer serviço, mudar de profissão, criar produto, especialização etc.) e **o que foi recomendado** a ela.

## O que muda

### 1. Edge function `admin-dashboard-stats`
- Passar a incluir `answers` (jsonb já existente em `diagnostic_leads`) no payload de cada lead.
- Não há nova coluna no banco — os dados já estão lá.

### 2. Página `/admin` (`src/pages/Admin.tsx`)
Adicionar duas colunas novas na tabela de leads:

- **"O que quer"** — intenção principal, derivada das respostas do diagnóstico, na ordem de prioridade:
  1. `s2a` (intenção profissional): Especialização / Crescer negócio / Nova formação / Ferramentas
  2. `s3` (objetivo iniciante): Criar negócio / Fazer serviço / Criar produto / Mudar de profissão / Experiência sensorial
  3. fallback: `s1` (perfil) + `s2` (estágio)
- **"Recomendado"** — já existe (`recommended_program`), mas será mapeado para o nome legível do programa (ex.: `atuacao_cha` → "Atuação com Chá") usando o mesmo dicionário do `diagnosticEngine`.

Também adicionar essas duas colunas ao **CSV exportado**, para análise externa.

### 3. Mapas de tradução
Criar um pequeno dicionário no `Admin.tsx` (ou importar de `diagnosticEngine`) que traduza códigos internos (`prof_especializacao`, `obj_negocio`, `atuacao_cha`, etc.) em texto legível em português.

## Fora de escopo
- Não muda schema do banco.
- Não muda o fluxo do diagnóstico nem o que é salvo — só a visualização no painel.
- Funil e distribuição de respostas continuam como estão.
