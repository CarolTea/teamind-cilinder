// ============================================================
// TEA MIND BUSINESS HUB • DIAGNOSTIC ENGINE v6 (Cilindro)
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

export type SecondaryItem = { name: string; price: string; slug?: string; reason?: string };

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
  blockedSecondarySlugs?: string[];
  note: string;
  profileReading?: string;
  subscriptionPlans?: { name: string; monthlyPrice: string; monthlyLink: string; annualLink: string };
  investmentNote?: string;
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
  includes?: string[];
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
  contact?: { label: string; url: string };
  recommendedProgram?: string;
  profileBeforeOffer?: { summary: string; capabilities: string[]; closing: string };
  fullProgram?: ProgramData;
  offerIntro?: string;
  bridge: string;
};

export type SubQuestion = {
  question: string;
  multiSelect?: boolean;
  exclusiveKey?: string;
  options: { key: string; label: string; desc?: string }[];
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
  study_track: 0.7,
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
  study_track: "Estudos em chá",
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
subQuestionsMap.prof_crescer_escala = [
  ...subQuestionsMap.prof_crescer_estrutura,
  { question: "Qual é sua formação profissional em chá?", options: [
    {key:"sommelier",label:"Sommelier de Chá"}, {key:"blender",label:"Tea Blender"},
    {key:"ambos",label:"Sommelier de Chá e Tea Blender"}, {key:"especialista",label:"Especialista em Chá"},
    {key:"outra_formacao",label:"Outra formação profissional em chá"}, {key:"sem_formacao",label:"Ainda não concluí uma formação profissional"},
  ]},
  { question: "O que já faz parte do seu trabalho com chá?", multiSelect:true, exclusiveKey:"nenhuma", options: [
    {key:"harmoniza",label:"Harmonizações com alimentos"}, {key:"experiencias",label:"Experiências, eventos, palestras, consultorias ou treinamentos"}, {key:"nenhuma",label:"Nenhuma dessas atividades"},
  ]},
  { question: "O que você quer colocar de pé nos próximos meses?", options: [
    {key:"canais",label:"Abrir canais de venda ou melhorar minha margem"}, {key:"formular",label:"Formular uma linha autoral"},
    {key:"terceirizar",label:"Lançar uma linha produzida por uma empresa ou fábrica"}, {key:"servico",label:"Estruturar um serviço de chá"},
    {key:"eventos",label:"Lançar eventos e experiências"}, {key:"harm",label:"Desenvolver harmonizações"},
    {key:"indefinido",label:"Ainda não sei em que apostar"},
  ]},
];
const modeloProduto: SubQuestion = { question:"Como você imagina chegar ao seu primeiro produto?", options:[
  {key:"eu_mesma",label:"Formular meus próprios blends. Amo criar!"},
  {key:"terceirizando",label:"Trabalhar com uma empresa ou fábrica que produza os chás para a minha marca."},
  {key:"revenda",label:"Revender chás de origem e qualidade de outras marcas. Prefiro começar com produtos prontos. Sem me preocupar com embalagens, rótulos e legislação da fabricação."},
  {key:"indefinido",label:"Ainda não decidi."},
]};
subQuestionsMap.inic_produto_nenhuma = [modeloProduto];
subQuestionsMap.inic_produto_clara[0] = modeloProduto;
subQuestionsMap.inic_produto_embriao.unshift(modeloProduto);
const escolhaIA: SubQuestion = {question:"Qual dessas IAs é mais urgente para o seu trabalho? Você pode acessar as três no combo anual.", options:[
  {key:"ia_sensory",label:"Sensory AI",desc:"Ideal para quem atua com curadoria, serviço, hospitalidade, eventos e educação sensorial no universo do chá."},
  {key:"ia_blender",label:"Blender AI",desc:"Ideal para quem quer criar blends autorais, linhas de chá com assinatura própria ou produtos para venda com padrão premium."},
  {key:"ia_business",label:"Business AI",desc:"Ideal para quem quer estruturar, reorganizar ou expandir um negócio de chá com mais clareza, consistência e visão estratégica."},
]};
const isStudyingSpecialist = (state: DiagnosticState) => state.answers.s1 === "estudando" && state.answers.formacao_em_andamento === "especialista";
subQuestionsMap.prof_ferramentas_ia = [escolhaIA];
subQuestionsMap.prof_ferramentas_ferramentas_ambas = [escolhaIA];

export function getSubQuestions(state: DiagnosticState): SubQuestion[] | null {
  const intent = state.answers.s2;
  const s3Answer = state.answers.s3;
  const key = `${intent}_${s3Answer}`;
  const questions = subQuestionsMap[key];
  if (intent === "prof_ferramentas" && questions && isStudyingSpecialist(state)) {
    return [{ ...escolhaIA,
      question: "Qual dessas IAs é mais urgente para o seu trabalho?",
      options: escolhaIA.options.filter(o => o.key !== "ia_blender"),
    }];
  }
  return questions || null;
}

// --- Screens ---

const isIntroStudy = (state: DiagnosticState) => state.answers.s1 === "estudando" && state.answers.formacao_em_andamento === "introdutorio";
const presentationBands: ScreenOption[] = [
  { key: "apresentacao_998_2500", title: "R$ 998 a R$ 2.500", desc: "Quero receber meu site pronto. Já tenho marca e logo." },
  { key: "apresentacao_2000_2500", title: "R$ 2.000 a R$ 2.500", desc: "Quero ter autonomia para criar meu site (one page) e meu material visual: portfólio elegante, logo, cartão digital e brand book. Quero poder atualizar tudo quando precisar, sem depender de terceiros." },
  { key: "apresentacao_5000_10000", title: "R$ 5.000 a R$ 10.000", desc: "Quero contratar um site mais completo e a apresentação da minha marca." },
];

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
  // S2A • PROFISSIONAL (4 caminhos)
  // ──────────────────────────────────────────────
  if (screenId === "study_track") {
    return {
      type: "options", eyebrow: "Sua formação", question: "O que você está estudando no universo do chá?",
      subtitle: "", showBack: true,
      options: [
        {key: "sommelier_ou_blender", title: "Estou cursando uma formação de Sommelier de Chá ou Tea Blender", desc: ""},
        {key: "especialista", title: "Estou estudando para ser Especialista em Chá", desc: ""},
        {key: "introdutorio", title: "Faço um curso introdutório de chás", desc: ""},
      ],
    };
  }

  if (screenId === "s2a") {
    return {
      type: "options",
      eyebrow: "Trilha profissional",
      question: 'O que você quer <em>construir</em> a partir daí?',
      subtitle:
        state.answers.s1 === "estudando"
          ? "A partir do que você está estudando, vamos identificar o próximo passo da sua trajetória."
          : "Você já tem experiência com chá. Agora vamos identificar o próximo passo da sua trajetória.",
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
          title: "Quero ferramentas para o meu dia a dia",
          desc: isIntroStudy(state)
            ? "Ferramentas para apresentar minha marca, meus produtos e serviços"
            : "Apoio de uma IA especializada em chá ou ferramentas para apresentar minha marca, meus produtos e serviços",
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
      question: 'Como você imagina sua <em>relação com o chá</em> nos próximos meses?',
      subtitle: "Não precisa ser certeza, pode ser um desejo, uma direção.",
      showBack: true,
      options: [
        {
          key: "inic_profissao",
          title: "Atendendo clientes e criando experiências com chá",
          desc: "Realizar workshops, palestras e experiências sensoriais e de bem-estar, vender chás ou integrar o chá ao que já faço, como profissão principal ou segunda carreira.",
        },
        {
          key: "inic_produto",
          title: "Tendo minha própria linha de chás ou revendendo chás selecionados por mim",
          desc: "Formular meus blends, lançar uma marca terceirizada ou revender chás de qualidade",
        },
        {
          key: "inic_negocio",
          title: "Com um negócio estruturado 100% em torno do chá",
          desc: "O chá é o coração do meu trabalho.",
        },
      ],
    };
  }

  // ──────────────────────────────────────────────
  // S3 • Pergunta de consciência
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
      options: q.options
        .filter((o) => {
          if (!isIntroStudy(state)) return true;
          if (intentKey === "prof_ferramentas") return o.key === "apresentacao";
          if (intentKey === "prof_aprofundar") return o.key !== "esp_harm";
          return true;
        })
        .map((o) => ({ key: o.key, title: o.title, desc: o.desc })),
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
      question: state.answers.s2 === "prof_crescer" ? "Para fazer seu negócio avançar, quanto tempo você está disposta a dedicar a colocar as mudanças em prática?" : "Qual é seu nível de dedicação neste momento?",
      subtitle:
        "Com suporte e direção, pense no tempo que quer dedicar e no conhecimento que deseja desenvolver.",
      showBack: true,
      options: [
        { key: "comp_explorar", title: "Explorando", desc: "Algumas horas por semana, no meu ritmo" },
        { key: "comp_serio", title: "Comprometida", desc: "Projeto importante, invisto tempo e energia" },
        { key: "comp_transicao", title: "Em transição", desc: "Esta é minha virada, estou disposta a apostar nisso" },
        { key: "comp_escala", title: "Construindo algo maior", desc: "Visão de negócio estruturado, crescimento real" },
      ],
    };
  }

  if (screenId === "s4a") {
    if (state.answers.s2 === "prof_ferramentas") return {
      type:"informational", eyebrow:"Ferramentas Tea Mind", question:"Inteligência aplicada ao seu trabalho com chá", subtitle:"",showBack:true,
      bodyText:["As IAs da Tea Mind foram desenvolvidas para o mercado do chá, com bases proprietárias de aromas, sabores, fitoquímica e estratégia comercial.","Use a ferramenta escolhida para apoiar decisões concretas, como descrever o perfil de um chá, testar uma combinação de ingredientes ou montar um cardápio."],
    };
    if (state.answers.s2 === "prof_aprofundar") return {
      type:"informational",eyebrow:"Antes de continuar",question:"O que mais você pode criar com o repertório que já tem?",subtitle:"",showBack:true,
      bodyText:["Aprofundar seu repertório permite criar serviços que vão além do que você já oferece.","Um cliente que já contratou uma degustação pode voltar para um jantar harmonizado. Você ganha novas formas de atender e vender."],
    };
    return {
      type: "informational",
      eyebrow: "Antes de continuar",
      question: 'Todo projeto de chá exige investimento, mas o mais importante é <em>investir no lugar certo</em>.',
      subtitle: "",
      showBack: true,
      bodyText: state.answers.s2 === "prof_crescer" ? [
        "Com um negócio em andamento, vale identificar primeiro o que limita seu crescimento: oferta, canais, margem ou apresentação.",
        "Invista em conhecimento e orientação antes de gastar dinheiro com tentativas que podem ser evitadas.",
      ] : [
        "Muita gente investe primeiro em embalagem, equipamento e estoque. Quando chega a hora de vender, tem um bom chá nas mãos, mas ainda não sabe como apresentá-lo nem para quem ele faz sentido.",
        "Um bom chá e uma embalagem bonita ajudam. Para sustentar o projeto, você precisa saber quem quer atender, quanto cobrar e como mostrar a esse cliente por que seu chá vale a escolha.",
        "Invista em conhecimento antes de gastar dinheiro com tentativas que podem ser evitadas.",
      ],
    };
  }

  if (screenId === "s4b") {
    const {s1,s2,s3} = state.answers;
    if (s2 === "prof_ferramentas" && s3 === "apresentacao") return {
      type: "investment", eyebrow: "Contexto de investimento",
      question: "Quanto você considera investir para apresentar seu trabalho?",
      subtitle: "Escolha a faixa que mais combina com o que você quer fazer.",
      showBack: true,
      options: presentationBands,
    };
    const isGrowth = s2 === "prof_crescer";
    const isSpecial = s2 === "prof_aprofundar";
    const book = { key:"inv_micro", title:"Até R$ 100", desc:"Quero conhecer primeiro o mercado do chá, começando por um material de entrada." };
    const first = { key:"review_298_498", title:"R$ 298 a R$ 498", desc:hasBeginnerSommelierProfile(state) ? "Quero começar revendendo blends premium ou investir em uma Consulta Estratégica de Negócios." : "Quero uma Consulta Estratégica de Negócios para orientar meus primeiros passos." };
    const consult = { key:"ref_consulta", title:"R$ 498", desc:"Quero uma Consulta Estratégica de Negócios para tomar uma decisão concreta." };
    const focused = { key:"review_1500_2000", title:"R$ 1.500 a R$ 2.000", desc: isGrowth && s3 === "portfolio" ? "Quero estruturar minha apresentação profissional (o valor exato depende do programa indicado)." : s1 === "iniciante" ? "Quero investir no meu desenvolvimento e entender o que faz sentido para o meu momento." : "Quero investir em uma especialização (o valor exato depende do programa indicado)." };
    const bookForSpace = { ...book, desc: "Quero conhecer o mercado do chá antes de planejar meu espaço." };
    const training = s2 === "prof_formacao"
      ? { key:"ref_formacao", title:"R$ 4.400", desc:s3 === "form_ambos" ? "Quero considerar essa referência para uma formação profissional completa, contratada individualmente." : "Quero fazer uma formação profissional completa." }
      : { key:"review_3500_5000", title:"R$ 3.500 a R$ 5.000", desc:"Quero fazer uma formação profissional completa. R$ 4.400 é a referência para as formações." };
    const other = { key:"ref_planejar", title:"Outro valor ou ainda estou planejando", desc:"Quero entender meu próximo passo. Tenho outro valor em mente ou ainda estou planejando." };
    const monthly = { key:"ref_mensal", title:"R$ 300 a R$ 400 por mês", desc:"Quero considerar um investimento nessa faixa por mês." };
    return {
      type:"investment", eyebrow:"Contexto de investimento",
      question:"Quanto você considera importante investir agora no seu conhecimento em chá para avançar no seu projeto?",
      subtitle:"Considere pagamentos à vista, parcelados em um ou dois cartões ou com formas de pagamento combinadas, conforme as condições de cada programa.",
      showBack:true,
      options:isGrowth ? [consult,focused,...((s3==="escala" && state.subAnswers.sub_5 !== "ambos") || (s3==="posicionamento" && isIntroStudy(state)) ? [training] : []),other]
        : isSpecial ? [monthly,focused,other]
        : s2==="prof_formacao" ? [training,other]
        : [s3 === "espaco" ? bookForSpace : book,first,focused,training,other],
    };
  }

  return null;
}

