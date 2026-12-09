import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

const htmlEscapes: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  "\"": "&quot;",
  "'": "&#39;"
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => htmlEscapes[character]);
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
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const sender = Deno.env.get("RESEND_FROM_EMAIL");
  if (!supabaseUrl || !serviceRoleKey || !resendApiKey || !sender) {
    return jsonResponse({ error: "Email notification is not configured on the server." }, 500);
  }

  const authorization = request.headers.get("Authorization");
  if (authorization !== `Bearer ${serviceRoleKey}`) {
    return jsonResponse({ error: "This notification endpoint is for internal use only." }, 401);
  }

  try {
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
      || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(payload.request_id)
    ) {
      return jsonResponse({ error: "Provide a valid request ID." }, 400);
    }
    const requestId = payload.request_id;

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
      .select("request_id,company_id,submitted_by,employee_name,employee_email,ppe_type,quantity,condition_description,size_info,reason,urgency,task_performed,taken_from_stock,status,created_at,photo_path")
      .eq("request_id", requestId)
      .eq("company_id", companies[0].company_id)
      .maybeSingle();
    if (requestError) {
      throw new Error("The request record could not be verified.");
    }
    if (!submittedRequest) {
      return jsonResponse({ error: "The KJI request could not be found." }, 404);
    }
    if (submittedRequest.submitted_by !== null || !submittedRequest.employee_email) {
      return jsonResponse({ error: "Only a public KJI request can be notified through this endpoint." }, 403);
    }

    const { data: memberships, error: membershipError } = await admin
      .from("company_members")
      .select("user_id")
      .eq("company_id", submittedRequest.company_id)
      .in("role", ["project_manager"]);
    if (membershipError) {
      throw new Error("Company managers could not be looked up.");
    }

    const managerEmails = new Map<string, string>();
    const managerIds = [...new Set((memberships ?? []).map((membership) => membership.user_id))];
    const managerUsers = await Promise.all(managerIds.map(async (userId) => {
      const { data, error } = await admin.auth.admin.getUserById(userId);
      if (error) {
        throw new Error("A company manager email could not be verified.");
      }
      return data.user.email;
    }));
    managerUsers.forEach((email) => {
      if (email) {
        managerEmails.set(email.toLowerCase(), email);
      }
    });
    if (managerEmails.size === 0) {
      return jsonResponse({ error: "No company manager email is available for this request." }, 409);
    }
    const { data: photoData, error: photoError } = await admin.storage
      .from("ppe-request-photos")
      .createSignedUrl(submittedRequest.photo_path, 86400);
    if (photoError || !photoData || !photoData.signedUrl) {
      throw new Error("The request photo could not be prepared for email.");
    }
    const photoUrl = photoData.signedUrl.startsWith("http")
      ? photoData.signedUrl
      : `${supabaseUrl}/storage/v1${photoData.signedUrl.startsWith("/") ? photoData.signedUrl : `/${photoData.signedUrl}`}`;

    const fields = [
      ["Request ID", submittedRequest.request_id],
      ["Employee", submittedRequest.employee_name],
      ["Email", submittedRequest.employee_email],
      ["Status", submittedRequest.status],
      ["PPE type", submittedRequest.ppe_type],
      ["Quantity", submittedRequest.quantity],
      ["Urgency", submittedRequest.urgency],
      ["Size or measurements", submittedRequest.size_info],
      ["Condition", submittedRequest.condition_description],
      ["Reason", submittedRequest.reason],
      ["Task being performed", submittedRequest.task_performed],
      ["Taken from stock", submittedRequest.taken_from_stock ? "Yes" : "No"]
    ];
    const htmlFields = fields.map(([label, value]) =>
      `<tr><th align="left" style="padding:6px 12px 6px 0">${escapeHtml(label)}</th><td style="padding:6px 0">${escapeHtml(value)}</td></tr>`
    ).join("");
    const textFields = fields.map(([label, value]) => `${label}: ${value}`).join("\n");

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `ppe-request-${submittedRequest.request_id}`
      },
      body: JSON.stringify({
        from: sender,
        to: [...managerEmails.values()],
        subject: `New KJI PPE request: ${submittedRequest.ppe_type}`,
        html: `<h1>New KJI PPE request</h1><p>A PPE request was submitted for KJI Construction.</p><table>${htmlFields}</table><p><a href="${escapeHtml(photoUrl)}">View the attached PPE photo (link expires in 24 hours)</a></p>`,
        text: `New KJI PPE request\n\n${textFields}\n\nPhoto link (expires in 24 hours): ${photoUrl}`
      })
    });
    if (!emailResponse.ok) {
      throw new Error("The email provider did not accept the notification.");
    }

    return jsonResponse({ sent: true });
  } catch (error) {
    console.error("Request email notification failed.", error);
    return jsonResponse({
      error: error instanceof Error ? error.message : "The request email notification failed."
    }, 500);
  }
});
