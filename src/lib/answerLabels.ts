// Traduz os códigos internos do diagnóstico em texto legível para o painel /admin.
// Os rótulos são derivados das próprias telas do diagnosticEngine, então nunca
// ficam desatualizados em relação ao que o usuário viu.

import {
  getScreenData,
  getSubQuestions,
  type DiagnosticState,
} from "./diagnosticEngine";

const emptyState = (answers: Record<string, string> = {}): DiagnosticState => ({
  history: [],
  answers,
  subAnswers: {},
  currentScreen: "s1",
  subIndex: 0,
});

const stripTags = (s: string) => s.replace(/<[^>]+>/g, "").trim();

function optionsFor(screenId: string, answers: Record<string, string> = {}) {
  const data = getScreenData(screenId, emptyState(answers));
  return data?.options ?? [];
}

// ── Mapas por etapa ──────────────────────────────────────────────
const stepAnswerLabels: Record<string, Record<string, string>> = {};

function addLabels(stepId: string, entries: { key: string; label: string }[]) {
  if (!stepAnswerLabels[stepId]) stepAnswerLabels[stepId] = {};
  for (const e of entries) {
    if (!stepAnswerLabels[stepId][e.key]) stepAnswerLabels[stepId][e.key] = stripTags(e.label);
  }
}

// Telas simples
for (const screenId of ["s1", "study_track", "s2a", "s2b", "s2c", "s4", "s4b"]) {
  addLabels(
    screenId,
    optionsFor(screenId).map((o) => ({ key: o.key, label: o.title })),
  );
}

// Intenções (s2) — vêm das três telas de perfil
const intentKeys: string[] = [];
for (const screenId of ["s2a", "s2b", "s2c"]) {
  for (const o of optionsFor(screenId)) {
    intentKeys.push(o.key);
    addLabels("s2", [{ key: o.key, label: o.title }]);
  }
}

// S3 — depende da intenção; juntamos todas as variações
for (const intent of intentKeys) {
  addLabels(
    "s3",
    optionsFor("s3", { s2: intent }).map((o) => ({ key: o.key, label: o.title })),
  );
}

// Sub-perguntas (s3b_0, s3b_1, ...)
for (const intent of intentKeys) {
  for (const s3 of Object.keys(stepAnswerLabels.s3 ?? {})) {
    const subs = getSubQuestions(emptyState({ s2: intent, s3 })) ?? [];
    subs.forEach((sub, idx) => {
      addLabels(`s3b_${idx}`, sub.options);
    });
  }
}

// Investimento também é gravado no lead com a chave "inv"
stepAnswerLabels.inv = { ...(stepAnswerLabels.s4b ?? {}) };

// ── Rótulos das etapas ───────────────────────────────────────────
const stepLabels: Record<string, string> = {
  welcome: "Tela inicial",
  s1: "Como se relaciona com o chá hoje",
  study_track: "Formação em andamento",
  s3b_7: "Pergunta complementar 8",
  s2: "O que quer construir",
  s2a: "O que quer construir (profissional)",
  s2b: "O que quer construir (em formação)",
  s2c: "O que quer construir (iniciante)",
  s3: "Situação atual",
  s3b_0: "Pergunta complementar 1",
  s3b_1: "Pergunta complementar 2",
  s3b_2: "Pergunta complementar 3",
  s3b_3: "Pergunta complementar 4",
  s3b_4: "Pergunta complementar 5",
  s3b_5: "Pergunta complementar 6",
  s3b_6: "Pergunta complementar 7",
  s4: "Nível de dedicação",
  s4a: "Tela sobre investimento",
  s4b: "Quanto pode investir",
  inv: "Quanto pode investir",
  lead: "Formulário de contato",
  result: "Resultado do diagnóstico",
};

export function labelForStep(stepId: string): string {
  return stepLabels[stepId] ?? stepId;
}

export function labelForAnswer(stepId: string, key: string): string {
  if (!key) return "Não informado";
  const direct = stepAnswerLabels[stepId]?.[key];
  if (direct) return direct;
  // fallback: procura em qualquer etapa
  for (const map of Object.values(stepAnswerLabels)) {
    if (map[key]) return map[key];
  }
  return key;
}

// Multi-seleção é gravada como lista separada por vírgula
export function labelForAnswerList(stepId: string, value: string): string {
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean)
    .map((v) => labelForAnswer(stepId, v))
    .join(" · ");
}

