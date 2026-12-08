const form = document.querySelector("#request-form");
const welcomeView = document.querySelector("#welcome-view");
const loginView = document.querySelector("#login-view");
const signInPanel = document.querySelector("#signin-panel");
const signupPanel = document.querySelector("#signup-panel");
const companySetupPanel = document.querySelector("#company-setup-panel");
const companySetupSuccess = document.querySelector("#company-setup-success");
const companySetupForm = document.querySelector("#company-setup-form");
const companySetupMessage = document.querySelector("#company-setup-message");
const companySetupButton = document.querySelector("#company-setup-button");
const createdCompanyName = document.querySelector("#created-company-name");
const companyCodeValue = document.querySelector("#company-code-value");
const companyQrNotice = document.querySelector("#company-qr-notice");
const companyJoinLink = document.querySelector("#company-join-link");
const companyQrOutput = document.querySelector("#company-qr-output");
const copyCompanyCodeButton = document.querySelector("#copy-company-code");
const copyCompanyLinkButton = document.querySelector("#copy-company-link");
const downloadCompanyQrButton = document.querySelector("#download-company-qr");
const companySetupContinueButton = document.querySelector("#company-setup-continue");
const welcomeLoginButton = document.querySelector("#welcome-login");
const welcomeSignupButton = document.querySelector("#welcome-signup");
const welcomeCompanySetupButton = document.querySelector("#welcome-company-setup");
const backToWelcomeButtons = [
  document.querySelector("#back-to-welcome-signin"),
  document.querySelector("#back-to-welcome-signup"),
  document.querySelector("#back-to-welcome-company-setup")
];
const appView = document.querySelector("#app-view");
const loginForm = document.querySelector("#login-form");
const signupForm = document.querySelector("#signup-form");
const profileForm = document.querySelector("#profile-form");
const roleForm = document.querySelector("#role-form");
const roleSelect = document.querySelector("#role-select");
const roleView = document.querySelector("#role-view");
const roleCompanyLabel = document.querySelector("#role-company-label");
const roleMessage = document.querySelector("#role-message");
const signupMessage = document.querySelector("#signup-message");
const loginMessage = document.querySelector("#login-message");
const loginSetupNotice = document.querySelector("#login-setup-notice");
const loginButton = document.querySelector("#login-button");
const signupButton = document.querySelector("#signup-button");
const saveProfileButton = document.querySelector("#save-profile-button");
const profileMessage = document.querySelector("#profile-message");
const profileView = document.querySelector("#profile-view");
const headerLabel = document.querySelector("#header-label");
const companySession = document.querySelector("#company-session");
const companyNameOutput = document.querySelector("#company-name");
const companyRoleOutput = document.querySelector("#company-role");
const signOutButton = document.querySelector("#sign-out");
const roleSignOutButton = document.querySelector("#role-sign-out");
const showSignupButton = document.querySelector("#show-signup");
const showLoginButton = document.querySelector("#show-login");
const profileTab = document.querySelector("#profile-tab");
const workerNav = document.querySelector("#worker-nav");
const managerNav = document.querySelector("#manager-nav");
const managerDashboardTab = document.querySelector("#manager-dashboard-tab");
const managerRequestsTab = document.querySelector("#manager-requests-tab");
const inventoryTab = document.querySelector("#inventory-tab");
const reportsTab = document.querySelector("#reports-tab");
const managerProfileTab = document.querySelector("#manager-profile-tab");
const managerDashboardView = document.querySelector("#manager-dashboard-view");
const managerRequestsView = document.querySelector("#manager-requests-view");
const inventoryView = document.querySelector("#inventory-view");
const reportsView = document.querySelector("#reports-view");
const managerRequestsList = document.querySelector("#manager-requests-list");
const managerRequestsMessage = document.querySelector("#manager-requests-message");
const managerDashboardMessage = document.querySelector("#manager-dashboard-message");
const managerDashboardContent = document.querySelector("#manager-dashboard-content");
const inventoryForm = document.querySelector("#inventory-form");
const inventoryMessage = document.querySelector("#inventory-message");
const inventoryList = document.querySelector("#inventory-list");
const inventoryListMessage = document.querySelector("#inventory-list-message");
const restockForm = document.querySelector("#restock-form");
const reportsMessage = document.querySelector("#reports-message");
const reportsContent = document.querySelector("#reports-content");
const refreshRequestsButton = document.querySelector("#refresh-requests");
const refreshDashboardButton = document.querySelector("#refresh-dashboard");
const managerRequestDialog = document.querySelector("#manager-request-dialog");
const closeManagerRequestDialogButton = document.querySelector("#close-manager-request-dialog");
const managerRequestDialogMessage = document.querySelector("#manager-request-dialog-message");
const managerRequestPhoto = document.querySelector("#manager-request-photo");
const managerRequestHistory = document.querySelector("#manager-request-history");
const refreshInventoryButton = document.querySelector("#refresh-inventory");
const refreshReportsButton = document.querySelector("#refresh-reports");
const formMessage = document.querySelector("#form-message");
const setupNotice = document.querySelector("#setup-notice");
const submitButton = document.querySelector("#submit-button");
const confirmation = document.querySelector("#confirmation");
const requestIdOutput = document.querySelector("#request-id");
const requestEmailMessage = document.querySelector("#request-email-message");
const retryRequestEmailButton = document.querySelector("#retry-request-email");
const newRequestButton = document.querySelector("#new-request");
const printRequestButton = document.querySelector("#print-request-button");
const printRequestView = document.querySelector("#print-request");
const printCompany = document.querySelector("#print-company");
const printRequestId = document.querySelector("#print-request-id");
const printSubmittedAt = document.querySelector("#print-submitted-at");
const printEmployeeName = document.querySelector("#print-employee-name");
const printPpeType = document.querySelector("#print-ppe-type");
const printQuantity = document.querySelector("#print-quantity");
const printUrgency = document.querySelector("#print-urgency");
const printSizeInfo = document.querySelector("#print-size-info");
const printCondition = document.querySelector("#print-condition");
const printReason = document.querySelector("#print-reason");
const printTask = document.querySelector("#print-task");
const printTakenFromStock = document.querySelector("#print-taken-from-stock");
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
let authSession = null;
let authCompanyCode = null;
let authRefreshPromise = null;
let activeCompany = null;
let pendingCompany = null;
let loginCooldownUntil = 0;
let createdCompanyCode = null;
let createdCompanyEmail = null;
let createdCompanyJoinUrl = null;
let lastSubmittedRequestId = null;
const managerRequestsById = new Map();
const roleLabels = {
  worker: "Worker",
  supervisor: "Supervisor",
  safety_manager: "Safety manager",
  project_manager: "Project manager"
};
const requestStatusClasses = {
  Pending: "status-pending",
  Approved: "status-approved",
  Denied: "status-denied",
  Fulfilled: "status-approved",
  "Approved For Order": "status-approved",
  "Awaiting Delivery": "status-pending",
  Completed: "status-completed"
};
const maxPhotoSize = 5 * 1024 * 1024;
const authSessionStorageKey = "ppe-request-manager-auth-session";
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const photoFilePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$/i;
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
    anonKey: config.supabaseAnonKey,
    publicAppUrl: typeof config.publicAppUrl === "string" ? config.publicAppUrl.trim() : ""
  };
}

function normalizeAuthSession(session) {
  if (
    !session
    || typeof session.access_token !== "string"
    || !session.access_token
    || typeof session.refresh_token !== "string"
    || !session.refresh_token
  ) {
    throw new Error("The sign-in service returned an invalid session. Please sign in again.");
  }

  const providedExpiry = Number(session.expires_at);
  const expiresIn = Number(session.expires_in);
  const expiresAt = Number.isFinite(providedExpiry) && providedExpiry > 0
    ? providedExpiry
    : Number.isFinite(expiresIn) && expiresIn > 0
      ? Math.floor(Date.now() / 1000) + expiresIn
      : null;
  if (expiresAt === null) {
    throw new Error("The sign-in service did not return a valid session expiry.");
  }
  return { ...session, expires_at: expiresAt };
}

function saveAuthSession(session, companyCode) {
  const normalizedSession = normalizeAuthSession(session);
  const normalizedCompanyCode = String(companyCode || "").trim().toLowerCase();
  if (!normalizedCompanyCode) {
    throw new Error("The company code is missing. Please sign in again.");
  }
  authSession = normalizedSession;
  authCompanyCode = normalizedCompanyCode;
  const storedSession = {
    access_token: normalizedSession.access_token,
    refresh_token: normalizedSession.refresh_token,
    expires_at: normalizedSession.expires_at
  };
  if (normalizedSession.user && typeof normalizedSession.user.email === "string") {
    storedSession.user = { email: normalizedSession.user.email };
  }
  try {
    sessionStorage.setItem(authSessionStorageKey, JSON.stringify({
      session: storedSession,
      companyCode: normalizedCompanyCode
    }));
  } catch (error) {
    throw new Error(`Your sign-in session could not be saved in this browser tab. ${error.message || ""}`.trim());
  }
  return normalizedSession;
}

function clearAuthSession() {
  authSession = null;
  authCompanyCode = null;
  try {
    sessionStorage.removeItem(authSessionStorageKey);
  } catch (error) {
    throw new Error(`The saved sign-in session could not be cleared from this browser tab. ${error.message || ""}`.trim());
  }
}

