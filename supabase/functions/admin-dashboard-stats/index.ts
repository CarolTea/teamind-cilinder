// Admin dashboard stats — password-gated, reads diagnostic_events + diagnostic_leads
// with service_role. Returns aggregated funnel, answer distribution, and lead list.
// Note: tracking is anonymous (no PII in diagnostic_events). LGPD-friendly.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ADMIN_PASSWORD = Deno.env.get("ADMIN_DASHBOARD_PASSWORD") ?? "";

const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// ordered funnel steps we report on
const FUNNEL_STEPS = [
  "welcome",
  "s1",
  "s2",
  "s3",
  "s3b_0",
  "s3b_1",
  "s3b_2",
  "s4",
  "s4a",
  "s4b",
  "lead",
  "result",
];

interface EventRow {
  session_id: string;
  event_type: string;
  step_id: string | null;
  answer: string | null;
  created_at: string;
}

interface LeadRow {
  id: string;
  name: string;
  email: string;
  whatsapp: string | null;
  recommended_profile: string | null;
  recommended_program: string | null;
  answers: Record<string, unknown> | null;
  session_id?: string | null;
  clicks?: string[];
  created_at: string;
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  let body: { password?: string; from?: string; to?: string } = {};
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }

  if (!ADMIN_PASSWORD || body.password !== ADMIN_PASSWORD) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  // default: last 30 days
  const to = body.to ? new Date(body.to) : new Date();
  const from = body.from
    ? new Date(body.from)
    : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  if (isNaN(from.getTime()) || isNaN(to.getTime())) {
    return jsonResponse({ error: "Invalid date range" }, 400);
  }

  try {
    // Pull events in range. Could be large; cap at 50k for safety.
    const { data: rawEvents, error: evErr } = await admin
      .from("diagnostic_events")
      .select("session_id,event_type,step_id,answer,created_at")
      .gte("created_at", from.toISOString())
      .lte("created_at", to.toISOString())
      .order("created_at", { ascending: true })
      .limit(50000);

    if (evErr) throw evErr;
    const events = (rawEvents ?? []) as EventRow[];

    // Sessions = distinct session_ids that fired any event in range
    const sessions = new Set<string>();
    // For each step, distinct sessions that *viewed* it
    const stepViews = new Map<string, Set<string>>();
    // answer distribution per step (step_answered events)
    const answersByStep = new Map<string, Map<string, number>>();
    // CTA clicks per session (ordered, de-duplicated)
    const clicksBySession = new Map<string, string[]>();

    for (const e of events) {
      sessions.add(e.session_id);
      if (e.event_type === "step_viewed" && e.step_id) {
        if (!stepViews.has(e.step_id)) stepViews.set(e.step_id, new Set());
        stepViews.get(e.step_id)!.add(e.session_id);
      }
      if (e.event_type === "cta_click" && e.answer) {
        const list = clicksBySession.get(e.session_id) ?? [];
        if (!list.includes(e.answer)) list.push(e.answer);
        clicksBySession.set(e.session_id, list);
      }
      if (e.event_type === "step_answered" && e.step_id && e.answer != null) {
        if (!answersByStep.has(e.step_id)) answersByStep.set(e.step_id, new Map());
        const m = answersByStep.get(e.step_id)!;
        // multi-select stored as comma list — split
        for (const ans of e.answer.split(",").map((a) => a.trim()).filter(Boolean)) {
          m.set(ans, (m.get(ans) ?? 0) + 1);
        }
      }
    }

    const totalSessions = sessions.size;

    const funnel = FUNNEL_STEPS
      .filter((s) => stepViews.has(s))
      .map((step) => {
        const reached = stepViews.get(step)?.size ?? 0;
        return {
          step,
          reached,
          pct: totalSessions > 0 ? +(reached / totalSessions * 100).toFixed(1) : 0,
        };
      });

    // Add any other viewed steps not in the canonical list (just in case)
    for (const step of stepViews.keys()) {
      if (!FUNNEL_STEPS.includes(step)) {
        const reached = stepViews.get(step)!.size;
        funnel.push({
          step,
          reached,
          pct: totalSessions > 0 ? +(reached / totalSessions * 100).toFixed(1) : 0,
        });
      }
    }

    const answerDistribution = Array.from(answersByStep.entries())
      .map(([step, m]) => ({
        step,
        answers: Array.from(m.entries())
          .map(([answer, count]) => ({ answer, count }))
          .sort((a, b) => b.count - a.count),
      }))
      .sort((a, b) => {
        const ai = FUNNEL_STEPS.indexOf(a.step);
        const bi = FUNNEL_STEPS.indexOf(b.step);
        return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
      });

    // Leads in range
    const { data: rawLeads, error: leadErr } = await admin
      .from("diagnostic_leads")
      .select("id,name,email,whatsapp,recommended_profile,recommended_program,answers,session_id,created_at")
      .gte("created_at", from.toISOString())
      .lte("created_at", to.toISOString())
      .order("created_at", { ascending: false })
      .limit(2000);

    if (leadErr) throw leadErr;
    const leads = ((rawLeads ?? []) as LeadRow[]).map((l) => ({
      ...l,
      clicks: l.session_id ? (clicksBySession.get(l.session_id) ?? []) : [],
    }));

    const totalLeads = leads.length;
    const overallConversion = totalSessions > 0
      ? +(totalLeads / totalSessions * 100).toFixed(1)
      : 0;

    return jsonResponse({
      ok: true,
      range: { from: from.toISOString(), to: to.toISOString() },
      totals: {
        sessions: totalSessions,
        leads: totalLeads,
        conversion_pct: overallConversion,
      },
      funnel,
      answer_distribution: answerDistribution,
      leads,
    });
  } catch (err) {
    console.error("admin-dashboard-stats error:", err);
    const msg = err instanceof Error ? err.message : String(err);
    return jsonResponse({ error: "Internal error", detail: msg }, 500);
  }
});
