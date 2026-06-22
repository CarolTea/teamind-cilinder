// ============================================================
// TEA MIND BUSINESS HUB — DIAGNOSTIC ENGINE v6 (Cilindro)
// ============================================================

// --- Types ---

export type DiagnosticState = {
  history: string[];
  answers: Record<string, string>;
  subAnswers: Record<string, string | string[]>;
  currentScreen: string;
  subIndex: number;
};

export type ConsciousnessOption = {
  key: string;
  title: string;
  desc: string;
};

export type ConsciousnessQuestion = {
  eyebrow: string;
  question: string;
  subtitle: string;
  insight: string | null;
  options: ConsciousnessOption[];
};

export type SecondaryItem = { name: string; price: string; slug?: string };

export type ProgramData = {
  badge: string;
  title: string;
  desc: string;
  program: string;
  subtitle?: string;
  tagline: string;
  longDescription?: string[];
  forWhom?: string[];
  includes: string[];
  howItWorks?: string;
  price: string;
  installments?: string;
  link?: string;
  cta: string;
  secondary: SecondaryItem[];
  note: string;
  /** internal slug for the program detail page */
  slug?: string;
};

/** When a path matches multiple equally-valid programs, return them all */
export type DualResult = { dual: true; programs: ProgramData[]; intro?: string };
export type ProgramResult = ProgramData | DualResult;

export function isDualResult(r: ProgramResult): r is DualResult {
  return (r as DualResult).dual === true;
}

export type EntryProduct = {
  name: string;
  price: string;
  installments?: string;
  desc: string;
  cta: string;
  slug?: string;
  link?: string;
};

export type EntryResult = {
  title: string;
  desc: string;
  cards: EntryProduct[];
  bridge: string;
};

export type SubQuestion = {
  question: string;
  multiSelect?: boolean;
  options: { key: string; label: string }[];
};

export type ScreenType =
  | "options"
  | "commitment"
  | "investment"
  | "result"
  | "entryResult"
  | "subquestion"
  | "informational";

export type ScreenOption = {
  key: string;
  title: string;
  desc: string;
  tag?: string;
};

export type ScreenData = {
  type: ScreenType;
  eyebrow: string;
  question: string;
  subtitle: string;
  options?: ScreenOption[];
  showBack?: boolean;
  subQuestion?: SubQuestion;
  subProgress?: { current: number; total: number };
  bodyText?: string[];
};

// --- Progress ---

const stepMap: Record<string, number> = {
  welcome: -1,
  s1: 0,
  s2a: 1,
  s2b: 1,
  s2c: 1,
  s3: 2,
  s3b: 2.5,
  s4: 3,
  s4a: 3.5,
  s4b: 4,
  s5: 7,
  s5b: 7,
};

const labelMap: Record<string, string> = {
  welcome: "",
  s1: "Início",
  s2a: "Perfil",
  s2b: "Perfil",
  s2c: "Perfil",
  s3: "Contexto",
  s3b: "Contexto",
  s4: "Comprometimento",
  s4a: "Investimento",
  s4b: "Investimento",
  s5: "Diagnóstico",
  s5b: "Diagnóstico",
};

export function getProgress(screen: string): { pct: number; label: string } {
  if (screen === "welcome") return { pct: 0, label: "" };
  const totalSteps = 7;
  const step = stepMap[screen] ?? 0;
  const pct = step === 0 ? 5 : step >= totalSteps ? 100 : Math.round((step / (totalSteps - 1)) * 100);
  return { pct, label: labelMap[screen] || "" };
}

// --- Sub-questions map ---

const subQuestionsMap: Record<string, SubQuestion[]> = {
  // Sub-perguntas para profissional querendo crescer/escalar
  prof_crescer_estrutura: [
    {
      question: "Você sabe exatamente seu custo por produto e sua margem de lucro?",
      options: [
        { key: "sim", label: "Sim" },
        { key: "nao", label: "Não" },
        { key: "aproximado", label: "Tenho uma ideia aproximada" },
      ],
    },
    {
      question: "Você possui estratégia ativa de captação de clientes ou apenas divulga e espera?",
      options: [
        { key: "ativa", label: "Possuo estratégia ativa de captação" },
        { key: "espera", label: "Divulgo e espero acontecer" },
      ],
    },
    {
      question: "Hoje você vende por quais canais?",
      multiSelect: true,
      options: [
        { key: "redes", label: "Redes sociais" },
        { key: "consignacao", label: "Locais físicos em consignação" },
        { key: "ecommerce", label: "E-commerce" },
        { key: "fisico_direto", label: "Locais físicos venda direta" },
      ],
    },
    {
      question: "Você tem clareza do seu posicionamento de valor (preço)?",
      options: [
        { key: "popular", label: "Popular" },
        { key: "intermediario", label: "Intermediário" },
        { key: "premium", label: "Premium - Luxo" },
      ],
    },
    {
      question: "Quanto você precisa faturar por mês para considerar seu negócio saudável?",
      options: [
        { key: "1k_5k", label: "De R$1k a R$5k" },
        { key: "6k_10k", label: "De R$6k a R$10k" },
        { key: "acima_10k", label: "Acima de R$10k" },
      ],
    },
  ],
  inic_produto_clara: [
    {
      question: "Como você pretende criar seu produto?",
      options: [
        { key: "eu_mesma", label: "Eu mesma" },
        { key: "terceirizando", label: "Terceirizando" },
      ],
    },
    {
      question: "Você já validou seu produto no mercado com algumas vendas consistentes?",
      options: [
        { key: "sim_frequente", label: "Sim, vendo com frequência" },
        { key: "algumas", label: "Já fiz algumas vendas, mas não é consistente" },
        { key: "nao", label: "Ainda não vendi" },
      ],
    },
    {
      question: "Onde você mais tem investido até agora?",
      options: [
        { key: "produto", label: "Produto, embalagem e fornecedores" },
        { key: "marketing", label: "Marketing e vendas" },
        { key: "conhecimento", label: "Conhecimento e estratégia" },
        { key: "nada", label: "Ainda não investi" },
      ],
    },
    {
      question: "Você sabe exatamente quem é seu cliente ideal e por que ele compraria seu chá?",
      options: [
        { key: "sim", label: "Sim, com clareza" },
        { key: "ideia", label: "Tenho uma ideia, mas não está estruturado" },
        { key: "nao", label: "Ainda não sei" },
      ],
    },
    {
      question: "O que você sente que mais falta hoje para avançar?",
      options: [
        { key: "estrategia", label: "Clareza da estratégia comercial" },
        { key: "tecnico", label: "Conhecimento técnico sobre chás" },
        { key: "vender", label: "Saber como vender" },
        { key: "organizar", label: "Organizar o negócio" },
        { key: "entendendo", label: "Ainda estou entendendo por onde começar" },
      ],
    },
    {
      question: "Você já entende todas as etapas para transformar uma ideia em produto viável?",
      options: [
        { key: "sim", label: "Sim" },
        { key: "parcialmente", label: "Parcialmente" },
        { key: "nao", label: "Não" },
      ],
    },
    {
      question: "Você possui conhecimento sobre benefícios de chás e preparo adequado?",
      options: [
        { key: "sim", label: "Sim" },
        { key: "nao", label: "Não" },
      ],
    },
  ],
  inic_produto_embriao: [
    {
      question: "Você já entende todas as etapas para transformar uma ideia em produto viável?",
      options: [
        { key: "sim", label: "Sim" },
        { key: "parcialmente", label: "Parcialmente" },
        { key: "nao", label: "Não" },
      ],
    },
    {
      question: "Você já estruturou como esse produto vai se diferenciar dos concorrentes?",
      options: [
        { key: "sim", label: "Sim, com clareza" },
        { key: "ideia", label: "Tenho uma ideia, mas não está claro" },
        { key: "nao", label: "Ainda não pensei nisso" },
      ],
    },
    {
      question: "O que você acredita que é o mais importante para seu projeto dar certo?",
      options: [
        { key: "produto", label: "Criar um bom produto" },
        { key: "marca", label: "Ter uma marca bonita" },
        { key: "mercado", label: "Entender o mercado e a estratégia" },
        { key: "nao_sei", label: "Ainda não sei" },
      ],
    },
    {
      question: "Qual o faturamento que você espera ter com seu produto?",
      options: [
        { key: "500_1k", label: "De R$500 a R$1k" },
        { key: "1k_5k", label: "De R$1k a R$5k" },
        { key: "6k_10k", label: "De R$6k a R$10k" },
        { key: "acima_10k", label: "Acima de R$10k" },
      ],
    },
    {
      question: "Você sabe onde encontrar fornecedores para sua ideia?",
      options: [
        { key: "sim", label: "Sim" },
        { key: "nao", label: "Não" },
      ],
    },
    {
      question: "Você conhece as regras da vigilância sanitária da sua cidade para vender chás?",
      options: [
        { key: "sim", label: "Sim" },
        { key: "nao", label: "Não" },
      ],
    },
    {
      question: "Você possui conhecimento sobre benefícios de chás e preparo adequado?",
      options: [
        { key: "sim", label: "Sim" },
        { key: "nao", label: "Não" },
      ],
    },
  ],
};

// Mesmo conjunto de sub-perguntas para "escala"
subQuestionsMap.prof_crescer_escala = subQuestionsMap.prof_crescer_estrutura;

export function getSubQuestions(state: DiagnosticState): SubQuestion[] | null {
  const intent = state.answers.s2;
  const s3Answer = state.answers.s3;
  const key = `${intent}_${s3Answer}`;
  return subQuestionsMap[key] || null;
}

// --- Screens ---

