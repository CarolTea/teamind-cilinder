// ============================================================
// TEA MIND BUSINESS HUB — DIAGNOSTIC ENGINE v2
// ============================================================

export type Answer = {
  level: number;
  optionIndex: number;
  optionLabel: string;
};

export type UserClass = "profissional" | "tornando_se_profissional" | "iniciante";

export type Profile =
  | "profissional_especializacao"
  | "profissional_experiencias"
  | "profissional_produto"
  | "profissional_negocio"
  | "futuro_profissional"
  | "iniciante_aprendiz"
  | "iniciante_profissional"
  | "iniciante_produto"
  | "iniciante_negocio";

export type Program = {
  name: string;
  description: string;
  price: string;
  priceValue: number; // numeric for investment cap filtering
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
// PROGRAMS CATALOG
// ============================================================

const programs: Record<string, Program> = {
  xicara: {
    name: "A Xícara de Chá Perfeita",
    description: "Curso introdutório para quem quer começar a explorar o universo do chá e desenvolver uma base sólida.",
    price: "R$297",
    priceValue: 297,
    cta: "Começar agora",
    url: "#",
  },
  livro: {
    name: "Como Criar Sua Empresa de Chá",
    description: "Livro essencial para quem quer entender os fundamentos de empreender no mercado de chá.",
    price: "R$47",
    priceValue: 47,
    cta: "Ver livro",
    url: "#",
  },
  neurogastronomia: {
    name: "Especialização em Neurogastronomia",
    description: "Formação avançada que une neurociência e gastronomia para criar experiências sensoriais únicas com chá.",
    price: "R$1.997",
    priceValue: 1997,
    cta: "Conhecer especialização",
    url: "#",
  },
  harmonizacao: {
    name: "Harmonização com Chá",
    description: "Especialização em harmonização de chás com alimentos, desenvolvendo repertório sensorial avançado.",
    price: "R$1.530",
    priceValue: 1530,
    cta: "Conhecer especialização",
    url: "#",
  },
  eventos: {
    name: "Eventos com Chá",
    description: "Formação para profissionais que desejam criar e conduzir eventos e experiências gastronômicas com chá.",
    price: "R$1.530",
    priceValue: 1530,
    cta: "Conhecer especialização",
    url: "#",
  },
  experiencias: {
    name: "Tea Mind Experiências com Chá",
    description: "Programa completo para quem deseja atuar profissionalmente criando experiências e serviços com chá.",
    price: "R$4.500",
    priceValue: 4500,
    cta: "Quero conhecer o programa",
    url: "#",
  },
  sommelier: {
    name: "Sommelier de Chá",
    description: "Formação profissional focada em repertório, degustação e atuação profissional com chá.",
    price: "R$3.500",
    priceValue: 3500,
    cta: "Saber mais",
    url: "#",
  },
  lab_marcas: {
    name: "Tea Mind Laboratório de Marcas de Chá",
    description: "Programa completo para quem quer desenvolver produtos e linhas autorais de chá.",
    price: "R$4.500",
    priceValue: 4500,
    cta: "Quero criar minha linha de chás",
    url: "#",
  },
  tea_blender: {
    name: "Tea Blender",
    description: "Formação profissional focada em criação de blends e desenvolvimento de produto.",
    price: "R$3.500",
    priceValue: 3500,
    cta: "Saber mais",
    url: "#",
  },
  sprint: {
    name: "Tea Mind Sprint de Negócios do Chá",
    description: "Programa de direção estratégica para quem quer empreender no mercado de chá mas ainda não tem clareza de modelo.",
    price: "R$3.500",
    priceValue: 3500,
    cta: "Quero estruturar meu projeto",
    url: "#",
  },
  reestruturacao: {
    name: "Tea Mind Reestruturação de Negócios do Chá",
    description: "Mentoria para reorganizar estratégia, posicionamento e estrutura do negócio.",
    price: "R$4.500",
    priceValue: 4500,
    cta: "Quero reorganizar meu negócio",
    url: "#",
  },
  arquitetura: {
    name: "Tea Mind Arquitetura do Negócio do Chá",
    description: "Programa completo para estruturar negócios no mercado de chá do zero ao nível profissional.",
    price: "R$10.000",
    priceValue: 10000,
    cta: "Quero construir meu negócio de chá",
    url: "#",
  },
};

// ============================================================
// USER CLASS HELPERS
// ============================================================

export function getUserClass(answers: Answer[]): UserClass {
  const l1 = answers.find((a) => a.level === 1);
  if (!l1) return "iniciante";
  if (l1.optionIndex === 0) return "profissional";
  if (l1.optionIndex === 1) return "tornando_se_profissional";
  return "iniciante";
}

function isProfessionalClass(uc: UserClass): boolean {
  return uc === "profissional" || uc === "tornando_se_profissional";
}

// Beginner-only products that professionals must NEVER receive
const BEGINNER_ONLY_PROGRAMS = ["xicara", "livro"];

function filterByInvestmentCap(program: Program, capValue: number): boolean {
  return program.priceValue <= capValue;
}

function getInvestmentCap(answers: Answer[]): number {
  const investmentAnswer = answers.find((a) => a.level === 100); // investment question uses level 100
  if (!investmentAnswer) return Infinity;
  const caps = [300, 3500, 4500, 10000];
  return caps[investmentAnswer.optionIndex] ?? Infinity;
}

// ============================================================
// FLOW STEPS — Dynamic step system
// Each step has a unique level ID. The flow is NOT fixed length.
// Level 1: Class
// Level 2: Direction (different per class)
// Level 3: Sub-direction (depends on L2)
// Level 100: Investment (always last before result)
// ============================================================

export type FlowStep = {
  level: number;
  question: string;
  options: string[];
  interstitial?: string;
};

export function getStep(level: number, answers: Answer[]): FlowStep | null {
  const uc = getUserClass(answers);

  // LEVEL 1 — Always the same
  if (level === 1) {
    return {
      level: 1,
      question: "Hoje, em qual desses momentos você está no universo do chá?",
      options: [
        "Já sou profissional do chá",
        "Estou estudando chá de forma profissional",
        "Estou iniciando nesse universo",
      ],
    };
  }

  // LEVEL 2 — Direction
  if (level === 2) {
    if (isProfessionalClass(uc)) {
      return {
        level: 2,
        question: "Qual seu próximo movimento no mercado de chá?",
        options: [
          "Aprofundar conhecimento / especialização",
          "Criar experiências ou serviços com chá",
          "Desenvolver produtos ou blends",
          "Estruturar ou melhorar um negócio de chá",
        ],
      };
    }
    // Iniciante
    return {
      level: 2,
      question: "O que mais te atrai no universo do chá?",
      options: [
        "Aprender sobre chá",
        "Trabalhar com chá profissionalmente",
        "Usar chá na minha profissão atual",
        "Criar produtos ou marca de chá",
        "Construir um negócio de chá",
      ],
    };
  }

  // LEVEL 3 — Sub-direction (depends on L2)
  if (level === 3) {
    const l2 = answers.find((a) => a.level === 2)?.optionIndex ?? -1;

    if (isProfessionalClass(uc)) {
      // Professional paths
      if (l2 === 0) {
        // Especialização
        return {
          level: 3,
          question: "Qual área você deseja aprofundar?",
          options: [
            "Neurogastronomia",
            "Harmonização com chá",
            "Experiências e eventos com chá",
            "Todas — quero visão ampla",
          ],
        };
      }
      if (l2 === 2) {
        // Produtos
        return {
          level: 3,
          question: "Você já criou blends ou produtos de chá antes?",
          options: ["Não, quero aprender", "Sim, quero criar minha própria linha"],
        };
      }
      if (l2 === 3) {
        // Negócio
        return {
          level: 3,
          question: "Qual o estágio do seu negócio?",
          options: [
            "Tenho uma ideia, mas não comecei",
            "Estou montando um projeto",
            "Já tenho vendas e clientes",
            "Quero estruturar algo maior",
          ],
        };
      }
      // l2 === 1 (experiências) — skip to investment
      return null;
    }

    // Iniciante paths
    if (l2 === 3) {
      // Produtos
      return {
        level: 3,
        question: "Seu interesse principal é:",
        options: [
          "Aprender a criar blends",
          "Criar uma marca de chá",
        ],
      };
    }
    if (l2 === 4) {
      // Negócio
      return {
        level: 3,
        question: "Você já tem uma ideia clara de negócio?",
        options: [
          "Ainda não — quero descobrir por onde começar",
          "Sim — quero estruturar meu projeto",
        ],
      };
    }
    // l2 === 0 (aprender), 1 (trabalhar), 2 (profissão atual) — skip to investment
    return null;
  }

  // LEVEL 100 — Investment (always last)
  if (level === 100) {
    return {
      level: 100,
      question: "Qual cenário de investimento faz sentido para o seu próximo passo?",
      options: [
        "Até R$300",
        "Até R$3.500",
        "Até R$4.500",
        "Até R$10.000",
      ],
    };
  }

  return null;
}

// Returns the next level to show after answering the current level
export function getNextLevel(currentLevel: number, answers: Answer[]): number | "done" {
  const uc = getUserClass(answers);

  if (currentLevel === 1) return 2;

  if (currentLevel === 2) {
    const l2 = answers.find((a) => a.level === 2)?.optionIndex ?? -1;

    if (isProfessionalClass(uc)) {
      // l2=0 (especialização), l2=2 (produto), l2=3 (negócio) → need level 3
      if (l2 === 0 || l2 === 2 || l2 === 3) return 3;
      // l2=1 (experiências) → straight to investment
      return 100;
    }

    // Iniciante
    // l2=0 (aprender) → simple path, but still ask investment
    // l2=1 (trabalhar), l2=2 (profissão) → investment
    // l2=3 (produtos), l2=4 (negócio) → need level 3
    if (l2 === 3 || l2 === 4) return 3;
    return 100;
  }

  if (currentLevel === 3) return 100;
  if (currentLevel === 100) return "done";

  return "done";
}

export function getInterstitial(level: number, answers: Answer[]): string | null {
  if (level === 1) {
    const l1 = answers.find((a) => a.level === 1)!.optionIndex;
    const msgs: Record<number, string> = {
      0: "Você está no lugar certo.\nO Tea Mind Business Hub foi criado para profissionais que querem ampliar repertório, explorar novas frentes de atuação e estruturar projetos no mercado de chá.",
      1: "Muitas pessoas que estudam chá chegam a um ponto decisivo: continuar acumulando conhecimento ou transformar isso em atuação real.",
      2: "Muita gente começa no universo do chá imaginando que só existem dois caminhos: estudar ou criar uma marca.\nNa verdade, existem várias formas de atuar nesse mercado.",
    };
    return msgs[l1] ?? null;
  }
  if (level === 2) {
    return "Uma mesma paixão pelo chá pode levar a caminhos muito diferentes.\nAlgumas pessoas atuam com experiências e atendimento.\nOutras criam produtos.\nOutras constroem negócios.";
  }
  return null;
}

// Estimate total steps for progress bar
export function estimateTotalSteps(answers: Answer[]): number {
  const uc = getUserClass(answers);
  const l2 = answers.find((a) => a.level === 2)?.optionIndex;

  if (l2 === undefined) return 4; // default estimate

  if (isProfessionalClass(uc)) {
    if (l2 === 1) return 3; // class → direction → investment
    return 4; // class → direction → sub → investment
  }

  // Iniciante
  if (l2 === 0 || l2 === 1 || l2 === 2) return 3;
  return 4;
}

// ============================================================
// DECISION ENGINE
// ============================================================

export function computeResult(answers: Answer[]): DiagnosticResult {
  const uc = getUserClass(answers);
  const l2 = answers.find((a) => a.level === 2)?.optionIndex ?? 0;
  const l3 = answers.find((a) => a.level === 3)?.optionIndex ?? -1;
  const cap = getInvestmentCap(answers);

  // Helper: filter program by cap, return fallback if too expensive
  const withinBudget = (p: Program) => filterByInvestmentCap(p, cap);
  const filterAlts = (alts: Program[]) => alts.filter(withinBudget);

  // ========================================
  // PROFESSIONAL / TORNANDO-SE PROFISSIONAL
  // ========================================
  if (isProfessionalClass(uc)) {
    // L2 = 0 → Especialização
    if (l2 === 0) {
      let main: Program;
      let alts: Program[] = [];

      if (l3 === 0) {
        main = programs.neurogastronomia;
        alts = [programs.harmonizacao, programs.eventos];
      } else if (l3 === 1) {
        main = programs.harmonizacao;
        alts = [programs.neurogastronomia, programs.eventos];
      } else if (l3 === 2) {
        main = programs.eventos;
        alts = [programs.harmonizacao, programs.neurogastronomia];
      } else {
        // "Todas"
        main = programs.neurogastronomia;
        alts = [programs.harmonizacao, programs.eventos];
      }

      // If main is over budget, try to find one that fits
      if (!withinBudget(main)) {
        const affordable = [main, ...alts].filter(withinBudget);
        if (affordable.length > 0) {
          main = affordable[0];
          alts = affordable.slice(1);
        }
        // If nothing fits, still show but note the investment
      }

      return {
        profile: "profissional_especializacao",
        moment: "Você já atua no mercado de chá e está buscando aprofundamento. Esse é o momento de elevar sua prática com conhecimento especializado.",
        nextStep: "O próximo passo é investir em uma especialização que amplie seu repertório e diferencie sua atuação profissional.",
        mainProgram: main,
        alternatives: filterAlts(alts),
        authorityLine: "O Tea Mind Business Hub forma especialistas que se destacam no mercado de chá.",
      };
    }

    // L2 = 1 → Experiências / Serviços
    if (l2 === 1) {
      const main = programs.experiencias;
      const alts = withinBudget(main) ? [programs.sommelier] : [programs.sommelier];

      return {
        profile: "profissional_experiencias",
        moment: "Você quer criar experiências e serviços com chá — um dos caminhos mais ricos e diferenciados do mercado.",
        nextStep: "O próximo passo é desenvolver metodologia e repertório para criar experiências profissionais com chá.",
        mainProgram: withinBudget(main) ? main : programs.sommelier,
        alternatives: filterAlts(alts.filter((a) => a.name !== (withinBudget(main) ? main : programs.sommelier).name)),
        authorityLine: "Mais de centenas de profissionais já passaram pelas formações do Tea Mind.",
      };
    }

    // L2 = 2 → Produtos
    if (l2 === 2) {
      const main = l3 === 0 ? programs.tea_blender : programs.lab_marcas;
      const alt = l3 === 0 ? programs.lab_marcas : programs.tea_blender;

      return {
        profile: "profissional_produto",
        moment: "Você quer desenvolver produtos e blends de chá. Esse é um caminho que exige tanto criatividade quanto método.",
        nextStep: l3 === 0
          ? "O próximo passo é aprender a criar blends com técnica e desenvolver seu repertório de produto."
          : "O próximo passo é estruturar sua linha autoral de chás com identidade e viabilidade comercial.",
        mainProgram: withinBudget(main) ? main : alt,
        alternatives: filterAlts([withinBudget(main) ? alt : main].filter((a) => a.name !== (withinBudget(main) ? main : alt).name)),
        authorityLine: "O Tea Mind Business Hub já formou criadores de produtos que hoje têm suas próprias linhas no mercado.",
      };
    }

    // L2 = 3 → Negócio
    if (l2 === 3) {
      let main: Program;
      let alts: Program[] = [];

      if (l3 === 0 || l3 === 1) {
        // ideia ou projeto
        main = programs.sprint;
        alts = [programs.reestruturacao];
      } else if (l3 === 2) {
        // já tem vendas
        main = programs.reestruturacao;
        alts = [programs.arquitetura];
      } else {
        // algo maior
        main = programs.arquitetura;
        alts = [programs.reestruturacao];
      }

      if (!withinBudget(main) && alts.some(withinBudget)) {
        const swap = alts.find(withinBudget)!;
        alts = [main, ...alts.filter((a) => a.name !== swap.name)];
        main = swap;
      }

      return {
        profile: "profissional_negocio",
        moment: "Você é um profissional que quer estruturar ou expandir um negócio no mercado de chá.",
        nextStep: l3 <= 1
          ? "O próximo passo é ganhar direção estratégica e definir seu modelo de negócio."
          : l3 === 2
            ? "O próximo passo é reorganizar a estratégia e estrutura do que você já construiu."
            : "O próximo passo é construir seu negócio com acompanhamento profissional — da arquitetura estratégica até a operação.",
        mainProgram: main,
        alternatives: filterAlts(alts),
        authorityLine: "O Tea Mind Business Hub acompanha empreendedores na construção de negócios reais no mercado de chá.",
      };
    }
  }

  // ========================================
  // INICIANTE
  // ========================================

  // L2 = 0 → Aprender sobre chá
  if (l2 === 0) {
    return {
      profile: "iniciante_aprendiz",
      moment: "Você está no início da sua jornada no universo do chá. É um momento de descoberta, curiosidade e exploração.",
      nextStep: "O próximo passo é construir uma base sólida — entender o universo do chá antes de decidir uma direção.",
      mainProgram: programs.xicara,
      alternatives: filterAlts([programs.livro]),
      authorityLine: "O Tea Mind Business Hub acompanha pessoas em todos os estágios da jornada no mercado de chá.",
    };
  }

  // L2 = 1 → Trabalhar com chá
  if (l2 === 1) {
    const main = withinBudget(programs.experiencias) ? programs.experiencias : programs.sommelier;
    const alt = main.name === programs.experiencias.name ? programs.sommelier : programs.experiencias;

    return {
      profile: "iniciante_profissional",
      moment: "Você quer transformar seu interesse pelo chá em atuação profissional. Esse é um passo importante.",
      nextStep: "O próximo passo é desenvolver repertório profissional e aprender como aplicar o chá em experiências, atendimento ou projetos.",
      mainProgram: main,
      alternatives: filterAlts([alt]),
      authorityLine: "Mais de centenas de profissionais já passaram pelas formações do Tea Mind.",
    };
  }

  // L2 = 2 → Usar chá na profissão atual
  if (l2 === 2) {
    return {
      profile: "iniciante_profissional",
      moment: "Você quer integrar o chá à sua atuação profissional atual — uma forma inteligente de diferenciar seu trabalho.",
      nextStep: "O próximo passo é aprender a usar o chá como ferramenta profissional dentro do seu campo de atuação.",
      mainProgram: withinBudget(programs.experiencias) ? programs.experiencias : programs.sommelier,
      alternatives: filterAlts([programs.sommelier, programs.xicara].filter((p) => p.name !== (withinBudget(programs.experiencias) ? programs.experiencias : programs.sommelier).name)),
      authorityLine: "O Tea Mind Business Hub forma profissionais que usam o chá como diferencial.",
    };
  }

  // L2 = 3 → Produtos
  if (l2 === 3) {
    const main = l3 === 0 ? programs.tea_blender : programs.lab_marcas;
    const alt = l3 === 0 ? programs.lab_marcas : programs.tea_blender;

    return {
      profile: "iniciante_produto",
      moment: "Você quer criar produtos ou uma marca de chá. Esse é um caminho empolgante que mistura criatividade e empreendedorismo.",
      nextStep: l3 === 0
        ? "O próximo passo é aprender a criar blends com técnica e desenvolver seu repertório."
        : "O próximo passo é estruturar sua marca com identidade e viabilidade comercial.",
      mainProgram: withinBudget(main) ? main : alt,
      alternatives: filterAlts([withinBudget(main) ? alt : main].filter((a) => a.name !== (withinBudget(main) ? main : alt).name)),
      authorityLine: "O Tea Mind Business Hub já formou criadores que hoje têm suas próprias marcas no mercado.",
    };
  }

  // L2 = 4 → Negócio
  if (l2 === 4) {
    if (l3 === 0) {
      // Não tem ideia clara
      return {
        profile: "iniciante_negocio",
        moment: "Você quer empreender no mercado de chá, mas ainda não tem clareza sobre o modelo ou por onde começar.",
        nextStep: "O próximo passo é ganhar direção estratégica — entender qual modelo faz sentido e como estruturar seu projeto.",
        mainProgram: withinBudget(programs.sprint) ? programs.sprint : programs.livro,
        alternatives: filterAlts([programs.livro]),
        authorityLine: "O Tea Mind Business Hub acompanha empreendedores desde a ideia até a operação no mercado de chá.",
      };
    }
    // Sim, tem ideia
    const main = withinBudget(programs.sprint) ? programs.sprint : programs.livro;
    return {
      profile: "iniciante_negocio",
      moment: "Você tem uma ideia de negócio no mercado de chá e está pronto para estruturar seu projeto.",
      nextStep: "O próximo passo é transformar essa ideia em um projeto com estratégia, modelo e plano de ação.",
      mainProgram: main,
      alternatives: filterAlts([programs.arquitetura, programs.reestruturacao].filter((p) => p.name !== main.name)),
      authorityLine: "O Tea Mind Business Hub acompanha empreendedores desde a ideia até a operação no mercado de chá.",
    };
  }

  // Fallback — should never happen, but safe
  return {
    profile: "iniciante_aprendiz",
    moment: "Você está explorando o universo do chá.",
    nextStep: "O próximo passo é construir uma base sólida.",
    mainProgram: programs.xicara,
    alternatives: [],
    authorityLine: "O Tea Mind Business Hub acompanha pessoas em todos os estágios da jornada no mercado de chá.",
  };
}

// ============================================================
// PROFILE LABELS
// ============================================================

export function getProfileLabel(profile: Profile): string {
  const labels: Record<Profile, string> = {
    profissional_especializacao: "Profissional em Especialização",
    profissional_experiencias: "Profissional de Experiências",
    profissional_produto: "Profissional Criador de Produto",
    profissional_negocio: "Empreendedor do Chá",
    futuro_profissional: "Futuro Profissional do Chá",
    iniciante_aprendiz: "Explorador do Chá",
    iniciante_profissional: "Futuro Profissional do Chá",
    iniciante_produto: "Criador de Produto",
    iniciante_negocio: "Empreendedor em Definição",
  };
  return labels[profile];
}
