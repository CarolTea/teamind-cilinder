// ============================================================
// TEA MIND BUSINESS HUB — DIAGNOSTIC ENGINE v3 (Cilindro)
// ============================================================

// --- Types ---

export type DiagnosticState = {
  history: string[];
  answers: Record<string, string>;
  currentScreen: string;
};

export type ConsciousnessOption = {
  key: string;
  title: string;
  desc: string;
};

export type ConsciousnessQuestion = {
  eyebrow: string;
  question: string; // may contain <em> tags
  subtitle: string;
  insight: string | null;
  options: ConsciousnessOption[];
};

export type ProgramData = {
  badge: string;
  title: string; // may contain \n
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

export type ScreenType = "options" | "commitment" | "investment" | "result" | "entryResult";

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
};

// --- Progress ---

const stepMap: Record<string, number> = {
  welcome: -1, s1: 0, s2a: 1, s2b: 1, s2c: 1, s3: 2, s4: 3, s4b: 4, s5: 7, s5b: 7,
};

const labelMap: Record<string, string> = {
  welcome: "", s1: "Início", s2a: "Perfil", s2b: "Perfil", s2c: "Perfil",
  s3: "Contexto", s4: "Comprometimento", s4b: "Investimento",
  s5: "Diagnóstico", s5b: "Diagnóstico",
};

export function getProgress(screen: string): { pct: number; label: string } {
  if (screen === "welcome") return { pct: 0, label: "" };
  const totalSteps = 7;
  const step = stepMap[screen] ?? 0;
  const pct = step === 0 ? 5 : step >= totalSteps ? 100 : Math.round((step / (totalSteps - 1)) * 100);
  return { pct, label: labelMap[screen] || "" };
}

// --- Screens ---

