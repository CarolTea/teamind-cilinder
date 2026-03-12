// ============================================================
// TEA MIND BUSINESS HUB — DIAGNOSTIC ENGINE
// ============================================================

export type Answer = {
  level: number;
  optionIndex: number;
  optionLabel: string;
};

export type Profile =
  | "explorador"
  | "futuro_profissional"
  | "criador_produto"
  | "empreendedor_confuso"
  | "negocio_travado"
  | "empreendedor_escala";

export type Program = {
  name: string;
  description: string;
  price: string;
  cta: string;
  url: string;
};

export type DiagnosticResult = {
  profile: Profile;
  moment: string;
  nextStep: string;
  mainProgram: Program;
  alternatives: Program[];
  authorityLine: string;
};

// ============================================================
// FLOW DATA
// ============================================================

export type FlowStep = {
  level: number;
  question: string;
  options: string[];
  interstitial?: string; // message shown AFTER answering
};

// Level 1 — always the same
const level1: FlowStep = {
  level: 1,
  question: "Hoje, em qual desses momentos você está no universo do chá?",
  options: [
    "Já sou profissional do chá",
    "Estou estudando chá de forma profissional",
    "Estou iniciando nesse universo",
  ],
};

const interstitials1: Record<number, string> = {
  0: "Você está no lugar certo.\nO Tea Mind Business Hub foi criado para profissionais que querem ampliar repertório, explorar novas frentes de atuação e estruturar projetos no mercado de chá.",
  1: "Muitas pessoas que estudam chá chegam a um ponto decisivo: continuar acumulando conhecimento ou transformar isso em atuação real.",
  2: "Muita gente começa no universo do chá imaginando que só existem dois caminhos: estudar ou criar uma marca.\nNa verdade, existem várias formas de atuar nesse mercado.",
};

// Level 2 — depends on level 1
function getLevel2(l1: number): FlowStep {
  if (l1 === 0) {
    return {
      level: 2,
      question: "Hoje, qual desses movimentos faz mais sentido para você?",
      options: [
        "Aprofundar minha atuação profissional",
        "Criar experiências ou serviços com chá",
        "Desenvolver produtos ou blends",
        "Estruturar ou expandir um negócio de chá",
        "Ainda estou avaliando possibilidades",
      ],
    };
  }
  if (l1 === 1) {
    return {
      level: 2,
      question: "Quando você pensa em trabalhar com chá, o que mais te atrai?",
      options: [
        "Atuar profissionalmente com chá",
        "Criar experiências com chá",
        "Criar produtos ou blends",
        "Construir um negócio de chá",
        "Ainda estou explorando",
      ],
    };
  }
  return {
    level: 2,
    question: "O que mais te atrai no universo do chá hoje?",
    options: [
      "Conhecer mais sobre chá",
      "Trabalhar com chá profissionalmente",
      "Criar experiências com chá",
      "Criar produtos ou marca",
      "Empreender com chá",
    ],
  };
}

const interstitialLevel2 =
  "Uma mesma paixão pelo chá pode levar a caminhos muito diferentes.\nAlgumas pessoas atuam com experiências e atendimento.\nOutras criam produtos.\nOutras constroem negócios.";

// Level 3 — universal
const level3: FlowStep = {
  level: 3,
  question: "Qual dessas frases descreve melhor seu momento atual?",
  options: [
    "Estou explorando possibilidades",
    "Quero seguir nesse mercado, mas não sei por onde começar",
    "Já tenho uma direção, mas preciso de formação",
    "Já comecei um projeto, mas está confuso",
    "Já tenho marca, oferta ou clientes",
  ],
};

// Level 4 — depends on interest direction (level 2)
function getInterestCategory(l1: number, l2: number): "experiencias" | "produto" | "negocio" {
  // Map level2 options to categories based on level1 path
  if (l1 === 0) {
    // Professional path
    if (l2 <= 1) return "experiencias";
    if (l2 === 2) return "produto";
    if (l2 === 3) return "negocio";
    return "experiencias"; // avaliando
  }
  if (l1 === 1) {
    // Student path
    if (l2 <= 1) return "experiencias";
    if (l2 === 2) return "produto";
    if (l2 === 3) return "negocio";
    return "experiencias"; // explorando
  }
  // Beginner path
  if (l2 === 0) return "experiencias"; // conhecer mais
  if (l2 <= 2) return "experiencias";
  if (l2 === 3) return "produto";
  return "negocio"; // empreender
}

