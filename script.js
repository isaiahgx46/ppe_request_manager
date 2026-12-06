const form = document.querySelector("#request-form");
const formMessage = document.querySelector("#form-message");
const setupNotice = document.querySelector("#setup-notice");
const submitButton = document.querySelector("#submit-button");
const confirmation = document.querySelector("#confirmation");
const requestIdOutput = document.querySelector("#request-id");
const newRequestButton = document.querySelector("#new-request");
const photoInput = document.querySelector("#photo");
const requestView = document.querySelector("#request-view");
const trackingView = document.querySelector("#tracking-view");
const requestTab = document.querySelector("#request-tab");
const trackingTab = document.querySelector("#tracking-tab");
const trackingForm = document.querySelector("#tracking-form");
const trackingInput = document.querySelector("#tracking-id");
const trackingMessage = document.querySelector("#tracking-message");
const trackingSetupNotice = document.querySelector("#tracking-setup-notice");
const trackButton = document.querySelector("#track-button");
const trackingResult = document.querySelector("#tracking-result");
const trackedPpeType = document.querySelector("#tracked-ppe-type");
const trackedStatus = document.querySelector("#tracked-status");
const trackedRequestId = document.querySelector("#tracked-request-id");
const trackedSubmittedAt = document.querySelector("#tracked-submitted-at");
const trackedQuantity = document.querySelector("#tracked-quantity");
const statusHistoryList = document.querySelector("#status-history-list");
const maxPhotoSize = 5 * 1024 * 1024;
const allowedPhotoTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"]
]);

function getSupabaseConfig() {
  const config = window.PPE_CONFIG;
  if (!config || !config.supabaseUrl || !config.supabaseAnonKey) {
    return null;
  }

  let url;
  try {
    url = new URL(config.supabaseUrl);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.hostname !== "localhost") {
    return null;
  }

  return {
    baseUrl: url.href.replace(/\/$/, ""),
    anonKey: config.supabaseAnonKey
  };
}

function showMessage(message, type) {
  formMessage.textContent = message;
  formMessage.className = `notice notice-${type}`;
  formMessage.hidden = false;
}

function hideMessage() {
  formMessage.hidden = true;
  formMessage.textContent = "";
  formMessage.className = "notice";
}

function showTrackingMessage(message, type) {
  trackingMessage.textContent = message;
  trackingMessage.className = `notice notice-${type}`;
  trackingMessage.hidden = false;
}

function hideTrackingMessage() {
  trackingMessage.hidden = true;
  trackingMessage.textContent = "";
  trackingMessage.className = "notice";
}

function showPortalView(view) {
  const isTracking = view === "tracking";
  requestView.hidden = isTracking;
  trackingView.hidden = !isTracking;
  requestTab.setAttribute("aria-pressed", String(!isTracking));
  trackingTab.setAttribute("aria-pressed", String(isTracking));

  if (isTracking) {
    trackingInput.focus();
  }
}

function getRequestFields() {
  const values = new FormData(form);
  return {
    employee_name: String(values.get("employeeName")).trim(),
    ppe_type: String(values.get("ppeType")),
    quantity: Number(values.get("quantity")),
    condition_description: String(values.get("conditionDescription")).trim(),
    size_info: String(values.get("sizeInfo")).trim(),
    reason: String(values.get("reason")).trim(),
    urgency: String(values.get("urgency")),
    task_performed: String(values.get("taskPerformed")).trim(),
    taken_from_stock: values.get("takenFromStock") === "yes"
  };
}

function getApiError(response, body) {
  const detail = body && (body.message || body.error_description || body.error);
  return detail ? String(detail) : `The server returned HTTP ${response.status}.`;
}

async function getTrackedRequest(config, requestId) {
  const response = await fetch(`${config.baseUrl}/rest/v1/rpc/track_request`, {
    method: "POST",
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ p_request_id: requestId })
  });

  let result;
  try {
    result = await response.json();
  } catch {
    if (response.ok) {
      throw new Error("The tracking service returned an unreadable response.");
    }
    result = null;
  }

  if (!response.ok) {
    throw new Error(`Request tracking failed: ${getApiError(response, result)}`);
  }

  return result;
}

function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error("The tracking service returned an invalid date.");
  }
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

function renderTrackedRequest(request) {
  if (
    request === null || typeof request !== "object"
    || typeof request.request_id !== "string"
    || typeof request.ppe_type !== "string"
    || !Number.isInteger(request.quantity)
    || typeof request.status !== "string"
    || typeof request.submitted_at !== "string"
    || !Array.isArray(request.status_history)
  ) {
    throw new Error("The tracking service returned incomplete request details.");
  }

  trackedPpeType.textContent = request.ppe_type;
  trackedRequestId.textContent = request.request_id;
  trackedSubmittedAt.dateTime = request.submitted_at;
  trackedSubmittedAt.textContent = formatDateTime(request.submitted_at);
  trackedQuantity.textContent = String(request.quantity);
  trackedStatus.textContent = request.status;

  const statusClasses = {
    Pending: "status-pending",
    Approved: "status-approved",
    Denied: "status-denied",
    Fulfilled: "status-approved",
    "Approved For Order": "status-approved",
    "Awaiting Delivery": "status-pending",
    Completed: "status-completed"
  };
  trackedStatus.className = `status-pill ${statusClasses[request.status] || "status-neutral"}`;

  const historyItems = request.status_history.map((entry) => {
    if (
      entry === null || typeof entry !== "object"
      || typeof entry.status !== "string"
      || typeof entry.changed_at !== "string"
    ) {
      throw new Error("The tracking service returned invalid status history.");
    }

    const item = document.createElement("li");
    const status = document.createElement("strong");
    const changedAt = document.createElement("time");
    status.textContent = entry.status;
    changedAt.dateTime = entry.changed_at;
    changedAt.textContent = formatDateTime(entry.changed_at);
    item.append(status, changedAt);
    return item;
  });

  if (historyItems.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.textContent = "No status changes have been recorded yet.";
    historyItems.push(emptyItem);
  }
  statusHistoryList.replaceChildren(...historyItems);
  trackingResult.hidden = false;
}

