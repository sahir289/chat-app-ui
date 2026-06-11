"use client";

import { store } from "../store";
import { setCredentials, logout as logoutAction } from "../store/slices/authSlice";
import logger from "./logger";
import { buildLoginRedirectHref } from "./returnUrl";

function normalizeBackendBaseUrl(raw: string | undefined): string {
  const trimmed = raw?.trim() ?? "";
  if (!trimmed) {
    logger.warn(
      "[authClient] NEXT_PUBLIC_BACKEND_URL is not set — API calls use same-origin paths and may fail without a proxy."
    );
  }
  return trimmed.replace(/\/+$/, "");
}

const BACKEND_URL = normalizeBackendBaseUrl(process.env.NEXT_PUBLIC_BACKEND_URL);
const REFRESH_ENDPOINT_PATH = "/api/auth/refresh";
const REFRESH_FAILURE_COOLDOWN_MS = 30_000;
const LEGACY_SELECTED_PROPERTY_KEY = "dashboard_selected_property_id";
const SELECTED_PROPERTY_KEY_PREFIX = "dashboard_selected_property_id:";

let refreshPromise: Promise<boolean> | null = null;
let lastRefreshFailureAt = 0;

type ApiResult<T> = { data: T | null; error: string | null; fieldErrors?: Record<string, string> };

type ApiError = {
  error: string;
  details?: {
    code?: string;
    email?: string;
    [key: string]: unknown;
  };
};

type ValidationError = {
  path: string;
  message: string;
};

type AuthFetchOptions = {
  requiresAuth?: boolean;
  retryCount?: number;
};

function resolveApiUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  if (!BACKEND_URL) {
    return path;
  }
  return `${BACKEND_URL}${path}`;
}

function isRefreshRequest(pathOrUrl: string): boolean {
  return pathOrUrl.includes(REFRESH_ENDPOINT_PATH);
}

function redirectToLogin() {
  if (typeof window === "undefined") return;
  if (window.location.pathname !== "/auth/login") {
    window.location.href = buildLoginRedirectHref();
  }
}

async function postJson<T>(path: string, body: Record<string, unknown>): Promise<ApiResult<T> & { errorDetails?: ApiError["details"] }> {
  try {
    const res = await fetch(resolveApiUrl(path), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });

    const json = await res.json().catch(() => null);

    const isSuccess = json?.success === true || json?.ok === true;
    const errorMessage = json?.message || json?.error;

    if (!res.ok || !isSuccess) {
      // Extract field-specific validation errors
      const fieldErrors: Record<string, string> = {};
      if (json?.errors && Array.isArray(json.errors)) {
        for (const err of json.errors as ValidationError[]) {
          if (err.path && err.message) {
            // Map backend field paths to frontend field names
            // e.g., "body.fullName" -> "fullName", "body.name" -> "name"
            const fieldName = err.path.replace(/^body\./, "");
            fieldErrors[fieldName] = err.message;
          }
        }
      }

      return {
        data: null,
        error: errorMessage || "Request failed",
        errorDetails: json?.details,
        fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
      };
    }

    return { data: json.data as T, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Unknown error" };
  }
}

export type AuthUser = {
  id: string;
  email: string;
  name?: string | null;
  role: "SUPER_ADMIN" | "ADMIN" | "AGENT";
  isOwner: boolean;
  isSuperAdmin?: boolean;
  avatarUrl?: string | null;
  companyId: string | null;
  companyName?: string | null;
  twoFactorEnabled?: boolean;
};

export type AuthResponse = {
  accessToken?: string; // Optional - token is now in HttpOnly cookie
  refreshToken?: string;
  user: AuthUser;
};

function clearTenantScopedStorage() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.removeItem(LEGACY_SELECTED_PROPERTY_KEY);

    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key?.startsWith(SELECTED_PROPERTY_KEY_PREFIX)) {
        keysToRemove.push(key);
      }
    }

    for (const key of keysToRemove) {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore localStorage errors in restricted environments.
  }
}

export function storeAuthData(user: AuthUser) {
  // Remove accessToken parameter - it's now in cookie
  const currentUser = getAuthUser();
  const switchedAccount =
    !!currentUser &&
    (currentUser.id !== user.id ||
      currentUser.companyId !== user.companyId ||
      currentUser.role !== user.role);

  if (switchedAccount) {
    clearTenantScopedStorage();
  }

  // Only store user, not token
  store.dispatch(setCredentials({ user }));
}