export function getScreenData(screenId: string, state: DiagnosticState): ScreenData | null {
  if (screenId === "s1") {
    return {
      type: "options",
      eyebrow: "Ponto de partida",
      question: 'Como você se relaciona com o <em>universo do chá</em> hoje?',
      subtitle: "",
      showBack: true,
      options: [
        {
          key: "profissional",
          title: "Sou profissional do chá",
          desc: "Já atuo como sommelier, tea blender, especialista ou educador de chás",
        },
        {
          key: "estudando",
          title: "Estou estudando ou me formando",
          desc: "Faço ou fiz um curso de chá, mas ainda não atuo profissionalmente",
        },
        {
          key: "iniciante",
          title: "Ainda não sou da área",
          desc: "Amo chás e quero entrar nesse universo, seja como profissão, criando um projeto ou negócio",
        },
      ],
    };
  }

  // ──────────────────────────────────────────────
  // S2A — PROFISSIONAL (4 caminhos)
  // ──────────────────────────────────────────────
  if (screenId === "s2a") {
    return {
      type: "options",
      eyebrow: "Trilha profissional",
      question: 'O que você quer <em>construir</em> a partir daí?',
      subtitle:
        "Você já tem experiência com chá. Agora vamos identificar o próximo passo da sua trajetória.",
      showBack: true,
      options: [
        {
          key: "prof_aprofundar",
          title: "Quero me aprofundar e me especializar",
          desc: "Ampliar repertório técnico e diferenciar minha presença com especializações reconhecidas",
        },
        {
          key: "prof_crescer",
          title: "Quero crescer ou estruturar meu negócio",
          desc: "Já tenho algo rodando e preciso de estratégia, organização e direção comercial",
        },
        {
          key: "prof_formacao",
          title: "Quero fazer outra formação completa",
          desc: "Tornar-me Sommelier ou Tea Blender com formação profissionalizante de mercado",
        },
        {
          key: "prof_ferramentas",
          title: "Quero ferramentas de IA para o meu dia a dia",
          desc: "IAs aplicadas ao chá: análise sensorial, formulação de blends, estratégia de negócio",
        },
      ],
    };
  }

  if (screenId === "s2b") {
    return {
      type: "options",
      eyebrow: "Em formação",
      question: 'Qual é a sua <em>principal intenção</em> com o chá?',
      subtitle: "Isso nos ajuda a entender o que faz mais sentido pra você agora.",
      showBack: true,
      options: [
        {
          key: "estud_profissao",
          title: "Quero atuar como profissional do chá",
          desc: "Criar experiências, oferecer serviços, preparar chás, integrar ao meu trabalho atual",
        },
        {
          key: "estud_produto",
          title: "Quero criar minha própria marca ou produto autoral",
          desc: "Desenvolver blends, ter uma linha, empreender no mercado de chá",
        },
        {
          key: "estud_negocio",
          title: "Quero construir um negócio de chá do zero",
          desc: "Ainda sem clareza do formato, mas sei que quero empreender",
        },
      ],
    };
  }

  if (screenId === "s2c") {
    return {
      type: "options",
      eyebrow: "Entrando no universo do chá",
      question: 'Como você imagina sua <em>relação com o chá</em> daqui a um ano?',
      subtitle: "Não precisa ser certeza — pode ser um desejo, uma direção.",
      showBack: true,
      options: [
        {
          key: "inic_profissao",
          title: "Como minha principal profissão ou segunda",
          desc: "Atender clientes, fazer workshops, falar de chás, vender e/ou integrar ao que já faço",
        },
        {
          key: "inic_produto",
          title: "Tendo minha própria linha ou marca de chás autoral",
          desc: "Criar e vender meus produtos, ter marca própria, empreender",
        },
        {
          key: "inic_negocio",
          title: "Com um negócio estruturado em chá",
          desc: "Uma empresa, um espaço, casa de chá, loja, um projeto de maior escala",
        },
      ],
    };
  }

  // ──────────────────────────────────────────────
  // S3 — Pergunta de consciência
  // ──────────────────────────────────────────────
  if (screenId === "s3") {
    const intentKey = state.answers.s2;
    const q = consciousnessQuestions[intentKey];
    if (!q) return null;
    return {
      type: "options",
      eyebrow: q.eyebrow,
      question: q.question,
      subtitle: q.subtitle,
      showBack: true,
      options: q.options.map((o) => ({ key: o.key, title: o.title, desc: o.desc })),
    };
  }

  if (screenId === "s3b") {
    const subs = getSubQuestions(state);
    if (!subs || subs.length === 0) return null;
    const idx = state.subIndex;
    const sub = subs[idx];
    if (!sub) return null;
    return {
      type: "subquestion",
      eyebrow: "Perguntas complementares",
      question: sub.question,
      subtitle: "",
      showBack: true,
      subQuestion: sub,
      subProgress: { current: idx + 1, total: subs.length },
    };
  }

  if (screenId === "s4") {
    return {
      type: "commitment",
      eyebrow: "Comprometimento",
      question: 'Se você começar seu projeto de chá <em>de verdade</em> hoje...',
      subtitle:
        "Com suporte, direção e comunidade, qual será seu nível de dedicação em tempo e conhecimento?",
      showBack: true,
      options: [
        { key: "comp_explorar", title: "Explorando", desc: "Algumas horas por semana, no meu ritmo" },
        { key: "comp_serio", title: "Comprometida", desc: "Projeto importante, invisto tempo e energia" },
        { key: "comp_transicao", title: "Em transição", desc: "Esta é minha virada — estou disposta a apostar nisso" },
        { key: "comp_escala", title: "Construindo algo maior", desc: "Visão de negócio estruturado, crescimento real" },
      ],
    };
  }

  if (screenId === "s4a") {
    return {
      type: "informational",
      eyebrow: "Antes de continuar",
      question: 'Todo projeto de chá exige investimento — mas o mais importante é <em>investir no lugar certo</em>.',
      subtitle: "",
      showBack: true,
      bodyText: [
        "A maioria das pessoas investe primeiro em embalagem, equipamento ou estoque — e esquece do mais importante: conhecimento e estratégia.",
        "Um negócio sem base é um negócio sem futuro. Não é a embalagem bonita que vai sustentar seu projeto — é saber para quem você vende, como precificar e como se posicionar.",
        "O investimento em conhecimento é o que separa quem constrói algo sólido de quem fica tentando.",
      ],
    };
  }

  if (screenId === "s4b") {
    return {
      type: "investment",
      eyebrow: "Contexto de investimento",
      question: 'Qual dessas realidades está mais <em>próxima da sua</em> agora?',
      subtitle:
        "Sem julgamento — cada momento tem o investimento certo. Isso nos ajuda a indicar o caminho mais honesto e real para você.",
      showBack: true,
      options: [
        { key: "inv_micro", title: "Até R$ 100 — começar com o mínimo possível", desc: "Conteúdo essencial para dar o primeiro passo com consciência" },
        { key: "inv_entrada", title: "R$ 100 a R$ 300 — uma base sólida para começar", desc: "Cursos introdutórios e ferramentas práticas que já fazem diferença" },
        { key: "inv_medio", title: "R$ 300 a R$ 2.000 — começar com mais profundidade", desc: "Especializações e formações focadas para construir com mais segurança e clareza" },
        { key: "inv_programa", title: "R$ 2.000 a R$ 5.000 — formação completa com mentoria", desc: "Programas completos com mentoria, acompanhamento e resultado real" },
        { key: "inv_alto", title: "R$ 5.000+ — caminho premium e acelerado", desc: "Programas premium com suporte estratégico personalizado — para quem quer ir longe" },
      ],
    };
  }

  return null;
}

export function getInsightForS3(state: DiagnosticState): string | null {
  const intentKey = state.answers.s2;
  const q = consciousnessQuestions[intentKey];
  return q?.insight ?? null;
}

export function getInvestmentRange(key: string): string {
  const ranges: Record<string, string> = {
    inv_micro: "até R$ 100",
    inv_entrada: "até R$ 300",
    inv_medio: "até R$ 2k",
    inv_programa: "R$ 2k–5k",
    inv_alto: "R$ 6k+",
  };
  return ranges[key] || "";
}

export function getCommitmentEmoji(key: string): string {
  const emojis: Record<string, string> = {
    comp_explorar: "🌱",
    comp_serio: "🍃",
    comp_transicao: "🫖",
    comp_escala: "🏛️",
  };
  return emojis[key] || "🌱";
}

// --- Navigation ---

export function getNextScreen(
  currentScreen: string,
  chosenValue: string,
  state: DiagnosticState
): { nextScreen: string; answerKey: string } {
  if (currentScreen === "s1") {
    // A (profissional) e B (estudando) seguem o mesmo caminho profissional.
    // Apenas C (iniciante) tem fluxo separado.
    const next = chosenValue === "iniciante" ? "s2c" : "s2a";
    return { nextScreen: next, answerKey: "s1" };
  }

  if (currentScreen === "s2a" || currentScreen === "s2b" || currentScreen === "s2c") {
    return { nextScreen: "s3", answerKey: "s2" };
  }

  if (currentScreen === "s3") {
    const intent = state.answers.s2;
    const key = `${intent}_${chosenValue}`;
    if (subQuestionsMap[key]) {
      return { nextScreen: "s3b", answerKey: "s3" };
    }
    return { nextScreen: "s4", answerKey: "s3" };
  }

  if (currentScreen === "s3b") {
    return { nextScreen: "s4", answerKey: "__skip__" };
  }

  if (currentScreen === "s4") {
    return { nextScreen: "s4a", answerKey: "s4" };
  }

  if (currentScreen === "s4a") {
    return { nextScreen: "s4b", answerKey: "__skip__" };
  }

  if (currentScreen === "s4b") {
    const rel = state.answers.s1;
    const isLowInv = chosenValue === "inv_micro" || chosenValue === "inv_entrada";
    // Iniciante sempre vai para s5 (programa principal Sommelier/Tea Blender + secundários por faixa)
    if (rel === "iniciante") {
      return { nextScreen: "s5", answerKey: "inv" };
    }
    return { nextScreen: isLowInv ? "s5b" : "s5", answerKey: "inv" };
  }

  return { nextScreen: "s5", answerKey: currentScreen };
}

