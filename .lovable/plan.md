## Plano: Renomear programas, adicionar conteúdo detalhado e ajustar botões

### 1. Renomear programas e atualizar conteúdo (em `src/lib/diagnosticEngine.ts`)

**Mapeamento dos novos nomes oficiais:**

| Programa atual | Novo nome oficial | Subtítulo |
|----------------|-------------------|-----------|
| `estud_profissao_default` / `inic_profissao_default` ("Tea Mind Experiências com Chá") | **Tea Mind Atuação com Chá** | Sommelier de Chá |
| `prof_marca_default` / `estud_produto_default` / `inic_produto_default` ("Tea Mind Laboratório de Marcas") | **Tea Mind Laboratório de Marcas de Chá** | Tea Blender |
| `prof_negocio_estrutura` ("Tea Mind Reestruturação") | **Tea Mind Sprint Smart** | (Aceleração) |
| `prof_negocio_escala` ("Tea Mind Arquitetura do Negócio") | **Tea Mind Arquitetura Comercial** | (Aceleração — em breve) |
| Novo programa para perfil de alto investimento | **Tea Mind Full Experience** | (Programa premium completo) |

### 2. Expandir o tipo `ProgramData` para suportar conteúdo rico

Adicionar campos opcionais para os programas premium (≥ R$ 4.499) terem mais conteúdo:

```typescript
export type ProgramData = {
  badge: string;
  title: string;
  desc: string;
  program: string;
  subtitle?: string;          // ex: "Sommelier de Chá", "Tea Blender"
  tagline: string;
  longDescription?: string[]; // parágrafos descritivos sobre o programa
  forWhom?: string[];         // bullets "Para quem é"
  includes: string[];         // o que inclui (já existe — usar para "O que inclui")
  howItWorks?: string;        // texto curto sobre direcionamento
  price: string;
  cta: string;
  secondary: { name: string; price: string }[];
  note: string;
  isPremium?: boolean;        // computado/flag para mostrar dois botões
};
```

### 3. Atualizar conteúdo dos 5 programas premium principais

Para cada um, adicionar com base no texto enviado:
- **Tea Mind Atuação com Chá** (Sommelier): texto "Para quem é", "O que inclui" expandido, "Como funciona o direcionamento"
- **Tea Mind Laboratório de Marcas de Chá** (Tea Blender): mesmo
- **Tea Mind Full Experience**: novo programa premium completo com Tea Box dupla, 6 Encontros, 36 meses
- **Tea Mind Sprint Smart**: texto sobre diagnóstico estratégico, o que inclui (3 sessões, 30 dias suporte etc.)
- **Tea Mind Arquitetura Comercial**: texto "em breve, fale com a equipe"

As especializações (Eventos, Harmonização, Neurogastronomia) também ganham descrições mais ricas conforme o texto.

### 4. Ajustar botões em `src/components/diagnostic/ResultScreen.tsx`

**Lógica nova para a seção "Price + CTA":**

- Se `parsePriceValue(program.price) >= 4499 || program.price === "Consulte"`:
  - Mostrar **dois botões lado a lado**:
    1. Botão de compra (escuro/foreground) com texto `program.cta`
    2. Botão verde WhatsApp "Falar com a equipe"
- Caso contrário (livros, IAs avulsas, especializações abaixo de R$ 4.499):
  - Apenas o **botão de compra** (foreground), sem o botão verde

### 5. Renderizar o novo conteúdo rico no `ResultScreen.tsx`

Adicionar (apenas quando os campos existem) seções no card do programa:
- **Subtítulo** (ex: "Sommelier de Chá") logo abaixo do nome do programa
- **`longDescription`** — parágrafos explicativos
- **`forWhom`** — lista "Para quem é" com bullets ◆
- **`includes`** — manter como tags, mas também listar como "O que inclui" com ✓ se houver `longDescription`
- **`howItWorks`** — bloco "Como funciona o direcionamento"

Layout: o card cresce verticalmente; mantém o gradient top border, preço e CTAs no fim.

### 6. Decidir quando o "Tea Mind Full Experience" é recomendado

Adicionar na lógica `getProgram`: para perfis com `inv === "inv_alto"` em rotas profissionais/marca, recomendar **Tea Mind Full Experience** em vez do programa padrão. Manter `Arquitetura Comercial` apenas para escala de negócio profissional já estruturado.

### Resumo dos arquivos

| Arquivo | Mudança |
|---------|---------|
| `src/lib/diagnosticEngine.ts` | Tipo `ProgramData` expandido, conteúdo rico de 5 programas, novo programa Full Experience, ajuste de roteamento para inv_alto |
| `src/components/diagnostic/ResultScreen.tsx` | Botões duplos para premium, renderização de subtítulo/longDescription/forWhom/howItWorks |

### O que NÃO muda
- Lógica do diagnóstico (S0 → S1 → ... → S5)
- Telas de pergunta, sub-perguntas, faixas de investimento
- Resultados de baixo investimento (S5b — livro, IAs avulsas)
- Design visual, cores e tipografia gerais