export function getAccessToken(): string | null {
  // Always return null - token is in HttpOnly cookie, not accessible via JS
  // The browser will automatically send it with requests
  return null;
}

export function getAuthUser(): AuthUser | null {
  const state = store.getState();
  return state.auth.user;
}

export function clearAuthData() {
  clearTenantScopedStorage();
  store.dispatch(logoutAction());
}

export function isAuthenticated(): boolean {
  const state = store.getState();
  return state.auth.isAuthenticated;
}

function getErrorMessage(json: any): string {
  return json?.message || json?.error || "";
}

function buildHttpErrorMessage(status: number, errorMessage: string, fallback: string): string {
  if (status >= 500) {
    return "A server error occurred. Please try again later.";
  }
  if (errorMessage) {
    return errorMessage;
  }
  if (status === 404) {
    return "The requested resource was not found.";
  }
  if (!errorMessage) {
    return "An error occurred while processing your request.";
  }
  return errorMessage || fallback;
}

function handleAuthStatus(
  status: number,
  errorMessage: string,
  source: "authGet" | "authJson",
  forbiddenFallback: string
): ApiResult<never> | null {
  if (status === 403) {
    logger.debug(`[${source}] 403 Forbidden: ${errorMessage}`);
    return { data: null, error: errorMessage || forbiddenFallback };
  }

  if (status === 401) {
    logger.debug(`[${source}] 401 error: ${errorMessage}`);
    return { data: null, error: errorMessage || "Authentication required. Please log in." };
  }

  return null;
}

function isNetworkErrorMessage(errorMessage: string): boolean {
  return (
    errorMessage === "Failed to fetch" ||
    errorMessage === "Load failed" ||
    errorMessage.includes("NetworkError") ||
    errorMessage.includes("Network request failed")
  );
}

/** When `fetch` throws (offline, CORS, wrong URL, refused connection), return JSON like a failed HTTP response. */
function responseFromFetchFailure(err: unknown): Response {
  const message = err instanceof Error ? err.message : String(err);
  const friendly = isNetworkErrorMessage(message)
    ? "Unable to connect to the server. Please check your internet connection and ensure the API is running."
    : message || "Request failed";
  const body = JSON.stringify({
    success: false,
    ok: false,
    error: friendly,
    message: friendly,
  });
  return new Response(body, {
    status: 503,
    statusText: "Service Unavailable",
    headers: { "Content-Type": "application/json" },
  });
}

function authHeaders(): HeadersInit {
  // Don't attach Authorization header - cookie will be sent automatically
  return {};
}

function mergeRefreshedUser(refreshedUser: Partial<AuthUser> | undefined): AuthUser | null {
  if (!refreshedUser) {
    return getAuthUser();
  }

  const currentUser = getAuthUser();
  if (
    currentUser &&
    refreshedUser.id &&
    refreshedUser.id !== currentUser.id
  ) {
    if (!refreshedUser.email || !refreshedUser.role) {
      return null;
    }

    return {
      id: refreshedUser.id,
      email: refreshedUser.email,
      role: refreshedUser.role,
      isOwner: Boolean(refreshedUser.isOwner),
      companyId: refreshedUser.companyId ?? null,
      name: refreshedUser.name ?? null,
      avatarUrl: refreshedUser.avatarUrl ?? null,
      isSuperAdmin: refreshedUser.isSuperAdmin,
      companyName: refreshedUser.companyName,
      twoFactorEnabled: refreshedUser.twoFactorEnabled,
    };
  }

  if (currentUser) {
    return {
      ...currentUser,
      ...refreshedUser,
      companyId: refreshedUser.companyId ?? null,
    };
  }

  if (!refreshedUser.id || !refreshedUser.email || !refreshedUser.role) {
    return null;
  }

  return {
    id: refreshedUser.id,
    email: refreshedUser.email,
    role: refreshedUser.role,
    isOwner: Boolean(refreshedUser.isOwner),
    companyId: refreshedUser.companyId ?? null,
    name: refreshedUser.name ?? null,
    avatarUrl: refreshedUser.avatarUrl ?? null,
    isSuperAdmin: refreshedUser.isSuperAdmin,
    companyName: refreshedUser.companyName,
    twoFactorEnabled: refreshedUser.twoFactorEnabled,
  };
}

function handleAuthFailure() {
  clearAuthData();
  redirectToLogin();
}