async function uploadPhoto(config, requestId, file, extension) {
  const path = `${requestId}.${extension}`;
  const response = await fetch(
    `${config.baseUrl}/storage/v1/object/ppe-request-photos/${path}`,
    {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
        "Content-Type": file.type,
        "x-upsert": "false"
      },
      body: file
    }
  );

  if (!response.ok) {
    let body;
    try {
      body = await response.json();
    } catch {
      body = null;
    }
    throw new Error(`Photo upload failed: ${getApiError(response, body)}`);
  }

  return path;
}

async function insertRequest(config, request, requestId) {
  const response = await fetch(`${config.baseUrl}/rest/v1/requests`, {
    method: "POST",
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal"
    },
    body: JSON.stringify({
      request_id: requestId,
      ...request,
      photo_path: request.photo_path,
      status: "Pending"
    })
  });

  if (!response.ok) {
    let body;
    try {
      body = await response.json();
    } catch {
      body = null;
    }
    throw new Error(`Request could not be saved: ${getApiError(response, body)}`);
  }
}

function validatePhoto(file) {
  if (!file) {
    throw new Error("Please choose a photo of your current PPE.");
  }
  if (!allowedPhotoTypes.has(file.type)) {
    throw new Error("Choose a JPG, PNG, or WebP image.");
  }
  if (file.size > maxPhotoSize) {
    throw new Error("The photo must be 5 MB or smaller.");
  }
  if (file.size === 0) {
    throw new Error("The selected photo is empty. Choose another image.");
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage();

  if (!form.reportValidity()) {
    return;
  }

  const config = getSupabaseConfig();
  if (!config) {
    showMessage(
      "Shared storage is not configured. Add your Supabase project URL and anon key to config.js, then apply supabase/schema.sql.",
      "error"
    );
    return;
  }

  const file = photoInput.files[0];
  try {
    validatePhoto(file);
  } catch (error) {
    showMessage(error.message, "error");
    return;
  }

  submitButton.disabled = true;
  submitButton.querySelector(".button-label").textContent = "Submitting...";

  try {
    const requestId = crypto.randomUUID();
    const request = getRequestFields();
    const photoPath = await uploadPhoto(config, requestId, file, allowedPhotoTypes.get(file.type));
    request.photo_path = photoPath;
    try {
      await insertRequest(config, request, requestId);
    } catch (error) {
      throw new Error(
        `${error.message} The photo uploaded successfully but the request was not saved; ask the project administrator to remove the unused photo.`
      );
    }

    requestIdOutput.textContent = requestId;
    form.hidden = true;
    setupNotice.hidden = true;
    confirmation.hidden = false;
  } catch (error) {
    showMessage(error.message || "The request could not be submitted. Please try again.", "error");
  } finally {
    submitButton.disabled = false;
    submitButton.querySelector(".button-label").textContent = "Submit request";
  }
});

requestTab.addEventListener("click", () => showPortalView("request"));
trackingTab.addEventListener("click", () => showPortalView("tracking"));

trackingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideTrackingMessage();
  trackingResult.hidden = true;

  if (!trackingForm.reportValidity()) {
    return;
  }

  const config = getSupabaseConfig();
  if (!config) {
    showTrackingMessage(
      "Shared storage is not configured. Add your Supabase project URL and anon key to config.js, then apply supabase/schema.sql.",
      "error"
    );
    return;
  }

  trackButton.disabled = true;
  trackButton.querySelector(".button-label").textContent = "Looking up...";

  try {
    const request = await getTrackedRequest(config, trackingInput.value.trim());
    if (request === null) {
      showTrackingMessage("No request was found with that ID. Check the ID and try again.", "error");
      return;
    }
    renderTrackedRequest(request);
  } catch (error) {
    showTrackingMessage(error.message || "The request could not be looked up. Please try again.", "error");
  } finally {
    trackButton.disabled = false;
    trackButton.querySelector(".button-label").textContent = "Track request";
  }
});

newRequestButton.addEventListener("click", () => {
  form.reset();
  form.hidden = false;
  confirmation.hidden = true;
  hideMessage();
  setupNotice.hidden = !getSupabaseConfig();
  form.querySelector("input").focus();
});

setupNotice.textContent =
  "Setup required: add your Supabase project URL and anon key to config.js, then apply supabase/schema.sql. Do not use a service-role key in this public web app.";
setupNotice.hidden = Boolean(getSupabaseConfig());
trackingSetupNotice.textContent = setupNotice.textContent;
trackingSetupNotice.hidden = Boolean(getSupabaseConfig());
