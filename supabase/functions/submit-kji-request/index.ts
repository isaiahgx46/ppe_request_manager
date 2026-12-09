import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
const ppeTypes = ["Hard Hat", "Safety Glasses", "Gloves", "Vest", "Hearing Protection", "Other"];
const urgencies = ["Low", "Normal", "High", "Urgent"];
const maxPhotoSize = 5 * 1024 * 1024;

class ValidationError extends Error {}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

function getText(form: FormData, key: string, label: string, maxLength: number) {
  const value = form.get(key);
  if (typeof value !== "string") {
    throw new ValidationError(`${label} is required.`);
  }
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) {
    throw new ValidationError(`${label} must be between 1 and ${maxLength} characters.`);
  }
  return trimmed;
}

function hasImageSignature(bytes: Uint8Array, contentType: string) {
  if (contentType === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (contentType === "image/png") {
    return bytes.length >= 8
      && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
      && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  }
  if (contentType === "image/webp") {
    return bytes.length >= 12
      && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF"
      && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  }
  return false;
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
    return jsonResponse({ error: "Request submission is not configured on the server." }, 500);
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxPhotoSize + 64 * 1024) {
    return jsonResponse({ error: "The request is too large. Attach a photo no larger than 5 MB." }, 413);
  }

  let uploadedPath: string | null = null;
  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  try {
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return jsonResponse({ error: "Provide a valid multipart request form." }, 400);
    }
    if (typeof form.get("website") === "string" && String(form.get("website")).trim()) {
      return jsonResponse({ error: "The request could not be accepted." }, 400);
    }

    const employeeName = getText(form, "employeeName", "Employee name", 120);
    const employeeEmail = getText(form, "employeeEmail", "Employee email", 254);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(employeeEmail)) {
      return jsonResponse({ error: "Enter a valid employee email address." }, 400);
    }
    const ppeType = getText(form, "ppeType", "PPE type", 40);
    const urgency = getText(form, "urgency", "Urgency", 20);
    const conditionDescription = getText(form, "conditionDescription", "PPE condition", 2000);
    const sizeInfo = getText(form, "sizeInfo", "Size or measurements", 250);
    const reason = getText(form, "reason", "Reason for request", 2000);
    const taskPerformed = getText(form, "taskPerformed", "Task being performed", 2000);
    const takenFromStockValue = getText(form, "takenFromStock", "Taken from stock", 3);
    const quantityValue = getText(form, "quantity", "Quantity", 10);
    const quantity = Number(quantityValue);

    if (!ppeTypes.includes(ppeType) || !urgencies.includes(urgency)) {
      return jsonResponse({ error: "Choose a valid PPE type and urgency." }, 400);
    }
    if (takenFromStockValue !== "yes" && takenFromStockValue !== "no") {
      return jsonResponse({ error: "Select whether replacement PPE was taken from stock." }, 400);
    }
    if (!/^\d+$/.test(quantityValue) || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 2147483647) {
      return jsonResponse({ error: "Quantity must be a positive whole number." }, 400);
    }

    const photo = form.get("photo");
    if (!(photo instanceof File) || photo.size === 0 || photo.size > maxPhotoSize) {
      return jsonResponse({ error: "Attach a non-empty photo no larger than 5 MB." }, 400);
    }
    const photoBytes = new Uint8Array(await photo.arrayBuffer());
    if (!hasImageSignature(photoBytes, photo.type)) {
      return jsonResponse({ error: "The photo must be a valid JPG, PNG, or WebP image." }, 400);
    }
    const extension = photo.type === "image/jpeg" ? "jpg" : photo.type.slice("image/".length);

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
    const companyId = companies[0].company_id;
    const requestId = crypto.randomUUID();
    uploadedPath = `${companyId}/${requestId}.${extension}`;

    const { error: uploadError } = await admin.storage
      .from("ppe-request-photos")
      .upload(uploadedPath, photoBytes, { contentType: photo.type, upsert: false });
    if (uploadError) {
      throw new Error("The request photo could not be saved.");
    }

    const { error: insertError } = await admin
      .from("requests")
      .insert({
        request_id: requestId,
        company_id: companyId,
        employee_name: employeeName,
        employee_email: employeeEmail,
        ppe_type: ppeType,
        quantity,
        condition_description: conditionDescription,
        size_info: sizeInfo,
        reason,
        urgency,
        task_performed: taskPerformed,
        taken_from_stock: takenFromStockValue === "yes",
        photo_path: uploadedPath,
        status: "Pending"
      });
    if (insertError) {
      throw new Error("The request could not be saved.");
    }

    let notificationSent = false;
    try {
      const notificationResponse = await fetch(`${supabaseUrl}/functions/v1/send-request-notification`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${serviceRoleKey}`,
          apikey: anonKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ request_id: requestId })
      });
      const notificationResult = await notificationResponse.json().catch(() => null);
      notificationSent = notificationResponse.ok && notificationResult?.sent === true;
      if (!notificationSent) {
        console.error("Project Manager email notification was not sent.", notificationResult);
      }
    } catch (error) {
      console.error("Project Manager email notification failed.", error);
    }

    return jsonResponse({
      created: true,
      request_id: requestId,
      notification_sent: notificationSent
    }, 201);
  } catch (error) {
    if (uploadedPath) {
      const { error: cleanupError } = await admin.storage
        .from("ppe-request-photos")
        .remove([uploadedPath]);
      if (cleanupError) {
        console.error("Orphaned request photo cleanup failed.", cleanupError);
      }
    }
    const message = error instanceof Error ? error.message : "The request could not be submitted.";
    console.error("Public KJI request submission failed.", error);
    return jsonResponse({ error: message }, error instanceof ValidationError ? 400 : 500);
  }
});