// --- Consciousness Questions ---

const consciousnessQuestions: Record<string, ConsciousnessQuestion> = {
  // ── PROFISSIONAL ──
  prof_aprofundar: {
    eyebrow: "Sua especialização",
    question: 'Em qual <em>frente de aprofundamento</em> você quer investir?',
    subtitle: "Cada uma é uma porta de diferenciação no mercado — escolha a que mais ressoa agora.",
    insight:
      "Especializações são o que diferenciam profissionais de chá no mercado. Não basta saber — é preciso ter um repertório que ninguém mais tem.",
    options: [
      {
        key: "esp_eventos",
        title: "Eventos com Chá",
        desc: "Estruturar experiências, workshops, brunches e jantares com padrão profissional",
      },
      {
        key: "esp_harm",
        title: "Harmonização com Chás",
        desc: "Dominar harmonização entre chás e alimentos com a técnica HARCOR",
      },
      {
        key: "esp_neuro",
        title: "Neurogastronomia de Chás e Ervas",
        desc: "1ª especialização da América Latina — ciência sensorial e Método SENSO",
      },
    ],
  },
  prof_crescer: {
    eyebrow: "Seu negócio hoje",
    question: 'O que está <em>travando</em> o crescimento do seu negócio de chá?',
    subtitle: "Nomear o problema é o primeiro passo para resolvê-lo.",
    insight:
      "A maioria dos negócios de chá não acaba por falta de produto. Acaba por falta de organização, processos e visão estratégica.",
    options: [
      {
        key: "posicionamento",
        title: "Quero vender online mas não consigo, as vendas são poucas",
        desc: "Site parado, falta clareza de comunicação e posicionamento diferenciado",
      },
      {
        key: "vendas",
        title: "Vendas baixas ou em consignação, não consigo crescer",
        desc: "Nem sempre encontro novos locais dispostos a vender meus chás",
      },
      {
        key: "estrutura",
        title: "Faço tudo sozinha, me falta estrutura interna",
        desc: "Sem processos definidos, sem equipe, tudo ainda muito informal",
      },
      {
        key: "escala",
        title: "Quero escalar para outro nível",
        desc: "Tudo funciona, mas quero construir algo maior",
      },
    ],
  },
  prof_formacao: {
    eyebrow: "Caminho de formação",
    question: 'Qual <em>caminho de formação</em> faz mais sentido pra você?',
    subtitle: "São duas trajetórias profissionais distintas — ambas com a mesma profundidade.",
    insight:
      "Sommelier atua, atende, cria experiências. Tea Blender cria produtos e marcas. Caminhos diferentes — e você pode ver os dois antes de decidir.",
    options: [
      {
        key: "form_sommelier",
        title: "Quero atuar com chá (Sommelier)",
        desc: "Atender, criar experiências, oferecer serviços, integrar à minha profissão",
      },
      {
        key: "form_blender",
        title: "Quero criar minha linha de produtos (Tea Blender)",
        desc: "Desenvolver blends, criar marca autoral, lançar produtos no mercado",
      },
      {
        key: "form_ambos",
        title: "Ainda não decidi — quero ver os dois caminhos",
        desc: "Apresente os dois programas para eu comparar e decidir com mais clareza",
      },
    ],
  },
  prof_ferramentas: {
    eyebrow: "Ferramentas de IA",
    question: 'Qual dessas IAs é <em>mais urgente</em> para o seu trabalho?',
    subtitle: "Você pode acessar todas no combo anual — mas vamos entender por onde começar.",
    insight: null,
    options: [
      {
        key: "ia_sensory",
        title: "Sensory AI",
        desc: "Análise sensorial assistida — descreva aromas, sabores e perfis com precisão",
      },
      {
        key: "ia_blender",
        title: "Blend AI",
        desc: "Formulação inteligente de blends com sugestões baseadas em perfis sensoriais",
      },
      {
        key: "ia_business",
        title: "Business AI",
        desc: "Estratégia, precificação, cardápio e posicionamento com inteligência de mercado",
      },
    ],
  },

  // ── ESTUDANDO ──
  estud_profissao: {
    eyebrow: "Sua atuação atual",
    question: 'Você <em>já atua</em> em alguma profissão que poderia receber o chá?',
    subtitle: "Muitos profissionais integram o chá ao que já fazem — e isso muda tudo.",
    insight: "Terapeutas, nutricionistas, chefs, professores — o chá não precisa substituir. Ele pode ampliar.",
    options: [
      { key: "sim_profissao", title: "Sim — já tenho uma profissão", desc: "Saúde, gastronomia, educação, bem-estar ou outra área" },
      { key: "transicao", title: "Estou em transição de carreira", desc: "Quero que o chá seja minha nova direção profissional" },
      { key: "comeco", title: "Estou começando do zero", desc: "Sem área definida, o chá é minha primeira escolha profissional" },
    ],
  },
  estud_produto: {
    eyebrow: "Sua ideia de produto",
    question: 'Você sabe <em>o que diferencia</em> uma marca de chá de um simples blend?',
    subtitle: "Não é uma pegadinha — é uma das chaves do negócio.",
    insight: "Blend é formulação. Marca é posicionamento, identidade, proposta de valor. São competências diferentes — e ambas têm método.",
    options: [
      { key: "nao_sei", title: "Ainda não tenho clareza sobre isso", desc: "Preciso aprender desde a base do produto" },
      { key: "sei_blend", title: "Sei criar blends, mas não sei construir a marca", desc: "Tenho a parte técnica, falta a estratégica" },
      { key: "sei_tudo", title: "Entendo os dois — preciso de execução", desc: "Tenho visão, falta o caminho para virar realidade" },
    ],
  },
  estud_negocio: {
    eyebrow: "Sua ideia de negócio",
    question: 'Qual dessas frases <em>mais se parece</em> com onde você está?',
    subtitle: "Escolha a que chega mais perto do que você sente hoje.",
    insight: "A maioria das pessoas que quer empreender com chá começa com uma ideia — mas sem saber qual modelo de negócio faz sentido para ela.",
    options: [
      { key: "confusa", title: '"Tenho uma ideia, mas não sei se faz sentido"', desc: "Ainda não testei, não sei por onde começar" },
      { key: "perdida", title: '"Já tentei algo, mas não saiu do lugar"', desc: "Gastei energia, mas não tive resultado" },
      { key: "direcao", title: '"Sei o que quero, preciso de direção e estrutura"', desc: "Tenho clareza do objetivo, mas falta o caminho" },
    ],
  },

  // ── INICIANTE ──
  inic_profissao: {
    eyebrow: "Seu ponto de partida",
    question: 'Você <em>já trabalha</em> em alguma área que se conecta com bem-estar, saúde ou experiências?',
    subtitle: "Esse contexto muda muito o caminho recomendado.",
    insight: "O chá tem uma característica rara: ele amplifica profissões. Ele não precisa ser uma ruptura — pode ser uma expansão.",
    options: [
      { key: "sim_area", title: "Sim — trabalho em saúde, bem-estar ou afins", desc: "Nutrição, terapias, gastronomia, educação..." },
      { key: "outra_area", title: "Trabalho em outra área e quero migrar", desc: "CLT ou outra profissão — quero uma transição real" },
      { key: "sem_area", title: "Ainda estou definindo minha carreira", desc: "O chá pode ser minha primeira direção profissional" },
    ],
  },
  inic_produto: {
    eyebrow: "Sua visão de produto",
    question: 'Como está sua ideia de <em>marca ou produto</em> hoje?',
    subtitle: "Sem julgamento — cada estágio tem o próximo passo certo.",
    insight: "Criar uma marca de chá não começa pela embalagem. Começa por entender o mercado, a estrutura necessária e o seu posicionamento diferenciado.",
    options: [
      { key: "nenhuma", title: "Ainda não tenho ideia formada", desc: "Sei que quero criar algo, mas não sei o quê" },
      { key: "embriao", title: "Tenho uma ideia embrionária", desc: "Já pensei nisso, acredito que é só fazer acontecer" },
      { key: "clara", title: "Tenho o produto na cabeça de forma relativamente clara", desc: "Já estou organizando o negócio, marketing, vendas" },
    ],
  },
  inic_negocio: {
    eyebrow: "Sua visão de negócio",
    question: 'Quando você imagina esse negócio de chá, o que <em>vem primeiro</em>?',
    subtitle: "A resposta revela muito sobre o caminho certo para você.",
    insight: "O mercado de chá no Brasil está em ascensão e ainda está sendo construído. Quem entra agora, com estratégia, tem uma janela única.",
    options: [
      { key: "espaco", title: "Um espaço físico — casa de chá, café, ateliê", desc: "Quero um lugar com identidade e atmosfera" },
      { key: "digital", title: "Um negócio digital de produtos e/ou serviço", desc: "E-commerce, clube, utensílios" },
      { key: "servico", title: "Experiências sensoriais e serviços variados", desc: "Eventos, degustações, consultorias, treinamentos" },
    ],
  },
};

