// Keep the original answers and add a human-readable snapshot. Historical records
// use the last known pre-launch question set rather than today's changed indices.
import { getScreenData, getSubQuestions, isDualResult, type DiagnosticState, type ProgramResult, type EntryResult } from "./diagnosticEngine";
import { labelForInvestment } from "./answerLabels";
import legacyQuestions from "./legacyLeadQuestions.json";

export type LeadAnswer = { question: string; answer: string };
type StoredAnswers = Record<string, unknown>;
type LegacyQuestion = { question: string; options: { key: string; label: string; desc?: string }[] };
const legacy = legacyQuestions as { s1: LegacyQuestion; intents: Record<string,LegacyQuestion>; situations: Record<string,LegacyQuestion>; subs: Record<string,LegacyQuestion[]> };
const plain = (value: string) => value.replace(/<[^>]*>/g, "").replace(/&amp;/g,"&").trim();
const str = (v: unknown) => typeof v === "string" ? v : "";
const object = (v: unknown): Record<string,unknown> => v && typeof v === "object" && !Array.isArray(v) ? v as Record<string,unknown> : {};
const items = (v: unknown) => Array.isArray(v) ? v.filter((x): x is string=>typeof x==="string") : typeof v==="string" && v ? [v] : [];
const labels = (q: LegacyQuestion | undefined, value: unknown) => items(value).map(key => {
  const opt=q?.options.find(x=>x.key===key);
  return opt ? opt.label + (opt.desc ? " ("+opt.desc+")" : "") : "Resposta registrada: "+key;
}).join(" • ");
function toQuestion(q: ReturnType<typeof getScreenData>): LegacyQuestion | undefined {
  if(!q?.options) return undefined;
  return {question:plain(q.question),options:q.options.map(x=>({key:x.key,label:plain(x.title),desc:x.desc?plain(x.desc):undefined}))};
}
function add(rows:LeadAnswer[], q:LegacyQuestion|undefined, value:unknown, fallback:string) {
  const answer=labels(q,value);
  if(answer) rows.push({question:q?.question||fallback,answer});
}
export function buildLeadTrail(state:DiagnosticState): LeadAnswer[] {
  const a=state.answers, rows:LeadAnswer[]=[];
  add(rows,toQuestion(getScreenData("s1",state)),a.s1,"Perfil");
  if(a.formacao_em_andamento) add(rows,toQuestion(getScreenData("study_track",state)),a.formacao_em_andamento,"Formação em andamento");
  const intentScreen=a.s1==="iniciante"?"s2c":"s2a";
  add(rows,toQuestion(getScreenData(intentScreen,state)),a.s2,"Objetivo");
  add(rows,toQuestion(getScreenData("s3",state)),a.s3,"Situação atual");
  const subs=getSubQuestions(state)||[];
  subs.forEach((q,i)=>add(rows,{question:plain(q.question),options:q.options.map(x=>({key:x.key,label:plain(x.label),desc:x.desc?plain(x.desc):undefined}))},state.subAnswers["sub_"+i],"Pergunta complementar "+(i+1)));
  add(rows,toQuestion(getScreenData("s4b",state)),a.inv,"Investimento");
  return rows;
}
export function historicalLeadTrail(a:StoredAnswers):LeadAnswer[] {
  const rows:LeadAnswer[]=[], rel=str(a.s1), intent=str(a.s2)||str(a.s2a)||str(a.s2b)||str(a.s2c), situation=str(a.s3);
  add(rows,legacy.s1,rel,"Perfil");
  add(rows,legacy.intents[rel],intent,"Objetivo");
  add(rows,legacy.situations[intent],situation,"Situação atual");
  const subs=legacy.subs[intent+"_"+situation]||[];
  const saved=object(a.subAnswers);
  Object.keys(saved).filter(x=>/^sub_\d+$/.test(x)).sort((x,y)=>Number(x.slice(4))-Number(y.slice(4))).forEach(key=>{
    const i=Number(key.slice(4));
    add(rows,subs[i],saved[key],"Pergunta complementar "+(i+1));
  });
  if(a.inv||a.s4b) rows.push({question:"Investimento",answer:labelForInvestment(a)});
  return rows;
}
export function readLeadTrail(a:StoredAnswers|null):LeadAnswer[] {
  if(!a) return [];
  if(Array.isArray(a.trilha_respostas)) {
    return a.trilha_respostas.filter((x):x is LeadAnswer=>!!x && typeof x==="object" && typeof x.question==="string" && typeof x.answer==="string");
  }
  return historicalLeadTrail(a);
}
export function buildLeadResult(program?:ProgramResult,entry?:EntryResult):{perfil_indicado:string;ofertas:string[]} {
  const ps=program?(isDualResult(program)?program.programs:[program]):[];
  return {
    perfil_indicado:entry?.recommendedProgram||ps.map(x=>x.program).join(" + ")||entry?.title||"",
    ofertas:[...new Set([...ps.map(x=>x.program),...(entry?.cards.map(x=>x.name)||[]),...(entry?.fullProgram?[entry.fullProgram.program]:[]),...(entry?.contact?[entry.title]:[])])],
  };
}
export const formatTrail=(a:StoredAnswers|null)=>readLeadTrail(a).map(x=>x.question+"\n"+x.answer).join("\n\n");
export const leadResultSummary=(a:StoredAnswers|null)=>{
  const d=object(a?.diagnostico_entregue);
  return {perfil:str(d.perfil_indicado),ofertas:items(d.ofertas).join(" • ")};
};
