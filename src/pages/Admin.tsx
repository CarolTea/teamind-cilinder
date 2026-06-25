import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

interface FunnelStep { step: string; reached: number; pct: number }
interface AnswerDist { step: string; answers: { answer: string; count: number }[] }
interface Lead {
  id: string;
  name: string;
  email: string;
  whatsapp: string | null;
  recommended_profile: string | null;
  recommended_program: string | null;
  answers: Record<string, unknown> | null;
  created_at: string;
}
interface Stats {
  range: { from: string; to: string };
  totals: { sessions: number; leads: number; conversion_pct: number };
  funnel: FunnelStep[];
  answer_distribution: AnswerDist[];
  leads: Lead[];
}

// Tradução dos códigos internos para texto legível
const INTENT_LABELS: Record<string, string> = {
  // s2a — profissionais
  prof_aprofundar: "Aprofundar / Especialização",
  prof_crescer: "Crescer o negócio",
  prof_formacao: "Nova formação (Sommelier/Blender)",
  prof_ferramentas: "Ferramentas de IA",
  // s2 — estudantes
  estud_profissao: "Atuar profissionalmente com chá",
  estud_produto: "Criar marca/linha de chás",
  estud_negocio: "Construir negócio estruturado",
  // s2 — iniciantes
  inic_profissao: "Profissão (atuar com chá)",
  inic_produto: "Criar produto / marca autoral",
  inic_negocio: "Negócio estruturado (espaço/loja)",
  // s1
  profissional: "Profissional do chá",
  estudando: "Estudando chá",
  iniciante: "Ainda não é da área",
};

function describeIntent(lead: Lead): string {
  const a = (lead.answers ?? {}) as Record<string, string>;
  const key = a.s2a || a.s2 || a.s1;
  if (!key) return "—";
  return INTENT_LABELS[key] ?? key;
}

const STEP_LABELS: Record<string, string> = {
  welcome: "Tela inicial",
  s1: "S1 — Perfil",
  s2: "S2 — Estágio",
  s3: "S3 — Objetivo",
  s3b_0: "S3b — Sub-pergunta 1",
  s3b_1: "S3b — Sub-pergunta 2",
  s3b_2: "S3b — Sub-pergunta 3",
  s4: "S4 — Compromisso",
  s4a: "S4a — Tela informativa",
  s4b: "S4b — Investimento",
  lead: "Formulário (lead)",
  result: "Tela de resultado",
};

function todayISO() { return new Date().toISOString().slice(0, 10); }
function daysAgoISO(d: number) {
  return new Date(Date.now() - d * 86_400_000).toISOString().slice(0, 10);
}

