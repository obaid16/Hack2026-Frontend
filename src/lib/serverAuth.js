import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const ACCESS_COOKIE = 'em_access';
export const REFRESH_COOKIE = 'em_refresh';
export const COMPANY_COOKIE = 'em_company_id';
export const REMEMBER_COOKIE = 'em_remember';
export const DEFAULT_BACKEND_TIMEOUT_MS = Number(process.env.BACKEND_TIMEOUT_MS || 28000);

/**
 * Coordinates BFF proxy upstream timeout with Backend and AI service budgets
 * (e.g., 45s analyzeDocuments / PDF / validation / multipart, 35s intelligence AI).
 */
export function resolveProxyTimeoutMs(targetPath = '', contentType = '') {
  const path = String(targetPath || '').toLowerCase();
  const isMultipart = String(contentType || '').toLowerCase().includes('multipart/form-data');

  if (
    isMultipart ||
    path.includes('intelligence/documents/analyze') ||
    path.includes('generate') ||
    path.includes('process') ||
    path.includes('validation')
  ) {
    return 55000;
  }

  if (path.startsWith('intelligence/') || path.includes('copilot')) {
    return 45000;
  }

  return 25000;
}

/**
 * Builds an AbortSignal that aborts upstream fetches after the configured timeout.
 */
export function createBackendTimeoutSignal(timeoutMs = DEFAULT_BACKEND_TIMEOUT_MS) {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.timeout(timeoutMs);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('Upstream backend request timed out')), timeoutMs);
  if (typeof timer.unref === 'function') timer.unref();
  return controller.signal;
}

/**
 * Detects whether an upstream fetch error was triggered by a timeout/abort.
 */
export function isBackendTimeoutError(err) {
  if (!err) return false;
  return err.name === 'TimeoutError' || err.name === 'AbortError' || err.code === 'ABORT_ERR';
}

export function getBackendBaseUrl() {
  return (process.env.BACKEND_INTERNAL_URL || 'http://127.0.0.1:5000/api/v1').replace(/\/+$/, '');
}

export function isDemoModeEnabled() {
  return (
    process.env.ENABLE_DEMO_MODE === 'true' &&
    Boolean(process.env.DEMO_USER_EMAIL && process.env.DEMO_USER_PASSWORD)
  );
}

export function verifyCsrfOrigin(request) {
  const method = (request?.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return null;
  }

  const secFetchSite = request.headers.get('sec-fetch-site');
  if (secFetchSite && secFetchSite.toLowerCase() === 'cross-site') {
    return errorJsonResponse(403, 'Cross-site request blocked by CSRF policy', 'CSRF_FORBIDDEN');
  }

  const origin = request.headers.get('origin');
  if (!origin) return null;

  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto')?.split(',')[0].trim() || (request.url?.startsWith('https://') ? 'https' : 'http');
  const expectedOrigin = host ? `${proto}://${host}` : request.nextUrl?.origin;

  if (expectedOrigin && origin !== expectedOrigin) {
    return errorJsonResponse(403, 'Origin mismatch blocked by CSRF policy', 'CSRF_ORIGIN_MISMATCH');
  }

  return null;
}

export function isSecureRequest(request) {
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;
  const proto = request?.headers?.get?.('x-forwarded-proto');
  if (proto) return proto.split(',')[0].trim() === 'https';
  return Boolean(request?.url?.startsWith('https://'));
}

export function buildCookieOptions(maxAgeSeconds, secure = false) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    ...(typeof maxAgeSeconds === 'number' ? { maxAge: maxAgeSeconds } : {}),
  };
}