// --- Constantes de conteúdo (reutilizadas) ---

const ATUACAO_FOR_WHOM = [
  "Deseja trabalhar com chá de forma profissional, séria e bem direcionada",
  "Quer transformar o chá em uma forma de atuação e monetização",
  "Busca integrar o chá à sua profissão atual, ao seu negócio ou à sua expressão autoral",
  "Está aberto a novos caminhos como experiências, oficinas, workshops, atendimento, curadoria, hospitalidade, representação de marcas, consultorias",
  "Deseja construir uma trajetória com visão empreendedora, mesmo começando de forma gradual",
  "Entende que atuar com chá exige formação robusta, repertório e direcionamento aplicado",
];

const ATUACAO_INCLUDES = [
  "Formação de Sommelier de Chá & Tea Barista",
  "Tea Box",
  "Onboarding estratégico",
  "Smart Journey | Mapa de atuação Tea Mind",
  "2 sessões estratégicas ao longo da jornada",
  "Acesso estendido ao conteúdo — 24 meses",
  "Certificação após aprovação nas provas intermediárias e finais",
];

const ATUACAO_HOW =
  "O programa parte de uma base técnica e profissional consistente, mas a forma como essa jornada se organiza ganha direção a partir da realidade de cada aluno. No onboarding, mapeamos contexto, objetivos, repertório e possibilidades. O Smart Journey organiza esse olhar em um mapa personalizado, e as sessões estratégicas ajudam você a transformar a formação em um caminho aplicável ao tipo de atuação que você deseja construir.";

const LAB_FOR_WHOM = [
  "Deseja criar uma linha de chás com assinatura própria, visão de mercado e valor percebido",
  "Quer desenvolver blends com padrão internacional de marcas conceituadas (Dammann Frères, Palais des Thés), critério técnico e diferenciação real",
  "Busca transformar uma ideia em produto vendável, e não apenas em uma mistura artesanal sem direção",
  "Gosta de unir criatividade, técnica e estratégia na criação de produtos",
  "Entende que desenvolver uma linha de chá exige conhecimento sério sobre formulação, mercado, critérios regulatórios e estrutura de negócio",
];

const LAB_INCLUDES = [
  "Formação em Tea Blender",
  "Tea Box",
  "Onboarding estratégico",
  "Smart Journey | Mapa de marca e produto",
  "2 sessões estratégicas ao longo da jornada",
  "Acesso estendido ao conteúdo",
  "Certificação após aprovação do seu blend profissional",
];

const LAB_HOW =
  "O programa parte de uma base sólida de formação em tea blending com técnicas avançadas de grandes marcas, e a jornada ganha direção a partir da realidade de cada aluno. No onboarding, mapeamos objetivos, momento, contexto, capacidade de investimento e o tipo de produto ou marca que a pessoa deseja construir. O Smart Journey organiza esse olhar em um mapa personalizado, e as sessões estratégicas ajudam a transformar a formação em um caminho aplicável à criação da linha, ao posicionamento da marca e à entrada no mercado.";

const FULL_FOR_WHOM = [
  "Deseja acessar a jornada mais completa da Tea Mind, com profundidade técnica e visão estratégica",
  "Valoriza estudo sério, repertório amplo e formação consistente no mercado do chá",
  "Quer reunir, em um mesmo programa, diferentes frentes de formação, especialização e direcionamento aplicado",
  "Busca construir uma trajetória profissional ou um negócio com mais estrutura, clareza e maturidade",
  "Entende que resultados mais consistentes exigem aprofundamento, tempo de construção e apoio estratégico em momentos-chave",
  "Deseja ter acesso ao núcleo mais robusto do capital intelectual da Tea Mind",
];

const FULL_INCLUDES = [
  "Tea Mind Atuação com Chá",
  "Tea Mind Laboratório de Marcas de Chá",
  "Especialização em Eventos e Experiências com Chá",
  "Especialização em MasterChef de Harmonização",
  "2 Tea Boxes — uma de cada formação principal",
  "Onboarding estratégico",
  "Smart Journey | Mapa estratégico Tea Mind",
  "6 Encontros de Arquitetura Estratégica",
  "36 meses de acesso ao conteúdo",
  "24 meses para utilizar os Encontros de Arquitetura Estratégica",
];

const FULL_HOW =
  "O Full Experience parte de uma jornada robusta de formação e especializações, mas ganha direção a partir da realidade de cada aluno. No onboarding, mapeamos contexto, objetivos, ambição e possibilidades. O Smart Journey organiza esse olhar em um mapa estratégico personalizado, e os Encontros de Arquitetura Estratégica ajudam a transformar estudo em construção real, apoiando decisões importantes ao longo de até 24 meses, conforme a evolução de cada pessoa.";

const SPRINT_FOR_WHOM = [
  "Já começou a investir em produto, embalagem, marketing, operação ou imagem, mas ainda não estruturou o negócio com base estratégica",
  "Sente que está fazendo muitas coisas ao mesmo tempo, sem clareza do que realmente precisa priorizar",
  "Entrou em execução antes de compreender mercado, produto, posicionamento e lógica de negócio",
  "Deseja revisar decisões antes de continuar investindo tempo, energia e dinheiro",
  "Precisa de uma leitura estratégica do que já construiu e do que precisa corrigir",
  "Quer sair do improviso e reorganizar o negócio com mais segurança",
];

const SPRINT_INCLUDES = [
  "Formulário de análise do negócio",
  "Documento devolutivo com diagnóstico",
  "3 sessões estratégicas",
  "30 dias de suporte via WhatsApp",
  "30 dias de acesso à IA de Negócios",
  "Um curso de chá para consolidar a base de conhecimento do setor",
  "Material digital de apoio à estruturação de negócios de chá",
];

const SPRINT_HOW =
  "O Sprint começa com uma análise do negócio para entender o que já foi feito, o que foi investido, quais decisões precisam ser revistas e onde estão os principais gargalos. A partir disso, o aluno recebe um diagnóstico devolutivo e percorre três sessões estratégicas voltadas a reorganizar prioridades, corrigir a base do negócio e orientar próximos passos mais seguros e coerentes com a realidade atual.";

const NEUROGASTRO_FOR_WHOM = [
  "Sommeliers de Chá, Tea Blenders e Tea Baristas",
  "Empreendedores e marcas do universo do chá",
  "Profissionais de eventos, consultorias e experiências",
  "Profissionais da gastronomia e do bem-estar integrativo",
  "Estudiosos e apaixonados pelo universo do chá",
];

const NEUROGASTRO_INCLUDES = [
  "8 aulas gravadas no Método SENSO, criado por Raquel Magalhães",
  "Aula 0 de nivelamento em chás para quem ainda não é profissional do chá",
  "Encontros ao vivo de perguntas e respostas",
  "30 dias de acesso à IA proprietária da Especialização (bônus 2ª turma)",
  "Acesso às gravações por 12 meses",
  "Material de apoio em PDF e exercícios",
  "30 horas de conteúdo entre aulas, nivelamento e materiais complementares",
  "Certificado digital como Especialista em Neurogastronomia de Chás e Ervas",
];

const HARM_FOR_WHOM = [
  "Deseja se especializar em harmonização entre chás, alimentos e bebidas",
  "Atua ou pretende atuar em hospitalidade, restaurantes, hotéis, consultorias, eventos ou experiências gastronômicas",
  "Quer ampliar repertório técnico e criar combinações com critério profissional",
  "Busca diferenciar sua atuação com uma camada sensorial mais sofisticada",
  "Deseja aplicar o chá em experiências com queijos, chocolates, vinhos, jantares e menus harmonizados",
];

const HARM_INCLUDES = [
  "Aulas aplicadas à harmonização entre chás e alimentos",
  "Técnica HARCOR de harmonização desenvolvida pela professora Carol Tavares",
  "Critérios técnicos, sensoriais, culturais e gastronômicos",
  "Estudos de caso e exercícios práticos",
  "Aula prática de jantar harmonizado com chás",
  "Aula prática de harmonização com queijos",
  "Aula prática de harmonização com chocolates",
  "Aula prática de harmonização com vinhos",
  "Certificação de especialização",
];

const EVENTOS_FOR_WHOM = [
  "Deseja atuar com eventos, experiências e degustações de chá",
  "Quer agregar uma frente de receita à sua atuação como Sommelier ou Tea Blender",
  "Busca estruturar experiências com identidade, técnica e padrão profissional",
  "Atua com hospitalidade, gastronomia ou produção de eventos e quer integrar o chá",
];

const EVENTOS_INCLUDES = [
  "Aulas aplicadas à criação e produção de eventos com chá",
  "Repertório de formatos: experiências, workshops, brunches, eventos corporativos",
  "Material de apoio com estrutura operacional e comercial",
  "Certificação de especialização",
];

// --- Programs ---