// ── Investimento (faixa em reais, curta) ─────────────────────────
const investmentRanges: Record<string, string> = {
  inv_micro: "Até R$ 100",
  inv_entrada: "R$ 100 a R$ 300",
  inv_medio: "R$ 300 a R$ 2.000",
  inv_programa: "R$ 2.000 a R$ 5.000",
  inv_alto: "Acima de R$ 5.000",
  ref_consulta: "R$ 498",
  review_298_498: "R$ 298 a R$ 498",
  review_1500_2000: "R$ 1.500 a R$ 2.000",
  review_3500_5000: "R$ 3.500 a R$ 5.000",
  ref_mensal: "R$ 300 a R$ 400 por mês",
  apresentacao_998_1500: "R$ 998 a R$ 1.500",
  apresentacao_2000_3000: "R$ 2.000 a R$ 3.000",
  apresentacao_998_2500: "R$ 998 a R$ 2.500",
  apresentacao_2000_2500: "R$ 2.000 a R$ 2.500",
  apresentacao_5000_10000: "R$ 5.000 a R$ 10.000",
  ref_programa_focado: "Referência à vista: R$ 1.500 a R$ 1.900",
  ref_formacao: "Referência à vista: R$ 4.400",
  ref_cartao: "Quer avaliar parcelamento no cartão",
  ref_planejar: "Ainda planejando o investimento",
};

export function labelForInvestment(answers: Record<string, unknown> | null): string {
  const a = (answers ?? {}) as Record<string, string>;
  const key = a.inv || a.s4b;
  if (!key) return "Não informado";
  return investmentRanges[key] ?? labelForAnswer("inv", key);
}

// ── Programas ────────────────────────────────────────────────────
const programNames: Record<string, string> = {
  atuacao_cha: "Tea Mind Atuação com Chá",
  atuacao: "Tea Mind Atuação com Chá",
  laboratorio: "Tea Mind Laboratório de Marcas de Chá",
  laboratorio_marcas: "Tea Mind Laboratório de Marcas de Chá",
  full: "Tea Mind Full Experience",
  full_experience: "Tea Mind Full Experience",
  arquitetura: "Arquitetura Comercial",
  sprint: "Sprint Smart Tea Business",
  smart_sprint: "Sprint Smart Tea Business",
  esp_eventos: "Especialização em Eventos com Chá",
  esp_harm: "Especialização em Harmonização com Chás",
  esp_neuro: "Especialização em Neurogastronomia",
  ias_combo: "Neural System, Combo das 3 IAs",
  ia_sensory: "Sensory AI",
  ia_blender: "Blend AI",
  ia_business: "Business AI",
  xcp: "Xícara de Chá Perfeita",
  livro: "Livro digital: Como começar a trabalhar com chá",
  iced_tea: "Iced Tea Academy",
};

export function labelForProgram(value: string | null): string {
  if (!value) return "Não informado";
  // já pode vir com o nome comercial (inclusive combinações "A + B")
  return value
    .split("+")
    .map((part) => {
      const p = part.trim();
      return programNames[p] ?? p;
    })
    .join(" + ");
}

// Perfil (s1)
export function labelForProfile(value: string | null): string {
  if (!value) return "Não informado";
  return labelForAnswer("s1", value);
}

// Intenção principal do lead
export function describeIntent(answers: Record<string, unknown> | null): string {
  const a = (answers ?? {}) as Record<string, string>;
  const intent = a.s2 || a.s2a || a.s2b || a.s2c;
  if (intent) return labelForAnswer("s2", intent);
  if (a.s1) return labelForAnswer("s1", a.s1);
  return "Não informado";
}

// Situação atual (s3), para complementar a leitura
export function describeSituation(answers: Record<string, unknown> | null): string {
  const a = (answers ?? {}) as Record<string, string>;
  return a.s3 ? labelForAnswer("s3", a.s3) : "Não informado";
}

// Nível de dedicação (s4)
export function describeCommitment(answers: Record<string, unknown> | null): string {
  const a = (answers ?? {}) as Record<string, string>;
  return a.s4 ? labelForAnswer("s4", a.s4) : "Não informado";
}


const studyLabels: Record<string, string> = {
  sommelier_ou_blender: "Sommelier de Chá ou Tea Blender",
  sommelier: "Sommelier de Chá",
  blender: "Tea Blender",
  especialista: "Especialista em Chá",
  introdutorio: "Curso introdutório de chás",
};

export function describeFormation(answers: Record<string, unknown> | null): string {
  if (answers?.s2 === "prof_crescer" && answers?.s3 === "escala") {
    const sub = answers.subAnswers;
    const value = sub && typeof sub === "object" ? (sub as Record<string, unknown>).sub_5 : undefined;
    const labels: Record<string, string> = {
      sommelier: "Sommelier de Chá", blender: "Tea Blender",
      ambos: "Sommelier de Chá e Tea Blender", especialista: "Especialista em Chá",
      outra_formacao: "Outra formação profissional em chá",
      sem_formacao: "Ainda não concluiu uma formação profissional",
    };
    if (typeof value === "string" && labels[value]) return labels[value];
  }
  return describeCurrentStudy(answers);
}

export function describeCurrentStudy(answers: Record<string, unknown> | null): string {
  if (answers?.s1 === "iniciante") return "Não se aplica";
  if (answers?.s1 !== "estudando") return "Não informado";
  const key = answers.formacao_em_andamento;
  return typeof key === "string" ? studyLabels[key] ?? "Não informado" : "Não informado";
}