async function refreshAccessTokenInternal(): Promise<boolean> {
  const now = Date.now();
  if (now - lastRefreshFailureAt < REFRESH_FAILURE_COOLDOWN_MS) {
    return false;
  }

  try {
    let res: Response;
    try {
      res = await fetch(resolveApiUrl(REFRESH_ENDPOINT_PATH), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // Important: sends cookies
        body: JSON.stringify({}),
      });
    } catch (fetchErr) {
      logger.warn("[refreshAccessToken] Network error:", fetchErr);
      lastRefreshFailureAt = now;
      return false;
    }

    const json = await res.json().catch(() => null);
    const isSuccess = json?.success === true || json?.ok === true;

    // No accessToken in response - it's set as cookie
    if (!res.ok || !isSuccess) {
      lastRefreshFailureAt = now;
      return false;
    }

    const mergedUser = mergeRefreshedUser(json?.data?.user as Partial<AuthUser> | undefined);
    if (!mergedUser) {
      lastRefreshFailureAt = now;
      return false;
    }

    // Store user only - token is in cookie
    storeAuthData(mergedUser);
    lastRefreshFailureAt = 0;
    return true; // Return explicit boolean success indicator
  } catch {
    lastRefreshFailureAt = now;
    return false;
  }
}

export async function refreshAccessToken(): Promise<boolean> {
  // If there's already a refresh in progress, return that promise
  if (refreshPromise) {
    return refreshPromise;
  }

  // Start a new refresh
  refreshPromise = refreshAccessTokenInternal()
    .then((success) => {
      refreshPromise = null;
      return success;
    })
    .catch((error) => {
      refreshPromise = null;
      // refreshAccessTokenInternal shouldn't throw, but handle unexpected errors
      logger.error("[refreshAccessToken] Unexpected error:", error);
      return false;
    });

  return refreshPromise;
}

export async function restoreSession(): Promise<boolean> {
  // Cookie auth must be confirmed with the server. localStorage/Redux are only cached display hints.
  try {
    const currentUser = await authGet<AuthUser>("/api/auth/me");
    if (currentUser.data && !currentUser.error) {
      storeAuthData(currentUser.data);
      return true;
    }

    clearAuthData();
    return false;
  } catch {
    clearAuthData();
    return false;
  }
}

export async function refreshSessionFromCookie(): Promise<boolean> {
  try {
    const refreshSuccess = await refreshAccessToken();
    if (!refreshSuccess) {
      clearAuthData();
      return false;
    }
    return true;
  } catch {
    clearAuthData();
    return false;
  }
}

async function fetchWithAuthRetry(
  pathOrUrl: string,
  init: RequestInit = {},
  options: AuthFetchOptions = {}
): Promise<Response> {
  const { requiresAuth = false, retryCount = 0 } = options;

  const requestInit: RequestInit = {
    ...init,
    credentials: "include",
  };

  let response: Response;
  try {
    response = await fetch(pathOrUrl, requestInit);
  } catch (err) {
    return responseFromFetchFailure(err);
  }

  if (
    requiresAuth &&
    response.status === 401 &&
    retryCount === 0 &&
    !isRefreshRequest(pathOrUrl)
  ) {
    const refreshSuccess = await refreshAccessToken();

    if (!refreshSuccess) {
      handleAuthFailure();
      return response;
    }

    // No need to set Authorization header - cookie is sent automatically
    return fetchWithAuthRetry(
      pathOrUrl,
      requestInit, // Use same init, cookie will be sent
      {
        requiresAuth,
        retryCount: retryCount + 1,
      }
    );
  }

  return response;
}

export async function authFetch(pathOrUrl: string, init: RequestInit = {}): Promise<Response> {
  const url = resolveApiUrl(pathOrUrl);
  const headers = new Headers(init.headers ?? {});

  // Don't set Authorization header - cookie is sent automatically
  // Just ensure credentials: "include" is set

  return fetchWithAuthRetry(
    url,
    {
      ...init,
      headers,
      credentials: "include", // Ensure cookies are sent
    },
    { requiresAuth: true }
  );
}