async function getValidAuthSession(config) {
  if (!authSession) {
    throw new Error("Your sign-in session is no longer available. Please sign in again.");
  }
  if (Number(authSession.expires_at) * 1000 > Date.now() + 60 * 1000) {
    return authSession;
  }
  if (authRefreshPromise) {
    return authRefreshPromise;
  }
  if (!authSession.refresh_token) {
    clearAuthSession();
    throw new Error("Your sign-in session expired. Please sign in again.");
  }

  const sessionBeingRefreshed = authSession;
  const refreshPromise = (async () => {
    const response = await fetch(`${config.baseUrl}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ refresh_token: sessionBeingRefreshed.refresh_token })
    });
    let refreshedSession;
    try {
      refreshedSession = await response.json();
    } catch {
      refreshedSession = null;
    }
    if (authSession !== sessionBeingRefreshed) {
      throw new Error("Your sign-in session changed while it was being refreshed. Please try again.");
    }
    if (!response.ok) {
      if (response.status === 400 || response.status === 401) {
        clearAuthSession();
      }
      throw createApiError(response, `Your sign-in session could not be refreshed: ${getApiError(response, refreshedSession)}`);
    }
    return saveAuthSession(refreshedSession, authCompanyCode);
  })();
  authRefreshPromise = refreshPromise;
  try {
    return await refreshPromise;
  } finally {
    if (authRefreshPromise === refreshPromise) {
      authRefreshPromise = null;
    }
  }
}

async function authenticatedFetch(config, url, options = {}) {
  const session = await getValidAuthSession(config);
  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      apikey: config.anonKey,
      Authorization: `Bearer ${session.access_token}`
    }
  });
}

async function restoreSavedAuthSession() {
  let savedState;
  try {
    const serializedState = sessionStorage.getItem(authSessionStorageKey);
    if (!serializedState) {
      return;
    }
    savedState = JSON.parse(serializedState);
    if (!savedState || typeof savedState.companyCode !== "string") {
      throw new Error("The saved company details are incomplete.");
    }
    saveAuthSession(savedState.session, savedState.companyCode);
  } catch (error) {
    try {
      clearAuthSession();
    } catch (clearError) {
      showLogin();
      showLoginMessage(`${error.message || "The saved sign-in session is invalid."} ${clearError.message}`, "error");
      return;
    }
    showLogin();
    showLoginMessage(`${error.message || "The saved sign-in session is invalid."} Please sign in again.`, "error");
    return;
  }

  const companyCode = authCompanyCode;
  try {
    const config = getSupabaseConfig();
    if (!config) {
      throw new Error("Shared sign-in is not configured. Add the Supabase project URL and anon key to config.js.");
    }
    const session = await getValidAuthSession(config);
    const company = await getCompanyContext(config, session.access_token, companyCode);
    showLogin();
    prefillCompanyCode(companyCode);
    showRolePicker(company);
  } catch (error) {
    if (error.status === 400 || error.status === 401) {
      try {
        clearAuthSession();
      } catch (clearError) {
        error.message = `${error.message} ${clearError.message}`;
      }
    }
    showLogin();
    prefillCompanyCode(companyCode);
    loginForm.elements.email.value = authSession && authSession.user
      ? authSession.user.email || ""
      : "";
    showLoginMessage(`Your saved sign-in session could not be restored. Please sign in again. ${error.message || ""}`.trim(), "error");
  }
}

function showLoginMessage(message, type) {
  loginMessage.textContent = message;
  loginMessage.className = `notice notice-${type}`;
  loginMessage.hidden = false;
}

function hideLoginMessage() {
  loginMessage.hidden = true;
  loginMessage.textContent = "";
  loginMessage.className = "notice";
}

function showSignupMessage(message, type) {
  signupMessage.textContent = message;
  signupMessage.className = `notice notice-${type}`;
  signupMessage.hidden = false;
}

function hideSignupMessage() {
  signupMessage.hidden = true;
  signupMessage.textContent = "";
  signupMessage.className = "notice";
}

function showProfileMessage(message, type) {
  profileMessage.textContent = message;
  profileMessage.className = `notice notice-${type}`;
  profileMessage.hidden = false;
}

function hideProfileMessage() {
  profileMessage.hidden = true;
  profileMessage.textContent = "";
  profileMessage.className = "notice";
}

async function getCompanyContext(config, accessToken, companyCode) {
  const response = await fetch(`${config.baseUrl}/rest/v1/rpc/get_company_context`, {
    method: "POST",
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ p_company_code: companyCode })
  });
  let company;
  try {
    company = await response.json();
  } catch {
    company = null;
  }

  if (!response.ok) {
    throw createApiError(response, `Company access could not be verified: ${getApiError(response, company)}`);
  }
  if (
    !company
    || typeof company.company_id !== "string"
    || typeof company.company_name !== "string"
    || !Array.isArray(company.roles)
    || company.roles.length === 0
    || company.roles.some((role) => !Object.prototype.hasOwnProperty.call(roleLabels, role))
  ) {
    throw new Error("No matching company membership was found for this account. Contact your company administrator.");
  }

  if (
    company.profile !== null
    && company.profile !== undefined
    && (
      typeof company.profile !== "object"
      || typeof company.profile.employee_name !== "string"
      || typeof company.profile.default_size !== "string"
    )
  ) {
    throw new Error("The company profile service returned invalid employee details.");
  }

  return company;
}

async function signIn(config, companyCode, email, password) {
  const response = await fetch(`${config.baseUrl}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: config.anonKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email, password })
  });
  let session;
  try {
    session = await response.json();
  } catch {
    session = null;
  }

  if (!response.ok) {
    throw createApiError(response, `Sign-in failed: ${getApiError(response, session)}`);
  }
  if (!session || typeof session.access_token !== "string" || !session.access_token) {
    throw new Error("The sign-in service returned an invalid session.");
  }

  const company = await getCompanyContext(config, session.access_token, companyCode);
  return { session, company };
}

async function signUp(config, companyCode, email, password, employeeName, defaultSize) {
  const response = await fetch(`${config.baseUrl}/auth/v1/signup`, {
    method: "POST",
    headers: {
      apikey: config.anonKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email,
      password,
      data: {
        company_code: companyCode,
        employee_name: employeeName,
        default_size: defaultSize
      }
    })
  });
  let result;
  try {
    result = await response.json();
  } catch {
    result = null;
  }

  if (!response.ok) {
    throw createApiError(response, `Account creation failed: ${getApiError(response, result)}`);
  }

  if (result && typeof result.access_token === "string" && result.access_token) {
    const company = await getCompanyContext(config, result.access_token, companyCode);
    return { session: result, company };
  }
  return { session: null, company: null };
}

async function signUpCompany(config, details) {
  const response = await fetch(`${config.baseUrl}/auth/v1/signup`, {
    method: "POST",
    headers: {
      apikey: config.anonKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email: details.email,
      password: details.password,
      data: {
        account_type: "company_setup",
        company_name: details.companyName,
        company_code: details.companyCode,
        employee_name: details.employeeName,
        default_size: details.defaultSize
      }
    })
  });
  let result;
  try {
    result = await response.json();
  } catch {
    result = null;
  }

  if (!response.ok) {
    const errorMessage = result && typeof result.msg === "string"
      ? result.msg
      : getApiError(response, result);
    if (/company access code.*(already|in use|exists)|companies_company_code_key|duplicate key/i.test(errorMessage)) {
      throw new Error("That company access code is already in use. Choose a different code.");
    }
    throw new Error(`Company setup failed: ${errorMessage}`);
  }
  if (!result || typeof result !== "object" || !(result.id || (result.user && result.user.id))) {
    throw new Error("Company setup returned an invalid account response. Please check the account before trying again.");
  }

  return {
    session: typeof result.access_token === "string" && result.access_token ? result : null
  };
}

function getCompanyJoinUrl(companyCode) {
  const configuredUrl = window.PPE_CONFIG && window.PPE_CONFIG.publicAppUrl;
  let appUrl;
  try {
    appUrl = configuredUrl
      ? new URL(configuredUrl)
      : window.location.protocol === "https:"
        ? new URL(window.location.href)
        : null;
  } catch {
    throw new Error("publicAppUrl in config.js must be a valid HTTPS address.");
  }

  if (!appUrl || appUrl.protocol !== "https:") {
    throw new Error("To create a shareable QR code, host the app over HTTPS or set publicAppUrl in config.js to its HTTPS address.");
  }

  appUrl.search = "";
  appUrl.hash = "";
  appUrl.searchParams.set("company", companyCode);
  return appUrl.href;
}

function showCompanySetupMessage(message, type) {
  companySetupMessage.textContent = message;
  companySetupMessage.className = `notice notice-${type}`;
  companySetupMessage.hidden = false;
}

function hideCompanySetupMessage() {
  companySetupMessage.hidden = true;
  companySetupMessage.textContent = "";
  companySetupMessage.className = "notice";
}

function showWelcome() {
  welcomeView.hidden = false;
  loginView.hidden = true;
  signInPanel.hidden = false;
  signupPanel.hidden = true;
  companySetupPanel.hidden = true;
  companySetupSuccess.hidden = true;
  hideLoginMessage();
  hideSignupMessage();
  hideCompanySetupMessage();
}

function showLogin() {
  welcomeView.hidden = true;
  loginView.hidden = false;
  signInPanel.hidden = false;
  signupPanel.hidden = true;
  companySetupPanel.hidden = true;
  companySetupSuccess.hidden = true;
  hideLoginMessage();
  hideSignupMessage();
  hideCompanySetupMessage();
  loginForm.elements.companyCode.focus();
}