function hasBeginnerSommelierProfile(state: DiagnosticState): boolean {
  if (state.answers.s1 !== "iniciante") return false;
  const program = chooseProgram(state);
  return !isDualResult(program) && program.slug === "atuacao-com-cha";
}

export function getInsightForS3(state: DiagnosticState): string | null {
  const intentKey = state.answers.s2;
  const q = consciousnessQuestions[intentKey];
  return q?.insight ?? null;
}

export function getInvestmentRange(key: string): string {
  const ranges: Record<string, string> = {
    review_101_399: "R$ 101 a 399",
    review_1500_2000: "R$ 1.500 a 2.000",
    review_3500_5000: "R$ 3.500 a 5.000",
    inv_micro: "até R$ 100",
    inv_entrada: "até R$ 300",
    inv_medio: "até R$ 2k",
    inv_programa: "R$ 2 mil a R$ 5 mil",
    inv_alto: "R$ 6 mil ou mais",
    ref_consulta: "R$ 498",
    ref_programa_focado: "R$ 1.500 a R$ 1.900",
    ref_formacao: "R$ 4.400",
    ref_cartao: "Cartão",
    ref_planejar: "A definir",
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
    const next = chosenValue === "iniciante" ? "s2c" : chosenValue === "estudando" ? "study_track" : "s2a";
    return { nextScreen: next, answerKey: "s1" };
  }

  if (currentScreen === "study_track") {
    return { nextScreen: "s2a", answerKey: "formacao_em_andamento" };
  }

  if (currentScreen === "s2a" || currentScreen === "s2b" || currentScreen === "s2c") {
    return { nextScreen: "s3", answerKey: "s2" };
  }

  if (currentScreen === "s3") {
    const intent = state.answers.s2;
    const key = `${intent}_${chosenValue}`;
    if (intent === "prof_crescer" && chosenValue === "posicionamento" && state.answers.s1 !== "estudando") return { nextScreen:"s5", answerKey:"s3" };
    if (intent === "prof_ferramentas" && chosenValue === "apresentacao") return { nextScreen:"s4b", answerKey:"s3" };
    if (subQuestionsMap[key]) {
      return { nextScreen: "s3b", answerKey: "s3" };
    }
    return { nextScreen: "s4", answerKey: "s3" };
  }

  if (currentScreen === "s3b") {
    return { nextScreen: state.answers.s2 === "prof_ferramentas" ? "s4a" : "s4", answerKey: "__skip__" };
  }

  if (currentScreen === "s4") {
    return { nextScreen: "s4a", answerKey: "s4" };
  }

  if (currentScreen === "s4a") {
    return { nextScreen: state.answers.s2 === "prof_ferramentas" ? "s5" : "s4b", answerKey: "__skip__" };
  }

  if (currentScreen === "s4b") {
    // A referência de investimento acompanha a devolutiva, mas não troca o perfil.
    const awaitingCopy = state.answers.s2 === "prof_ferramentas" && state.answers.s3 === "apresentacao" &&
      chosenValue !== "apresentacao_2000_2500";
    const beginner = state.answers.s1 === "iniciante";
    const formationBudget = chosenValue === "review_3500_5000";
    const mainProgram = beginner && formationBudget
      ? chooseProgram({ ...state, answers: { ...state.answers, inv: chosenValue } })
      : undefined;
    const showFormationProfile = mainProgram && !isDualResult(mainProgram) && ["atuacao-com-cha", "laboratorio-de-marcas"].includes(mainProgram.slug ?? "");
    return { nextScreen: awaitingCopy || (beginner && !formationBudget) || showFormationProfile ? "s5b" : "s5", answerKey: "inv" };
  }

  return { nextScreen: "s5", answerKey: currentScreen };
}