export const programs: Record<string, ProgramData> = {
  // ── Especializações (R$ 1.530 - R$ 1.997) ──
  esp_eventos: {
    badge: "Especialização",
    title: "Transforme conhecimento em experiências\nque as pessoas pagam para viver.",
    desc: "Especialização para profissionais que desejam estruturar experiências e eventos com chá com padrão profissional, identidade própria e visão de mercado.",
    program: "Especialização em Eventos com Chá",
    subtitle: "Especialização",
    tagline: "Formato premium para profissionais que querem agregar receita",
    longDescription: [
      "Eventos com chá são uma das frentes mais promissoras do mercado: experiências sensoriais, harmonizações, workshops, eventos corporativos, brunches, jantares temáticos.",
      "Esta especialização ensina a criar, estruturar e conduzir essas experiências com padrão profissional, repertório técnico e visão de negócio.",
    ],
    forWhom: EVENTOS_FOR_WHOM,
    includes: EVENTOS_INCLUDES,
    howItWorks:
      "Especialização prática e aplicada, voltada a quem deseja transformar o chá em experiências comercializáveis, com padrão profissional e repertório próprio.",
     price: "R$ 1.520",
     installments: "12x R$ 161,87 ou à vista com desconto",
     link: "https://pay.hotmart.com/L104513681S?off=7fonwm91",
     cta: "Quero criar experiências",
     secondary: [
       { name: "Especialização em Harmonização com Chás", price: "R$ 1.620", slug: "especializacao-harmonizacao" },
      { name: "Especialização em Neurogastronomia", price: "R$ 1.997", slug: "especializacao-neurogastronomia" },
      { name: "Iced Tea Academy", price: "R$ 287", slug: "iced-tea-academy" },
    ],
    note: "Disponível para profissionais certificados.",
    slug: "especializacao-eventos",
  },
  esp_harm: {
    badge: "Especialização",
    title: "Harmonização com Chás —\na arte e a ciência por trás.",
    desc: "Especialização para profissionais que desejam dominar harmonização entre chás e alimentos, com a técnica HARCOR desenvolvida pela professora Carol Tavares.",
    program: "Especialização em Harmonização com Chás",
    subtitle: "Especialização",
    tagline: "Repertório técnico para experiências sensoriais sofisticadas",
    longDescription: [
      "A harmonização com chás é uma das competências mais relevantes para quem atua com hospitalidade, gastronomia, eventos, consultorias, experiências premium e curadoria sensorial.",
      "Aprofunda critérios técnicos, culturais e sensoriais para criar combinações com lógica, beleza e diferenciação real — incluindo a técnica HARCOR, que amplia o olhar tradicional da harmonização.",
    ],
    forWhom: HARM_FOR_WHOM,
    includes: HARM_INCLUDES,
    howItWorks:
      "Programa sensorial com método: você sai com mais segurança, repertório técnico e capacidade de criar harmonizações coerentes, memoráveis e estrategicamente pensadas.",
     price: "R$ 1.620",
     installments: "12x R$ 172,51 ou à vista com desconto",
     link: "https://pay.hotmart.com/W104514736G",
     cta: "Quero me especializar",
     secondary: [
       { name: "Especialização em Eventos com Chá", price: "R$ 1.520", slug: "especializacao-eventos" },
      { name: "Especialização em Neurogastronomia", price: "R$ 1.997", slug: "especializacao-neurogastronomia" },
      { name: "Iced Tea Academy", price: "R$ 287", slug: "iced-tea-academy" },
    ],
    note: "Disponível para profissionais certificados.",
    slug: "especializacao-harmonizacao",
  },
  esp_neuro: {
    badge: "Especialização",
    title: "O próximo nível da sua\nformação técnica.",
    desc: "1ª Especialização em Neurogastronomia de Chás e Ervas da América Latina, criada para profissionais que desejam unir ciência, sensorialidade e aplicação prática real.",
    program: "Especialização em Neurogastronomia de Chás e Ervas",
    subtitle: "Especialização",
    tagline: "Para profissionais que querem dominar a ciência do chá",
    longDescription: [
      "Compreenda como sabor, aroma, contexto, percepção e emoção se articulam na experiência com chás e ervas, e transforme esse conhecimento em repertório prático para sua atuação profissional.",
      "Abordagem integrada que une áreas que normalmente não se conversam no mercado do chá: Neurociência, Fitoquímica, Sensorialidade, Emoção e Design de Experiência.",
      "Conduzida por Raquel Magalhães (criadora do Método SENSO, professora convidada do Le Cordon Bleu Rio de Janeiro), Carol Tavares e Carla Vicente.",
    ],
    forWhom: NEUROGASTRO_FOR_WHOM,
    includes: NEUROGASTRO_INCLUDES,
    howItWorks:
      "Estrutura: Aula 1 — Fundamentos da Análise Sensorial · Aula 2 — Fundamentos da Neurogastronomia · Aula 3 — Os 5 Sentidos · Aula 4 — Comportamento Alimentar · Aula 5 — Fitoquímica Sensorial · Aula 6 — Camellia sinensis · Aula 7 — Harmonização · Aula 8 — Design Sensorial e Posicionamento Profissional.",
     price: "R$ 1.997",
     installments: "12x R$ 212,66 ou à vista com desconto",
     link: "https://pay.hotmart.com/Q104515097L?off=ibi91ill",
     cta: "Quero me especializar",
     secondary: [
       { name: "Especialização em Eventos com Chá", price: "R$ 1.520", slug: "especializacao-eventos" },
       { name: "Especialização em Harmonização com Chás", price: "R$ 1.620", slug: "especializacao-harmonizacao" },
      { name: "Iced Tea Academy", price: "R$ 287", slug: "iced-tea-academy" },
    ],
    note: "Exclusivo para profissionais certificados do universo do chá.",
    slug: "especializacao-neurogastronomia",
  },

  // ── IAs (Combo / individuais) ──
  ias_combo: {
    badge: "Ferramentas de IA",
    title: "Inteligência aplicada\nao seu trabalho com chá.",
    desc: "Combo das três IAs proprietárias da Tea Mind: Sensory AI, Blend AI e Business AI. Análise sensorial, formulação e estratégia em uma só assinatura.",
    program: "Combo Tea Mind IAs — Plano Anual",
    subtitle: "Sensory + Blend + Business AI",
    tagline: "Acesso completo às três IAs com desconto",
    longDescription: [
      "As IAs da Tea Mind foram desenvolvidas exclusivamente para o mercado de chá, com bases proprietárias de aromas, sabores, fitoquímica e estratégia comercial.",
      "Você pode contratar mensalmente cada IA por R$ 70–75/mês ou economizar com o plano anual do combo completo.",
    ],
    includes: ["Sensory AI — análise sensorial assistida", "Blend AI — formulação inteligente", "Business AI — estratégia e precificação"],
    price: "R$ 1.100/ano",
    installments: "12x R$ 117,14/ano ou R$ 1.100,00/ano à vista",
    link: "https://pay.hotmart.com/H104735466M",
    cta: "Quero o combo anual",
    secondary: [
      { name: "Sensory AI individual", price: "R$ 70/mês", slug: "ia-sensory" },
      { name: "Blend AI individual", price: "R$ 70/mês", slug: "ia-blender" },
      { name: "Business AI individual", price: "R$ 75/mês", slug: "ia-business" },
    ],
    note: "Acesso exclusivo para sommeliers, tea blenders e profissionais do chá.",
    slug: "ias",
  },

  // ── Programas Profissionalizantes ──
  atuacao: {
    badge: "Programa Profissionalizante",
    title: "Atue com chá com\nprofundidade e direção real.",
    desc: "Nosso programa de formação profissional e acompanhamento estratégico para quem deseja atuar com chá com mais clareza, direção e visão de mercado.",
    program: "Tea Mind Atuação com Chá",
    subtitle: "Sommelier de Chá",
    tagline: "Sommelier de Chá & Tea Barista + Onboarding + Smart Journey",
    longDescription: [
      "Você ingressa na formação de Sommelier de Chá & Tea Barista empreendedor e desenvolve sua trajetória ao longo de uma jornada acompanhada por onboarding estratégico, Smart Journey e sessões estratégicas aplicadas à sua realidade.",
      "Uma formação profissional robusta, desenvolvida para quem deseja atuar com chá com profundidade, seriedade e visão de mercado — e não apenas ter um contato introdutório com o tema.",
    ],
    forWhom: ATUACAO_FOR_WHOM,
    includes: ATUACAO_INCLUDES,
    howItWorks: ATUACAO_HOW,
    price: "R$ 4.400",
    installments: "12x R$ 468,56 ou à vista com desconto",
    link: "https://pay.hotmart.com/N105799398X",
    cta: "Quero me tornar profissional",
    secondary: [
      { name: "Tea Mind Laboratório de Marcas de Chá", price: "R$ 4.400", slug: "laboratorio-de-marcas" },
      { name: "Tea Mind Full Experience", price: "R$ 9.080", slug: "full-experience" },
      { name: "Iced Tea Academy", price: "R$ 287", slug: "iced-tea-academy" },
    ],
    note: "Se você já fez algum curso de chá, a mentoria vai integrar o que você sabe ao que precisa construir.",
    slug: "atuacao-com-cha",
  },
  laboratorio: {
    badge: "Programa Profissionalizante",
    title: "Da formação à marca.\nO próximo capítulo.",
    desc: "Nosso programa de formação profissional e acompanhamento estratégico para quem deseja criar uma linha de chás com assinatura própria, padrão premium e posicionamento de mercado.",
    program: "Tea Mind Laboratório de Marcas de Chá",
    subtitle: "Tea Blender",
    tagline: "Tea Blender + Onboarding + Smart Journey + Sessões estratégicas",
    longDescription: [
      "Você ingressa na formação em Tea Blender empreendedor e percorre uma jornada acompanhada por onboarding estratégico, Smart Journey e sessões estratégicas aplicadas à sua realidade.",
      "Estrutura desenvolvida para transformar ideias em produtos com identidade, viabilidade comercial e potencial real de venda.",
    ],
    forWhom: LAB_FOR_WHOM,
    includes: LAB_INCLUDES,
    howItWorks: LAB_HOW,
    price: "R$ 4.400",
    installments: "12x R$ 468,56 ou à vista com desconto",
    link: "https://pay.hotmart.com/N105798350Q",
    cta: "Quero criar minha marca",
    secondary: [
      { name: "Tea Mind Atuação com Chá", price: "R$ 4.400", slug: "atuacao-com-cha" },
      { name: "Tea Mind Full Experience", price: "R$ 9.080", slug: "full-experience" },
      { name: "Iced Tea Academy", price: "R$ 287", slug: "iced-tea-academy" },
    ],
    note: "Você sai com marca estruturada, não apenas com conhecimento técnico.",
    slug: "laboratorio-de-marcas",
  },

  // ── Programas de Aceleração ──
  sprint: {
    badge: "Programa de Aceleração",
    title: "Seu negócio precisa de estratégia,\nnão de mais esforço.",
    desc: "Nosso programa de diagnóstico estratégico e redirecionamento para quem já começou a investir no seu negócio de chá, mas ainda não tem clareza nem segurança sobre o que está construindo.",
    program: "Tea Mind Sprint Smart Tea Business",
    tagline: "Diagnóstico estratégico + 3 sessões + 30 dias de suporte",
    longDescription: [
      "Um dos erros mais comuns de quem começa no mercado do chá é tentar vender antes de entender a fatia do mercado que deseja ocupar.",
      "Produto, embalagem e divulgação podem até dar a sensação de avanço, mas negócios consistentes nascem de outra lógica: mercado, estratégia, produto, posicionamento e só então venda.",
      "O Sprint foi desenhado exatamente para corrigir essa inversão: trazer clareza, reorganizar prioridades e estruturar decisões com mais inteligência, antes que mais tempo, energia e dinheiro sejam investidos no lugar errado.",
    ],
    forWhom: SPRINT_FOR_WHOM,
    includes: SPRINT_INCLUDES,
    howItWorks: SPRINT_HOW,
    price: "R$ 2.490",
    installments: "12x R$ 265,16 ou à vista com desconto",
    link: "https://pay.hotmart.com/T104679445G",
    cta: "Quero o Sprint Smart",
    secondary: [
      { name: "Tea Mind Arquitetura Comercial", price: "Consulte", slug: "arquitetura-comercial" },
      { name: "Tea Mind | Business AI", price: "R$ 75/mês", slug: "ia-business" },
      { name: "Iced Tea Academy", price: "R$ 287", slug: "iced-tea-academy" },
    ],
    note: "Para quem já tem um negócio de chá rodando — mesmo que travado.",
    slug: "sprint-smart",
  },
  arquitetura: {
    badge: "Programa de Aceleração",
    title: "Você está pronta para construir\nalgo que dure décadas.",
    desc: "Programa de aceleração comercial para negócios de chá em estágio de estruturação e crescimento.",
    program: "Tea Mind Arquitetura Comercial",
    tagline: "Aceleração comercial — modelo, escalabilidade e posicionamento premium",
    longDescription: [
      "A Arquitetura Comercial é desenhada para quem já validou o negócio e agora precisa estruturar modelo, escalabilidade, posicionamento premium e construção de algo que vai muito além do que existe hoje.",
      "Em breve abriremos as inscrições. Para ser avisada em primeira mão e entender se este programa é para o seu momento, fale com a nossa equipe.",
    ],
    includes: ["Modelo de negócio", "Escalabilidade", "Posicionamento premium", "Mentoria estratégica"],
    price: "Consulte",
    cta: "Quero ser avisada",
    secondary: [
      { name: "Tea Mind Sprint Smart", price: "R$ 2.490", slug: "sprint-smart" },
      { name: "Tea Mind Full Experience", price: "R$ 9.080", slug: "full-experience" },
    ],
    note: "Programa em pré-lançamento. Inscrições por convite e diagnóstico prévio.",
    slug: "arquitetura-comercial",
  },
  full: {
    badge: "Programa Premium",
    title: "A jornada mais completa\ndo Tea Mind.",
    desc: "Programa premium de formação aprofundada e direção estratégica — reúne todas as formações, especializações e Encontros de Arquitetura Estratégica.",
    program: "Tea Mind Full Experience",
    tagline: "Atuação + Laboratório + Especializações + 6 Encontros estratégicos",
    longDescription: [
      "No Tea Mind Full Experience, o aluno percorre a jornada mais completa do hub, reunindo formações, especializações e Encontros de Arquitetura Estratégica para transformar conhecimento em construção real.",
      "Profundidade técnica, visão de mercado e direção aplicada ao que deseja desenvolver — em um nível mais amplo, consistente e integrado dentro do universo do chá.",
    ],
    forWhom: FULL_FOR_WHOM,
    includes: FULL_INCLUDES,
    howItWorks: FULL_HOW,
    price: "R$ 9.080",
    installments: "12x R$ 966,93 ou à vista com desconto",
    link: "https://pay.hotmart.com/N105798350Q",
    cta: "Quero o Full Experience",
    secondary: [
      { name: "Tea Mind Atuação com Chá", price: "R$ 4.400", slug: "atuacao-com-cha" },
      { name: "Tea Mind Laboratório de Marcas de Chá", price: "R$ 4.400", slug: "laboratorio-de-marcas" },
      { name: "Iced Tea Academy", price: "R$ 287", slug: "iced-tea-academy" },
    ],
    note: "Para quem busca o caminho mais completo, com 36 meses de acesso e 6 encontros de arquitetura estratégica.",
    slug: "full-experience",
  },

  // ── Resultados específicos para estud_negocio / inic_negocio ──
  estud_negocio_confusa: {
    badge: "Programa de Aceleração",
    title: "Você precisa de clareza\nantes de qualquer coisa.",
    desc: "Programa de diagnóstico estratégico para quem está começando e precisa entender o que faz sentido construir antes de continuar investindo.",
    program: "Tea Mind Sprint Smart",
    tagline: "Diagnóstico estratégico + 3 sessões + 30 dias de suporte",
    longDescription: [
      "Antes de investir em formação ou em estrutura, você precisa saber o que faz sentido pra você. O Sprint Smart te dá isso com base, direção e o começo do seu plano real.",
    ],
    forWhom: SPRINT_FOR_WHOM,
    includes: SPRINT_INCLUDES,
    howItWorks: SPRINT_HOW,
    price: "R$ 2.490",
    installments: "12x R$ 265,16 ou à vista com desconto",
    link: "https://pay.hotmart.com/T104679445G",
    cta: "Quero clareza agora",
    secondary: [
      { name: "Iced Tea Academy", price: "R$ 287", slug: "iced-tea-academy" },
      { name: "A Xícara de Chá Perfeita", price: "R$ 197", slug: "xicara-perfeita" },
      { name: "Livro Como Criar Sua Empresa de Chá", price: "R$ 44", slug: "livro" },
    ],
    note: "Você não está atrasada. Está exatamente no momento certo para esse programa.",
    slug: "sprint-smart",
  },

  default: {
    badge: "Diagnóstico",
    title: "Seu próximo passo no universo do chá.",
    desc: "Com base nas suas respostas, identificamos o programa mais adequado para o seu momento.",
    program: "Tea Mind Atuação com Chá",
    subtitle: "Sommelier de Chá",
    tagline: "Sommelier de Chá + Onboarding + Smart Journey",
    includes: ["Curso completo", "Onboarding", "Smart Journey", "Sessões estratégicas"],
    price: "R$ 4.500",
    cta: "Quero conhecer o programa",
    secondary: [],
    note: "",
    slug: "atuacao-com-cha",
  },

  // ── Produtos de entrada (referenciados nas sugestões) ──
  livro: {
    badge: "Produto de entrada",
    title: "Como Criar Sua Empresa de Chá.",
    desc: "O chá é mais do que uma bebida. Ele é história, cultura e tradição. Para quem sabe olhar além da xícara, o chá é também uma oportunidade — um mercado vibrante, cheio de possibilidades para empreender, inovar e prosperar.",
    program: "Livro: Como Criar Sua Empresa de Chá",
    tagline: "Leitura essencial para quem quer empreender no universo do chá",
    longDescription: [
      "Este livro foi criado para ajudar você a transformar sua paixão pelo chá em um negócio de sucesso. Aqui, você encontrará o conhecimento e as ferramentas para começar sua empresa com segurança, estratégia e muita inspiração.",
      "Seja você uma pessoa que busca uma nova profissão, uma segunda fonte de renda ou para quem busca um trabalho com mais propósito.",
    ],
    includes: ["Versão digital", "Acesso imediato"],
    price: "R$ 44",
    installments: "6x R$ 8,39 ou à vista com desconto",
    link: "https://pay.hotmart.com/N104679310G?off=yd9feup8",
    cta: "Quero o livro",
    secondary: [
      { name: "A Xícara de Chá Perfeita", price: "R$ 197", slug: "xicara-perfeita" },
    ],
    note: "Primeiro passo recomendado para iniciantes.",
    slug: "livro",
  },
  xicara_perfeita: {
    badge: "Curso introdutório",
    title: "A Xícara de Chá Perfeita.",
    desc: "Torne-se um Degustador de Chás, descobrindo como preparar e servir chá com base técnica, precisão e consciência sensorial.",
    program: "A Xícara de Chá Perfeita",
    tagline: "A base sensorial e técnica para começar com o pé direito",
    longDescription: [
      "Este treinamento desenvolve fundamentos essenciais sobre seleção de folhas, parâmetros de preparo e construção de experiência. Você aprende a estruturar a extração correta de diferentes categorias de chá, entender variáveis como temperatura, tempo e proporção, além de aplicar critérios objetivos de qualidade na xícara.",
      "Ao longo do treinamento, você irá compreender os principais tipos de chá e seus processos produtivos; aplicar parâmetros técnicos de infusão para cada categoria; identificar variações sensoriais a partir de ajustes de preparo; estruturar degustações com método; corrigir erros comuns de extração; e organizar preparo com consistência.",
      "Você terá acesso a aulas organizadas por módulos, material de apoio complementar e orientação prática para desenvolver autonomia no preparo. O conteúdo foi estruturado para que iniciantes construam base sólida. Ao final, você terá domínio dos critérios que diferenciam um preparo casual de uma xícara tecnicamente equilibrada.",
      "Este treinamento é indicado para quem deseja aprofundar o conhecimento sobre chá ou elevar o padrão do preparo pessoal com método e consistência.",
    ],
    includes: [
      "Aulas organizadas por módulos",
      "Material de apoio complementar",
      "Orientação prática para autonomia no preparo",
    ],
    price: "R$ 197",
    installments: "12x R$ 20,98 ou à vista com desconto",
    link: "https://pay.hotmart.com/I104532004B?off=8h3bcu33",
    cta: "Quero começar",
    secondary: [
      { name: "Livro Como Criar Sua Empresa de Chá", price: "R$ 44", slug: "livro" },
    ],
    note: "Ideal antes de qualquer formação avançada.",
    slug: "xicara-perfeita",
  },
  ia_sensory: {
    badge: "Ferramenta de IA",
    title: "Sensory AI — análise sensorial assistida.",
    desc: "Análise sensorial com IA — descreva aromas, sabores e perfis com precisão profissional.",
    program: "Tea Mind | Sensory AI",
    tagline: "Sua copiloto sensorial para descrever chás com precisão",
    longDescription: [
      "Construída sobre uma base proprietária de aromas, sabores e descritores sensoriais do mundo do chá.",
      "Acelera laudos, fichas técnicas e descrições comerciais com consistência profissional.",
      "Opção mensal disponível por R$ 70,00 em https://pay.hotmart.com/R104714810A?off=tccxvcz3",
    ],
    includes: ["Acesso individual", "Atualizações contínuas", "Suporte"],
    price: "R$ 600/ano",
    installments: "12x R$ 63,89/ano ou R$ 600,00/ano à vista",
    link: "https://pay.hotmart.com/R104714810A?off=91wp1pwp",
    cta: "Quero a Sensory AI",
    secondary: [
      { name: "Combo Tea Mind IAs — Plano Anual", price: "R$ 1.100/ano", slug: "ias" },
      { name: "Blend AI individual", price: "R$ 70/mês", slug: "ia-blender" },
      { name: "Business AI individual", price: "R$ 75/mês", slug: "ia-business" },
    ],
    note: "Acesso exclusivo para profissionais do chá.",
    slug: "ia-sensory",
  },
  ia_blender: {
    badge: "Ferramenta de IA",
    title: "Blend AI — formulação inteligente.",
    desc: "Formulação inteligente de blends com sugestões baseadas em perfis sensoriais.",
    program: "Tea Mind | Blend AI",
    tagline: "Co-criação de blends com lógica sensorial e técnica",
    longDescription: [
      "Sugere combinações de chás e ervas com base em objetivos sensoriais, comerciais e funcionais.",
      "Ideal para tea blenders que precisam acelerar protótipos sem perder critério técnico.",
      "Opção mensal disponível por R$ 70,00 em https://pay.hotmart.com/Q104723929R?off=x5mb43ov",
    ],
    includes: ["Acesso individual", "Biblioteca de ingredientes", "Suporte"],
    price: "R$ 600/ano",
    installments: "12x R$ 63,89/ano ou R$ 600,00/ano à vista",
    link: "https://pay.hotmart.com/Q104723929R?off=57g1hghd",
    cta: "Quero a Blend AI",
    secondary: [
      { name: "Combo Tea Mind IAs — Plano Anual", price: "R$ 1.100/ano", slug: "ias" },
      { name: "Sensory AI individual", price: "R$ 70/mês", slug: "ia-sensory" },
      { name: "Business AI individual", price: "R$ 75/mês", slug: "ia-business" },
    ],
    note: "Recomendada para tea blenders e marcas em desenvolvimento.",
    slug: "ia-blender",
  },
  iced_tea: {
    badge: "Curso de Especialização",
    title: "Iced Tea Academy —\ninteligência e arquitetura de chás gelados.",
    desc: "Imersão prática e estratégica dedicada ao universo dos chás gelados — da criação de sabores e apresentações diferenciadas à construção de produtos alinhados ao consumidor moderno.",
    program: "Iced Tea Academy",
    subtitle: "Inteligência e Arquitetura de Chás Gelados",
    tagline: "Pense o chá como produto e o produto como negócio",
    longDescription: [
      "O Iced Tea Academy é uma imersão prática e estratégica dedicada ao universo dos chás gelados — desde a criação de sabores e apresentações diferenciadas até a construção de produtos alinhados às expectativas do consumidor moderno.",
      "Engenharia de Cardápios: desenvolvimento de receitas que conversam com tendências de consumo e posicionamento de marca. Técnicas de Preparação e Consistência: métodos avançados para dominar desde infusões frias até combinações inovadoras que se destacam em cardápios e coquetelaria.",
      "Estratégias Comerciais Aplicadas: como transformar o iced tea em um ativo de negócio — escalável, memorável e lucrativo. Construção de Propostas Irresistíveis: do cardápio à embalagem, do naming à narrativa que vende no ponto de venda.",
      "Este curso não é sobre 'fazer chá gelado'. É sobre pensar o chá como produto e o produto como negócio — uma abordagem que já diferencia marcas emergentes no mercado global.",
    ],
    forWhom: [
      "Quer alavancar um negócio já existente com uma frente de chá gelado",
      "Deseja criar uma marca diferenciada no ecossistema de bebidas inovadoras",
      "Busca repertório técnico e comercial para iced teas em cardápios e coquetelaria",
      "Quer estruturar produtos escaláveis, memoráveis e lucrativos",
    ],
    includes: [
      "Materiais em PDF e receitas estruturadas",
      "Suporte e acesso ao conteúdo por 12 meses",
      "Repertório profissional de receitas de iced teas e drinks",
      "Ferramentas de apresentação para cardápios premium",
      "Bases para estruturação de produtos em sua própria marca",
      "Certificado de conclusão emitido pelo Tea Mind Business Hub",
    ],
    howItWorks:
      "Formação aplicada que combina engenharia de cardápios, técnicas de preparação, estratégia comercial e construção de propostas — para você liderar no ecossistema de chá gelado e bebidas inovadoras.",
    price: "R$ 287",
    installments: "12x R$ 30,56 ou à vista com desconto",
    link: "https://pay.hotmart.com/T104512387W",
    cta: "Quero o Iced Tea Academy",
    secondary: [
      { name: "A Xícara de Chá Perfeita", price: "R$ 197", slug: "xicara-perfeita" },
      { name: "Livro Como Criar Sua Empresa de Chá", price: "R$ 44", slug: "livro" },
    ],
    note: "Vale para qualquer perfil — o filtro principal é o seu momento de investimento.",
    slug: "iced-tea-academy",
  },
  ia_business: {
    badge: "Ferramenta de IA",
    title: "Business AI — estratégia para o seu negócio de chá.",
    desc: "Estratégia, precificação e posicionamento com inteligência de mercado.",
    program: "Tea Mind | Business AI",
    tagline: "Inteligência estratégica aplicada ao mercado do chá",
    longDescription: [
      "Apoia decisões de modelo, precificação, posicionamento e comunicação com base em conhecimento de mercado.",
      "Para quem precisa começar a corrigir o rumo do negócio com inteligência aplicada.",
      "Opção mensal disponível por R$ 75,00 em https://pay.hotmart.com/A104733041Q?off=pp3v8i9h",
    ],
    includes: ["Acesso individual", "Atualizações contínuas", "Suporte"],
    price: "R$ 600/ano",
    installments: "12x R$ 63,89/ano ou R$ 600,00/ano à vista",
    link: "https://pay.hotmart.com/A104733041Q?off=4qcpbc0v",
    cta: "Quero a Business AI",
    secondary: [
      { name: "Combo Tea Mind IAs — Plano Anual", price: "R$ 1.100/ano", slug: "ias" },
      { name: "Tea Mind Sprint Smart", price: "R$ 2.490", slug: "sprint-smart" },
    ],
    note: "Para profissionais e empreendedores do chá.",
    slug: "ia-business",
  },
};

