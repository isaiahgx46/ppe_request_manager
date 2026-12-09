import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: "Request tracking is not configured on the server." }, 500);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "Provide a valid request ID." }, 400);
  }
  if (
    !payload || typeof payload !== "object"
    || !("request_id" in payload)
    || typeof payload.request_id !== "string"
    || !uuidPattern.test(payload.request_id)
  ) {
    return jsonResponse({ error: "Provide a valid request ID." }, 400);
  }

  try {
    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { data: companies, error: companyError } = await admin
      .from("companies")
      .select("company_id")
      .eq("company_name", "KJI Construction")
      .limit(2);
    if (companyError) {
      console.error("KJI company lookup failed.", companyError);
      throw new Error("The KJI Construction company could not be verified.");
    }
    if (!companies || companies.length !== 1) {
      throw new Error("Exactly one KJI Construction company must be configured.");
    }

    const { data: submittedRequest, error: requestError } = await admin
      .from("requests")
      .select("request_id,created_at,ppe_type,quantity,status")
      .eq("request_id", payload.request_id)
      .eq("company_id", companies[0].company_id)
      .maybeSingle();
    if (requestError) {
      throw new Error("The request status could not be looked up.");
    }
    if (!submittedRequest) {
      return jsonResponse(null);
    }

    const { data: history, error: historyError } = await admin
      .from("request_status_history")
      .select("status,changed_at")
      .eq("request_id", submittedRequest.request_id)
      .order("changed_at", { ascending: true })
      .order("history_id", { ascending: true });
    if (historyError) {
      throw new Error("The request status history could not be looked up.");
    }

    return jsonResponse({
      request_id: submittedRequest.request_id,
      submitted_at: submittedRequest.created_at,
      ppe_type: submittedRequest.ppe_type,
      quantity: submittedRequest.quantity,
      status: submittedRequest.status,
      status_history: history ?? []
    });
  } catch (error) {
    console.error("Public KJI request tracking failed.", error);
    return jsonResponse({
      error: error instanceof Error ? error.message : "The request could not be looked up."
    }, 500);
  }
});