// --- Consciousness Questions ---

const consciousnessQuestions: Record<string, ConsciousnessQuestion> = {
  // ── PROFISSIONAL ──
  prof_aprofundar: {
    eyebrow: "Sua especialização",
    question: 'Em qual <em>frente de aprofundamento</em> você quer investir?',
    subtitle: "Escolha a que mais faz sentido para você.",
    insight:
      "Especializações ampliam seu repertório para criar experiências que os clientes ainda não conhecem. Com mais opções, você pode conquistar novos clientes e ter algo novo para oferecer a quem já compra de você.",
    options: [
      {
        key: "esp_eventos",
        title: "Eventos com Chá",
        desc: "Estruturar experiências, workshops, eventos sensoriais e brunches com padrão profissional.",
      },
      {
        key: "esp_harm",
        title: "Harmonização com Chás",
        desc: "Aprofundar a harmonização entre chás e alimentos (com a técnica Tea Mind HARCOR). Queijos, chocolates, vinhos e jantares.",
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
        key: "portfolio",
        title: "Preciso apresentar meu trabalho com mais clareza",
        desc: "Organizar meu portfólio, minha apresentação de uma página ou meu cartão digital e criar meu logo",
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
    subtitle: "Você pode escolher uma das formações ou comparar as duas com a opção que reúne ambas.",
    insight:
      "Sommelier atua, atende, cria experiências. Tea Blender cria produtos e marcas. Caminhos diferentes, e você pode ver os dois antes de decidir.",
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
        title: "Ainda não decidi, quero ver os dois caminhos",
        desc: "Quero comparar as duas formações e conhecer o Full Experience.",
      },
    ],
  },
  prof_ferramentas: {
    eyebrow: "Ferramentas de trabalho",
    question: "O que é mais urgente para o seu trabalho?",
    subtitle: "",
    insight: null,
    options: [
      {key:"ia",title:"Uma IA especializada em chá para me apoiar",desc:"Análise sensorial, formulação, precificação ou cardápio"},
      {key:"apresentacao",title:"Apresentar melhor minha marca, meus produtos e serviços",desc:"Página profissional (one page), cartão digital, portfólio, logo e manual de marca com tom de voz"},
      {key:"ferramentas_ambas",title:"Preciso dos dois",desc:"Quero apoio de uma IA e uma apresentação comercial mais clara"},
    ],
  },

  // ── ESTUDANDO ──
  estud_profissao: {
    eyebrow: "Sua atuação atual",
    question: 'Você <em>já atua</em> em alguma profissão que poderia receber o chá?',
    subtitle: "Muitos profissionais integram o chá ao que já fazem, e isso muda tudo.",
    insight: "Terapeutas, nutricionistas, chefs, professores, o chá não precisa substituir. Ele pode ampliar.",
    options: [
      { key: "sim_profissao", title: "Sim, já tenho uma profissão", desc: "Saúde, gastronomia, educação, bem-estar ou outra área" },
      { key: "transicao", title: "Estou em transição de carreira", desc: "Quero que o chá seja minha nova direção profissional" },
      { key: "comeco", title: "Estou começando do zero", desc: "Sem área definida, o chá é minha primeira escolha profissional" },
    ],
  },
  estud_produto: {
    eyebrow: "Sua ideia de produto",
    question: 'Você sabe <em>o que diferencia</em> uma marca de chá de um simples blend?',
    subtitle: "Não é uma pegadinha, é uma das chaves do negócio.",
    insight: "Blend é formulação. Marca é posicionamento, identidade, proposta de valor. São competências diferentes, e ambas têm método.",
    options: [
      { key: "nao_sei", title: "Ainda não tenho clareza sobre isso", desc: "Preciso aprender desde a base do produto" },
      { key: "sei_blend", title: "Sei criar blends, mas não sei construir a marca", desc: "Tenho a parte técnica, falta a estratégica" },
      { key: "sei_tudo", title: "Entendo os dois, preciso de execução", desc: "Tenho visão, falta o caminho para virar realidade" },
    ],
  },
  estud_negocio: {
    eyebrow: "Sua ideia de negócio",
    question: 'Qual dessas frases <em>mais se parece</em> com onde você está?',
    subtitle: "Escolha a que chega mais perto do que você sente hoje.",
    insight: "A maioria das pessoas que quer empreender com chá começa com uma ideia, mas sem saber qual modelo de negócio faz sentido para ela.",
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
    insight: "O chá tem uma característica rara: ele amplifica profissões. Ele não precisa ser uma ruptura, pode ser uma expansão.",
    options: [
      { key: "sim_area", title: "Sim, trabalho em saúde, bem-estar ou gastronomia", desc: "Nutrição, terapias, cozinha profissional, sommellerie e educação nessas áreas" },
      { key: "outra_area", title: "Trabalho em outra área e quero migrar", desc: "CLT ou outra profissão, quero uma transição real" },
      { key: "sem_area", title: "Ainda estou definindo minha carreira", desc: "O chá pode ser minha primeira direção profissional" },
    ],
  },
  inic_produto: {
    eyebrow: "Sua visão de produto",
    question: 'Como está sua ideia de <em>marca ou produto</em> hoje?',
    subtitle: "Sem julgamento, cada estágio tem o próximo passo certo.",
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
      { key: "espaco", title: "Um espaço físico: casa de chá, boutique ou chazeria", desc: "Quero um lugar com identidade e atmosfera" },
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
  "Tea Box com chás importados de alta gama",
  "Onboarding estratégico",
  "Smart Journey | Mapa de atuação Tea Mind",
  "2 sessões estratégicas ao longo da jornada",
  "Acesso estendido ao conteúdo, 24 meses",
  "Certificação após aprovação nas provas intermediárias e finais",
];

const ATUACAO_HOW =
  "O programa parte de uma base técnica e profissional consistente, mas a forma como essa jornada se organiza ganha direção a partir da realidade de cada aluno. No onboarding, mapeamos contexto, objetivos, repertório e possibilidades. O Smart Journey organiza esse olhar em um mapa personalizado, e as sessões estratégicas ajudam você a transformar a formação em um caminho aplicável ao tipo de atuação que você deseja construir.";

const LAB_FOR_WHOM = [
  "Deseja criar uma linha de chás com assinatura própria, visão de mercado e valor percebido",
  "Quer desenvolver blends de padrão premium e de luxo, com critério técnico e assinatura própria",
  "Busca transformar uma ideia em produto vendável, e não apenas em uma mistura artesanal sem direção",
  "Gosta de unir criatividade, técnica e estratégia na criação de produtos",
  "Entende que desenvolver uma linha de chá exige conhecimento sério sobre formulação, mercado, critérios regulatórios e estrutura de negócio",
];

const LAB_INCLUDES = [
  "Formação em Tea Blender",
  "Tea Box com blends importados premium",
  "Onboarding estratégico",
  "Smart Journey | Mapa de marca e produto",
  "2 sessões estratégicas ao longo da jornada",
  "Acesso estendido ao conteúdo, 24 meses",
  "Certificação após aprovação do seu blend profissional",
];

const LAB_HOW =
  "O programa parte de uma base sólida de formação em tea blending com técnicas avançadas de blending, com referências como Dammann Frères, Twinings e Tea Shop. A jornada ganha direção a partir da realidade de cada aluno. No onboarding, mapeamos objetivos, momento, contexto, capacidade de investimento e o tipo de produto ou marca que a pessoa deseja construir. O Smart Journey organiza esse olhar em um mapa personalizado, e as sessões estratégicas ajudam a transformar a formação em um caminho aplicável à criação da linha, ao posicionamento da marca e à entrada no mercado.";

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
  "Master em Harmonização",
  "2 Tea Boxes com chás e blends importados de alta gama, uma de cada formação principal",
  "Onboarding estratégico",
  "Smart Journey | Mapa estratégico Tea Mind",
  "6 Encontros de Arquitetura Estratégica",
  "Acesso vitalício ao conteúdo e às atualizações",
  "36 meses para utilizar os Encontros de Direcionamento Estratégico",
  "Acesso à comunidade exclusiva Tea Mind Society",
];