function prefillCompanyCode(companyCode) {
  const codePattern = /^[a-z0-9][a-z0-9_-]{0,39}$/;
  if (!codePattern.test(companyCode)) {
    return;
  }
  loginForm.elements.companyCode.value = companyCode;
  signupForm.elements.companyCode.value = companyCode;
}

function renderCompanyQr(joinUrl) {
  companyQrOutput.replaceChildren();
  companyQrOutput.hidden = true;
  downloadCompanyQrButton.hidden = true;

  if (typeof window.QRCode !== "function") {
    companyQrNotice.textContent = "The employee join link is ready, but the QR library could not be loaded. Share the link instead.";
    companyQrNotice.className = "notice notice-info";
    return;
  }

  try {
    new window.QRCode(companyQrOutput, {
      text: joinUrl,
      width: 256,
      height: 256,
      correctLevel: window.QRCode.CorrectLevel.M
    });
    companyQrOutput.hidden = false;
    downloadCompanyQrButton.hidden = false;
    companyQrNotice.textContent = "Scan this code to open the app with your company code ready for signup.";
    companyQrNotice.className = "notice notice-success";
  } catch (error) {
    companyQrNotice.textContent = `The employee join link is ready, but its QR code could not be generated. ${error.message || "Share the link instead."}`;
    companyQrNotice.className = "notice notice-error";
  }
}

async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    await navigator.clipboard.writeText(text);
    return;
  }

  const temporaryInput = document.createElement("textarea");
  temporaryInput.value = text;
  temporaryInput.setAttribute("readonly", "");
  temporaryInput.style.position = "fixed";
  temporaryInput.style.left = "-9999px";
  document.body.append(temporaryInput);
  temporaryInput.select();
  const copied = document.execCommand("copy");
  temporaryInput.remove();
  if (!copied) {
    throw new Error("Clipboard access is unavailable. Select and copy the text manually.");
  }
}

function showRolePicker(company) {
  pendingCompany = company;
  roleCompanyLabel.textContent = company.company_name;
  roleSelect.replaceChildren();

  const prompt = document.createElement("option");
  prompt.value = "";
  prompt.textContent = "Select your assigned role";
  prompt.selected = true;
  roleSelect.append(prompt);

  for (const role of company.roles) {
    const option = document.createElement("option");
    option.value = role;
    option.textContent = roleLabels[role];
    roleSelect.append(option);
  }

  loginView.hidden = true;
  roleView.hidden = false;
  hideRoleMessage();
}

function hideRoleMessage() {
  roleMessage.hidden = true;
  roleMessage.textContent = "";
  roleMessage.className = "notice";
}

function showAuthenticatedApp(company) {
  activeCompany = company;
  pendingCompany = null;
  loginView.hidden = true;
  roleView.hidden = true;
  appView.hidden = false;
  headerLabel.hidden = true;
  companyNameOutput.textContent = company.company_name;
  companyRoleOutput.textContent = roleLabels[company.role];
  companySession.hidden = false;
  const profile = company.profile || { employee_name: "", default_size: "" };
  profileForm.elements.email.value = authSession && authSession.user && authSession.user.email
    ? authSession.user.email
    : "";
  profileForm.elements.employeeName.value = profile.employee_name;
  profileForm.elements.defaultSize.value = profile.default_size;
  fillRequestProfile(profile);
}

function fillRequestProfile(profile) {
  form.elements.employeeName.value = profile.employee_name;
  form.elements.sizeInfo.value = profile.default_size;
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
  const isWorker = activeCompany && activeCompany.role === "worker";
  const isManager = Boolean(activeCompany && activeCompany.role !== "worker");
  if (!isWorker && ["request", "tracking"].includes(view)) {
    view = "manager-requests";
  }
  if (!isManager && ["dashboard", "manager-requests", "inventory", "reports"].includes(view)) {
    view = "request";
  }
  if (
    activeCompany
    && !["safety_manager", "project_manager"].includes(activeCompany.role)
    && ["inventory", "reports"].includes(view)
  ) {
    view = "manager-requests";
  }
  const isRequest = view === "request";
  const isTracking = view === "tracking";
  const isProfile = view === "profile";
  const isManagerDashboard = view === "dashboard";
  const isManagerRequests = view === "manager-requests";
  const isInventory = view === "inventory";
  const isReports = view === "reports";
  workerNav.hidden = !isWorker;
  managerNav.hidden = !isManager;
  inventoryTab.hidden = !["safety_manager", "project_manager"].includes(activeCompany && activeCompany.role);
  reportsTab.hidden = !["safety_manager", "project_manager"].includes(activeCompany && activeCompany.role);
  managerDashboardView.hidden = !isManagerDashboard;
  requestView.hidden = !isRequest;
  trackingView.hidden = !isTracking;
  profileView.hidden = !isProfile;
  managerRequestsView.hidden = !isManagerRequests;
  inventoryView.hidden = !isInventory;
  reportsView.hidden = !isReports;
  managerDashboardTab.setAttribute("aria-pressed", String(isManagerDashboard));
  requestTab.setAttribute("aria-pressed", String(isRequest));
  trackingTab.setAttribute("aria-pressed", String(isTracking));
  profileTab.setAttribute("aria-pressed", String(isProfile));
  managerRequestsTab.setAttribute("aria-pressed", String(isManagerRequests));
  inventoryTab.setAttribute("aria-pressed", String(isInventory));
  reportsTab.setAttribute("aria-pressed", String(isReports));
  managerProfileTab.setAttribute("aria-pressed", String(isProfile));

  if (isTracking) {
    trackingInput.focus();
  } else if (isProfile) {
    profileForm.elements.employeeName.focus();
  }
}

async function saveEmployeeProfile(config, companyId, employeeName, defaultSize) {
  const response = await authenticatedFetch(config, `${config.baseUrl}/rest/v1/rpc/save_employee_profile`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      p_company_id: companyId,
      p_employee_name: employeeName,
      p_default_size: defaultSize
    })
  });

  let profile;
  try {
    profile = await response.json();
  } catch {
    profile = null;
  }

  if (!response.ok) {
    throw new Error(`Profile could not be saved: ${getApiError(response, profile)}`);
  }
  if (
    !profile
    || typeof profile.employee_name !== "string"
    || typeof profile.default_size !== "string"
  ) {
    throw new Error("The profile service returned invalid employee details.");
  }

  return profile;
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

function renderPrintableRequest(request, requestId) {
  const submittedAt = new Date().toISOString();
  printCompany.textContent = activeCompany.company_name;
  printRequestId.textContent = requestId;
  printSubmittedAt.dateTime = submittedAt;
  printSubmittedAt.textContent = formatDateTime(submittedAt);
  printEmployeeName.textContent = request.employee_name;
  printPpeType.textContent = request.ppe_type;
  printQuantity.textContent = String(request.quantity);
  printUrgency.textContent = request.urgency;
  printSizeInfo.textContent = request.size_info;
  printCondition.textContent = request.condition_description;
  printReason.textContent = request.reason;
  printTask.textContent = request.task_performed;
  printTakenFromStock.textContent = request.taken_from_stock ? "Yes" : "No";
}

function getApiError(response, body) {
  const detail = body && (body.message || body.msg || body.error_description || body.error);
  return detail ? String(detail) : `The server returned HTTP ${response.status}.`;
}

function createApiError(response, message) {
  const error = new Error(message);
  error.status = response.status;
  error.retryAfter = response.headers.get("Retry-After");
  return error;
}

function getRetryAfterMilliseconds(value) {
  const fallbackMilliseconds = 60 * 1000;
  if (!value) {
    return fallbackMilliseconds;
  }

  const retryAfterSeconds = Number(value);
  if (Number.isFinite(retryAfterSeconds)) {
    return Math.max(1000, retryAfterSeconds * 1000);
  }

  const retryAt = Date.parse(value);
  return Number.isNaN(retryAt)
    ? fallbackMilliseconds
    : Math.max(1000, retryAt - Date.now());
}

function formatCooldown(milliseconds) {
  const seconds = Math.ceil(milliseconds / 1000);
  if (seconds >= 60) {
    const minutes = Math.ceil(seconds / 60);
    return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  }
  return `${seconds} second${seconds === 1 ? "" : "s"}`;
}

async function getTrackedRequest(config, requestId, companyId) {
  const response = await authenticatedFetch(config, `${config.baseUrl}/rest/v1/rpc/track_request`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ p_request_id: requestId, p_company_id: companyId })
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

  trackedStatus.className = `status-pill ${requestStatusClasses[request.status] || "status-neutral"}`;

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

function showManagerRequestsMessage(message, type) {
  managerRequestsMessage.textContent = message;
  managerRequestsMessage.className = `notice notice-${type}`;
  managerRequestsMessage.hidden = false;
}

function requestActionButton(label, action, requestId) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "secondary-button";
  button.dataset.action = action;
  button.dataset.requestId = requestId;
  button.textContent = label;
  return button;
}

