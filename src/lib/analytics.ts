import { supabase } from "@/integrations/supabase/client";

const SESSION_KEY = "tmh_session_id";

function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return "s_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function getSessionId(): string {
  try {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) {
      id = uuid();
      localStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return uuid();
  }
}

export type DiagnosticEventType =
  | "session_start"
  | "step_viewed"
  | "step_answered"
  | "lead_submitted"
  | "result_viewed"
  | "restart"
  | "cta_click";

interface TrackOptions {
  step_id?: string | null;
  answer?: string | null;
}

export function trackEvent(event_type: DiagnosticEventType, opts: TrackOptions = {}): void {
  // fire-and-forget; never block UI
  try {
    const payload = {
      session_id: getSessionId(),
      event_type,
      step_id: opts.step_id ?? null,
      answer: opts.answer ?? null,
      referrer: typeof document !== "undefined" ? document.referrer || null : null,
      user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
    };
    void supabase.from("diagnostic_events").insert([payload]).then(({ error }) => {
      if (error) console.warn("trackEvent failed:", error.message);
    });
  } catch (e) {
    console.warn("trackEvent threw:", e);
  }
}
