import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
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
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse({ error: "Employee account creation is not configured on the server." }, 500);
  }

  const authorization = request.headers.get("Authorization");
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return jsonResponse({ error: "Sign in as the KJI Project Manager before creating an employee account." }, 401);
  }

  try {
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData.user) {
      return jsonResponse({ error: "Your signed-in account could not be verified." }, 401);
    }

    let payload: unknown;
    try {
      payload = await request.json();
    } catch {
      return jsonResponse({ error: "Provide valid employee details." }, 400);
    }
    if (!payload || typeof payload !== "object") {
      return jsonResponse({ error: "Provide valid employee details." }, 400);
    }

    const body = payload as Record<string, unknown>;
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const employeeName = typeof body.employee_name === "string" ? body.employee_name.trim() : "";
    const defaultSize = typeof body.default_size === "string" ? body.default_size.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      || employeeName.length < 1
      || employeeName.length > 120
      || defaultSize.length < 1
      || defaultSize.length > 250
      || password.length < 8
    ) {
      return jsonResponse({ error: "Enter a valid email, employee name, PPE size, and password of at least 8 characters." }, 400);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { data: company, error: companyError } = await admin
      .from("companies")
      .select("company_id,company_name")
      .ilike("company_name", "KJI Construction")
      .maybeSingle();
    if (companyError || !company) {
      console.error("KJI company lookup failed.", companyError);
      return jsonResponse({ error: "The KJI Construction company could not be found uniquely." }, 500);
    }

    const { data: membership, error: membershipError } = await admin
      .from("company_members")
      .select("role")
      .eq("company_id", company.company_id)
      .eq("user_id", userData.user.id)
      .eq("role", "project_manager")
      .maybeSingle();
    if (membershipError) {
      console.error("Project Manager membership lookup failed.", membershipError);
      return jsonResponse({ error: "Your Project Manager access could not be verified." }, 500);
    }
    if (!membership) {
      return jsonResponse({ error: "Only a KJI Project Manager can create employee accounts." }, 403);
    }

    const { data: createdUser, error: createUserError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        account_type: "kji_employee",
        employee_name: employeeName,
        default_size: defaultSize
      }
    });
    if (createUserError || !createdUser.user) {
      const alreadyExists = createUserError && /already|exists/i.test(createUserError.message);
      return jsonResponse({
        error: alreadyExists
          ? "An account with this email already exists."
          : createUserError?.message || "The employee account could not be created."
      }, alreadyExists ? 409 : 400);
    }

    const { error: memberError } = await admin.from("company_members").insert({
      company_id: company.company_id,
      user_id: createdUser.user.id,
      role: "worker"
    });
    const { error: profileError } = memberError
      ? { error: null }
      : await admin.from("employee_profiles").insert({
        company_id: company.company_id,
        user_id: createdUser.user.id,
        employee_name: employeeName,
        default_size: defaultSize
      });

    if (memberError || profileError) {
      const { error: cleanupError } = await admin.auth.admin.deleteUser(createdUser.user.id);
      if (cleanupError) {
        console.error("Employee account rollback failed.", cleanupError);
      }
      console.error("Employee membership setup failed.", memberError || profileError);
      return jsonResponse({
        error: cleanupError
          ? "Employee account creation failed and the new account could not be removed. Contact your Supabase administrator."
          : "The employee account could not be assigned to KJI Construction."
      }, 500);
    }

    return jsonResponse({ created: true, email });
  } catch (error) {
    console.error("KJI employee account creation failed.", error);
    return jsonResponse({
      error: error instanceof Error ? error.message : "Employee account creation failed."
    }, 500);
  }
});