function createRequestCard(request) {
  if (
    !request
    || typeof request.request_id !== "string"
    || typeof request.employee_name !== "string"
    || typeof request.ppe_type !== "string"
    || !Number.isInteger(request.quantity)
    || typeof request.status !== "string"
    || typeof request.taken_from_stock !== "boolean"
    || typeof request.created_at !== "string"
    || typeof request.photo_path !== "string"
  ) {
    throw new Error("The request service returned incomplete manager details.");
  }

  const card = document.createElement("article");
  card.className = "request-card";
  const heading = document.createElement("div");
  heading.className = "request-card-heading";
  const title = document.createElement("div");
  const name = document.createElement("h3");
  name.textContent = `${request.ppe_type} - ${request.employee_name}`;
  const requestId = document.createElement("code");
  requestId.textContent = request.request_id;
  const submitted = document.createElement("time");
  submitted.dateTime = request.created_at;
  submitted.textContent = formatDateTime(request.created_at);
  const status = document.createElement("span");
  status.className = `status-pill ${requestStatusClasses[request.status] || "status-neutral"}`;
  status.textContent = request.status;
  title.append(name, requestId, submitted);
  heading.append(title, status);

  const details = document.createElement("dl");
  const fields = [
    ["Quantity", String(request.quantity)],
    ["Urgency", request.urgency],
    ["Size", request.size_info],
    ["Condition", request.condition_description],
    ["Reason", request.reason],
    ["Task", request.task_performed],
    ["Taken from stock", request.taken_from_stock ? "Yes" : "No"]
  ];
  for (const [label, value] of fields) {
    if (typeof value !== "string") {
      throw new Error("The request service returned invalid manager details.");
    }
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    details.append(term, description);
  }

  const actions = document.createElement("div");
  actions.className = "request-card-actions";
  actions.append(requestActionButton("View submitted form", "view-form", request.request_id));
  if (request.status === "Pending") {
    actions.append(
      requestActionButton("Approve", "approve", request.request_id),
      requestActionButton("Deny", "deny", request.request_id)
    );
  } else if (request.status === "Approved") {
    actions.append(
      requestActionButton(
        request.taken_from_stock ? "Confirm stock issue" : "Fulfill from stock",
        "fulfill_from_stock",
        request.request_id
      ),
      requestActionButton("Approve for order", "approve_for_order", request.request_id)
    );
  } else if (request.status === "Approved For Order") {
    actions.append(requestActionButton("Mark awaiting delivery", "mark_awaiting_delivery", request.request_id));
  } else if (request.status === "Awaiting Delivery") {
    actions.append(requestActionButton("Record delivery and complete", "receive_order", request.request_id));
  } else if (request.status === "Fulfilled") {
    actions.append(requestActionButton("Mark completed", "complete", request.request_id));
  }

  card.append(heading, details, actions);
  return card;
}

async function loadManagerRequests() {
  if (!authSession || !activeCompany || activeCompany.role === "worker") {
    return;
  }

  managerRequestsMessage.hidden = true;
  managerRequestsList.replaceChildren();
  const config = getSupabaseConfig();
  if (!config) {
    showManagerRequestsMessage("Shared storage is not configured. Add the Supabase project URL and anon key to config.js.", "error");
    return;
  }

  try {
    const query = new URLSearchParams({
      select: "request_id,employee_name,ppe_type,quantity,condition_description,size_info,reason,urgency,task_performed,taken_from_stock,status,created_at,photo_path",
      company_id: `eq.${activeCompany.company_id}`,
      order: "created_at.desc"
    });
    const response = await authenticatedFetch(config, `${config.baseUrl}/rest/v1/requests?${query}`);
    let requests;
    try {
      requests = await response.json();
    } catch {
      requests = null;
    }
    if (!response.ok) {
      throw new Error(`Requests could not be loaded: ${getApiError(response, requests)}`);
    }
    if (!Array.isArray(requests)) {
      throw new Error("The request service returned an invalid list.");
    }
    if (requests.length === 0) {
      managerRequestsById.clear();
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "There are no requests for this company yet.";
      managerRequestsList.append(empty);
      return;
    }
    managerRequestsById.clear();
    requests.forEach((request) => managerRequestsById.set(request.request_id, request));
    managerRequestsList.replaceChildren(...requests.map(createRequestCard));
  } catch (error) {
    showManagerRequestsMessage(error.message || "Requests could not be loaded.", "error");
  }
}

async function loadManagerDashboard() {
  if (!authSession || !activeCompany || activeCompany.role === "worker") {
    return;
  }

  managerDashboardMessage.hidden = true;
  managerDashboardContent.replaceChildren();
  const config = getSupabaseConfig();
  if (!config) {
    showInventoryMessage(managerDashboardMessage, "Shared storage is not configured.", "error");
    return;
  }

  try {
    const dashboard = await callCompanyRpc(
      config,
      "get_manager_dashboard",
      { p_company_id: activeCompany.company_id },
      "Dashboard could not be loaded"
    );
    if (
      !dashboard || typeof dashboard !== "object"
      || !dashboard.request_counts || typeof dashboard.request_counts !== "object"
      || !Array.isArray(dashboard.inventory)
    ) {
      throw new Error("The dashboard service returned incomplete data.");
    }

    const summary = document.createElement("section");
    summary.className = "report-section";
    const summaryTitle = document.createElement("h3");
    summaryTitle.textContent = "Request status";
    summary.append(summaryTitle);
    const summaryGrid = document.createElement("div");
    summaryGrid.className = "report-stat-grid";
    const countFields = [
      ["total_requests", "Total requests"],
      ["pending_requests", "Pending"],
      ["approved_requests", "Approved"],
      ["denied_requests", "Denied"]
    ];
    for (const [key, label] of countFields) {
      const count = dashboard.request_counts[key];
      if (!Number.isInteger(count)) {
        throw new Error("The dashboard service returned invalid request totals.");
      }
      const stat = document.createElement("article");
      stat.className = "report-stat";
      const value = document.createElement("strong");
      const caption = document.createElement("span");
      value.textContent = String(count);
      caption.textContent = label;
      stat.append(value, caption);
      summaryGrid.append(stat);
    }
    summary.append(summaryGrid);

    const inventory = document.createElement("section");
    inventory.className = "report-section";
    const inventoryTitle = document.createElement("h3");
    inventoryTitle.textContent = "Current inventory";
    inventory.append(inventoryTitle);
    const inventoryTable = document.createElement("div");
    inventoryTable.className = "table-scroll";
    const table = document.createElement("table");
    const header = document.createElement("thead");
    const headerRow = document.createElement("tr");
    for (const label of ["PPE item", "Stock", "Minimum", "Location", "Status"]) {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = label;
      headerRow.append(cell);
    }
    header.append(headerRow);
    const body = document.createElement("tbody");
    const lowStockItems = [];
    for (const item of dashboard.inventory) {
      if (
        !item || typeof item.ppe_type !== "string"
        || !Number.isInteger(item.stock_quantity)
        || !Number.isInteger(item.minimum_threshold)
        || typeof item.location !== "string"
        || typeof item.low_stock !== "boolean"
        || item.low_stock !== (item.stock_quantity <= item.minimum_threshold)
      ) {
        throw new Error("The dashboard service returned invalid inventory details.");
      }
      body.append(createInventoryRow(item));
      if (item.low_stock) {
        lowStockItems.push(item);
      }
    }
    if (dashboard.inventory.length === 0) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 5;
      cell.textContent = "No inventory items have been configured yet.";
      row.append(cell);
      body.append(row);
    }
    table.append(header, body);
    inventoryTable.append(table);
    inventory.append(inventoryTable);

    const alerts = document.createElement("section");
    alerts.className = "report-section";
    const alertsTitle = document.createElement("h3");
    alertsTitle.textContent = "Low stock notifications";
    alerts.append(alertsTitle);
    if (lowStockItems.length === 0) {
      const notice = document.createElement("p");
      notice.className = "notice notice-success";
      notice.textContent = "No inventory items are currently at or below their minimum threshold.";
      alerts.append(notice);
    } else {
      const list = document.createElement("ul");
      list.className = "dashboard-alert-list";
      for (const item of lowStockItems) {
        const alert = document.createElement("li");
        alert.textContent = `${item.ppe_type}: ${item.stock_quantity} in stock (minimum ${item.minimum_threshold}).`;
        list.append(alert);
      }
      alerts.append(list);
    }

    managerDashboardContent.replaceChildren(summary, inventory, alerts);
  } catch (error) {
    showInventoryMessage(managerDashboardMessage, error.message || "Dashboard could not be loaded.", "error");
  }
}

async function updateRequestWorkflow(requestId, action) {
  const config = getSupabaseConfig();
  if (!config || !activeCompany || !authSession) {
    throw new Error("Sign in to your company before updating a request.");
  }
  const response = await authenticatedFetch(config, `${config.baseUrl}/rest/v1/rpc/update_request_workflow`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      p_company_id: activeCompany.company_id,
      p_request_id: requestId,
      p_action: action
    })
  });
  let result;
  try {
    result = await response.json();
  } catch {
    result = null;
  }
  if (!response.ok) {
    throw new Error(`Request could not be updated: ${getApiError(response, result)}`);
  }
  if (!result || result.request_id !== requestId || typeof result.status !== "string") {
    throw new Error("The request service returned an invalid workflow update.");
  }
  return result;
}