// --- Routing ---

/** Mapa S3 (prof_aprofundar) → key do programa */
const ESPECIALIZACAO_MAP: Record<string, string> = {
  esp_eventos: "esp_eventos",
  esp_harm: "esp_harm",
  esp_neuro: "esp_neuro",
};

export function getProgram(state: DiagnosticState): ProgramResult {
  const a = state.answers;
  const rel = a.s1;
  const int = a.s2;
  const con = a.s3;
  const inv = a.inv;

  // ──────────────────────────────────────
  // PROFISSIONAL e ESTUDANDO (mesma trilha — ambos passam por s2a/prof_*)
  // ──────────────────────────────────────
  if (rel === "profissional" || rel === "estudando") {
    // 1) APROFUNDAR / ESPECIALIZAR
    if (int === "prof_aprofundar") {
      if (inv === "inv_alto") return programs.full;
      const key = ESPECIALIZACAO_MAP[con];
      if (key && programs[key]) return programs[key];
      return programs.esp_neuro;
    }

    // 2) CRESCER NEGÓCIO
    if (int === "prof_crescer") {
      if (inv === "inv_alto" || con === "escala") return programs.arquitetura;
      return programs.sprint;
    }

    // 3) FAZER OUTRA FORMAÇÃO (única porta para Atuar/Marca/Full)
    if (int === "prof_formacao") {
      if (inv === "inv_alto") return programs.full;
      if (con === "form_sommelier") return programs.atuacao;
      if (con === "form_blender") return programs.laboratorio;
      return {
        dual: true,
        intro:
          "Você ainda quer comparar os dois caminhos profissionais. Ambos têm a mesma profundidade — escolha o que conversa mais com a sua visão de futuro.",
        programs: [programs.atuacao, programs.laboratorio],
      };
    }

    // 4) FERRAMENTAS DE IA
    if (int === "prof_ferramentas") {
      return programs.ias_combo;
    }
  }

  // (Bloco antigo de "estudando" com chaves estud_* removido — agora unificado acima.)

  // ──────────────────────────────────────
  // INICIANTE — produto principal definido pela INTENÇÃO/CONTEXTO,
  // secundários definidos pela faixa de INVESTIMENTO.
  // ──────────────────────────────────────
  if (rel === "iniciante") {
    return buildIniciantePrincipal(int, con, inv);
  }

  return programs.default;
}