const FULL_HOW =
  "O Full Experience parte de uma jornada robusta de formação e especializações, mas ganha direção a partir da realidade de cada aluno. No onboarding, mapeamos contexto, objetivos, ambição e possibilidades. O Smart Journey organiza esse olhar em um mapa estratégico personalizado, e os Encontros de Arquitetura Estratégica ajudam a transformar estudo em construção real, apoiando decisões importantes ao longo de até 36 meses, conforme a evolução de cada pessoa.";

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

const ARQUITETURA_PROFILE_COPY = "No Arquitetura Comercial do Chá, você aprende a criar as ferramentas para apresentar seu trabalho de maneira elegante e profissional. Imagine enviar um orçamento em um PDF simples ou um cliente buscar seu nome no Google e não encontrar você. Crie seu site (one page), seu logo, seu portfólio e seu brand book com a sua voz. Assim, ao lançar um serviço, apresentar um produto ou propor uma consultoria, toda a sua comunicação comercial fala a mesma língua.";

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
    title: "Harmonização com Chás:\na arte e a ciência por trás.",
    desc: "Especialização para profissionais que desejam dominar harmonização entre chás e alimentos, com a técnica HARCOR desenvolvida pela professora Carol Tavares.",
    program: "Especialização em Harmonização com Chás",
    subtitle: "Especialização",
    tagline: "Repertório técnico para experiências sensoriais sofisticadas",
    longDescription: [
      "A harmonização com chás é uma das competências mais relevantes para quem atua com hospitalidade, gastronomia, eventos, consultorias, experiências premium e curadoria sensorial.",
      "Aprofunda critérios técnicos, culturais e sensoriais para criar combinações com lógica, beleza e diferenciação real, incluindo a técnica HARCOR, que amplia o olhar tradicional da harmonização.",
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
      "Estrutura: Aula 1, Fundamentos da Análise Sensorial · Aula 2, Fundamentos da Neurogastronomia · Aula 3, Os 5 Sentidos · Aula 4, Comportamento Alimentar · Aula 5, Fitoquímica Sensorial · Aula 6, Camellia sinensis · Aula 7, Harmonização · Aula 8, Design Sensorial e Posicionamento Profissional.",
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
    program: "Combo Tea Mind IAs, Plano Anual",
    subtitle: "Sensory + Blend + Business AI",
    tagline: "Acesso completo às três IAs com desconto",
    longDescription: [
      "As IAs da Tea Mind foram desenvolvidas exclusivamente para o mercado de chá, com bases proprietárias de aromas, sabores, fitoquímica e estratégia comercial.",
      "Você pode contratar mensalmente cada IA por R$ 70 a 75/mês ou economizar com o plano anual do combo completo.",
    ],
    includes: ["Sensory AI, análise sensorial assistida", "Blend AI, formulação inteligente", "Business AI, estratégia e precificação"],
    price: "R$ 1.100 por ano",
    installments: "12x R$ 117,14 no cartão (R$ 1.405,68 no total)",
    link: "https://pay.hotmart.com/H104735466M",
    cta: "Quero o combo anual",
    secondary: [
      { name: "Sensory AI individual", price: "R$ 70/mês", slug: "ia-sensory" },
      { name: "Blender AI individual", price: "R$ 70/mês", slug: "ia-blender" },
      { name: "Business AI individual", price: "R$ 75/mês", slug: "ia-business" },
    ],
    note: "Acesso exclusivo para sommeliers, tea blenders e profissionais do chá.",
    slug: "ias",
  },

  // ── Programas Profissionalizantes ──
  atuacao: {
    badge: "Programa Profissionalizante",
    title: "Atue com chá com\nprofundidade e direção real.",
    desc: "Nosso programa de formação profissional e acompanhamento estratégico para quem deseja atuar com chá com mais segurança, direção e visão de mercado.",
    program: "Formação Profissional de Sommelier de Chá e Tea Barista",
    subtitle: "Sommelier de Chá",
    tagline: "Sommelier de Chá & Tea Barista + Onboarding + Smart Journey",
    longDescription: [
      "Você ingressa na formação de Sommelier de Chá & Tea Barista empreendedor e desenvolve sua trajetória ao longo de uma jornada acompanhada por onboarding estratégico, Smart Journey e sessões estratégicas aplicadas à sua realidade.",
      "Uma formação profissional robusta, desenvolvida para quem deseja atuar com chá com profundidade, seriedade e visão de mercado, e não apenas ter um contato introdutório com o tema.",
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
    desc: "Nosso programa de formação profissional e acompanhamento estratégico para quem deseja criar uma linha de chás com assinatura própria, padrão premium e de luxo e posicionamento de mercado.",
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

  consulta: {
    badge: "Estratégia para o seu projeto",
    title: "Saiba o que priorizar no seu negócio de chá",
    desc: "Em uma sessão individual com Carla Vicente, você trabalha uma decisão concreta de um projeto ou negócio em andamento e sai sabendo o que fazer primeiro.",
    program: "Consulta Estratégica com Carla Vicente",
    tagline: "Uma sessão individual de 90 a 120 minutos.",
    includes: ["Análise de uma decisão do seu projeto", "Prioridades para os próximos passos"],
    price: "R$ 498",
    cta: "Pagar a consulta pela InfinitePay",
    link: "https://link.infinitepay.io/teamindhub/VC1D-KgFzKKUMdP-498,00",
    secondary: [],
    note: "",
    slug: "consulta-estrategica",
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
    note: "Para quem já tem um negócio de chá rodando, mesmo que travado.",
    slug: "sprint-smart",
  },
  arquitetura: {
    badge:"Arquitetura Comercial",
    title:"Apresente seu trabalho com elegância e deixe uma impressão à altura do que você oferece.",
    desc:"Estruture sua marca, crie seu logo e apresente seus produtos, serviços e experiências com uma comunicação à altura do seu trabalho.",
    program:"Arquitetura Comercial do Chá",
    profileReading: ARQUITETURA_PROFILE_COPY,
    tagline:"Da voz da marca a uma apresentação comercial clara e elegante",
    longDescription:["Em seis encontros práticos, você aprende a construir os materiais para apresentar seu trabalho com clareza a clientes e parceiros."],
    includes:[
      "Manual de Marca: paleta, arquétipo, tom de voz e direção de comunicação",
      "Portfólio Comercial: seus serviços, produtos e experiências apresentados com clareza",
      "Pitch de Vendas: uma forma simples e natural de explicar o que você faz e despertar interesse",
      "Script de Apresentação: um roteiro para WhatsApp, e-mail, reuniões e propostas",
      "Bio Profissional: estratégica e objetiva para clientes em potencial",
      "Cartão Digital: para apresentar seu trabalho em qualquer contexto",
      "Página Profissional: reunindo sua apresentação, portfólio e formas de contato",
    ],
    price:"R$ 1.998",installments:"12x R$ 212,77",
    link:"https://pay.hotmart.com/B105617797K?country=BR",cta:"Inscreva-se no Arquitetura Comercial do Chá",
    secondary:[],note:"R$ 2.553,24 no total se parcelado em 12 vezes.",slug:"arquitetura-comercial",
  },
  full: {
    badge: "Programa Premium",
    title: "A jornada mais completa\ndo Tea Mind.",
    desc: "Programa premium de formação aprofundada e direção estratégica. Reúne todas as formações, especializações e Encontros de Arquitetura Estratégica, com acesso vitalício ao conteúdo e às atualizações.",
    program: "Tea Mind Full Experience",
    tagline: "Atuação + Laboratório + Especializações + 6 Encontros estratégicos",
    longDescription: [
      "No Tea Mind Full Experience, o aluno percorre a jornada mais completa do hub, reunindo formações, especializações e Encontros de Arquitetura Estratégica para transformar conhecimento em construção real.",
      "Profundidade técnica, visão de mercado e direção aplicada ao que deseja desenvolver, em um nível mais amplo, consistente e integrado dentro do universo do chá.",
    ],
    forWhom: FULL_FOR_WHOM,
    includes: FULL_INCLUDES,
    howItWorks: FULL_HOW,
    price: "R$ 9.080",
    installments: "12x R$ 966,93",
    link: "https://pay.hotmart.com/W105798749J?country=BR",
    cta: "Quero o Full Experience",
    secondary: [
      { name: "Tea Mind Atuação com Chá", price: "R$ 4.400", slug: "atuacao-com-cha" },
      { name: "Tea Mind Laboratório de Marcas de Chá", price: "R$ 4.400", slug: "laboratorio-de-marcas" },
      { name: "Iced Tea Academy", price: "R$ 287", slug: "iced-tea-academy" },
    ],
    note: "Acesso vitalício ao conteúdo e às atualizações, com 36 meses para utilizar os seis encontros estratégicos.",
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
      { name: "Livro Como começar a trabalhar com chá", price: "R$ 44", slug: "livro" },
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
    badge: "Primeiro passo no mercado do chá",
    title: "Como começar a trabalhar com chá.",
    desc: "Um guia de mercado para começar com serviços, revenda ou marca própria. Entenda como cada caminho funciona e decida onde vale investir antes de escolher uma formação, comprar estoque ou criar uma marca.",
    program: "Livro: Como começar a trabalhar com chá",
    tagline: "Um guia de mercado para começar com serviços, revenda ou marca própria.",
    longDescription: [
      "Se você se imagina criando experiências, vendendo chás prontos ou desenvolvendo uma marca, o guia ajuda a entender o que cada caminho exige antes de investir.",
      "É uma leitura de mercado, não um curso de preparo, formulação ou formação profissional.",
    ],
    includes: ["Versão digital", "Acesso imediato"],
    price: "R$ 44",
    installments: "6x R$ 8,39 ou à vista com desconto",
    link: "https://pay.hotmart.com/N104679310G?off=yd9feup8",
    cta: "Quero o livro",
    secondary: [],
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
    installments: "12x de R$ 20,98 ou R$ 197 à vista",
    link: "https://pay.hotmart.com/I104532004B?off=8h3bcu33&country=BR",
    cta: "Quero começar",
    secondary: [
      { name: "Livro Como começar a trabalhar com chá", price: "R$ 44", slug: "livro" },
    ],
    note: "Ideal antes de qualquer formação avançada.",
    slug: "xicara-perfeita",
  },
  ia_sensory: {
    badge: "Ferramenta de IA",
    title: "Sensory AI",
    desc: "Para o olhar, o nariz e o paladar treinado.",
    program: "Tea Mind | Sensory AI",
    tagline: "",
    includes: ["Análises sensoriais com linguagem técnica", "Cartas de chás para restaurantes e hotéis", "Harmonizações por perfil aromático"],
    price: "R$ 600/ano",
    cta: "Quero Sensory AI anual",
    subscriptionPlans: {
      name: "Sensory AI", monthlyPrice: "R$ 70,00", 
      monthlyLink: "https://pay.hotmart.com/R104714810A?off=tccxvcz3&country=BR",
      annualLink: "https://pay.hotmart.com/R104714810A?off=91wp1pwp&country=BR",
    },
    secondary: [{ name: "Combo Tea Mind IAs, Plano Anual", price: "R$ 1.100/ano", slug: "ias" }],
    note: "",
    slug: "ia-sensory",
  },
  ia_blender: {
    badge: "Ferramenta de IA",
    title: "Blender AI",
    desc: "Para quem cria produto com intenção.",
    program: "Tea Mind | Blender AI",
    tagline: "",
    includes: ["Desenvolvimento de blends autorais", "Ajuste de proporções e equilíbrio sensorial", "Diluição e fixação de aromas", "Orientação sobre normas da Anvisa"],
    price: "R$ 600/ano",
    cta: "Quero Blender AI anual",
    subscriptionPlans: {
      name: "Blender AI", monthlyPrice: "R$ 70,00", 
      monthlyLink: "https://pay.hotmart.com/Q104723929R?off=x5mb43ov&country=BR",
      annualLink: "https://pay.hotmart.com/Q104723929R?off=57g1hghd&country=BR",
    },
    secondary: [{ name: "Combo Tea Mind IAs, Plano Anual", price: "R$ 1.100/ano", slug: "ias" }],
    note: "",
    slug: "ia-blender",
  },
  iced_tea: {
    badge: "Curso de Especialização",
    title: "Iced Tea Academy:\ninteligência e arquitetura de chás gelados.",
    desc: "Imersão prática e estratégica dedicada ao universo dos chás gelados, da criação de sabores e apresentações diferenciadas à construção de produtos alinhados ao consumidor moderno.",
    program: "Iced Tea Academy",
    subtitle: "Inteligência e Arquitetura de Chás Gelados",
    tagline: "Pense o chá como produto e o produto como negócio",
    longDescription: [
      "O Iced Tea Academy é uma imersão prática e estratégica dedicada ao universo dos chás gelados, desde a criação de sabores e apresentações diferenciadas até a construção de produtos alinhados às expectativas do consumidor moderno.",
      "Engenharia de Cardápios: desenvolvimento de receitas que conversam com tendências de consumo e posicionamento de marca. Técnicas de Preparação e Consistência: métodos avançados para dominar desde infusões frias até combinações inovadoras que se destacam em cardápios e coquetelaria.",
      "Estratégias Comerciais Aplicadas: como transformar o iced tea em um ativo de negócio, escalável, memorável e lucrativo. Construção de Propostas Irresistíveis: do cardápio à embalagem, do naming à narrativa que vende no ponto de venda.",
      "Este curso não é sobre 'fazer chá gelado'. É sobre pensar o chá como produto e o produto como negócio, uma abordagem que já diferencia marcas emergentes no mercado global.",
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
      "Formação aplicada que combina engenharia de cardápios, técnicas de preparação, estratégia comercial e construção de propostas, para você liderar no ecossistema de chá gelado e bebidas inovadoras.",
    price: "R$ 287",
    installments: "12x R$ 30,56 ou à vista com desconto",
    link: "https://pay.hotmart.com/T104512387W",
    cta: "Quero o Iced Tea Academy",
    secondary: [
      { name: "A Xícara de Chá Perfeita", price: "R$ 197", slug: "xicara-perfeita" },
      { name: "Livro Como começar a trabalhar com chá", price: "R$ 44", slug: "livro" },
    ],
    note: "Vale para qualquer perfil, o filtro principal é o seu momento de investimento.",
    slug: "iced-tea-academy",
  },
  ia_business: {
    badge: "Ferramenta de IA",
    title: "Business AI",
    desc: "Para quem quer crescer com estratégia.",
    program: "Tea Mind | Business AI",
    tagline: "",
    includes: ["Planos de negócio para o setor de chá", "Precificação de produtos e serviços", "Análise de mercado e posicionamento", "Estratégias de crescimento e expansão"],
    price: "R$ 600/ano",
    cta: "Quero Business AI anual",
    subscriptionPlans: {
      name: "Business AI", monthlyPrice: "R$ 75,00", 
      monthlyLink: "https://pay.hotmart.com/A104733041Q?off=pp3v8i9h&country=BR",
      annualLink: "https://pay.hotmart.com/A104733041Q?off=4qcpbc0v&country=BR",
    },
    secondary: [{ name: "Combo Tea Mind IAs, Plano Anual", price: "R$ 1.100/ano", slug: "ias" }],
    note: "",
    slug: "ia-business",
  },
};

// --- Routing ---

/** Mapa S3 (prof_aprofundar) → key do programa */
const ESPECIALIZACAO_MAP: Record<string, string> = {
  esp_eventos: "esp_eventos",
  esp_harm: "esp_harm",
};

function chooseProgram(state: DiagnosticState): ProgramResult {
  const a = state.answers;
  const rel = a.s1;
  const int = a.s2;
  const con = a.s3;

  // ──────────────────────────────────────
  // PROFISSIONAL e ESTUDANDO (mesma trilha • ambos passam por s2a/prof_*)
  // ──────────────────────────────────────
  if (rel === "profissional" || rel === "estudando") {
    // 1) APROFUNDAR / ESPECIALIZAR
    if (int === "prof_aprofundar") {
      if (con === "esp_harm" && isIntroStudy(state)) return programs.esp_eventos;
      const key = ESPECIALIZACAO_MAP[con];
      if (key && programs[key]) return programs[key];
      return programs.esp_eventos;
    }

    // 2) CRESCER NEGÓCIO
    if (int === "prof_crescer") {
      if (con === "portfolio") return programs.arquitetura;
      if (con === "escala") {
        const form = state.subAnswers.sub_5;
        const goal = state.subAnswers.sub_7;
        if (goal === "eventos") return programs.esp_eventos;
        if (goal === "harm" && !isIntroStudy(state) && form && form !== "sem_formacao") return programs.esp_harm;
        if (goal === "formular" && form !== "blender" && form !== "ambos") return programs.laboratorio;
        if (goal === "servico" && form !== "sommelier" && form !== "ambos") return programs.atuacao;
      }
      return programs.consulta;
    }

    // 3) FAZER OUTRA FORMAÇÃO (única porta para Atuar/Marca/Full)
    if (int === "prof_formacao") {
      if (con === "form_sommelier") return programs.atuacao;
      if (con === "form_blender") return programs.laboratorio;
      return {
        dual: true,
        intro:
          "Compare os caminhos pelo trabalho que você quer fazer: atender e criar experiências, desenvolver uma linha própria ou reunir as duas formações no Full Experience. A referência de investimento da pergunta anterior era para uma formação individual.",
        programs: [
          programs.atuacao,
          programs.laboratorio,
          { ...programs.full, cta: "Conhecer o Full Experience", secondary: [] },
        ],
      };
    }

    // 4) FERRAMENTAS DE IA
    if (int === "prof_ferramentas") {
      if (con === "apresentacao") return programs.arquitetura;
      const key = state.subAnswers.sub_0;
      const eligible = isStudyingSpecialist(state) ? ["ia_sensory", "ia_business"] : ["ia_sensory", "ia_blender", "ia_business"];
      const tool = typeof key === "string" && eligible.includes(key) ? programs[key] : programs[eligible[0]];
      if (con === "ferramentas_ambas") return {dual:true, intro:"Comece pela ferramenta que resolve a necessidade imediata e use a Arquitetura Comercial para apresentar melhor seu trabalho. São duas ofertas independentes.", programs:[programs.arquitetura,tool]};
      return tool;
    }
  }

  // (Bloco antigo de "estudando" com chaves estud_* removido • agora unificado acima.)

  // ──────────────────────────────────────
  // INICIANTE: programa principal definido pela intenção e pelo contexto.
  // ──────────────────────────────────────
  if (rel === "iniciante") {
    const model = state.subAnswers.sub_0;
    if (int === "inic_produto" && (model === "terceirizando" || model === "revenda")) return programs.atuacao;
    if (int === "inic_produto" && model !== "eu_mesma") return {dual:true,intro:"Você ainda está escolhendo como atuar. Compare a formação para serviços e curadoria com a formação para criar as próprias formulações.",programs:[programs.atuacao,programs.laboratorio]};
    if (int === "inic_negocio" && con === "digital") return programs.atuacao;
    return buildIniciantePrincipal(int, con);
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

// A recomendação vem da intenção e do contexto. A referência financeira ajusta só a orientação.
function buildIniciantePrincipal(int: string, con: string): ProgramResult {
  return programs[pickInicianteMainKey(int, con)];
}

function describeProfile(program: ProgramData, a: DiagnosticState["answers"]): string {
  if (program.slug === "atuacao-com-cha") {
    const goal = a.s2 === "inic_profissao"
      ? a.s3 === "outra_area"
        ? "Você quer construir uma segunda carreira com chá. Pode começar a estudar e testar seus primeiros serviços enquanto ainda trabalha na área atual."
        : a.s3 === "sim_area"
          ? "O chá pode ampliar o trabalho que você já faz. Há profissionais, como massoterapeutas e terapeutas holísticos, que usam esse repertório para criar experiências e enriquecer seu atendimento."
          : "O chá pode ser sua primeira direção profissional. Durante a formação, você pratica técnicas de preparo e pode testar pequenos workshops e palestras. Os primeiros certificados são Professor de Cultura do Chá e Especialista em Chás Gelados."
      : a.s3 === "espaco"
        ? "Você quer receber clientes em um espaço onde o chá faz parte da experiência."
        : "Você quer trabalhar com chá como serviço, oferecendo experiências, atendimento ou curadoria.";
    return goal + " Na Formação Profissional de Sommelier de Chá e Tea Barista, você aprende a selecionar, preparar e apresentar chás com segurança, além de criar cartas, elaborar drinks e harmonizar chás com alimentos como queijos e chocolates. Com esse repertório, você consegue escolher que serviço oferecer e a quem.";

  }
  if (program.slug === "laboratorio-de-marcas") {
    const goal = a.s3 === "nenhuma"
      ? "Você quer criar uma linha própria, mas ainda está definindo a ideia."
      : "Você quer transformar sua própria linha de chás em um produto para o mercado.";
    return goal + " Na trajetória de Tea Blender, você passa de uma ideia de blend para uma linha com assinatura própria, com receitas e fórmulas próprias que você consegue reproduzir e guardar como seu segredo. Você também aprende a posicionar sua marca e mostrar por que os clientes escolheriam seus chás em vez dos de outras marcas.";
  }
  if (program.slug === "especializacao-eventos") return "Você quer transformar seu repertório em eventos que as pessoas queiram contratar. O ganho é saber desenhar o formato, conduzir a experiência e apresentar o que o cliente recebe.";
  if (program.slug === "especializacao-harmonizacao") return "Você quer sair de combinações por tentativa e erro e criar harmonizações com método. Este caminho pede formação profissional em chá já concluída.";
  if (program.slug === "arquitetura-comercial") return ARQUITETURA_PROFILE_COPY;
  if (program.slug === "consulta-estrategica") {
    const issue = a.s3 === "posicionamento" ? "Você já vende ou quer vender chá online e as vendas ainda são poucas. Na consulta com Carla Vicente, o ponto de partida é olhar seus produtos, sua oferta e seus canais para identificar onde a venda trava."
      : a.s3 === "vendas" ? "Você quer conquistar novos pontos de venda ou depender menos da consignação. Vamos olhar sua oferta, suas parcerias e a forma como negocia com lojistas."
      : a.s3 === "estrutura" ? "Você já toca um negócio de chá e sente falta de estrutura."
      : "Você já tem um projeto de chá e precisa escolher como avançar.";
    return issue + " Uma consulta pode ajudar a escolher a prioridade e organizar os próximos passos sem começar outra formação por padrão.";
  }
  return "";
}

export function getProgram(state: DiagnosticState): ProgramResult {
  const result = chooseProgram(state);
  const a = state.answers;
  const isEntry = a.inv === "inv_micro";
  const prohibited = new Set(["especializacao-neurogastronomia", "sprint-smart", "xicara-perfeita","starter"]);
  const blockedSecondarySlugs = isIntroStudy(state) ? ["especializacao-harmonizacao"] : [];
  for (const slug of blockedSecondarySlugs) prohibited.add(slug);
  const adapt = (program: ProgramData): ProgramData => {
    const novice = a.s1 === "iniciante";
    const isTraining = ["atuacao-com-cha", "laboratorio-de-marcas"].includes(program.slug ?? "");
    const showBook = novice && isTraining && a.inv !== "review_3500_5000";
    const secondary = isTraining || isEntry || program.slug === "consulta-estrategica"
      ? []
      : program.secondary.filter(item => !prohibited.has(item.slug ?? "") && item.slug !== "livro" &&
        (!isStudyingSpecialist(state) || !["ia-blender", "ias"].includes(item.slug ?? "")));
    return {
      ...program,
      profileReading: program.slug==="atuacao-com-cha" && a.s2==="inic_produto" && ["revenda","terceirizando"].includes(String(state.subAnswers.sub_0))
        ? "Você quer trabalhar com chás de qualidade sem formular os próprios blends. Na Formação Profissional de Sommelier de Chá e Tea Barista, você ganha repertório para selecionar chás, apresentá-los ao cliente e desenvolver seu negócio."
        : describeProfile(program,a),
      investmentNote: undefined,
      blockedSecondarySlugs,
      secondary: showBook
        ? [{ name: "Guia Como começar a trabalhar com chá", price: programs.livro.price, slug: "livro", reason: "Compare caminhos em serviços, revenda e marca própria para decidir onde vale investir seu tempo e dinheiro." }]
        : secondary,
    };
  };
  if (a.s2 === "prof_crescer" && a.inv === "ref_consulta" && !isDualResult(result) && result.slug !== "consulta-estrategica") {
    return {
      dual: true,
      intro: `De acordo com o seu objetivo, ${result.program} é o programa indicado para desenvolver seu trabalho. Para o investimento que você considera neste momento, recomendamos também uma Consulta Estratégica de Negócios com Carla Vicente para orientar suas próximas decisões.`,
      programs: [adapt(programs.consulta), adapt(result)],
    };
  }
  return isDualResult(result) ? { ...result, programs: result.programs.map(adapt) } : adapt(result);
}

// --- Entry Result (low investment: inv_micro / inv_entrada) ---

export function buildEntryResult(state: DiagnosticState): EntryResult {
  if (state.answers.s2 === "prof_ferramentas" && state.answers.s3 === "apresentacao") {
    const complete = state.answers.inv === "apresentacao_5000_10000";
    const message = complete
      ? "Olá! Fiz o diagnóstico da Tea Mind e gostaria de conversar sobre um projeto completo de site e apresentação de marca."
      : "Olá! Fiz o diagnóstico da Tea Mind e gostaria de conversar sobre a criação de um site para minha marca.";
    return {
      title: complete ? "Quero contratar um projeto completo" : "Quero receber meu site pronto (já tenho marca e logo)",
      desc: complete
        ? "Para quem já vende bem ou está criando um projeto robusto. Seu projeto pode reunir páginas para produtos e serviços, materiais de marca, como logo e brand book, e consultoria para orientar o registro da marca."
        : "Uma página elegante ajuda o cliente a entender o que você oferece e a encontrar o caminho para falar com você. Se amanhã seu Instagram sair do ar, seu site pode continuar sendo encontrado pelo Google. Ter um endereço próprio evita depender só do WhatsApp e das redes sociais para ser visto.",
      bridge: complete
        ? "Pelo WhatsApp, a gente define as prioridades antes de montar a proposta."
        : "Fale com nossa equipe pelo WhatsApp. Vamos entender seu projeto para preparar um orçamento detalhado, sem compromisso.",
      cards: [],
      contact: {
        label: complete ? "Conversar sobre meu site/projeto no WhatsApp" : "Conversar sobre meu site no WhatsApp",
        url: `https://wa.me/5521981126981?text=${encodeURIComponent(message)}`,
      },
    };
  }
  const result = getProgram(state);
  const items = isDualResult(result) ? result.programs : [result];
  const recommendedProgram = items.map(p => p.program).join(" + ");
  if (state.answers.s1 === "iniciante") {
    const { s2, s3, inv } = state.answers;
    const former = items[0];
    const compare = items.length > 1;
    const box = s3 === "espaco";
    const blenderProfile = !compare && former.slug === "laboratorio-de-marcas";
    const sommelierProfile = !compare && former.slug === "atuacao-com-cha";
    const formationBand = (inv === "review_3500_5000" || inv === "ref_planejar") && (sommelierProfile || blenderProfile);
    const firstStepsBand = inv === "review_298_498";
    const showStarter = firstStepsBand && !compare && former.slug === "atuacao-com-cha";
    const eventsBand = inv === "review_1500_2000" && !compare && former.slug === "atuacao-com-cha";
    const direct = !eventsBand && s2 === "inic_produto" && s3 === "clara" && inv === "review_1500_2000";
    const eventsSpecialization = {
      ...programs.esp_eventos,
      program: "Especialização em Eventos e Experiências com Chá",
      desc: "Se você já tem uma boa base em chás e quer criar experiências para clientes, aprenda a planejar, precificar e conduzir workshops, degustações e eventos com padrão profissional. Se ainda precisa ganhar segurança no preparo, na degustação e no serviço, o Atuação com Chá é o caminho para construir essa base.",
      price: "R$ 1.520",
      installments: "12x de R$ 161,87 ou R$ 1.520 à vista",
      link: "https://pay.hotmart.com/L104513681S?off=7fonwm91&country=BR",
      cta: "Quero me especializar em eventos",
    };
    const firstStepsConsultation = {
      ...programs.consulta,
      program: "Consulta Estratégica de Negócios com Carla Vicente",
      desc: "Em uma sessão individual, entenda onde sua ideia se encaixa no mercado do chá e defina o que vale testar primeiro, antes de investir em estoque, estrutura ou formação.",
    };
    const starter: EntryProduct = {
      name: "Tea Mind Starter | Primeiros Passos para Vender Chá com Segurança",
      desc: "Comece revendendo chás e blends premium de outras marcas. Você aprende a escolher bons produtos e a apresentá-los aos seus clientes, sem precisar criar fórmulas, embalagens ou rótulos próprios.",
      includes: [
        "Curadoria de fornecedores, marcas e blends premium para revenda",
        "Curso A Xícara de Chá Perfeita, para escolher, preparar e apresentar chás com segurança",
        "Guia digital Como começar a trabalhar com chá",
        "Mapa de marcas brasileiras para revenda",
        "Aula sobre as tendências do mercado de chá no Brasil",
      ],
      price: "R$ 296",
      installments: "12x de R$ 31,52 ou R$ 296 à vista",
      cta: "Quero começar com o Starter",
      slug: "starter",
      link: "https://pay.hotmart.com/I105847697F?country=BR",
    };
    const next = formationBand ? [] : firstStepsBand
      ? [firstStepsConsultation]
      : eventsBand ? [eventsSpecialization] : direct ? [programs.consulta] : [programs.livro];
    const profileDescription = compare
      ? "Você quer trabalhar com uma linha de chás e ainda está decidindo como. A formação de Sommelier de Chá e Tea Barista desenvolve curadoria e serviço. O Laboratório de Marcas de Chá é o caminho de Tea Blender para quem quer formular os próprios blends."
      : former.profileReading || former.desc;
    const bridge = formationBand ? "" : inv === "ref_planejar"
      ? "Quando você tiver um orçamento definido, retome a formação indicada para seu perfil. A equipe pode esclarecer as opções e condições."
      : firstStepsBand
        ? showStarter
          ? "Comece com o Starter se quer revender chás premium. Se precisa de orientação para tomar uma decisão sobre seu projeto, converse com a Carla."
          : "Converse com a Carla para entender o mercado e decidir o que vale testar primeiro no seu projeto."
      : direct
        ? "Traga sua ideia para a consulta e descubra o que vale testar primeiro. A formação profissional continua sendo um caminho para depois."
        : inv === "inv_micro"
          ? "A formação indicada exige um investimento maior. Com até R$ 100, o guia ajuda a entender o mercado antes de assumir gastos com estoque, estrutura ou formação."
          : "Essa faixa não cobre a formação indicada. O guia ajuda a entender o mercado e a decidir onde vale investir antes de escolher uma formação.";
    const showFullSommelier = !direct && sommelierProfile;
    return {
      title: showFullSommelier ? "Seu perfil é Sommelier de Chá"
        : blenderProfile ? "Seu perfil é Tea Blender"
        : box ? "Planeje seu espaço de chá antes de investir"
        : compare ? "Entenda qual papel você quer ter no mercado do chá"
        : s2 === "inic_produto" ? "Trabalhe com chás de qualidade sem formular seus blends"
        : "Transforme seu interesse por chá em atuação profissional",
      desc: showFullSommelier || blenderProfile ? "" : profileDescription,
      profileBeforeOffer: showFullSommelier ? {
        summary: "O Sommelier é o profissional mais completo no serviço de chás. Nessa atuação, você pode:",
        capabilities: [
          "Selecionar, preparar e apresentar chás quentes e gelados com segurança.",
          "Criar cartas de chás e elaborar drinks.",
          "Harmonizar chás com queijos, chocolates, sobremesas, sushi e outros alimentos.",
          "Realizar workshops sensoriais, de bem-estar e de cultura do chá.",
          "Oferecer consultoria para cafeterias, entre outras possibilidades.",
        ],
        closing: "Você pode começar a atuar sem ter um espaço físico próprio.",
      } : blenderProfile ? {
        summary: "Você quer formular seus próprios blends. Como Tea Blender, você pode transformar uma ideia de sabor em um produto com assinatura própria:",
        capabilities: [
          "Escolher os chás e ingredientes e testar as proporções até chegar ao perfil sensorial que você imaginou.",
          "Registrar a fórmula para reproduzir o mesmo blend com consistência a cada lote.",
          "Desenvolver uma linha autoral e explicar aos clientes o que diferencia seus chás.",
        ],
        closing: "Seu caminho é aprender a criar o produto, da formulação ao lançamento da marca.",
      } : undefined,
      offerIntro: eventsBand ? "Quer transformar o que já sabe sobre chá em experiências que você pode oferecer aos seus clientes?" : firstStepsBand ? bridge : undefined,
      fullProgram: showFullSommelier ? {
        ...former,
        title: "Tea Mind Atuação com Chá\nSommelier de Chá &amp; Tea Barista",
        profileReading: undefined,
        investmentNote: undefined,
        secondary: [],
        cta: "Quero me inscrever no Atuação com Chá",
        note: "",
      } : blenderProfile ? {
        ...former,
        title: "Tea Mind Laboratório de Marcas de Chá\nTea Blender Empreendedor",
        profileReading: undefined,
        investmentNote: undefined,
        secondary: [],
        cta: "Quero me inscrever no Laboratório de Marcas de Chá",
        note: "",
      } : undefined,
      cards: [...(showStarter ? [starter] : []), ...next.map(step => ({name: step.program, price: step.price, installments: step.installments,
        desc: step.desc, cta: step.cta, slug: step.slug, link: step.link}))],
      bridge,
      recommendedProgram,
    };
  }
  return { title:items[0].title, desc:items[0].profileReading || items[0].desc,
    cards:items.map(p=>({name:p.program,price:p.price,desc:p.desc,cta:p.cta,slug:p.slug,link:p.link,installments:p.installments})),bridge:items[0].investmentNote || "" };
}

export function createInitialState(): DiagnosticState {
  return { history: [], answers: {}, subAnswers: {}, currentScreen: "welcome", subIndex: 0 };
}