async function getSignedRequestPhotoUrl(path) {
  const config = getSupabaseConfig();
  if (!config || !authSession || !activeCompany) {
    throw new Error("Sign in to your company before viewing request photos.");
  }
  const pathParts = path.split("/");
  if (
    pathParts.length !== 2
    || pathParts[0] !== activeCompany.company_id
    || !uuidPattern.test(pathParts[0])
    || !photoFilePattern.test(pathParts[1])
  ) {
    throw new Error("The request service returned an invalid photo path.");
  }
  const response = await authenticatedFetch(
    config,
    `${config.baseUrl}/storage/v1/object/sign/ppe-request-photos/${path}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ expiresIn: 60 })
    }
  );
  let result;
  try {
    result = await response.json();
  } catch {
    result = null;
  }
  if (!response.ok || !result || typeof result.signedURL !== "string") {
    throw new Error(`Request photo could not be opened: ${getApiError(response, result)}`);
  }
  const photoUrl = result.signedURL.startsWith("http")
    ? result.signedURL
    : `${config.baseUrl}/storage/v1${result.signedURL.startsWith("/") ? result.signedURL : `/${result.signedURL}`}`;
  return photoUrl;
}

function showManagerRequestDialogMessage(message, type) {
  managerRequestDialogMessage.textContent = message;
  managerRequestDialogMessage.className = `notice notice-${type}`;
  managerRequestDialogMessage.hidden = false;
}

function renderManagerRequestHistory(entries) {
  if (!Array.isArray(entries)) {
    throw new Error("The request service returned invalid status history.");
  }
  const items = entries.map((entry) => {
    if (
      !entry || typeof entry !== "object"
      || typeof entry.status !== "string"
      || typeof entry.changed_at !== "string"
    ) {
      throw new Error("The request service returned invalid status history.");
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
  if (items.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No status changes have been recorded yet.";
    items.push(empty);
  }
  managerRequestHistory.replaceChildren(...items);
}

async function showManagerRequestDetails(request) {
  const fields = {
    "manager-detail-request-id": request.request_id,
    "manager-detail-submitted": formatDateTime(request.created_at),
    "manager-detail-employee": request.employee_name,
    "manager-detail-status": request.status,
    "manager-detail-ppe-type": request.ppe_type,
    "manager-detail-quantity": String(request.quantity),
    "manager-detail-urgency": request.urgency,
    "manager-detail-size": request.size_info,
    "manager-detail-condition": request.condition_description,
    "manager-detail-reason": request.reason,
    "manager-detail-task": request.task_performed,
    "manager-detail-stock": request.taken_from_stock ? "Yes" : "No"
  };
  for (const [id, value] of Object.entries(fields)) {
    const element = document.getElementById(id);
    if (typeof value !== "string") {
      throw new Error("The request service returned invalid manager details.");
    }
    if (id === "manager-detail-submitted") {
      const time = document.createElement("time");
      time.dateTime = request.created_at;
      time.textContent = value;
      element.replaceChildren(time);
    } else {
      element.textContent = value;
    }
  }
  document.querySelector("#manager-detail-email").textContent = "Loading...";
  managerRequestDialogMessage.hidden = true;
  managerRequestPhoto.hidden = true;
  managerRequestPhoto.removeAttribute("src");
  managerRequestHistory.replaceChildren();
  managerRequestDialog.dataset.requestId = request.request_id;
  managerRequestDialog.showModal();

  const config = getSupabaseConfig();
  if (!config) {
    document.querySelector("#manager-detail-email").textContent = "Unavailable";
    showManagerRequestDialogMessage(
      "Shared storage is not configured. Add the Supabase project URL and anon key to config.js.",
      "error"
    );
    return;
  }
  const errors = [];
  try {
    const details = await callCompanyRpc(
      config,
      "get_manager_request_details",
      { p_company_id: activeCompany.company_id, p_request_id: request.request_id },
      "Request details could not be loaded"
    );
    if (
      !details || typeof details !== "object"
      || (details.employee_email !== null && typeof details.employee_email !== "string")
    ) {
      throw new Error("The request service returned invalid employee contact details.");
    }
    if (managerRequestDialog.dataset.requestId !== request.request_id) {
      return;
    }
    document.querySelector("#manager-detail-email").textContent = details.employee_email || "Not recorded";
    renderManagerRequestHistory(details.status_history);
  } catch (error) {
    document.querySelector("#manager-detail-email").textContent = "Unavailable";
    errors.push(error.message || "Request details could not be loaded.");
  }

  try {
    const photoUrl = await getSignedRequestPhotoUrl(request.photo_path);
    if (managerRequestDialog.dataset.requestId === request.request_id) {
      managerRequestPhoto.src = photoUrl;
      managerRequestPhoto.hidden = false;
    }
  } catch (error) {
    errors.push(error.message || "The request photo could not be opened.");
  }
  if (errors.length > 0 && managerRequestDialog.dataset.requestId === request.request_id) {
    showManagerRequestDialogMessage(errors.join(" "), "error");
  }
}

function showInventoryMessage(element, message, type) {
  element.textContent = message;
  element.className = `notice notice-${type}`;
  element.hidden = false;
}

async function callCompanyRpc(config, functionName, body, errorLabel) {
  if (!authSession || !activeCompany) {
    throw new Error("Sign in to your company before accessing management data.");
  }
  const response = await authenticatedFetch(config, `${config.baseUrl}/rest/v1/rpc/${functionName}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });
  let result;
  try {
    result = await response.json();
  } catch {
    result = null;
  }
  if (!response.ok) {
    throw new Error(`${errorLabel}: ${getApiError(response, result)}`);
  }
  return result;
}

function createInventoryRow(item) {
  if (
    !item
    || typeof item.ppe_type !== "string"
    || !Number.isInteger(item.stock_quantity)
    || !Number.isInteger(item.minimum_threshold)
    || typeof item.location !== "string"
  ) {
    throw new Error("The inventory service returned invalid item details.");
  }

  const row = document.createElement("tr");
  const values = [
    item.ppe_type,
    String(item.stock_quantity),
    String(item.minimum_threshold),
    item.location || "—"
  ];
  for (const value of values) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.append(cell);
  }
  const statusCell = document.createElement("td");
  const status = document.createElement("span");
  const isLow = item.stock_quantity <= item.minimum_threshold;
  status.className = `status-pill ${isLow ? "status-denied" : "status-approved"}`;
  status.textContent = isLow ? "Low stock" : "In stock";
  statusCell.append(status);
  row.append(statusCell);
  return row;
}

async function loadInventory() {
  if (
    !authSession
    || !activeCompany
    || !["safety_manager", "project_manager"].includes(activeCompany.role)
  ) {
    return;
  }

  inventoryListMessage.hidden = true;
  inventoryList.replaceChildren();
  const config = getSupabaseConfig();
  if (!config) {
    showInventoryMessage(inventoryListMessage, "Shared storage is not configured.", "error");
    return;
  }
  try {
    const query = new URLSearchParams({
      select: "ppe_type,stock_quantity,minimum_threshold,location",
      company_id: `eq.${activeCompany.company_id}`,
      order: "ppe_type.asc"
    });
    const response = await authenticatedFetch(config, `${config.baseUrl}/rest/v1/ppe_inventory?${query}`);
    let items;
    try {
      items = await response.json();
    } catch {
      items = null;
    }
    if (!response.ok) {
      throw new Error(`Inventory could not be loaded: ${getApiError(response, items)}`);
    }
    if (!Array.isArray(items)) {
      throw new Error("The inventory service returned an invalid list.");
    }
    if (items.length === 0) {
      inventoryListMessage.textContent = "No inventory items have been configured yet.";
      inventoryListMessage.className = "notice notice-info";
      inventoryListMessage.hidden = false;
      return;
    }
    inventoryList.replaceChildren(...items.map(createInventoryRow));
  } catch (error) {
    showInventoryMessage(inventoryListMessage, error.message || "Inventory could not be loaded.", "error");
  }
}

async function loadCompanyReports() {
  if (
    !authSession
    || !activeCompany
    || !["safety_manager", "project_manager"].includes(activeCompany.role)
  ) {
    return;
  }

  reportsMessage.hidden = true;
  reportsContent.replaceChildren();
  const config = getSupabaseConfig();
  if (!config) {
    showInventoryMessage(reportsMessage, "Shared storage is not configured.", "error");
    return;
  }
  try {
    const report = await callCompanyRpc(
      config,
      "get_company_reports",
      { p_company_id: activeCompany.company_id },
      "Reports could not be loaded"
    );
    if (
      !report
      || !report.request_counts
      || !Array.isArray(report.request_frequency)
      || !Array.isArray(report.issued_frequency)
      || !Array.isArray(report.inventory)
    ) {
      throw new Error("The reporting service returned incomplete data.");
    }

    const summary = document.createElement("section");
    summary.className = "report-section";
    const summaryTitle = document.createElement("h3");
    summaryTitle.textContent = "Request status";
    summary.append(summaryTitle);
    const summaryGrid = document.createElement("div");
    summaryGrid.className = "report-stat-grid";
    const countLabels = [
      ["total_requests", "All requests"],
      ["pending_requests", "Pending"],
      ["approved_requests", "Approved"],
      ["fulfilled_requests", "Fulfilled"],
      ["approved_for_order_requests", "Approved for order"],
      ["awaiting_delivery_requests", "Awaiting delivery"],
      ["denied_requests", "Denied"],
      ["completed_requests", "Completed"]
    ];
    for (const [key, label] of countLabels) {
      const count = report.request_counts[key];
      if (!Number.isInteger(count)) {
        throw new Error("The reporting service returned invalid request totals.");
      }
      const stat = document.createElement("article");
      stat.className = "report-stat";
      const value = document.createElement("strong");
      const caption = document.createElement("span");
      value.textContent = String(count);
      caption.textContent = label;
      stat.append(value, caption);
      summaryGrid.append(stat);
    }
    summary.append(summaryGrid);

    const usage = document.createElement("div");
    usage.className = "report-columns";
    usage.append(
      createFrequencySection("Most requested PPE", report.request_frequency, "request_count", "requests"),
      createFrequencySection("Most issued PPE", report.issued_frequency, "quantity_issued", "issued")
    );

    const inventory = createForecastSection(report.inventory);
    reportsContent.replaceChildren(summary, usage, inventory);
  } catch (error) {
    showInventoryMessage(reportsMessage, error.message || "Reports could not be loaded.", "error");
  }
}

