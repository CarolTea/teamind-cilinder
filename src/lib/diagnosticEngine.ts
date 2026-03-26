// ============================================================
// TEA MIND BUSINESS HUB — DIAGNOSTIC ENGINE v4 (Cilindro)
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

export type ProgramData = {
  badge: string;
  title: string;
  desc: string;
  program: string;
  tagline: string;
  includes: string[];
  price: string;
  cta: string;
  secondary: { name: string; price: string }[];
  note: string;
};

export type EntryProduct = {
  name: string;
  price: string;
  desc: string;
  cta: string;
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

export type ScreenType = "options" | "commitment" | "investment" | "result" | "entryResult" | "subquestion" | "informational";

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
  welcome: -1, s1: 0, s2a: 1, s2b: 1, s2c: 1, s3: 2, s3b: 2.5, s4: 3, s4a: 3.5, s4b: 4, s5: 7, s5b: 7,
};

const labelMap: Record<string, string> = {
  welcome: "", s1: "Início", s2a: "Perfil", s2b: "Perfil", s2c: "Perfil",
  s3: "Contexto", s3b: "Contexto", s4: "Comprometimento", s4a: "Investimento", s4b: "Investimento",
  s5: "Diagnóstico", s5b: "Diagnóstico",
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
  // prof_negocio → estrutura or escala
  prof_negocio_estrutura: [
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
  // inic_produto → clara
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
  // inic_produto → embriao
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

// Also map escala to the same sub-questions as estrutura
subQuestionsMap.prof_negocio_escala = subQuestionsMap.prof_negocio_estrutura;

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
        { key: "profissional", title: "Sou profissional do chá", desc: "Já atuo como sommelier, tea blender, especialista ou educador de chás" },
        { key: "estudando", title: "Estou estudando ou me formando", desc: "Faço ou fiz um curso de chá, mas ainda não atuo profissionalmente" },
        { key: "iniciante", title: "Ainda não sou da área", desc: "Amo chás e quero entrar nesse universo, seja como profissão, criando um projeto ou negócio" },
      ],
    };
  }

  if (screenId === "s2a") {
    return {
      type: "options",
      eyebrow: "Trilha profissional",
      question: 'O que você quer <em>construir</em> a partir daí?',
      subtitle: "Você já tem experiência com chá. Agora vamos identificar o próximo passo da sua trajetória.",
      showBack: true,
      options: [
        { key: "prof_ferramentas", title: "Preciso sair da inércia e começar a gerar renda com o chá", desc: "Quero ferramentas de IA, especializações e eventos para me ajudar a ter mais segurança" },
        { key: "prof_marca", title: "Quero criar ou lançar minha linha de produtos autoral", desc: "Desejo criar blends, desenvolver minha marca premium e lançar meus próprios chás no mercado" },
        { key: "prof_negocio", title: "Já tenho um negócio e quero estruturar ou escalar", desc: "Tenho algo rodando, mas preciso de estratégia para organizar, crescer ou melhorar processos" },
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
        { key: "estud_profissao", title: "Quero atuar como profissional do chá", desc: "Criar experiências, oferecer serviços, preparar chás, integrar ao meu trabalho atual" },
        { key: "estud_produto", title: "Quero criar minha própria marca ou produto autoral", desc: "Desenvolver blends, ter uma linha, empreender no mercado de chá" },
        { key: "estud_negocio", title: "Quero construir um negócio de chá do zero", desc: "Ainda sem clareza do formato, mas sei que quero empreender" },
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
        { key: "inic_profissao", title: "Como minha principal profissão ou segunda", desc: "Atender clientes, fazer workshops, falar de chás, vender e/ou integrar ao que já faço" },
        { key: "inic_produto", title: "Tendo minha própria linha ou marca de chás autoral", desc: "Criar e vender meus produtos, ter marca própria, empreender" },
        { key: "inic_negocio", title: "Com um negócio estruturado em chá", desc: "Uma empresa, um espaço, casa de chá, loja, um projeto de maior escala" },
      ],
    };
  }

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
      subtitle: "Com suporte, direção e comunidade, qual será seu nível de dedicação em tempo e conhecimento?",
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
      subtitle: "Sem julgamento — cada momento tem o investimento certo. Isso nos ajuda a indicar o caminho mais honesto e real para você.",
      showBack: true,
      options: [
        { key: "inv_micro", title: "Quero começar com o mínimo possível", desc: "Com esse valor, você acessa conteúdo essencial para dar o primeiro passo com consciência" },
        { key: "inv_entrada", title: "Posso investir um pouco mais para ter uma base sólida", desc: "Acesso a cursos introdutórios e ferramentas práticas que já fazem diferença" },
        { key: "inv_medio", title: "Tenho um valor inicial para começar com mais profundidade", desc: "Formação estruturada para construir seu projeto com mais segurança e clareza" },
        { key: "inv_programa", title: "Estou pronta para investir de verdade na minha formação", desc: "Programas completos com mentoria, acompanhamento e resultado real" },
        { key: "inv_alto", title: "Quero o caminho mais completo e acelerado", desc: "Programas premium com suporte estratégico personalizado — para quem quer ir longe" },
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
    inv_medio: "até R$ 500",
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

export function getNextScreen(currentScreen: string, chosenValue: string, state: DiagnosticState): { nextScreen: string; answerKey: string } {
  if (currentScreen === "s1") {
    const next = chosenValue === "profissional" ? "s2a" : chosenValue === "estudando" ? "s2b" : "s2c";
    return { nextScreen: next, answerKey: "s1" };
  }

  if (currentScreen === "s2a" || currentScreen === "s2b" || currentScreen === "s2c") {
    return { nextScreen: "s3", answerKey: "s2" };
  }

  if (currentScreen === "s3") {
    // Check if sub-questions exist for this path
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
    const isLowInv = chosenValue === "inv_micro" || chosenValue === "inv_entrada" || chosenValue === "inv_medio";
    return { nextScreen: isLowInv ? "s5b" : "s5", answerKey: "inv" };
  }

  return { nextScreen: "s5", answerKey: currentScreen };
}

// --- Consciousness Questions ---

const consciousnessQuestions: Record<string, ConsciousnessQuestion> = {
  prof_ferramentas: {
    eyebrow: "Sua atuação hoje",
    question: 'Qual dessas ferramentas você sente <em>mais falta</em> e acredita que poderiam te trazer mais segurança no seu trabalho com chá?',
    subtitle: "Escolha a mais importante neste momento. Isso nos ajuda a indicar o recurso certo.",
    insight: null,
    options: [
      { key: "ia", title: "Inteligência aplicada ao meu negócio", desc: "Análise sensorial com IA, formulação de blends com IA, precificação eficiente com IA" },
      { key: "esp", title: "Aprofundamento técnico e científico", desc: "Como Neurogastronomia, Harmonização avançada" },
      { key: "eventos", title: "Formato para experiências sensoriais", desc: "Degustações, workshops e experiências estruturadas e criativas" },
    ],
  },
  prof_marca: {
    eyebrow: "Estágio do seu produto",
    question: 'Em que fase de evolução/maturidade está a sua <em>linha de chás</em> hoje?',
    subtitle: "Seja honesta — cada estágio tem o caminho certo.",
    insight: "Uma marca de chá não avança e cresce somente tendo blends. Avança por entender quem ela serve e o que a torna inconfundível.",
    options: [
      { key: "ideia", title: "Ainda é uma ideia", desc: "Quero criar, mas não sei por onde começar" },
      { key: "prototipo", title: "Já tenho, criei alguns blends mas não vendi muito", desc: "Tenho produto, mas não tenho um negócio organizado" },
      { key: "vendendo", title: "Já estou vendendo, mas quero vender mais", desc: "Tenho movimento, mas quero entender como expandir" },
    ],
  },
  prof_negocio: {
    eyebrow: "Seu negócio hoje",
    question: 'O que está <em>travando</em> o crescimento do seu negócio de chá?',
    subtitle: "Nomear o problema é o primeiro passo.",
    insight: "A maioria dos negócios de chá não acaba por falta de produto. Acaba por falta de organização, processos e/ou falta de visão estratégica do mercado.",
    options: [
      { key: "posicionamento", title: "Quero vender online mas não consigo, as vendas são poucas", desc: "Site parado, falta clareza de comunicação e posicionamento diferenciado" },
      { key: "vendas", title: "Vendas baixas ou em consignação, não consigo crescer", desc: "Nem sempre encontro novos locais dispostos a vender meus chás" },
      { key: "estrutura", title: "Faço tudo sozinha, me falta estrutura interna", desc: "Não tenho processos bem definidos, sem equipe, tudo ainda muito informal" },
      { key: "escala", title: "Quero escalar para outro nível", desc: "Tudo funciona, mas quero construir algo maior" },
    ],
  },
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

// --- Programs ---

const programs: Record<string, ProgramData> = {
  prof_ferramentas_ia: {
    badge: "Para profissionais do chá",
    title: "Você já tem a base.\nFalta só as ferramentas certas.",
    desc: "Como profissional, você está pronta para usar IA aplicada ao chá — análise sensorial, formulação e estratégia de negócio com inteligência artificial exclusiva para o setor.",
    program: "Tea Mind Sensory AI + Blend AI + Business AI",
    tagline: "Agentes de IA exclusivos para profissionais do chá",
    includes: ["Sensory AI", "Blend AI", "Business AI"],
    price: "Consulte",
    cta: "Quero acessar os agentes",
    secondary: [
      { name: "Especialização em Neurogastronomia", price: "R$ 1.997" },
      { name: "Eventos · Harmonização", price: "R$ 1.530 cada" },
    ],
    note: "Acesso exclusivo para sommeliers, tea blenders e especialistas certificados.",
  },
  prof_ferramentas_esp: {
    badge: "Para profissionais do chá",
    title: "O próximo nível da sua formação técnica.",
    desc: "Você já domina o básico. A Especialização em Neurogastronomia de Chás e Ervas é o aprofundamento científico que poucos profissionais têm — e que transforma a forma como você trabalha.",
    program: "Especialização em Neurogastronomia de Chás e Ervas",
    tagline: "Para profissionais que querem dominar a ciência do chá",
    includes: ["Neurogastronomia", "Fitoquímica aplicada", "Metodologia científica"],
    price: "R$ 1.997",
    cta: "Quero me especializar",
    secondary: [
      { name: "Tea Mind Sensory AI + Blend AI", price: "Consulte" },
      { name: "Eventos · Harmonização", price: "R$ 1.530 cada" },
    ],
    note: "Exclusivo para profissionais certificados do universo do chá.",
  },
  prof_ferramentas_eventos: {
    badge: "Para profissionais do chá",
    title: "Transforme seu conhecimento em experiências que as pessoas pagam para viver.",
    desc: "Como profissional, você tem o conteúdo. Os programas de Eventos e Harmonização te dão a estrutura e o formato para monetizar esse conhecimento com elegância.",
    program: "Eventos de Chá + Harmonização",
    tagline: "Formatos premium para profissionais",
    includes: ["Estrutura de eventos", "Harmonização avançada", "Precificação e curadoria"],
    price: "R$ 1.530 cada",
    cta: "Quero criar experiências",
    secondary: [
      { name: "Tea Mind Sensory AI", price: "Consulte" },
      { name: "Especialização Neurogastronomia", price: "R$ 1.997" },
    ],
    note: "Disponível para profissionais certificados.",
  },
  prof_marca_default: {
    badge: "Laboratório de Marcas",
    title: "Você tem o conhecimento.\nAgora é hora de ter a marca.",
    desc: "Como profissional do chá, você já tem a base técnica para criar algo original. O Laboratório de Marcas te dá o caminho para transformar esse conhecimento em uma marca real — com posicionamento, produto e estratégia.",
    program: "Tea Mind Laboratório de Marcas de Chá",
    tagline: "Tea Blender + Onboarding + Mentoria",
    includes: ["Curso Tea Blender", "Onboarding estratégico", "Mentoria individual", "Comunidade"],
    price: "R$ 4.500",
    cta: "Quero construir minha marca",
    secondary: [{ name: "Curso Tea Blender avulso", price: "R$ 3.500" }],
    note: "O Laboratório vai além do curso — você sai com marca estruturada, não apenas com conhecimento técnico.",
  },
  prof_negocio_estrutura: {
    badge: "Reestruturação",
    title: "Seu negócio precisa de estratégia,\nnão de mais esforço.",
    desc: "Você já provou que tem um negócio. Agora precisa reorganizar o que está funcionando, cortar o que está te custando e construir o que vai te levar para o próximo nível.",
    program: "Tea Mind Reestruturação de Negócios do Chá",
    tagline: "Mentoria intensiva para negócios de chá que precisam crescer",
    includes: ["Diagnóstico completo", "Mentoria individual", "Posicionamento", "Plano de crescimento"],
    price: "R$ 4.500",
    cta: "Quero reestruturar meu negócio",
    secondary: [{ name: "Tea Mind Business AI", price: "Consulte" }],
    note: "Exclusivo para quem já tem um negócio de chá rodando — mesmo que travado.",
  },
  prof_negocio_escala: {
    badge: "Arquitetura do Negócio",
    title: "Você está pronta para construir\nalgo que dure décadas.",
    desc: "Você já sabe que funciona. Agora é sobre arquitetura: modelo de negócio, escalabilidade, posicionamento premium e construção de algo que vai muito além do que você tem hoje.",
    program: "Tea Mind Arquitetura do Negócio do Chá",
    tagline: "Acesso completo ao ecossistema Tea Mind + Mentoria",
    includes: ["Todos os cursos", "Todos os agentes de IA", "Mentoria premium", "Think Tank", "Comunidade"],
    price: "R$ 10.000",
    cta: "Quero arquitetar meu negócio",
    secondary: [],
    note: "O programa mais completo do Tea Mind — para quem tem visão de longo prazo.",
  },
  estud_profissao_default: {
    badge: "Experiências com Chá",
    title: "Seu próximo passo é se tornar\numa profissional do chá.",
    desc: "Você está no caminho certo. O Tea Mind Experiências com Chá te dá a formação completa — técnica, prática e estratégica — para você atuar com autoridade e criar experiências que transformam.",
    program: "Tea Mind Experiências com Chá",
    tagline: "Sommelier de Chá + Onboarding + Mentoria",
    includes: ["Curso Sommelier de Chá", "Onboarding estratégico", "Mentoria individual", "Comunidade"],
    price: "R$ 4.500",
    cta: "Quero me tornar profissional",
    secondary: [
      { name: "Curso Sommelier avulso", price: "R$ 3.500" },
      { name: "A Xícara de Chá Perfeita (básico)", price: "R$ 297" },
    ],
    note: "Se você já fez algum curso de chá, a mentoria vai integrar o que você sabe ao que precisa construir.",
  },
  estud_produto_default: {
    badge: "Laboratório de Marcas",
    title: "Da formação à marca.\nEsse é o próximo capítulo.",
    desc: "Você está estudando chá — agora é hora de criar algo seu. O Laboratório de Marcas te dá formação técnica em blends e a estrutura estratégica para transformar isso em marca real.",
    program: "Tea Mind Laboratório de Marcas de Chá",
    tagline: "Tea Blender + Onboarding + Mentoria",
    includes: ["Curso Tea Blender", "Onboarding estratégico", "Mentoria individual", "Comunidade"],
    price: "R$ 4.500",
    cta: "Quero criar minha marca",
    secondary: [
      { name: "Curso Tea Blender avulso", price: "R$ 3.500" },
      { name: "Livro Como Criar Sua Empresa de Chá", price: "R$ 47" },
    ],
    note: "Você já tem parte do caminho. O Laboratório coloca tudo junto com direção.",
  },
  estud_negocio_confusa: {
    badge: "Sprint de Negócios",
    title: "Você precisa de clareza\nantes de qualquer coisa.",
    desc: "Antes de investir em formação ou em estrutura, você precisa saber o que faz sentido pra você. O Sprint te dá isso em 30 dias — com base, direção e o começo do seu plano real.",
    program: "Tea Mind Sprint de Negócios do Chá",
    tagline: "XCP + Onboarding + Mentoria + Livro + 30 dias Business AI",
    includes: ["A Xícara de Chá Perfeita", "Onboarding", "Mentoria", "Livro Como Criar Sua Empresa", "30 dias Business AI"],
    price: "R$ 3.500",
    cta: "Quero clareza agora",
    secondary: [
      { name: "Livro Como Criar Sua Empresa de Chá", price: "R$ 47" },
      { name: "A Xícara de Chá Perfeita", price: "R$ 297" },
    ],
    note: "Você não está atrasada. Está exatamente no momento certo para esse programa.",
  },
  estud_negocio_direcao: {
    badge: "Sprint de Negócios",
    title: "Você tem visão.\nAgora precisa de estrutura.",
    desc: "Você sabe onde quer chegar — falta o caminho. O Sprint condensa em 30 dias a base técnica, o plano de negócio e a mentoria para você sair com clareza e os primeiros passos concretos.",
    program: "Tea Mind Sprint de Negócios do Chá",
    tagline: "XCP + Onboarding + Mentoria + Livro + 30 dias Business AI",
    includes: ["A Xícara de Chá Perfeita", "Onboarding", "Mentoria", "Livro Como Criar Sua Empresa", "30 dias Business AI"],
    price: "R$ 3.500",
    cta: "Quero estruturar meu negócio",
    secondary: [{ name: "Livro Como Criar Sua Empresa de Chá", price: "R$ 47" }],
    note: "O Sprint é o ponto de inflexão entre a ideia e o negócio real.",
  },
  inic_profissao_default: {
    badge: "Experiências com Chá",
    title: "O chá pode ser\no próximo capítulo da sua carreira.",
    desc: "Você ainda não é do setor — e tudo bem. O Tea Mind Experiências com Chá foi criado para transformar quem ama chá em profissional. Com formação completa, mentoria e comunidade.",
    program: "Tea Mind Experiências com Chá",
    tagline: "Sommelier de Chá + Onboarding + Mentoria",
    includes: ["Curso Sommelier de Chá", "Onboarding estratégico", "Mentoria individual", "Comunidade"],
    price: "R$ 4.500",
    cta: "Quero iniciar minha jornada",
    secondary: [
      { name: "Curso Sommelier avulso", price: "R$ 3.500" },
      { name: "A Xícara de Chá Perfeita (primeiros passos)", price: "R$ 297" },
    ],
    note: "Se você nunca estudou chá formalmente, o programa inclui tudo que você precisa.",
  },
  inic_produto_default: {
    badge: "Laboratório de Marcas",
    title: "Da vontade à marca.\nEsse é o caminho.",
    desc: "Você quer criar algo no mundo do chá. O Laboratório de Marcas te dá formação técnica em formulação de blends e a estrutura estratégica para transformar isso em marca, produto e negócio.",
    program: "Tea Mind Laboratório de Marcas de Chá",
    tagline: "Tea Blender + Onboarding + Mentoria",
    includes: ["Curso Tea Blender", "Onboarding estratégico", "Mentoria individual", "Comunidade"],
    price: "R$ 4.500",
    cta: "Quero criar minha marca",
    secondary: [
      { name: "Livro Como Criar Sua Empresa de Chá", price: "R$ 47" },
      { name: "A Xícara de Chá Perfeita", price: "R$ 297" },
    ],
    note: "Você não precisa saber nada sobre chá para começar — o Laboratório te traz do zero ao produto.",
  },
  inic_negocio_default: {
    badge: "Sprint de Negócios",
    title: "Antes de construir,\nvocê precisa saber o que construir.",
    desc: "Ter uma visão de negócio é o começo. O Sprint te dá a base de conhecimento sobre chá, a clareza sobre o mercado e o plano para transformar essa visão em algo concreto.",
    program: "Tea Mind Sprint de Negócios do Chá",
    tagline: "XCP + Onboarding + Mentoria + Livro + 30 dias Business AI",
    includes: ["A Xícara de Chá Perfeita", "Onboarding", "Mentoria", "Livro Como Criar Sua Empresa", "30 dias Business AI"],
    price: "R$ 3.500",
    cta: "Quero começar com estratégia",
    secondary: [
      { name: "Livro Como Criar Sua Empresa de Chá", price: "R$ 47" },
      { name: "A Xícara de Chá Perfeita", price: "R$ 297" },
    ],
    note: "O mercado de chá no Brasil ainda está sendo construído — quem entra agora, com método, tem uma vantagem real.",
  },
  default: {
    badge: "Diagnóstico",
    title: "Seu próximo passo no universo do chá.",
    desc: "Com base nas suas respostas, identificamos o programa mais adequado para o seu momento.",
    program: "Tea Mind Experiências com Chá",
    tagline: "Sommelier de Chá + Onboarding + Mentoria",
    includes: ["Curso completo", "Onboarding", "Mentoria"],
    price: "R$ 4.500",
    cta: "Quero conhecer o programa",
    secondary: [],
    note: "",
  },
};

// --- Routing ---

export function getProgram(state: DiagnosticState): ProgramData {
  const a = state.answers;
  const rel = a.s1;
  const int = a.s2;
  const con = a.s3;
  const comp = a.s4;
  const inv = a.inv;

  if (rel === "profissional") {
    if (int === "prof_ferramentas") {
      if (con === "ia") return programs.prof_ferramentas_ia;
      if (con === "esp") return programs.prof_ferramentas_esp;
      if (con === "eventos") return programs.prof_ferramentas_eventos;
    }
    if (int === "prof_marca") return programs.prof_marca_default;
    if (int === "prof_negocio") {
      if (con === "escala" || comp === "comp_escala" || inv === "inv_alto") return programs.prof_negocio_escala;
      return programs.prof_negocio_estrutura;
    }
  }

  if (rel === "estudando") {
    if (int === "estud_profissao") return programs.estud_profissao_default;
    if (int === "estud_produto") return programs.estud_produto_default;
    if (int === "estud_negocio") {
      if (con === "direcao") return programs.estud_negocio_direcao;
      return programs.estud_negocio_confusa;
    }
  }

  if (rel === "iniciante") {
    if (int === "inic_profissao") return programs.inic_profissao_default;
    if (int === "inic_produto") return programs.inic_produto_default;
    if (int === "inic_negocio") {
      if (comp === "comp_escala" || inv === "inv_alto") return programs.prof_negocio_escala;
      return programs.inic_negocio_default;
    }
  }

  return programs.default;
}

// --- Entry Result (low investment) ---

export function buildEntryResult(state: DiagnosticState): EntryResult {
  const rel = state.answers.s1;
  const inv = state.answers.inv;

  const livro: EntryProduct = {
    name: "Livro: Como Criar Sua Empresa de Chá",
    price: "R$ 47",
    desc: "O mapa completo do mercado de chá em formato acessível. Ideal para entender o setor antes de qualquer investimento maior.",
    cta: "Quero o livro",
  };
  const xcp: EntryProduct = {
    name: "A Xícara de Chá Perfeita",
    price: "R$ 297",
    desc: "Curso introdutório ao universo do chá. A base que qualquer pessoa precisa antes de empreender ou atuar na área.",
    cta: "Quero começar",
  };

  if (rel === "profissional") {
    const sensoryAI: EntryProduct = {
      name: "Tea Mind | Sensory AI",
      price: "R$ 75/mês",
      desc: "Análise sensorial com IA",
      cta: "Conhecer a IA",
    };
    const blenderAI: EntryProduct = {
      name: "Tea Mind | Blend AI",
      price: "R$ 75/mês",
      desc: "Formulação inteligente de blends",
      cta: "Conhecer a IA",
    };
    const businessAI: EntryProduct = {
      name: "Tea Mind | Business AI",
      price: "R$ 75/mês",
      desc: "Estratégia e precificação com IA",
      cta: "Conhecer a IA",
    };
    const comboAI: EntryProduct = {
      name: "Combo 3 IAs — Plano Anual",
      price: "R$ 998/ano",
      desc: "Acesso completo com desconto",
      cta: "Quero o combo",
    };

    return {
      title: "Ferramentas de IA para ampliar sua atuação profissional.",
      desc: "Com o seu perfil, a melhor estratégia com investimento acessível é usar inteligência artificial para potencializar o que você já sabe fazer.",
      cards: inv === "inv_micro" ? [sensoryAI, blenderAI, businessAI] : inv === "inv_entrada" ? [sensoryAI, blenderAI, businessAI] : [comboAI, sensoryAI, blenderAI, businessAI],
      bridge: "As IAs do Tea Mind foram projetadas para profissionais do chá. Elas não substituem seu conhecimento — ampliam ele com velocidade e precisão.",
    };
  }

  if (rel === "estudando") {
    return {
      title: "Ótimo começo — esse é o passo certo para o seu momento.",
      desc: "Antes de um programa completo, consolidar sua base de conhecimento é o movimento mais inteligente que você pode fazer agora.",
      cards: inv === "inv_micro" ? [livro] : inv === "inv_entrada" ? [livro] : [xcp, livro],
      bridge: "A Xícara de Chá Perfeita é o curso que coloca todo mundo na mesma página. Depois dele, o caminho para o programa certo fica muito mais claro.",
    };
  }

  return {
    title: "Todo grande projeto começa com um primeiro passo honesto.",
    desc: "Antes de entrar no mercado de chá, entender como ele funciona é o investimento mais inteligente — e acessível — que você pode fazer hoje.",
    cards: inv === "inv_micro" ? [livro] : inv === "inv_entrada" ? [livro] : [xcp, livro],
    bridge: "Muita gente entra no mercado de chá sem entender como ele funciona. O Livro e o curso XCP existem exatamente para evitar isso — e te colocar no caminho certo desde o começo.",
  };
}

export function createInitialState(): DiagnosticState {
  return { history: [], answers: {}, subAnswers: {}, currentScreen: "welcome", subIndex: 0 };
}