export function getScreenData(screenId: string, state: DiagnosticState): ScreenData | null {
  if (screenId === "s1") {
    return {
      type: "options",
      eyebrow: "Ponto de partida",
      question: 'Como você se relaciona com o <em>universo do chá</em> hoje?',
      subtitle: "Sua resposta define qual caminho faz sentido pra você.",
      showBack: true,
      options: [
        { key: "profissional", title: "Sou profissional do chá", desc: "Já atuo como sommelier, tea blender, especialista ou educador de chás" },
        { key: "estudando", title: "Estou estudando ou me formando", desc: "Faço ou fiz um curso de chá, mas ainda não atuo profissionalmente" },
        { key: "iniciante", title: "Ainda não sou da área", desc: "Amo chá e quero entrar nesse universo — seja como profissão ou negócio" },
      ],
    };
  }

  if (screenId === "s2a") {
    return {
      type: "options",
      eyebrow: "Trilha profissional",
      question: 'O que você quer <em>construir</em> a partir daí?',
      subtitle: "Você já tem a base. Vamos descobrir o próximo nível.",
      showBack: true,
      options: [
        { key: "prof_ferramentas", title: "Quero ferramentas para trabalhar melhor", desc: "Agentes de IA, especializações, eventos — ampliar minha atuação" },
        { key: "prof_marca", title: "Quero criar ou lançar minha linha de produtos", desc: "Desenvolver blends, ter minha marca, vender meus próprios chás" },
        { key: "prof_negocio", title: "Já tenho um negócio e quero estruturar ou escalar", desc: "Tenho algo rodando, mas preciso de estratégia, posicionamento ou crescimento" },
      ],
    };
  }

  if (screenId === "s2b") {
    return {
      type: "options",
      eyebrow: "Em formação",
      question: 'Qual é a sua <em>intenção principal</em> com o chá?',
      subtitle: "Isso nos ajuda a entender o que faz mais sentido agora.",
      showBack: true,
      options: [
        { key: "estud_profissao", title: "Quero atuar como profissional do chá", desc: "Criar experiências, oferecer serviços, integrar ao meu trabalho atual" },
        { key: "estud_produto", title: "Quero criar minha própria marca ou produto", desc: "Desenvolver blends, ter uma linha, empreender no mercado de chá" },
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
        { key: "inic_profissao", title: "Como minha profissão ou parte dela", desc: "Atender clientes, criar experiências, integrar ao que já faço" },
        { key: "inic_produto", title: "Tendo minha própria linha ou marca de chás", desc: "Criar e vender produtos, ter marca própria, empreender" },
        { key: "inic_negocio", title: "Com um negócio estruturado em chá", desc: "Uma empresa, um espaço, um projeto de maior escala" },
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

  if (screenId === "s4") {
    return {
      type: "commitment",
      eyebrow: "Comprometimento",
      question: 'Se você pudesse começar seu projeto de chá <em>de verdade</em> hoje...',
      subtitle: "Com suporte, direção e comunidade — qual seria seu nível de dedicação?",
      showBack: true,
      options: [
        { key: "comp_explorar", title: "Explorando", desc: "Algumas horas por semana, no meu ritmo" },
        { key: "comp_serio", title: "Comprometida", desc: "Projeto importante, invisto tempo e energia" },
        { key: "comp_transicao", title: "Em transição", desc: "Esta é minha virada — estou disposta a apostar nisso" },
        { key: "comp_escala", title: "Construindo algo maior", desc: "Visão de negócio estruturado, crescimento real" },
      ],
    };
  }

  if (screenId === "s4b") {
    return {
      type: "investment",
      eyebrow: "Contexto de investimento",
      question: 'Qual dessas realidades está mais <em>próxima da sua</em> agora?',
      subtitle: "Sem julgamento — cada momento tem o passo certo. Isso nos ajuda a indicar o caminho mais honesto para você.",
      showBack: true,
      options: [
        { key: "inv_entrada", title: "Posso investir um valor menor agora", desc: "Quero começar, mas preciso de uma porta de entrada acessível" },
        { key: "inv_medio", title: "Tenho um investimento inicial disponível", desc: "Posso começar com algo focado antes de um programa maior" },
        { key: "inv_programa", title: "Estou pronta para investir em formação ou programa", desc: "Sei que o resultado exige comprometimento financeiro real" },
        { key: "inv_alto", title: "Investimento alto está no meu horizonte", desc: "Estou construindo algo sério — quero o programa mais completo" },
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
    inv_entrada: "até R$ 300",
    inv_medio: "até R$ 500",
    inv_programa: "R$ 2k–5k",
    inv_alto: "R$ 5k+",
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
    return { nextScreen: "s4", answerKey: "s3" };
  }

  if (currentScreen === "s4") {
    return { nextScreen: "s4b", answerKey: "s4" };
  }

  if (currentScreen === "s4b") {
    const isLowInv = chosenValue === "inv_entrada" || chosenValue === "inv_medio";
    return { nextScreen: isLowInv ? "s5b" : "s5", answerKey: "inv" };
  }

  return { nextScreen: "s5", answerKey: currentScreen };
}

// --- Consciousness Questions ---

const consciousnessQuestions: Record<string, ConsciousnessQuestion> = {
  prof_ferramentas: {
    eyebrow: "Sua atuação hoje",
    question: 'Qual dessas ferramentas você sente <em>mais falta</em> no seu trabalho com chá?',
    subtitle: "Isso nos ajuda a indicar o recurso certo.",
    insight: null,
    options: [
      { key: "ia", title: "Inteligência aplicada ao meu negócio", desc: "Análise sensorial, formulação de blends, estratégia — com IA" },
      { key: "esp", title: "Aprofundamento técnico e científico", desc: "Neurogastronomia, fitoquímica, metodologias avançadas" },
      { key: "eventos", title: "Formato para experiências e eventos", desc: "Harmonizações, degustações, workshops estruturados" },
    ],
  },
  prof_marca: {
    eyebrow: "Estágio do seu produto",
    question: 'Onde está sua <em>linha de chás</em> hoje?',
    subtitle: "Seja honesta — cada estágio tem o caminho certo.",
    insight: "Uma marca de chá não começa pelo blend. Começa por entender quem ela serve e o que a torna inconfundível.",
    options: [
      { key: "ideia", title: "Ainda é uma ideia", desc: "Quero criar, mas não sei por onde começar" },
      { key: "prototipo", title: "Já tenho alguns blends criados", desc: "Tenho produto, mas não tenho marca estruturada" },
      { key: "vendendo", title: "Já estou vendendo, mas preciso escalar", desc: "Tenho movimento, mas falta estrutura e posicionamento" },
    ],
  },
  prof_negocio: {
    eyebrow: "Seu negócio hoje",
    question: 'O que está <em>travando</em> o crescimento do seu negócio de chá?',
    subtitle: "Nomear o problema é o primeiro passo.",
    insight: "A maioria dos negócios de chá não para por falta de produto. Para por falta de estrutura, posicionamento e visão de mercado.",
    options: [
      { key: "posicionamento", title: "Não sei como me posicionar no mercado", desc: "Falta clareza de nicho, comunicação, proposta de valor" },
      { key: "vendas", title: "Vendas baixas ou estagnadas", desc: "Tenho produto, mas não consigo crescer" },
      { key: "estrutura", title: "Falta estrutura interna", desc: "Processos, equipe, financeiro — tudo ainda muito informal" },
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
    insight: "Criar uma marca de chá não começa pela embalagem. Começa por entender o mercado, o posicionamento e o que você quer dizer ao mundo.",
    options: [
      { key: "nenhuma", title: "Ainda não tenho ideia formada", desc: "Sei que quero criar algo, mas não sei o quê" },
      { key: "embriao", title: "Tenho uma ideia embrionária", desc: "Já pensei nisso, mas é vago ainda" },
      { key: "clara", title: "Tenho uma ideia relativamente clara", desc: "Já imagino o produto, falta saber como fazer" },
    ],
  },
  inic_negocio: {
    eyebrow: "Sua visão de negócio",
    question: 'Quando você imagina esse negócio de chá, o que <em>vem primeiro</em>?',
    subtitle: "A resposta revela muito sobre o caminho certo para você.",
    insight: "O mercado de chá no Brasil ainda está sendo construído. Quem entra agora, com estratégia, tem uma janela única.",
    options: [
      { key: "espaco", title: "Um espaço físico — casa de chá, café, ateliê", desc: "Quero um lugar com identidade e atmosfera" },
      { key: "digital", title: "Um negócio digital ou de produtos", desc: "E-commerce, marca, conteúdo, cursos" },
      { key: "servico", title: "Experiências e serviços", desc: "Eventos, degustações, consultorias, treinamentos" },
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
      desc: "Inteligência artificial para análise sensorial de chás. Descreva aromas, sabores e perfis com precisão profissional.",
      cta: "Conhecer a IA",
    };
    const blenderAI: EntryProduct = {
      name: "Tea Mind | Blender AI",
      price: "R$ 75/mês",
      desc: "IA para criação e harmonização de blends. Monte combinações únicas com sugestões inteligentes baseadas em perfis sensoriais.",
      cta: "Conhecer a IA",
    };
    const businessAI: EntryProduct = {
      name: "Tea Mind | Business AI",
      price: "R$ 75/mês",
      desc: "IA estratégica para o seu negócio de chá. Precificação, cardápio, posicionamento e planejamento com inteligência de mercado.",
      cta: "Conhecer a IA",
    };
    const comboAI: EntryProduct = {
      name: "Combo 3 IAs — Plano Anual",
      price: "R$ 998/ano",
      desc: "Acesso completo às três inteligências artificiais com economia significativa. O kit profissional completo para quem vive de chá.",
      cta: "Quero o combo",
    };

    return {
      title: "Ferramentas de IA para ampliar sua atuação profissional.",
      desc: "Com o seu perfil, a melhor estratégia com investimento acessível é usar inteligência artificial para potencializar o que você já sabe fazer.",
      cards: inv === "inv_entrada" ? [sensoryAI, blenderAI, businessAI] : [comboAI, sensoryAI, blenderAI, businessAI],
      bridge: "As IAs do Tea Mind foram projetadas para profissionais do chá. Elas não substituem seu conhecimento — ampliam ele com velocidade e precisão.",
    };
  }

  if (rel === "estudando") {
    return {
      title: "Ótimo começo — esse é o passo certo para o seu momento.",
      desc: "Antes de um programa completo, consolidar sua base de conhecimento é o movimento mais inteligente que você pode fazer agora.",
      cards: inv === "inv_entrada" ? [livro] : [xcp, livro],
      bridge: "A Xícara de Chá Perfeita é o curso que coloca todo mundo na mesma página. Depois dele, o caminho para o programa certo fica muito mais claro.",
    };
  }

  return {
    title: "Todo grande projeto começa com um primeiro passo honesto.",
    desc: "Antes de entrar no mercado de chá, entender como ele funciona é o investimento mais inteligente — e acessível — que você pode fazer hoje.",
    cards: inv === "inv_entrada" ? [livro] : [xcp, livro],
    bridge: "Muita gente entra no mercado de chá sem entender como ele funciona. O Livro e o curso XCP existem exatamente para evitar isso — e te colocar no caminho certo desde o começo.",
  };
}

export function createInitialState(): DiagnosticState {
  return { history: [], answers: {}, currentScreen: "welcome" };
}