// ── Iniciante: produto principal por intenção/contexto ──
function pickInicianteMainKey(int: string, con: string): "atuacao" | "laboratorio" {
  if (int === "inic_profissao") return "atuacao";
  if (int === "inic_produto") return "laboratorio";
  if (int === "inic_negocio") {
    if (con === "digital") return "laboratorio";
    // espaco, servico → Sommelier
    return "atuacao";
  }
  return "atuacao";
}

// ── Iniciante: secundários por faixa de investimento ──
const INICIANTE_SECONDARY_BY_INV: Record<string, SecondaryItem[]> = {
  inv_micro: [
    { name: "Livro Como Criar Sua Empresa de Chá", price: "R$ 44", slug: "livro" },
  ],
  inv_entrada: [
    { name: "Livro Como Criar Sua Empresa de Chá", price: "R$ 44", slug: "livro" },
    { name: "A Xícara de Chá Perfeita", price: "R$ 197", slug: "xicara-perfeita" },
    { name: "Iced Tea Academy", price: "R$ 287", slug: "iced-tea-academy" },
  ],
  inv_medio: [
    { name: "A Xícara de Chá Perfeita", price: "R$ 197", slug: "xicara-perfeita" },
    { name: "Iced Tea Academy", price: "R$ 287", slug: "iced-tea-academy" },
    { name: "Tea Mind Sprint Smart", price: "R$ 2.490", slug: "sprint-smart" },
  ],
  inv_programa: [
    { name: "Tea Mind Sprint Smart", price: "R$ 2.490", slug: "sprint-smart" },
    { name: "Iced Tea Academy", price: "R$ 287", slug: "iced-tea-academy" },
  ],
  inv_alto: [
    { name: "Tea Mind Full Experience", price: "R$ 9.080", slug: "full-experience" },
    { name: "Tea Mind Atuação com Chá", price: "R$ 4.400", slug: "atuacao-com-cha" },
    { name: "Tea Mind Laboratório de Marcas de Chá", price: "R$ 4.400", slug: "laboratorio-de-marcas" },
    { name: "Iced Tea Academy", price: "R$ 287", slug: "iced-tea-academy" },
  ],
};