function createFrequencySection(title, rows, valueKey, unit) {
  const section = document.createElement("section");
  section.className = "report-section";
  const heading = document.createElement("h3");
  heading.textContent = title;
  section.append(heading);
  if (rows.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No history is available yet.";
    section.append(empty);
    return section;
  }
  const list = document.createElement("ul");
  list.className = "report-list";
  for (const row of rows) {
    if (!row || typeof row.ppe_type !== "string" || !Number.isInteger(row[valueKey])) {
      throw new Error("The reporting service returned invalid usage data.");
    }
    const item = document.createElement("li");
    const label = document.createElement("span");
    const value = document.createElement("strong");
    label.textContent = row.ppe_type;
    value.textContent = `${row[valueKey]} ${unit}`;
    item.append(label, value);
    list.append(item);
  }
  section.append(list);
  return section;
}

function createForecastSection(items) {
  const section = document.createElement("section");
  section.className = "report-section";
  const heading = document.createElement("h3");
  heading.textContent = "Stock coverage and restocking recommendations";
  section.append(heading);
  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Configure inventory to see usage forecasts.";
    section.append(empty);
    return section;
  }

  const list = document.createElement("div");
  list.className = "forecast-list";
  for (const item of items) {
    if (
      !item
      || typeof item.ppe_type !== "string"
      || !Number.isInteger(item.stock_quantity)
      || !Number.isInteger(item.daily_usage)
      || !Number.isInteger(item.weekly_usage)
      || !Number.isInteger(item.monthly_usage)
      || typeof item.average_daily_usage !== "number"
      || (item.estimated_stockout_date !== null && typeof item.estimated_stockout_date !== "string")
      || (item.recommended_order_date !== null && typeof item.recommended_order_date !== "string")
      || !Number.isInteger(item.recommended_restock_quantity)
      || typeof item.restock_alert !== "boolean"
    ) {
      throw new Error("The reporting service returned invalid inventory forecast data.");
    }
    const card = document.createElement("article");
    card.className = "forecast-card";
    const title = document.createElement("h4");
    title.textContent = item.ppe_type;
    const alert = document.createElement("span");
    alert.className = `status-pill ${item.restock_alert ? "status-denied" : "status-approved"}`;
    alert.textContent = item.restock_alert ? "Restock alert" : "Stock coverage OK";
    const metrics = document.createElement("p");
    const daysRemaining = item.estimated_days_remaining === null
      ? "No usage history"
      : `${item.estimated_days_remaining} days remaining`;
    const stockoutDate = item.estimated_stockout_date
      ? ` · Estimated stockout: ${item.estimated_stockout_date}`
      : "";
    const orderDate = item.recommended_order_date
      ? ` · Recommended order date: ${item.recommended_order_date}`
      : "";
    metrics.textContent = `Stock: ${item.stock_quantity} · Usage: ${item.daily_usage} today, ${item.weekly_usage} this week, ${item.monthly_usage} this month · Average: ${item.average_daily_usage}/day · ${daysRemaining}${stockoutDate}${orderDate} · Recommended restock: ${item.recommended_restock_quantity}`;
    card.append(title, alert, metrics);
    list.append(card);
  }
  section.append(list);
  return section;
}

async function uploadPhoto(config, companyId, requestId, file, extension) {
  const path = `${companyId}/${requestId}.${extension}`;
  const response = await authenticatedFetch(
    config,
    `${config.baseUrl}/storage/v1/object/ppe-request-photos/${path}`,
    {
      method: "POST",
      headers: {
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

async function insertRequest(config, request, requestId, companyId) {
  const response = await authenticatedFetch(config, `${config.baseUrl}/rest/v1/requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Prefer: "return=minimal"
    },
    body: JSON.stringify({
      request_id: requestId,
      company_id: companyId,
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

function showRequestEmailMessage(message, type) {
  requestEmailMessage.textContent = message;
  requestEmailMessage.className = `notice notice-${type}`;
  requestEmailMessage.hidden = false;
}

async function sendRequestNotification() {
  const config = getSupabaseConfig();
  if (!config || !authSession || !lastSubmittedRequestId) {
    showRequestEmailMessage("The request is saved internally, but email cannot be sent until you sign in again.", "error");
    retryRequestEmailButton.hidden = false;
    return;
  }

  retryRequestEmailButton.disabled = true;
  try {
    const response = await authenticatedFetch(config, `${config.baseUrl}/functions/v1/send-request-notification`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ request_id: lastSubmittedRequestId })
    });
    let result;
    try {
      result = await response.json();
    } catch {
      result = null;
    }
    if (!response.ok) {
      throw new Error(`Email notification failed: ${getApiError(response, result)}`);
    }
    if (!result || result.sent !== true) {
      throw new Error("The email service returned an invalid delivery result.");
    }
    showRequestEmailMessage("Email notification sent to you and your company's managers.", "success");
    retryRequestEmailButton.hidden = true;
  } catch (error) {
    showRequestEmailMessage(
      `The request is saved internally, but the email notification could not be sent. ${error.message || "Try again later."}`,
      "error"
    );
    retryRequestEmailButton.hidden = false;
  } finally {
    retryRequestEmailButton.disabled = false;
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
  if (!authSession || !activeCompany) {
    showMessage("Sign in to your company before submitting a request.", "error");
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
    const photoPath = await uploadPhoto(
      config,
      activeCompany.company_id,
      requestId,
      file,
      allowedPhotoTypes.get(file.type)
    );
    request.photo_path = photoPath;
    try {
      await insertRequest(config, request, requestId, activeCompany.company_id);
    } catch (error) {
      throw new Error(
        `${error.message} The photo uploaded successfully but the request was not saved; ask the project administrator to remove the unused photo.`
      );
    }

    requestIdOutput.textContent = requestId;
    renderPrintableRequest(request, requestId);
    form.hidden = true;
    setupNotice.hidden = true;
    confirmation.hidden = false;
    lastSubmittedRequestId = requestId;
    await sendRequestNotification();
  } catch (error) {
    showMessage(error.message || "The request could not be submitted. Please try again.", "error");
  } finally {
    submitButton.disabled = false;
    submitButton.querySelector(".button-label").textContent = "Submit request";
  }
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideLoginMessage();

  if (!loginForm.reportValidity()) {
    return;
  }

  const config = getSupabaseConfig();
  if (!config) {
    showLoginMessage("Shared sign-in is not configured. Add the Supabase project URL and anon key to config.js.", "error");
    return;
  }

  const cooldownRemaining = loginCooldownUntil - Date.now();
  if (cooldownRemaining > 0) {
    showLoginMessage(
      `Sign-in is temporarily rate-limited. Wait ${formatCooldown(cooldownRemaining)} before trying again.`,
      "error"
    );
    return;
  }

  const values = new FormData(loginForm);
  loginButton.disabled = true;
  loginButton.querySelector(".button-label").textContent = "Signing in...";

  try {
    const companyCode = String(values.get("companyCode")).trim().toLowerCase();
    const result = await signIn(
      config,
      companyCode,
      String(values.get("email")).trim(),
      String(values.get("password"))
    );
    saveAuthSession(result.session, companyCode);
    showRolePicker(result.company);
    loginForm.reset();
  } catch (error) {
    if (error && error.status === 429) {
      const cooldownMilliseconds = getRetryAfterMilliseconds(error.retryAfter);
      loginCooldownUntil = Date.now() + cooldownMilliseconds;
      showLoginMessage(
        `Supabase is temporarily limiting sign-in requests. Wait ${formatCooldown(cooldownMilliseconds)} before retrying. Repeated attempts won't bypass the limit. If this continues, ask a project admin to check Authentication rate limits in Supabase.`,
        "error"
      );
    } else {
      showLoginMessage(error.message || "Sign-in failed. Check your details and try again.", "error");
    }
  } finally {
    loginButton.disabled = false;
    loginButton.querySelector(".button-label").textContent = "Sign in";
  }
});

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideSignupMessage();

  if (!signupForm.reportValidity()) {
    return;
  }

  const values = new FormData(signupForm);
  const password = String(values.get("password"));
  if (password !== String(values.get("confirmPassword"))) {
    showSignupMessage("The passwords do not match.", "error");
    return;
  }

  const config = getSupabaseConfig();
  if (!config) {
    showSignupMessage("Shared sign-in is not configured. Add the Supabase project URL and anon key to config.js.", "error");
    return;
  }

  signupButton.disabled = true;
  signupButton.querySelector(".button-label").textContent = "Creating account...";

  try {
    const companyCode = String(values.get("companyCode")).trim().toLowerCase();
    const result = await signUp(
      config,
      companyCode,
      String(values.get("email")).trim(),
      password,
      String(values.get("employeeName")).trim(),
      String(values.get("defaultSize")).trim()
    );
    if (result.session) {
      saveAuthSession(result.session, companyCode);
      signupForm.reset();
      showRolePicker(result.company);
      return;
    }

    signupForm.reset();
    signupPanel.hidden = true;
    signInPanel.hidden = false;
    loginForm.elements.companyCode.value = companyCode;
    loginForm.elements.email.value = String(values.get("email")).trim();
    showLoginMessage(
      "Account created, but Supabase is still requiring email confirmation. Disable Confirm email under Supabase Authentication → Sign In / Providers → Email. Accounts created before changing this setting may need manual confirmation by a project admin.",
      "error"
    );
  } catch (error) {
    showSignupMessage(error.message || "Account creation failed. Check the company code and try again.", "error");
  } finally {
    signupButton.disabled = false;
    signupButton.querySelector(".button-label").textContent = "Create account";
  }
});

companySetupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideCompanySetupMessage();

  if (!companySetupForm.reportValidity()) {
    return;
  }

  const config = getSupabaseConfig();
  if (!config) {
    showCompanySetupMessage("Shared sign-in is not configured. Add the Supabase project URL and anon key to config.js.", "error");
    return;
  }

  const values = new FormData(companySetupForm);
  const password = String(values.get("password"));
  if (password !== String(values.get("confirmPassword"))) {
    showCompanySetupMessage("The passwords do not match.", "error");
    return;
  }

  companySetupButton.disabled = true;
  companySetupButton.querySelector(".button-label").textContent = "Creating company...";

  try {
    const companyCode = String(values.get("companyCode")).trim().toLowerCase();
    const details = {
      companyCode,
      companyName: String(values.get("companyName")).trim(),
      employeeName: String(values.get("employeeName")).trim(),
      defaultSize: String(values.get("defaultSize")).trim(),
      email: String(values.get("email")).trim(),
      password
    };
    const result = await signUpCompany(config, details);
    if (result.session) {
      saveAuthSession(result.session, companyCode);
    } else {
      clearAuthSession();
    }
    pendingCompany = null;
    createdCompanyCode = companyCode;
    createdCompanyEmail = details.email;
    createdCompanyJoinUrl = null;
    createdCompanyName.textContent = `${details.companyName} has been set up. Your account is the first Project Manager.`;
    companyCodeValue.textContent = companyCode;
    companySetupContinueButton.textContent = authSession ? "Continue to workspace" : "Continue to log in";
    companySetupPanel.hidden = true;
    companySetupSuccess.hidden = false;
    companySetupContinueButton.focus();

    try {
      createdCompanyJoinUrl = getCompanyJoinUrl(companyCode);
      companyJoinLink.href = createdCompanyJoinUrl;
      companyJoinLink.textContent = createdCompanyJoinUrl;
      companyJoinLink.hidden = false;
      copyCompanyLinkButton.hidden = false;
      renderCompanyQr(createdCompanyJoinUrl);
    } catch (error) {
      companyJoinLink.hidden = true;
      copyCompanyLinkButton.hidden = true;
      companyQrOutput.hidden = true;
      downloadCompanyQrButton.hidden = true;
      companyQrNotice.textContent = error.message || "A public HTTPS app URL is required to create a shareable employee join link.";
      companyQrNotice.className = "notice notice-info";
    }

    companySetupForm.reset();
  } catch (error) {
    showCompanySetupMessage(error.message || "Company setup failed. Check the details and try again.", "error");
  } finally {
    companySetupButton.disabled = false;
    companySetupButton.querySelector(".button-label").textContent = "Create company";
  }
});

welcomeLoginButton.addEventListener("click", showLogin);
welcomeSignupButton.addEventListener("click", () => {
  welcomeView.hidden = true;
  loginView.hidden = false;
  signInPanel.hidden = true;
  signupPanel.hidden = false;
  companySetupPanel.hidden = true;
  companySetupSuccess.hidden = true;
  hideSignupMessage();
  signupForm.elements.employeeName.focus();
});
welcomeCompanySetupButton.addEventListener("click", () => {
  welcomeView.hidden = true;
  loginView.hidden = false;
  signInPanel.hidden = true;
  signupPanel.hidden = true;
  companySetupPanel.hidden = false;
  companySetupSuccess.hidden = true;
  hideCompanySetupMessage();
  companySetupForm.elements.companyName.focus();
});
backToWelcomeButtons.forEach((button) => button.addEventListener("click", showWelcome));

document.querySelector("#company-setup-login").addEventListener("click", showLogin);
companySetupContinueButton.addEventListener("click", async () => {
  if (authSession && createdCompanyCode) {
    try {
      const config = getSupabaseConfig();
      if (!config) {
        throw new Error("Shared sign-in is not configured. Add the Supabase project URL and anon key to config.js.");
      }
      const session = await getValidAuthSession(config);
      const company = await getCompanyContext(config, session.access_token, createdCompanyCode);
      if (!company.roles.includes("project_manager")) {
        throw new Error("Your company was created, but the account is missing its Project Manager role. Contact your project administrator.");
      }
      showRolePicker(company);
      return;
    } catch (error) {
      try {
        clearAuthSession();
      } catch (clearError) {
        error.message = `${error.message || ""} ${clearError.message}`;
      }
      showLogin();
      prefillCompanyCode(createdCompanyCode);
      loginForm.elements.email.value = createdCompanyEmail || "";
      showLoginMessage(
        `Your company was created, but manager access could not be verified. Check the Supabase email-confirmation setting and your Project Manager membership, or contact your project administrator. ${error.message || ""}`,
        "error"
      );
      return;
    }
  }

  showLogin();
  prefillCompanyCode(createdCompanyCode || "");
  loginForm.elements.email.value = createdCompanyEmail || "";
  showLoginMessage(
    "Company created, but Supabase is still requiring email confirmation. Disable Confirm email under Supabase Authentication → Sign In / Providers → Email. A project admin may need to manually confirm this existing account.",
    "error"
  );
});

copyCompanyCodeButton.addEventListener("click", async () => {
  try {
    await copyText(companyCodeValue.textContent);
    companyQrNotice.textContent = "Company code copied.";
    companyQrNotice.className = "notice notice-success";
  } catch (error) {
    companyQrNotice.textContent = error.message || "The company code could not be copied.";
    companyQrNotice.className = "notice notice-error";
  }
});

copyCompanyLinkButton.addEventListener("click", async () => {
  try {
    await copyText(createdCompanyJoinUrl);
    companyQrNotice.textContent = "Employee join link copied.";
    companyQrNotice.className = "notice notice-success";
  } catch (error) {
    companyQrNotice.textContent = error.message || "The employee join link could not be copied.";
    companyQrNotice.className = "notice notice-error";
  }
});

downloadCompanyQrButton.addEventListener("click", () => {
  const canvas = companyQrOutput.querySelector("canvas");
  const image = companyQrOutput.querySelector("img");
  const dataUrl = canvas
    ? canvas.toDataURL("image/png")
    : image && image.src.startsWith("data:image/")
      ? image.src
      : null;
  if (!dataUrl) {
    companyQrNotice.textContent = "The QR image is not available to download. Use the employee join link instead.";
    companyQrNotice.className = "notice notice-error";
    return;
  }

  const imageType = /^data:image\/([a-z0-9.+-]+);/i.exec(dataUrl);
  const extension = imageType && imageType[1] === "jpeg" ? "jpg" : imageType ? imageType[1] : "png";
  const downloadLink = document.createElement("a");
  downloadLink.href = dataUrl;
  downloadLink.download = `company-join-qr.${extension}`;
  downloadLink.click();
});

showSignupButton.addEventListener("click", () => {
  welcomeView.hidden = true;
  companySetupPanel.hidden = true;
  companySetupSuccess.hidden = true;
  signupPanel.hidden = false;
  signInPanel.hidden = true;
  hideLoginMessage();
  hideSignupMessage();
  signupForm.elements.companyCode.value = loginForm.elements.companyCode.value;
  signupForm.elements.email.value = loginForm.elements.email.value;
  signupForm.elements.employeeName.focus();
});

showLoginButton.addEventListener("click", () => {
  welcomeView.hidden = true;
  companySetupPanel.hidden = true;
  companySetupSuccess.hidden = true;
  signupPanel.hidden = true;
  signInPanel.hidden = false;
  hideSignupMessage();
  loginForm.elements.companyCode.value = signupForm.elements.companyCode.value;
  loginForm.elements.email.value = signupForm.elements.email.value;
  loginForm.elements.companyCode.focus();
});

prefillCompanyCode(new URLSearchParams(window.location.search).get("company") || "");

roleForm.addEventListener("submit", (event) => {
  event.preventDefault();
  hideRoleMessage();

  if (!roleForm.reportValidity()) {
    return;
  }
  const role = String(new FormData(roleForm).get("role"));
  if (!authSession || !pendingCompany || !pendingCompany.roles.includes(role)) {
    roleMessage.textContent = "That role is not assigned to your company account.";
    roleMessage.className = "notice notice-error";
    roleMessage.hidden = false;
    return;
  }

  showAuthenticatedApp({ ...pendingCompany, role });
  roleForm.reset();
  showPortalView(role === "worker" ? "request" : "dashboard");
  if (role !== "worker") {
    loadManagerDashboard();
  }
});