export async function authGet<T>(path: string, signal?: AbortSignal): Promise<ApiResult<T>> {
  try {
    const res = await authFetch(path, {
      signal,
    });

    // Handle 304 Not Modified (cached response) BEFORE parsing JSON
    // 304 responses don't have a body, so we can't parse JSON
    if (res.status === 304) {
      logger.debug(`[authGet] 304 Not Modified for ${path} - using cached data`);
      return { data: null, error: "__NOT_MODIFIED__" };
    }

    const json = await res.json().catch((parseError) => {
      logger.warn(`[authGet] Failed to parse JSON for ${path}:`, parseError);
      return null;
    });

    // Log the raw response for debugging (skip for "Property not found" to reduce noise)
    const errorMessage = json?.message || json?.error || "";
    if (!errorMessage.includes("Property not found")) {
      logger.debug(`[authGet] Response for ${path}:`, {
        status: res.status,
        statusText: res.statusText,
        ok: res.ok,
        json: json ? JSON.stringify(json).substring(0, 200) : null,
        hasSuccess: json?.success !== undefined,
        hasOk: json?.ok !== undefined,
        hasData: json?.data !== undefined,
        hasError: json?.error !== undefined,
        hasMessage: json?.message !== undefined,
      });
    }

    // Extract error message - handle both success/error response formats
    // (errorMessage already extracted above for logging check)
    const authStatusResult = handleAuthStatus(
      res.status,
      errorMessage,
      "authGet",
      "You don't have permission to access this resource."
    );
    if (authStatusResult) {
      return authStatusResult;
    }

    // Handle case where JSON parsing failed
    if (!json) {
      const statusText = res.statusText || "Unknown";
      logger.error(`[authGet] Invalid JSON response for ${path}:`, {
        status: res.status,
        statusText,
        ok: res.ok,
      });
      return {
        data: null,
        error: `The server returned an invalid response. Please try again or contact support if the problem persists.`
      };
    }

    const isSuccess = json?.success === true || json?.ok === true;
    if (!res.ok || !isSuccess) {
      // Log detailed error information for debugging
      const finalErrorMessage = errorMessage || `Request failed (${res.status})`;
      // Don't log warnings for "Property not found" errors - these are handled gracefully
      // and can occur during initial load when propertyId is set before properties are loaded
      if (!finalErrorMessage.includes("Property not found")) {
        logger.warn(`[authGet] Request failed for ${path}:`, {
          status: res.status,
          statusText: res.statusText,
          ok: res.ok,
          isSuccess,
          jsonResponse: json,
          extractedErrorMessage: errorMessage,
          finalErrorMessage,
        });
      }
      // Provide user-friendly error messages
      const userMessage = buildHttpErrorMessage(res.status, errorMessage, finalErrorMessage);
      return { data: null, error: userMessage };
    }

    // Check if data exists even when success is true
    // Allow null data (valid empty state)
    if (json.data === undefined) {
      logger.warn(`[authGet] Success response but data is undefined for ${path}`, {
        jsonResponse: json,
      });
      return { data: null, error: null };
    }


    // `data: null` is a valid successful empty state for several endpoints
    // (e.g. chat rating lookup when no rating has been submitted yet).
    return { data: json.data as T, error: null };
  } catch (err) {
    // Handle AbortError (request was cancelled) - don't treat as error
    if ((err as any).name === "AbortError") {
      // Return a special marker that indicates the request was aborted
      // The hook should ignore this case
      return { data: null, error: "__ABORTED__" };
    }
    // Handle network errors (backend not running, CORS, etc.)
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    if (isNetworkErrorMessage(errorMessage)) {
      const friendlyError = "Unable to connect to the server. Please check your internet connection and try again.";
      logger.warn(`[authGet] Network error for ${path}:`, friendlyError);
      return { data: null, error: friendlyError };
    }
    // Provide a generic user-friendly message for other errors
    return { data: null, error: "An error occurred while communicating with the server. Please try again." };
  }
}

