import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

interface Payload {
  name: string;
  email: string;
  phone?: string;
  recommended_program?: string | null;
  recommended_profile?: string | null;
}

async function getAccessToken(clientId: string, clientSecret: string): Promise<string> {
  const res = await fetch("https://api.sendpulse.com/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`SendPulse OAuth failed [${res.status}]: ${text}`);
  }
  const json = JSON.parse(text);
  if (!json.access_token) throw new Error(`No access_token: ${text}`);
  return json.access_token as string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const clientId = Deno.env.get("SENDPULSE_CLIENT_ID");
    const clientSecret = Deno.env.get("SENDPULSE_CLIENT_SECRET");
    const bookId = Deno.env.get("SENDPULSE_BOOK_ID");
    if (!clientId || !clientSecret || !bookId) {
      throw new Error("Missing SendPulse env vars");
    }

    const body = (await req.json()) as Payload;
    if (!body?.email || !body?.name) {
      return new Response(JSON.stringify({ ok: false, error: "name and email required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = await getAccessToken(clientId, clientSecret);

    const variables: Record<string, string> = { Nome: body.name };
    if (body.phone) variables["Telefone"] = body.phone;
    if (body.recommended_program) variables["Programa"] = body.recommended_program;
    if (body.recommended_profile) variables["Perfil"] = body.recommended_profile;

    const addRes = await fetch(`https://api.sendpulse.com/addressbooks/${bookId}/emails`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        emails: [
          {
            email: body.email,
            variables,
          },
        ],
      }),
    });
    const addText = await addRes.text();
    if (!addRes.ok) {
      throw new Error(`SendPulse add email failed [${addRes.status}]: ${addText}`);
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("send-to-sendpulse error:", message);
    return new Response(JSON.stringify({ ok: false, error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