async function signOut() {
  const config = getSupabaseConfig();
  const session = authSession;
  let clearSessionError = null;
  try {
    clearAuthSession();
  } catch (error) {
    clearSessionError = error;
  }
  activeCompany = null;
  pendingCompany = null;
  createdCompanyCode = null;
  createdCompanyEmail = null;
  createdCompanyJoinUrl = null;
  companySession.hidden = true;
  headerLabel.hidden = false;
  companySetupForm.reset();
  showWelcome();
  roleView.hidden = true;
  appView.hidden = true;
  loginForm.reset();
  signupForm.reset();
  roleForm.reset();
  profileForm.reset();
  form.reset();
  form.hidden = false;
  confirmation.hidden = true;
  requestEmailMessage.hidden = true;
  retryRequestEmailButton.hidden = true;
  trackingForm.reset();
  inventoryForm.reset();
  restockForm.reset();
  trackingResult.hidden = true;
  managerRequestsList.replaceChildren();
  managerDashboardContent.replaceChildren();
  managerRequestsById.clear();
  lastSubmittedRequestId = null;
  if (managerRequestDialog.open) {
    managerRequestDialog.close();
  }
  inventoryList.replaceChildren();
  reportsContent.replaceChildren();
  showPortalView("request");
  hideMessage();
  hideTrackingMessage();
  hideLoginMessage();
  hideSignupMessage();
  hideProfileMessage();

  if (clearSessionError) {
    showLoginMessage(`Signed out, but the saved session could not be cleared: ${clearSessionError.message}`, "error");
  }
  if (!config || !session) {
    return;
  }

  try {
    const response = await fetch(`${config.baseUrl}/auth/v1/logout`, {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${session.access_token}`
      }
    });
    if (!response.ok) {
      throw new Error(`The server returned HTTP ${response.status}.`);
    }
  } catch (error) {
    showLoginMessage(
      `Signed out on this device, but the server session could not be revoked: ${error.message}`,
      "error"
    );
  }
}

signOutButton.addEventListener("click", signOut);
roleSignOutButton.addEventListener("click", signOut);

requestTab.addEventListener("click", () => showPortalView("request"));
trackingTab.addEventListener("click", () => showPortalView("tracking"));
profileTab.addEventListener("click", () => showPortalView("profile"));
managerProfileTab.addEventListener("click", () => showPortalView("profile"));
managerDashboardTab.addEventListener("click", () => {
  showPortalView("dashboard");
  loadManagerDashboard();
});
managerRequestsTab.addEventListener("click", () => {
  showPortalView("manager-requests");
  loadManagerRequests();
});
refreshRequestsButton.addEventListener("click", loadManagerRequests);
refreshDashboardButton.addEventListener("click", loadManagerDashboard);
retryRequestEmailButton.addEventListener("click", sendRequestNotification);
closeManagerRequestDialogButton.addEventListener("click", () => managerRequestDialog.close());
managerRequestDialog.addEventListener("click", (event) => {
  if (event.target === managerRequestDialog) {
    managerRequestDialog.close();
  }
});
inventoryTab.addEventListener("click", () => {
  showPortalView("inventory");
  loadInventory();
});
refreshInventoryButton.addEventListener("click", loadInventory);
reportsTab.addEventListener("click", () => {
  showPortalView("reports");
  loadCompanyReports();
});
refreshReportsButton.addEventListener("click", loadCompanyReports);
managerRequestsList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }
  button.disabled = true;
  managerRequestsMessage.hidden = true;

  try {
    if (button.dataset.action === "view-form") {
      const request = managerRequestsById.get(button.dataset.requestId);
      if (!request) {
        throw new Error("The selected request is no longer available. Refresh the request list.");
      }
      button.disabled = false;
      await showManagerRequestDetails(request);
      return;
    }
    await updateRequestWorkflow(button.dataset.requestId, button.dataset.action);
    await loadManagerRequests();
  } catch (error) {
    button.disabled = false;
    showManagerRequestsMessage(error.message || "The request could not be updated.", "error");
  }
});

inventoryForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  inventoryMessage.hidden = true;
  if (!inventoryForm.reportValidity()) {
    return;
  }
  const config = getSupabaseConfig();
  if (!config || !activeCompany || !authSession) {
    showInventoryMessage(inventoryMessage, "Sign in with a manager account before updating inventory.", "error");
    return;
  }
  const values = new FormData(inventoryForm);
  const submitButton = inventoryForm.querySelector('button[type="submit"]');
  const label = submitButton.querySelector(".button-label");
  submitButton.disabled = true;
  label.textContent = "Saving...";
  try {
    const item = await callCompanyRpc(
      config,
      "save_inventory_item",
      {
        p_company_id: activeCompany.company_id,
        p_ppe_type: String(values.get("ppeType")),
        p_stock_quantity: Number(values.get("stockQuantity")),
        p_minimum_threshold: Number(values.get("minimumThreshold")),
        p_planning_lead_time_days: Number(values.get("planningLeadTimeDays")),
        p_safety_stock_quantity: Number(values.get("safetyStockQuantity")),
        p_location: String(values.get("location")).trim()
      },
      "Inventory could not be saved"
    );
    if (!item || typeof item.ppe_type !== "string") {
      throw new Error("The inventory service returned invalid item details.");
    }
    inventoryForm.reset();
    showInventoryMessage(inventoryMessage, `${item.ppe_type} inventory was saved.`, "success");
    await loadInventory();
    await loadCompanyReports();
  } catch (error) {
    showInventoryMessage(inventoryMessage, error.message || "Inventory could not be saved.", "error");
  } finally {
    submitButton.disabled = false;
    label.textContent = "Save inventory";
  }
});

restockForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  inventoryListMessage.hidden = true;
  if (!restockForm.reportValidity()) {
    return;
  }
  const config = getSupabaseConfig();
  if (!config || !activeCompany || !authSession) {
    showInventoryMessage(inventoryListMessage, "Sign in with a manager account before recording deliveries.", "error");
    return;
  }
  const values = new FormData(restockForm);
  const submitButton = restockForm.querySelector('button[type="submit"]');
  const label = submitButton.querySelector(".button-label");
  submitButton.disabled = true;
  label.textContent = "Recording...";
  try {
    const result = await callCompanyRpc(
      config,
      "record_stock_delivery",
      {
        p_company_id: activeCompany.company_id,
        p_ppe_type: String(values.get("ppeType")),
        p_quantity: Number(values.get("quantity"))
      },
      "Delivery could not be recorded"
    );
    if (!result || typeof result.ppe_type !== "string" || !Number.isInteger(result.stock_quantity)) {
      throw new Error("The inventory service returned an invalid delivery result.");
    }
    restockForm.reset();
    showInventoryMessage(inventoryListMessage, `${result.ppe_type} delivery recorded. New stock: ${result.stock_quantity}.`, "success");
    await loadInventory();
    await loadCompanyReports();
  } catch (error) {
    showInventoryMessage(inventoryListMessage, error.message || "Delivery could not be recorded.", "error");
  } finally {
    submitButton.disabled = false;
    label.textContent = "Record delivery";
  }
});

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
  if (!authSession || !activeCompany) {
    showTrackingMessage("Sign in to your company before tracking a request.", "error");
    return;
  }

  trackButton.disabled = true;
  trackButton.querySelector(".button-label").textContent = "Looking up...";

  try {
    const request = await getTrackedRequest(
      config,
      trackingInput.value.trim(),
      activeCompany.company_id
    );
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

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideProfileMessage();

  if (!profileForm.reportValidity()) {
    return;
  }
  const config = getSupabaseConfig();
  if (!config) {
    showProfileMessage("Shared sign-in is not configured. Add the Supabase project URL and anon key to config.js.", "error");
    return;
  }
  if (!authSession || !activeCompany) {
    showProfileMessage("Sign in to your company before saving profile details.", "error");
    return;
  }

  const values = new FormData(profileForm);
  saveProfileButton.disabled = true;
  saveProfileButton.querySelector(".button-label").textContent = "Saving...";

  try {
    const profile = await saveEmployeeProfile(
      config,
      activeCompany.company_id,
      String(values.get("employeeName")).trim(),
      String(values.get("defaultSize")).trim()
    );
    activeCompany.profile = profile;
    fillRequestProfile(profile);
    showProfileMessage("Your profile is saved and will prefill future requests.", "success");
  } catch (error) {
    showProfileMessage(error.message || "Your profile could not be saved. Please try again.", "error");
  } finally {
    saveProfileButton.disabled = false;
    saveProfileButton.querySelector(".button-label").textContent = "Save profile";
  }
});

newRequestButton.addEventListener("click", () => {
  lastSubmittedRequestId = null;
  requestEmailMessage.hidden = true;
  retryRequestEmailButton.hidden = true;
  form.reset();
  if (activeCompany && activeCompany.profile) {
    fillRequestProfile(activeCompany.profile);
  }
  form.hidden = false;
  printRequestView.hidden = true;
  confirmation.hidden = true;
  hideMessage();
  setupNotice.hidden = !getSupabaseConfig();
  form.querySelector("input").focus();
});

printRequestButton.addEventListener("click", () => {
  if (!activeCompany || !authSession) {
    showMessage("Sign in to your company before printing a request.", "error");
    return;
  }

  printRequestView.hidden = false;
  appView.hidden = true;
  companySession.hidden = true;
  try {
    window.print();
  } catch (error) {
    showMessage(`The request could not be printed: ${error.message}`, "error");
  } finally {
    printRequestView.hidden = true;
    appView.hidden = false;
    companySession.hidden = false;
  }
});

setupNotice.textContent =
  "Setup required: add your Supabase project URL and anon key to config.js, then apply supabase/schema.sql. Do not use a service-role key in this public web app.";
setupNotice.hidden = Boolean(getSupabaseConfig());
trackingSetupNotice.textContent = setupNotice.textContent;
trackingSetupNotice.hidden = Boolean(getSupabaseConfig());
loginSetupNotice.textContent = setupNotice.textContent;
loginSetupNotice.hidden = Boolean(getSupabaseConfig());
restoreSavedAuthSession();