function getLevel4(category: "experiencias" | "produto" | "negocio"): FlowStep {
  if (category === "experiencias") {
    return {
      level: 4,
      question: "Como você imagina atuar com chá?",
      options: [
        "Experiências e degustações",
        "Eventos ou hospitalidade",
        "Ensino ou consultoria",
        "Integrar chá à profissão atual",
        "Ainda estou definindo",
      ],
    };
  }
  if (category === "produto") {
    return {
      level: 4,
      question: "Quando você pensa em criar algo no mercado de chá, qual situação mais parece com a sua?",
      options: [
        "Quero aprender a criar blends",
        "Quero desenvolver uma linha de chás",
        "Quero criar uma marca, mas não entendo produto",
        "Quero empreender com chá, mas estou confuso",
      ],
    };
  }
  return {
    level: 4,
    question: "Qual dessas situações descreve melhor seu projeto?",
    options: [
      "Tenho uma ideia inicial",
      "Estou criando uma marca ou projeto",
      "Já vendo produtos",
      "Já tenho operação e quero crescer",
      "Quero construir algo grande",
    ],
  };
}

// Level 5 — commitment
const level5: FlowStep = {
  level: 5,
  question: "Qual dessas opções representa melhor seu nível de comprometimento hoje?",
  options: [
    "Quero explorar esse universo",
    "Quero investir em uma formação profissional",
    "Quero estruturar um projeto real",
    "Quero reorganizar um negócio",
    "Quero construir um negócio estruturado",
  ],
};

// Level 6 — investment
const level6: FlowStep = {
  level: 6,
  question: "Pensando no próximo passo da sua trajetória no mercado de chá, qual cenário de investimento faz mais sentido para você hoje?",
  options: [
    "Até R$300",
    "Até R$1.000",
    "Até R$4.500",
    "Até R$10.000",
  ],
};

// ============================================================
// FLOW NAVIGATION
// ============================================================

export function getStep(level: number, answers: Answer[]): FlowStep | null {
  if (level === 1) return level1;
  if (level === 2) {
    const l1 = answers.find((a) => a.level === 1)!.optionIndex;
    return getLevel2(l1);
  }
  if (level === 3) return level3;
  if (level === 4) {
    const l1 = answers.find((a) => a.level === 1)!.optionIndex;
    const l2 = answers.find((a) => a.level === 2)!.optionIndex;
    const cat = getInterestCategory(l1, l2);
    return getLevel4(cat);
  }
  if (level === 5) return level5;
  if (level === 6) return level6;
  return null;
}

export function getInterstitial(level: number, answers: Answer[]): string | null {
  if (level === 1) {
    const l1 = answers.find((a) => a.level === 1)!.optionIndex;
    return interstitials1[l1] || null;
  }
  if (level === 2) return interstitialLevel2;
  return null;
}

export const TOTAL_LEVELS = 6;

// ============================================================
// DECISION ENGINE
// ============================================================

const programs: Record<string, Program> = {
  xicara: {
    name: "A Xícara de Chá Perfeita",
    description: "Curso introdutório para quem quer começar a explorar o universo do chá e desenvolver uma base sólida.",
    price: "R$297",
    cta: "Começar agora",
    url: "#",
  },
  livro: {
    name: "Como Criar Sua Empresa de Chá",
    description: "Livro essencial para quem quer entender os fundamentos de empreender no mercado de chá.",
    price: "R$47",
    cta: "Ver livro",
    url: "#",
  },
  experiencias: {
    name: "Tea Mind Experiências com Chá",
    description: "Programa completo para quem deseja atuar profissionalmente criando experiências e serviços com chá.",
    price: "R$4.500",
    cta: "Quero conhecer o programa",
    url: "#",
  },
  sommelier: {
    name: "Sommelier de Chá",
    description: "Formação profissional focada em repertório, degustação e atuação profissional com chá.",
    price: "R$3.500",
    cta: "Saber mais",
    url: "#",
  },
  lab_marcas: {
    name: "Tea Mind Laboratório de Marcas de Chá",
    description: "Programa completo para quem quer desenvolver produtos e linhas autorais de chá.",
    price: "R$4.500",
    cta: "Quero criar minha linha de chás",
    url: "#",
  },
  tea_blender: {
    name: "Tea Blender",
    description: "Formação profissional focada em criação de blends e desenvolvimento de produto.",
    price: "R$3.500",
    cta: "Saber mais",
    url: "#",
  },
  sprint: {
    name: "Tea Mind Sprint de Negócios do Chá",
    description: "Programa de direção estratégica para quem quer empreender no mercado de chá mas ainda não tem clareza de modelo.",
    price: "R$3.500",
    cta: "Quero estruturar meu projeto",
    url: "#",
  },
  reestruturacao: {
    name: "Tea Mind Reestruturação de Negócios do Chá",
    description: "Mentoria para reorganizar estratégia, posicionamento e estrutura do negócio.",
    price: "R$4.500",
    cta: "Quero reorganizar meu negócio",
    url: "#",
  },
  arquitetura: {
    name: "Tea Mind Arquitetura do Negócio do Chá",
    description: "Programa completo para estruturar negócios no mercado de chá do zero ao nível profissional.",
    price: "R$10.000",
    cta: "Quero construir meu negócio de chá",
    url: "#",
  },
};

