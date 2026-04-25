// ============================================================
// TEA MIND BUSINESS HUB — DIAGNOSTIC ENGINE v5 (Cilindro)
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
  subtitle?: string;
  tagline: string;
  longDescription?: string[];
  forWhom?: string[];
  includes: string[];
  howItWorks?: string;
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
    desc: "1ª Especialização em Neurogastronomia de Chás e Ervas da América Latina, criada para profissionais que desejam unir ciência, sensorialidade e aplicação prática real no mercado de chás e ervas.",
    program: "Especialização em Neurogastronomia de Chás e Ervas",
    subtitle: "Especialização",
    tagline: "Para profissionais que querem dominar a ciência do chá",
    longDescription: [
      "Compreenda como sabor, aroma, contexto, percepção e emoção se articulam na experiência com chás e ervas, e transforme esse conhecimento em repertório prático para sua atuação profissional. A formação amplia sua leitura sobre como experiências sensoriais são construídas no cérebro humano, a partir do Método SENSO criado por Raquel Magalhães.",
      "Uma abordagem integrada que une áreas que normalmente não se conversam no mercado do chá: Neurociência, Fitoquímica, Chás e Ervas, Sensorialidade, Emoção e Design de Experiência. Conteúdo estruturado sobre base científica para que você descubra como comunicar melhor, fechar mais contratos e aumentar suas vendas.",
      "Conduzida por Raquel Magalhães (criadora do Método SENSO, professora convidada do Le Cordon Bleu Rio de Janeiro), Carol Tavares e Carla Vicente.",
    ],
    forWhom: NEUROGASTRO_FOR_WHOM,
    includes: NEUROGASTRO_INCLUDES,
    howItWorks:
      "Estrutura: Aula 1 — Fundamentos da Análise Sensorial · Aula 2 — Fundamentos da Neurogastronomia · Aula 3 — Os 5 Sentidos e a Neurogastronomia · Aula 4 — Comportamento Alimentar · Aula 5 — Fitoquímica Sensorial · Aula 6 — Camellia sinensis · Aula 7 — Harmonização com base na Neurogastronomia · Aula 8 — Design Sensorial e Posicionamento Profissional.",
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
    desc: "Especialização para profissionais que desejam estruturar experiências e eventos com chá com padrão profissional, identidade própria e visão de mercado.",
    program: "Especialização em Eventos com Chá",
    subtitle: "Especialização",
    tagline: "Formatos premium para profissionais",
    longDescription: [
      "Eventos com chá são uma das frentes mais promissoras do mercado: experiências sensoriais, harmonizações, workshops, eventos corporativos, brunches, jantares temáticos. Esta especialização ensina a criar, estruturar e conduzir essas experiências com padrão profissional, repertório técnico e visão de negócio.",
    ],
    forWhom: EVENTOS_FOR_WHOM,
    includes: EVENTOS_INCLUDES,
    howItWorks:
      "Uma especialização prática e aplicada, voltada a quem deseja transformar o chá em experiências comercializáveis, com padrão profissional e repertório próprio.",
    price: "R$ 1.530",
    cta: "Quero criar experiências",
    secondary: [
      { name: "Especialização em Harmonização com Chás", price: "R$ 1.530" },
      { name: "Especialização em Neurogastronomia", price: "R$ 1.997" },
    ],
    note: "Disponível para profissionais certificados.",
  },
  prof_marca_default: {
    badge: "Programa Profissionalizante",
    title: "Você tem o conhecimento.\nAgora é hora de ter a marca.",
    desc: "Nosso programa de formação profissional e acompanhamento estratégico para quem deseja criar uma linha de chás com assinatura própria, padrão premium e posicionamento de mercado.",
    program: "Tea Mind Laboratório de Marcas de Chá",
    subtitle: "Tea Blender",
    tagline: "Tea Blender + Onboarding + Smart Journey + Sessões estratégicas",
    longDescription: [
      "No Tea Mind Laboratório de Marcas de Chá, o aluno ingressa na formação em Tea Blender empreendedor e percorre uma jornada acompanhada por onboarding estratégico, Smart Journey e sessões estratégicas aplicadas à sua realidade, estruturadas para transformar ideias em produtos com identidade, viabilidade comercial e potencial real de venda.",
      "Uma formação profissional robusta, desenvolvida para quem deseja criar produtos com seriedade, profundidade técnica e visão de mercado — e não apenas aprender a misturar ingredientes.",
    ],
    forWhom: LAB_FOR_WHOM,
    includes: LAB_INCLUDES,
    howItWorks: LAB_HOW,
    price: "R$ 4.500",
    cta: "Quero construir minha marca",
    secondary: [{ name: "Curso Tea Blender avulso", price: "R$ 3.500" }],
    note: "O Laboratório vai além do curso — você sai com marca estruturada, não apenas com conhecimento técnico.",
  },
  prof_negocio_estrutura: {
    badge: "Programa de Aceleração",
    title: "Seu negócio precisa de estratégia,\nnão de mais esforço.",
    desc: "Nosso programa de diagnóstico estratégico e redirecionamento para quem já começou a investir no seu negócio de chá, mas ainda não tem clareza nem segurança sobre o que está construindo.",
    program: "Tea Mind Sprint Smart",
    tagline: "Diagnóstico estratégico + 3 sessões + 30 dias de suporte",
    longDescription: [
      "Um dos erros mais comuns de quem começa no mercado do chá é tentar vender antes de entender a fatia do mercado que deseja ocupar.",
      "Produto, embalagem e divulgação podem até dar a sensação de avanço, mas negócios consistentes nascem de outra lógica: mercado, estratégia, produto, posicionamento — e só então venda.",
      "O Sprint foi desenhado exatamente para corrigir essa inversão: trazer clareza, reorganizar prioridades e estruturar decisões com mais inteligência, antes que mais tempo, energia e dinheiro sejam investidos no lugar errado.",
    ],
    forWhom: SPRINT_FOR_WHOM,
    includes: SPRINT_INCLUDES,
    howItWorks: SPRINT_HOW,
    price: "R$ 4.500",
    cta: "Quero o Sprint Smart",
    secondary: [{ name: "Tea Mind Business AI", price: "R$ 75/mês" }],
    note: "Exclusivo para quem já tem um negócio de chá rodando — mesmo que travado.",
  },
  prof_negocio_escala: {
    badge: "Programa de Aceleração",
    title: "Você está pronta para construir\nalgo que dure décadas.",
    desc: "Programa de aceleração comercial para negócios de chá em estágio de estruturação e crescimento.",
    program: "Tea Mind Arquitetura Comercial",
    tagline: "Aceleração comercial — em breve",
    longDescription: [
      "Em breve abriremos as inscrições. Para ser avisado em primeira mão e entender se este programa é para o seu momento, fale com a nossa equipe.",
      "A Arquitetura Comercial é desenhada para quem já validou seu negócio e agora precisa estruturar modelo, escalabilidade, posicionamento premium e construção de algo que vai muito além do que existe hoje.",
    ],
    includes: ["Modelo de negócio", "Escalabilidade", "Posicionamento premium", "Mentoria estratégica"],
    price: "Consulte",
    cta: "Quero ser avisada",
    secondary: [{ name: "Tea Mind Full Experience", price: "Consulte" }],
    note: "Programa em pré-lançamento. Inscrições por convite e diagnóstico prévio.",
  },
  tea_mind_full: {
    badge: "Programa Premium",
    title: "A jornada mais completa\ndo Tea Mind.",
    desc: "Nosso programa premium de formação aprofundada e direção estratégica para quem deseja acessar o capital intelectual mais completo da Tea Mind e construir sua trajetória ou negócio no mercado do chá com mais repertório, clareza e consistência.",
    program: "Tea Mind Full Experience",
    tagline: "Atuação + Laboratório de Marcas + Especializações + 6 Encontros estratégicos",
    longDescription: [
      "No Tea Mind Full Experience, o aluno percorre a jornada mais completa do hub, reunindo formações, especializações e Encontros de Arquitetura Estratégica para transformar conhecimento em construção real, com profundidade técnica, visão de mercado e direção aplicada ao que deseja desenvolver.",
      "Uma jornada premium e aprofundada para quem deseja desenvolver repertório técnico, visão de mercado e direção estratégica em um nível mais amplo, consistente e integrado dentro do universo do chá.",
    ],
    forWhom: FULL_FOR_WHOM,
    includes: FULL_INCLUDES,
    howItWorks: FULL_HOW,
    price: "Consulte",
    cta: "Quero o Full Experience",
    secondary: [
      { name: "Tea Mind Atuação com Chá", price: "R$ 4.500" },
      { name: "Tea Mind Laboratório de Marcas de Chá", price: "R$ 4.500" },
    ],
    note: "Para quem busca o caminho mais completo, com 36 meses de acesso e 6 encontros de arquitetura estratégica.",
  },
  estud_profissao_default: {
    badge: "Programa Profissionalizante",
    title: "Seu próximo passo é se tornar\numa profissional do chá.",
    desc: "Nosso programa de formação profissional e acompanhamento estratégico para quem deseja atuar com chá com mais clareza, direção e visão de mercado.",
    program: "Tea Mind Atuação com Chá",
    subtitle: "Sommelier de Chá",
    tagline: "Sommelier de Chá & Tea Barista + Onboarding + Smart Journey",
    longDescription: [
      "No Tea Mind Atuação com Chá, o aluno ingressa na formação de Sommelier de Chá & Tea Barista empreendedor e desenvolve sua trajetória ao longo de uma jornada acompanhada por onboarding estratégico, Smart Journey e sessões estratégicas aplicadas à sua realidade, para transformar conhecimento em atuação profissional real.",
      "Uma formação profissional robusta, desenvolvida para quem deseja atuar com chá com profundidade, seriedade e visão de mercado — e não apenas ter um contato introdutório com o tema.",
    ],
    forWhom: ATUACAO_FOR_WHOM,
    includes: ATUACAO_INCLUDES,
    howItWorks: ATUACAO_HOW,
    price: "R$ 4.500",
    cta: "Quero me tornar profissional",
    secondary: [
      { name: "Curso Sommelier avulso", price: "R$ 3.500" },
      { name: "A Xícara de Chá Perfeita (básico)", price: "R$ 297" },
    ],
    note: "Se você já fez algum curso de chá, a mentoria vai integrar o que você sabe ao que precisa construir.",
  },
  estud_produto_default: {
    badge: "Programa Profissionalizante",
    title: "Da formação à marca.\nEsse é o próximo capítulo.",
    desc: "Nosso programa de formação profissional e acompanhamento estratégico para quem deseja criar uma linha de chás com assinatura própria, padrão premium e posicionamento de mercado.",
    program: "Tea Mind Laboratório de Marcas de Chá",
    subtitle: "Tea Blender",
    tagline: "Tea Blender + Onboarding + Smart Journey + Sessões estratégicas",
    longDescription: [
      "No Tea Mind Laboratório de Marcas de Chá, o aluno ingressa na formação em Tea Blender empreendedor e percorre uma jornada acompanhada por onboarding estratégico, Smart Journey e sessões estratégicas aplicadas à sua realidade, estruturadas para transformar ideias em produtos com identidade, viabilidade comercial e potencial real de venda.",
    ],
    forWhom: LAB_FOR_WHOM,
    includes: LAB_INCLUDES,
    howItWorks: LAB_HOW,
    price: "R$ 4.500",
    cta: "Quero criar minha marca",
    secondary: [
      { name: "Curso Tea Blender avulso", price: "R$ 3.500" },
      { name: "Livro Como Criar Sua Empresa de Chá", price: "R$ 47" },
    ],
    note: "Você já tem parte do caminho. O Laboratório coloca tudo junto com direção.",
  },
  estud_negocio_confusa: {
    badge: "Programa de Aceleração",
    title: "Você precisa de clareza\nantes de qualquer coisa.",
    desc: "Nosso programa de diagnóstico estratégico e redirecionamento para quem está começando e precisa entender o que faz sentido construir antes de continuar investindo.",
    program: "Tea Mind Sprint Smart",
    tagline: "Diagnóstico estratégico + 3 sessões + 30 dias de suporte",
    longDescription: [
      "Antes de investir em formação ou em estrutura, você precisa saber o que faz sentido pra você. O Sprint Smart te dá isso com base, direção e o começo do seu plano real.",
      "Produto, embalagem e divulgação podem até dar a sensação de avanço, mas negócios consistentes nascem de outra lógica: mercado, estratégia, produto, posicionamento — e só então venda.",
    ],
    forWhom: SPRINT_FOR_WHOM,
    includes: SPRINT_INCLUDES,
    howItWorks: SPRINT_HOW,
    price: "R$ 4.500",
    cta: "Quero clareza agora",
    secondary: [
      { name: "Livro Como Criar Sua Empresa de Chá", price: "R$ 47" },
      { name: "A Xícara de Chá Perfeita", price: "R$ 297" },
    ],
    note: "Você não está atrasada. Está exatamente no momento certo para esse programa.",
  },
  estud_negocio_direcao: {
    badge: "Programa de Aceleração",
    title: "Você tem visão.\nAgora precisa de estrutura.",
    desc: "Nosso programa de diagnóstico estratégico e redirecionamento para transformar visão em estrutura — com base técnica, plano de negócio e mentoria.",
    program: "Tea Mind Sprint Smart",
    tagline: "Diagnóstico estratégico + 3 sessões + 30 dias de suporte",
    longDescription: [
      "Você sabe onde quer chegar — falta o caminho. O Sprint Smart organiza decisões e prioridades para você sair com clareza e os primeiros passos concretos.",
    ],
    forWhom: SPRINT_FOR_WHOM,
    includes: SPRINT_INCLUDES,
    howItWorks: SPRINT_HOW,
    price: "R$ 4.500",
    cta: "Quero estruturar meu negócio",
    secondary: [{ name: "Livro Como Criar Sua Empresa de Chá", price: "R$ 47" }],
    note: "O Sprint Smart é o ponto de inflexão entre a ideia e o negócio real.",
  },
  inic_profissao_default: {
    badge: "Programa Profissionalizante",
    title: "O chá pode ser\no próximo capítulo da sua carreira.",
    desc: "Nosso programa de formação profissional e acompanhamento estratégico para quem deseja atuar com chá com mais clareza, direção e visão de mercado.",
    program: "Tea Mind Atuação com Chá",
    subtitle: "Sommelier de Chá",
    tagline: "Sommelier de Chá & Tea Barista + Onboarding + Smart Journey",
    longDescription: [
      "Você ainda não é do setor — e tudo bem. O Tea Mind Atuação com Chá foi criado para transformar quem ama chá em profissional, com formação completa, mentoria e comunidade.",
      "No programa, você ingressa na formação de Sommelier de Chá & Tea Barista empreendedor e desenvolve sua trajetória ao longo de uma jornada acompanhada por onboarding estratégico, Smart Journey e sessões estratégicas aplicadas à sua realidade.",
    ],
    forWhom: ATUACAO_FOR_WHOM,
    includes: ATUACAO_INCLUDES,
    howItWorks: ATUACAO_HOW,
    price: "R$ 4.500",
    cta: "Quero iniciar minha jornada",
    secondary: [
      { name: "Curso Sommelier avulso", price: "R$ 3.500" },
      { name: "A Xícara de Chá Perfeita (primeiros passos)", price: "R$ 297" },
    ],
    note: "Se você nunca estudou chá formalmente, o programa inclui tudo que você precisa.",
  },
  inic_produto_default: {
    badge: "Programa Profissionalizante",
    title: "Da vontade à marca.\nEsse é o caminho.",
    desc: "Nosso programa de formação profissional e acompanhamento estratégico para quem deseja criar uma linha de chás com assinatura própria, padrão premium e posicionamento de mercado.",
    program: "Tea Mind Laboratório de Marcas de Chá",
    subtitle: "Tea Blender",
    tagline: "Tea Blender + Onboarding + Smart Journey + Sessões estratégicas",
    longDescription: [
      "Você quer criar algo no mundo do chá. O Laboratório de Marcas te dá formação técnica em formulação de blends e a estrutura estratégica para transformar isso em marca, produto e negócio.",
      "Uma formação profissional robusta, desenvolvida para quem deseja criar produtos com seriedade, profundidade técnica e visão de mercado.",
    ],
    forWhom: LAB_FOR_WHOM,
    includes: LAB_INCLUDES,
    howItWorks: LAB_HOW,
    price: "R$ 4.500",
    cta: "Quero criar minha marca",
    secondary: [
      { name: "Livro Como Criar Sua Empresa de Chá", price: "R$ 47" },
      { name: "A Xícara de Chá Perfeita", price: "R$ 297" },
    ],
    note: "Você não precisa saber nada sobre chá para começar — o Laboratório te traz do zero ao produto.",
  },
  inic_negocio_default: {
    badge: "Programa de Aceleração",
    title: "Antes de construir,\nvocê precisa saber o que construir.",
    desc: "Nosso programa de diagnóstico estratégico e redirecionamento para quem tem uma visão de negócio mas precisa de base, clareza e plano real antes de seguir.",
    program: "Tea Mind Sprint Smart",
    tagline: "Diagnóstico estratégico + 3 sessões + 30 dias de suporte",
    longDescription: [
      "Ter uma visão de negócio é o começo. O Sprint Smart te dá a base de conhecimento sobre chá, a clareza sobre o mercado e o plano para transformar essa visão em algo concreto.",
      "Antes de investir em produto, embalagem e marketing, você precisa entender mercado, posicionamento e lógica de negócio — exatamente o que o Sprint corrige.",
    ],
    forWhom: SPRINT_FOR_WHOM,
    includes: SPRINT_INCLUDES,
    howItWorks: SPRINT_HOW,
    price: "R$ 4.500",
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
    program: "Tea Mind Atuação com Chá",
    subtitle: "Sommelier de Chá",
    tagline: "Sommelier de Chá + Onboarding + Smart Journey",
    includes: ["Curso completo", "Onboarding", "Smart Journey", "Sessões estratégicas"],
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

  // High investment + ambition → Full Experience for non-business-scale tracks
  const wantsFull =
    inv === "inv_alto" &&
    int !== "prof_negocio" &&
    int !== "estud_negocio" &&
    int !== "inic_negocio";

  if (wantsFull) {
    return programs.tea_mind_full;
  }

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