export default function Admin() {
  const [password, setPassword] = useState("");
  const [from, setFrom] = useState(daysAgoISO(30));
  const [to, setTo] = useState(todayISO());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);

  const load = async () => {
    setError(null);
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-dashboard-stats", {
        body: {
          password,
          from: new Date(from + "T00:00:00").toISOString(),
          to: new Date(to + "T23:59:59").toISOString(),
        },
      });
      if (error) throw error;
      const payload = data as Stats & { error?: string };
      if (payload?.error) throw new Error(payload.error);
      setStats(payload);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Falha ao carregar.";
      setError(msg.includes("401") || msg.toLowerCase().includes("unauthorized")
        ? "Senha incorreta."
        : msg);
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  const exportLeadsCSV = () => {
    if (!stats?.leads.length) return;
    const headers = ["created_at","name","email","whatsapp","recommended_profile","o_que_quer","recommended_program"];
    const escape = (v: string | null) => {
      const s = (v ?? "").replace(/"/g, '""');
      return /[",\n]/.test(s) ? `"${s}"` : s;
    };
    const rows = [
      headers.join(","),
      ...stats.leads.map((l) => [
        l.created_at, l.name, l.email, l.whatsapp,
        l.recommended_profile, describeIntent(l), l.recommended_program,
      ].map(escape).join(",")),
    ].join("\n");
    const blob = new Blob([rows], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads_${from}_${to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const setPreset = (days: number) => { setFrom(daysAgoISO(days)); setTo(todayISO()); };

  return (
    <div className="min-h-screen bg-background px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-2 font-display text-3xl font-light text-foreground">
          Painel do diagnóstico
        </h1>
        <p className="mb-8 text-sm text-muted-foreground">
          Funil de visitantes, distribuição de respostas e leads capturados.
        </p>

        <Card className="mb-8 p-6">
          <div className="grid gap-4 md:grid-cols-[1fr_auto_auto_auto]">
            <div>
              <Label htmlFor="pw">Senha do painel</Label>
              <Input
                id="pw"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
            <div>
              <Label htmlFor="from">De</Label>
              <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="to">Até</Label>
              <Input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
            <div className="flex items-end">
              <Button onClick={load} disabled={loading || !password}>
                {loading ? "Carregando…" : "Carregar"}
              </Button>
            </div>
          </div>
          <div className="mt-3 flex gap-2 text-xs">
            <button className="text-muted-foreground hover:text-foreground" onClick={() => setPreset(7)}>Últimos 7 dias</button>
            <span className="text-border">·</span>
            <button className="text-muted-foreground hover:text-foreground" onClick={() => setPreset(30)}>Últimos 30 dias</button>
            <span className="text-border">·</span>
            <button className="text-muted-foreground hover:text-foreground" onClick={() => setPreset(90)}>Últimos 90 dias</button>
          </div>
          {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
        </Card>

        {stats && (
          <>
            <div className="mb-6 grid gap-4 md:grid-cols-3">
              <Card className="p-5">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Sessões</div>
                <div className="mt-1 font-display text-3xl">{stats.totals.sessions}</div>
              </Card>
              <Card className="p-5">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Leads</div>
                <div className="mt-1 font-display text-3xl">{stats.totals.leads}</div>
              </Card>
              <Card className="p-5">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Conversão</div>
                <div className="mt-1 font-display text-3xl">{stats.totals.conversion_pct}%</div>
              </Card>
            </div>

            <Card className="mb-8 p-6">
              <h2 className="mb-4 font-display text-xl">Funil</h2>
              {stats.funnel.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum evento no período.</p>
              ) : (
                <div className="space-y-3">
                  {stats.funnel.map((s, idx) => {
                    const prev = idx > 0 ? stats.funnel[idx - 1].reached : s.reached;
                    const drop = prev > 0 ? Math.max(0, prev - s.reached) : 0;
                    const dropPct = prev > 0 ? +(drop / prev * 100).toFixed(1) : 0;
                    return (
                      <div key={s.step}>
                        <div className="flex items-baseline justify-between text-sm">
                          <span className="font-medium">{STEP_LABELS[s.step] ?? s.step}</span>
                          <span className="text-muted-foreground">
                            {s.reached} sessões · {s.pct}%
                            {idx > 0 && drop > 0 && (
                              <span className="ml-2 text-destructive">−{drop} ({dropPct}%)</span>
                            )}
                          </span>
                        </div>
                        <div className="mt-1 h-2 w-full overflow-hidden rounded bg-muted">
                          <div className="h-full bg-accent" style={{ width: `${s.pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            <Card className="mb-8 p-6">
              <h2 className="mb-4 font-display text-xl">Respostas por pergunta</h2>
              {stats.answer_distribution.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sem respostas registradas.</p>
              ) : (
                <div className="space-y-6">
                  {stats.answer_distribution.map((d) => {
                    const total = d.answers.reduce((a, b) => a + b.count, 0);
                    return (
                      <div key={d.step}>
                        <div className="mb-2 text-sm font-medium">
                          {STEP_LABELS[d.step] ?? d.step}
                        </div>
                        <div className="space-y-1">
                          {d.answers.map((a) => {
                            const pct = total > 0 ? (a.count / total) * 100 : 0;
                            return (
                              <div key={a.answer}>
                                <div className="flex justify-between text-xs text-muted-foreground">
                                  <span>{a.answer}</span>
                                  <span>{a.count} · {pct.toFixed(0)}%</span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded bg-muted">
                                  <div className="h-full bg-accent/70" style={{ width: `${pct}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            <Card className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-xl">Leads do período ({stats.leads.length})</h2>
                <Button variant="outline" size="sm" onClick={exportLeadsCSV} disabled={!stats.leads.length}>
                  Exportar CSV
                </Button>
              </div>
              {stats.leads.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum lead no período.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                        <th className="py-2 pr-3">Data</th>
                        <th className="py-2 pr-3">Nome</th>
                        <th className="py-2 pr-3">Email</th>
                        <th className="py-2 pr-3">WhatsApp</th>
                        <th className="py-2 pr-3">Perfil</th>
                        <th className="py-2 pr-3">O que quer</th>
                        <th className="py-2">Recomendado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.leads.map((l) => (
                        <tr key={l.id} className="border-b border-border/50">
                          <td className="py-2 pr-3 text-muted-foreground">
                            {new Date(l.created_at).toLocaleDateString("pt-BR")}
                          </td>
                          <td className="py-2 pr-3">{l.name}</td>
                          <td className="py-2 pr-3">{l.email}</td>
                          <td className="py-2 pr-3">{l.whatsapp ?? "—"}</td>
                          <td className="py-2 pr-3">{l.recommended_profile ?? "—"}</td>
                          <td className="py-2 pr-3">{describeIntent(l)}</td>
                          <td className="py-2">{l.recommended_program ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