const INV_BELOW_PROGRAM = new Set(["inv_micro", "inv_entrada", "inv_medio"]);

function buildIniciantePrincipal(int: string, con: string, inv: string): ProgramResult {
  const mainKey = pickInicianteMainKey(int, con);
  const base = programs[mainKey];
  const secondary = INICIANTE_SECONDARY_BY_INV[inv] ?? base.secondary;

  // Remove o próprio programa principal da lista de secundários (caso apareça em inv_alto)
  const filteredSecondary = secondary.filter((s) => s.slug !== base.slug);

  const note = INV_BELOW_PROGRAM.has(inv)
    ? `Este é o programa completo (${base.price}). Se ainda não é o momento de investir nele, comece pelos materiais abaixo — eles preparam o terreno para a formação.`
    : base.note;

  return {
    ...base,
    secondary: filteredSecondary,
    note,
  };
}

// --- Entry Result (low investment: inv_micro / inv_entrada) ---

export function buildEntryResult(state: DiagnosticState): EntryResult {
  const rel = state.answers.s1;
  const int = state.answers.s2;
  const inv = state.answers.inv;

  const livro: EntryProduct = {
    name: "Livro: Como Criar Sua Empresa de Chá",
    price: "R$ 44",
    installments: "6x R$ 8,39 ou à vista com desconto",
    desc: "O chá é mais do que uma bebida. Ele é história, cultura e tradição. Para quem sabe olhar além da xícara, o chá é também uma oportunidade — um mercado vibrante, cheio de possibilidades para empreender, inovar e prosperar.",
    cta: "Quero o livro",
    slug: "livro",
    link: "https://pay.hotmart.com/N104679310G?off=yd9feup8",
  };
  const xcp: EntryProduct = {
    name: "A Xícara de Chá Perfeita",
    price: "R$ 197",
    installments: "12x R$ 20,98 ou à vista com desconto",
    desc: "Torne-se um Degustador de Chás, descobrindo como preparar e servir chá com base técnica, precisão e consciência sensorial.",
    cta: "Quero começar",
    slug: "xicara-perfeita",
    link: "https://pay.hotmart.com/I104532004B?off=8h3bcu33",
  };
  const icedTea: EntryProduct = {
    name: "Iced Tea Academy",
    price: "R$ 287",
    installments: "12x R$ 30,56 ou à vista com desconto",
    desc: "Imersão prática e estratégica em chás gelados — engenharia de cardápios, técnicas avançadas e estratégia comercial para transformar iced tea em produto de mercado.",
    cta: "Quero o Iced Tea Academy",
    slug: "iced-tea-academy",
    link: "https://pay.hotmart.com/T104512387W",
  };

  // Iced Tea (R$ 287) cabe em inv_entrada e acima — adicionado como opção em entry results
  const includeIcedTea = inv === "inv_entrada";

  if (rel === "profissional" || rel === "estudando") {
    const sensoryAI: EntryProduct = {
      name: "Tea Mind | Sensory AI",
      price: "R$ 75/mês",
      desc: "Análise sensorial com IA — descreva aromas, sabores e perfis com precisão profissional.",
      cta: "Conhecer a IA",
      slug: "ia-sensory",
    };
    const blenderAI: EntryProduct = {
      name: "Tea Mind | Blend AI",
      price: "R$ 75/mês",
      desc: "Formulação inteligente de blends com sugestões baseadas em perfis sensoriais.",
      cta: "Conhecer a IA",
      slug: "ia-blender",
    };
    const businessAI: EntryProduct = {
      name: "Tea Mind | Business AI",
      price: "R$ 75/mês",
      desc: "Estratégia, precificação e posicionamento com inteligência de mercado.",
      cta: "Conhecer a IA",
      slug: "ia-business",
    };

    // Bridge contextual conforme caminho
    let bridge =
      "As IAs do Tea Mind foram projetadas para profissionais do chá. Elas não substituem seu conhecimento — ampliam ele com velocidade e precisão.";
    let title = "Ferramentas de IA para ampliar sua atuação profissional.";
    let desc =
      "Com o seu perfil, a melhor estratégia com investimento acessível é usar inteligência artificial para potencializar o que você já sabe fazer.";

    if (int === "prof_crescer") {
      title = "Para crescer um negócio, o caminho mínimo viável é a Business AI.";
      desc =
        "Reorganizar um negócio exige investimento maior, mas a Business AI já te dá inteligência estratégica para começar a corrigir o rumo agora.";
      bridge =
        "Quando estiver pronta para o programa completo, o Sprint Smart (R$ 2.490) é o próximo passo natural para reorganizar tudo com método.";
      return { title, desc, cards: includeIcedTea ? [businessAI, sensoryAI, blenderAI, icedTea] : [businessAI, sensoryAI, blenderAI], bridge };
    }

    if (int === "prof_formacao") {
      title = "Antes de uma nova formação completa, prepare o terreno.";
      desc =
        "Uma nova formação profissionalizante exige investimento maior. As IAs te ajudam a ampliar sua atuação atual enquanto você se prepara para o próximo passo.";
      bridge =
        "Quando estiver pronta para investir na formação completa, Atuação com Chá ou Laboratório de Marcas (R$ 4.400 cada) são os caminhos naturais.";
    }

    return {
      title,
      desc,
      cards: includeIcedTea ? [sensoryAI, blenderAI, businessAI, icedTea] : [sensoryAI, blenderAI, businessAI],
      bridge,
    };
  }

  // INICIANTE — apenas Livro/XCP, com bridge contextual ao programa permitido
  const proxPrograma =
    int === "inic_profissao"
      ? "Atuar com Chá (R$ 4.400)"
      : int === "inic_produto"
      ? "Marca de Chá (R$ 4.400)"
      : "Sprint Smart (R$ 2.490)";

  return {
    title: "Todo grande projeto começa com um primeiro passo honesto.",
    desc: "Antes de entrar no mercado de chá, entender como ele funciona é o investimento mais inteligente — e acessível — que você pode fazer hoje.",
    cards: inv === "inv_micro" ? [livro] : includeIcedTea ? [icedTea, xcp, livro] : [xcp, livro],
    bridge: `Quando estiver pronta para o próximo nível, ${proxPrograma} é o caminho natural para transformar essa base em atuação real.`,
  };
}

export function createInitialState(): DiagnosticState {
  return { history: [], answers: {}, subAnswers: {}, currentScreen: "welcome", subIndex: 0 };
}