export function computeResult(answers: Answer[]): DiagnosticResult {
  const l1 = answers.find((a) => a.level === 1)!.optionIndex;
  const l2 = answers.find((a) => a.level === 2)!.optionIndex;
  const l3 = answers.find((a) => a.level === 3)!.optionIndex;
  const l4 = answers.find((a) => a.level === 4)!.optionIndex;
  const l5 = answers.find((a) => a.level === 5)!.optionIndex;
  const l6 = answers.find((a) => a.level === 6)!.optionIndex;

  const category = getInterestCategory(l1, l2);

  // Profile 6 — Empreendedor de escala
  if (category === "negocio" && (l4 === 4 || l5 === 4) && l6 === 3) {
    return {
      profile: "empreendedor_escala",
      moment: "Você está em um momento de construção. Quer ir além de uma ideia — quer criar um negócio de chá com estrutura, estratégia e visão de longo prazo.",
      nextStep: "O caminho mais coerente agora é construir seu negócio com acompanhamento profissional desde o início — da arquitetura estratégica até a operação.",
      mainProgram: programs.arquitetura,
      alternatives: [],
      authorityLine: "O Tea Mind Business Hub acompanha empreendedores na construção de negócios reais no mercado de chá.",
    };
  }

  // Profile 5 — Negócio travado
  if (l3 === 4 || (l3 === 3 && l5 === 3)) {
    return {
      profile: "negocio_travado",
      moment: "Você já deu os primeiros passos — tem marca, clientes ou operação. Mas sente que algo precisa ser reorganizado para avançar.",
      nextStep: "O próximo movimento é reorganizar a estratégia, o posicionamento e a estrutura do que você já construiu.",
      mainProgram: programs.reestruturacao,
      alternatives: [],
      authorityLine: "O Tea Mind Business Hub já ajudou dezenas de profissionais a reorganizar e escalar seus negócios de chá.",
    };
  }

  // Profile 4 — Empreendedor confuso
  if (category === "negocio" && (l3 <= 2 || l4 <= 1) && l6 <= 2) {
    return {
      profile: "empreendedor_confuso",
      moment: "Você quer empreender no mercado de chá, mas ainda não tem clareza sobre o modelo de negócio ou por onde começar.",
      nextStep: "O próximo passo é ganhar direção estratégica — entender qual modelo faz sentido e como estruturar seu projeto.",
      mainProgram: programs.sprint,
      alternatives: [programs.livro],
      authorityLine: "O Tea Mind Business Hub acompanha empreendedores desde a ideia até a operação no mercado de chá.",
    };
  }

  // Profile 3 — Criador de produto
  if (category === "produto") {
    return {
      profile: "criador_produto",
      moment: "Você se interessa por criar produtos, blends ou uma linha autoral de chá. Quer transformar criatividade em produto real.",
      nextStep: "O caminho mais coerente agora é aprender a desenvolver produtos com método e criar uma linha que tenha identidade e viabilidade comercial.",
      mainProgram: programs.lab_marcas,
      alternatives: [programs.tea_blender],
      authorityLine: "O Tea Mind Business Hub já formou criadores de produtos que hoje têm suas próprias linhas no mercado.",
    };
  }

  // Profile 2 — Futuro profissional
  if (category === "experiencias" && l3 >= 1 && l6 >= 1) {
    return {
      profile: "futuro_profissional",
      moment: "Você está em um momento de transição entre interesse e atuação no mercado de chá. O próximo passo não é apenas aprender mais — é ganhar direção sobre como transformar esse interesse em atuação real.",
      nextStep: "O caminho mais coerente para você agora é desenvolver repertório profissional e aprender como aplicar o chá em experiências, atendimento ou projetos profissionais.",
      mainProgram: programs.experiencias,
      alternatives: [programs.sommelier],
      authorityLine: "Mais de centenas de profissionais já passaram pelas formações do Tea Mind.",
    };
  }

  // Profile 1 — Explorador (default)
  return {
    profile: "explorador",
    moment: "Você está no início da sua jornada no universo do chá. É um momento de descoberta, curiosidade e exploração.",
    nextStep: "O próximo passo é construir uma base sólida — entender o universo do chá antes de decidir uma direção.",
    mainProgram: programs.xicara,
    alternatives: [programs.livro],
    authorityLine: "O Tea Mind Business Hub acompanha pessoas em todos os estágios da jornada no mercado de chá.",
  };
}

export function getProfileLabel(profile: Profile): string {
  const labels: Record<Profile, string> = {
    explorador: "Explorador",
    futuro_profissional: "Futuro Profissional do Chá",
    criador_produto: "Criador de Produto",
    empreendedor_confuso: "Empreendedor em Definição",
    negocio_travado: "Negócio em Reestruturação",
    empreendedor_escala: "Empreendedor de Escala",
  };
  return labels[profile];
}