export async function authJson<T>(
  path: string,
  method: "POST" | "PUT" | "PATCH" | "DELETE" = "POST",
  body?: Record<string, unknown>
): Promise<ApiResult<T>> {
  try {
    const res = await authFetch(path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const json = await res.json().catch(() => null);

    const errorMessage = getErrorMessage(json);
    const authStatusResult = handleAuthStatus(
      res.status,
      errorMessage,
      "authJson",
      "You don't have permission to perform this action."
    );
    if (authStatusResult) {
      return authStatusResult;
    }

    const isSuccess = json?.success === true || json?.ok === true;

    // Extract field-specific validation errors
    const fieldErrors: Record<string, string> = {};
    if (json?.errors && Array.isArray(json.errors)) {
      for (const err of json.errors as ValidationError[]) {
        if (err.path && err.message) {
          // Map backend field paths to frontend field names
          const fieldName = err.path.replace(/^body\./, "");
          fieldErrors[fieldName] = err.message;
        }
      }
    }

    if (!res.ok) {
      const userMessage = buildHttpErrorMessage(res.status, errorMessage, "Request failed");
      return {
        data: null,
        error: userMessage,
        fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
      };
    }
    if (!isSuccess) {
      return {
        data: null,
        error: errorMessage || "The operation failed. Please try again.",
        fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
      };
    }
    return { data: (json.data as T) ?? (method === "DELETE" ? ({} as T) : (null as any)), error: null };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    if (isNetworkErrorMessage(errorMessage)) {
      return { data: null, error: "Unable to connect to the server. Please check your internet connection and try again." };
    }
    return { data: null, error: "An error occurred while communicating with the server. Please try again." };
  }
}

export async function getCurrentUser(): Promise<ApiResult<AuthUser>> {
  return authGet<AuthUser>("/api/auth/me");
}

export async function updateProfileApi(
  name: string,
  avatarUrl?: string | null
): Promise<ApiResult<AuthUser>> {
  const body: { name: string; avatarUrl?: string | null } = { name };
  // Only include avatarUrl if it's explicitly provided (not undefined)
  if (avatarUrl !== undefined) {
    body.avatarUrl = avatarUrl;
  }
  return authJson<AuthUser>("/api/auth/me", "PATCH", body);
}

export async function changePasswordApi(
  oldPassword: string,
  newPassword: string
): Promise<ApiResult<null>> {
  return authJson<null>("/api/auth/change-password", "POST", {
    oldPassword,
    newPassword,
  });
}

export async function deleteAccountApi(): Promise<ApiResult<null>> {
  return authJson<null>("/api/auth/delete-account", "DELETE");
}

export async function logoutApi(): Promise<ApiResult<null>> {
  return authJson<null>("/api/auth/logout", "POST");
}

// Enum types matching backend
export enum ChatSound {
  PING = "ping",
  CHIME = "chime",
  POP = "pop",
}

export enum Theme {
  LIGHT = "light",
  DARK = "dark",
  SYSTEM = "system",
}

export type UserSettings = {
  notificationsEnabled: boolean;
  chatSound: ChatSound;
  theme: Theme;
  browserAlerts: boolean;
};

export async function getSettingsApi(): Promise<ApiResult<UserSettings>> {
  return authGet<UserSettings>("/api/auth/settings");
}

export async function updateSettingsApi(
  settings: Partial<UserSettings>
): Promise<ApiResult<UserSettings>> {
  return authJson<UserSettings>("/api/auth/settings", "PATCH", settings);
}

export async function inviteAgentApi(
  name: string | undefined,
  email: string,
  role: "ADMIN" | "AGENT" = "AGENT",
  moduleAccess?: {
    leadsAccess?: boolean;
    analyticsAccess?: boolean;
    propertiesAccess?: boolean;
    knowledgeBaseAccess?: boolean;
    visitorsAccess?: boolean;
    companyAccess?: boolean;
    billingAccess?: boolean;
    settingsAccess?: boolean;
  },
  propertyIds?: string[],
  chatAccessScope?: "ALL_CHATS" | "ONLY_ASSIGNED_CHATS"
): Promise<ApiResult<{ email: string; inviteExpires: string; shouldShowUpgrade?: boolean }>> {
  return authJson<{ email: string; inviteExpires: string; shouldShowUpgrade?: boolean }>(
    "/api/team/invite",
    "POST",
    { name, email, role, moduleAccess, propertyIds, chatAccessScope }
  );
}

export type RegisterResponse = {
  email: string;
};

export async function register(
  fullName: string,
  email: string,
  phone: string,
  password: string,
  companyName?: string,
  acceptedTerms: boolean = true
): Promise<ApiResult<RegisterResponse>> {
  return postJson<RegisterResponse>("/api/auth/register", {
    fullName,
    email,
    phone,
    password,
    companyName,
    acceptedTerms,
  });
}

export type LoginResponse = AuthResponse | {
  requiresTwoFactor: true;
  challengeToken: string;
  user: {
    id: string;
    email: string;
    name: string | null;
  };
};

export async function login(
  email: string,
  password: string
): Promise<ApiResult<LoginResponse>> {
  const result = await postJson<LoginResponse>("/api/auth/login", { email, password });

  // If login successful and not 2FA, store user (token is in cookie)
  if (result.data && !result.error && !("requiresTwoFactor" in result.data)) {
    storeAuthData(result.data.user);
  }

  return result;
}

export async function completeLoginWith2FA(
  challengeToken: string,
  token: string
): Promise<ApiResult<AuthResponse>> {
  const result = await postJson<AuthResponse>("/api/auth/login/2fa", { challengeToken, token });

  // Store user (token is in cookie)
  if (result.data && !result.error) {
    storeAuthData(result.data.user);
  }

  return result;
}

export async function verifyEmail(
  token: string
): Promise<ApiResult<null>> {
  try {
    const res = await fetch(resolveApiUrl(`/api/auth/verify-email?token=${encodeURIComponent(token)}`), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    const json = await res.json().catch(() => null);

    const errorMessage = json?.message || json?.error || "";
    const isSuccess = json?.success === true || json?.ok === true;

    if (!res.ok) {
      const finalErrorMessage = errorMessage || `Verification failed (${res.status})`;
      logger.error("[verifyEmail] API error:", { status: res.status, error: finalErrorMessage, json });
      return { data: null, error: finalErrorMessage || "Email verification failed. The link may have expired." };
    }

    if (!isSuccess) {
      const finalErrorMessage = errorMessage || "Verification failed";
      logger.error("[verifyEmail] Response not ok:", { json });
      return { data: null, error: finalErrorMessage || "Email verification failed. Please try again." };
    }

    return { data: json.data, error: null };
  } catch (err) {
    logger.error("[verifyEmail] Network error:", err);
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    if (errorMessage === "Failed to fetch" || errorMessage.includes("NetworkError")) {
      return { data: null, error: "Unable to connect to the server. Please check your internet connection and try again." };
    }
    return { data: null, error: "An error occurred during email verification. Please try again." };
  }
}

export async function resendVerificationEmail(
  email: string
): Promise<ApiResult<null>> {
  return postJson<null>("/api/auth/resend-verification-email", {
    email,
  });
}

export async function validateInviteToken(
  token: string
): Promise<ApiResult<{ email: string; name: string | null }>> {
  try {
    const res = await fetch(resolveApiUrl(`/api/auth/validate-invite?token=${encodeURIComponent(token)}`), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    const json = await res.json().catch(() => null);

    const isSuccess = json?.success === true || json?.ok === true;
    const errorMessage = json?.message || json?.error || "";

    if (!res.ok || !isSuccess) {
      return { data: null, error: errorMessage || "Invalid or expired invite token" };
    }

    return { data: json.data as { email: string; name: string | null }, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : "Unknown error" };
  }
}

export async function completeInvite(
  token: string,
  password: string
): Promise<ApiResult<null>> {
  return postJson<null>("/api/auth/accept-invite", { token, password });
}

export async function forgotPassword(
  email: string
): Promise<ApiResult<null>> {
  return postJson<null>("/api/auth/forgot-password", { email });
}

export async function resetPassword(
  token: string,
  newPassword: string
): Promise<ApiResult<null>> {
  return postJson<null>("/api/auth/reset-password", { token, newPassword });
}

// Two-Factor Authentication (2FA) APIs
export type TwoFactorSetupResponse = {
  secret: string;
  qrCode: string;
  otpauthUrl: string;
};

export type TwoFactorVerifySetupResponse = {
  success: boolean;
  backupCodes: string[];
};

export async function setup2FA(): Promise<ApiResult<TwoFactorSetupResponse>> {
  return authJson<TwoFactorSetupResponse>("/api/auth/2fa/setup", "POST");
}

export async function verifySetup2FA(
  token: string
): Promise<ApiResult<TwoFactorVerifySetupResponse>> {
  return authJson<TwoFactorVerifySetupResponse>("/api/auth/2fa/verify-setup", "POST", { token });
}

export async function disable2FA(
  password: string
): Promise<ApiResult<{ success: boolean }>> {
  return authJson<{ success: boolean }>("/api/auth/2fa/disable", "POST", { password });
}

export async function generateBackupCodes(
  password: string
): Promise<ApiResult<{ success: boolean; backupCodes: string[] }>> {
  return authJson<{ success: boolean; backupCodes: string[] }>("/api/auth/2fa/backup-codes", "POST", { password });
}