export function setAuthCookies(
  response,
  { accessToken, refreshToken, companyId, secure = false, rememberMe = true }
) {
  if (accessToken) {
    response.cookies.set(
      ACCESS_COOKIE,
      accessToken,
      buildCookieOptions(rememberMe ? 60 * 60 * 2 : undefined, secure)
    );
  }
  if (refreshToken) {
    response.cookies.set(
      REFRESH_COOKIE,
      refreshToken,
      buildCookieOptions(rememberMe ? 60 * 60 * 24 * 7 : undefined, secure)
    );
  }
  if (companyId) {
    response.cookies.set(
      COMPANY_COOKIE,
      String(companyId),
      buildCookieOptions(rememberMe ? 60 * 60 * 24 * 30 : undefined, secure)
    );
  }
  response.cookies.set(
    REMEMBER_COOKIE,
    rememberMe ? '1' : '0',
    buildCookieOptions(rememberMe ? 60 * 60 * 24 * 7 : undefined, secure)
  );
}

export function clearAuthCookies(response, secure = false) {
  response.cookies.set(ACCESS_COOKIE, '', buildCookieOptions(0, secure));
  response.cookies.set(REFRESH_COOKIE, '', buildCookieOptions(0, secure));
  response.cookies.set(COMPANY_COOKIE, '', buildCookieOptions(0, secure));
  response.cookies.set(REMEMBER_COOKIE, '', buildCookieOptions(0, secure));
}

export async function parseJsonSafe(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

export async function refreshAccessTokensDetailed(refreshToken) {
  if (!refreshToken) {
    return { ok: false, unauthorized: true, status: 401 };
  }
  try {
    const res = await fetch(`${getBackendBaseUrl()}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
      signal: createBackendTimeoutSignal(),
    });
    if (!res.ok) {
      return {
        ok: false,
        unauthorized: res.status === 401 || res.status === 403,
        status: res.status,
      };
    }
    const payload = await parseJsonSafe(res);
    const data = payload?.data || {};
    const tokens = data.tokens || data;
    if (!tokens.accessToken) {
      return { ok: false, unauthorized: true, status: 401 };
    }
    return {
      ok: true,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken || refreshToken,
    };
  } catch (err) {
    return {
      ok: false,
      unauthorized: false,
      status: isBackendTimeoutError(err) ? 504 : 502,
    };
  }
}

export async function refreshAccessTokens(refreshToken) {
  const result = await refreshAccessTokensDetailed(refreshToken);
  if (!result.ok) return null;
  return {
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  };
}

export function readServerAuthCookies() {
  const store = cookies();
  const rememberRaw = store.get(REMEMBER_COOKIE)?.value;
  return {
    accessToken: store.get(ACCESS_COOKIE)?.value || null,
    refreshToken: store.get(REFRESH_COOKIE)?.value || null,
    companyId: store.get(COMPANY_COOKIE)?.value || null,
    rememberMe: rememberRaw === '1',
  };
}

const RETRY_DELAYS_MS = [1000, 2000, 3500];

export function isTransientHtmlGatewayResponse(res, payload = null) {
  if (!res || (res.status !== 502 && res.status !== 503 && res.status !== 504)) {
    return false;
  }
  const contentType = (res.headers?.get?.('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    return true;
  }
  return typeof payload?.raw === 'string';
}

export async function backendJsonRequest(path, { method = 'GET', accessToken, companyId, body, timeoutMs } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (companyId) headers['x-company-id'] = String(companyId);

  const upperMethod = String(method || 'GET').toUpperCase();
  const isIdempotent = upperMethod === 'GET' || upperMethod === 'HEAD';
  const url = `${getBackendBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;
  const reqInit = {
    method: upperMethod,
    headers,
    ...(body !== undefined ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}),
    cache: 'no-store',
  };

  const maxAttempts = 1 + RETRY_DELAYS_MS.length;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      const res = await fetch(url, {
        ...reqInit,
        signal: createBackendTimeoutSignal(timeoutMs),
      });
      const payload = await parseJsonSafe(res);
      if (attempt < RETRY_DELAYS_MS.length && isTransientHtmlGatewayResponse(res, payload)) {
        await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
        continue;
      }
      return { res, payload };
    } catch (err) {
      if (isIdempotent && attempt < RETRY_DELAYS_MS.length && !isBackendTimeoutError(err)) {
        await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
        continue;
      }
      throw err;
    }
  }
}

export function errorJsonResponse(status, message, code = 'FRONTEND_BFF_ERROR', details) {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    { status }
  );
}
