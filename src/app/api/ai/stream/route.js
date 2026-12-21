import { NextResponse } from 'next/server';
import {
  errorJsonResponse,
  getBackendBaseUrl,
  isBackendTimeoutError,
  readServerAuthCookies,
  refreshAccessTokens,
  setAuthCookies,
  isSecureRequest,
  verifyCsrfOrigin,
} from '@/lib/serverAuth';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

export async function POST(request) {
  const csrfError = verifyCsrfOrigin(request);
  if (csrfError) return csrfError;

  let { accessToken, refreshToken, companyId: cookieCompanyId } = readServerAuthCookies();
  const activeCompanyId = request.headers.get('x-company-id') || cookieCompanyId;

  let bodyText = '';
  try {
    bodyText = await request.text();
  } catch {
    return errorJsonResponse(400, 'Invalid request body', 'INVALID_REQUEST_BODY');
  }

  const callStream = (token) => {
    const headers = new Headers({
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    });
    if (token) headers.set('authorization', `Bearer ${token}`);
    if (activeCompanyId) headers.set('x-company-id', String(activeCompanyId));
    return fetch(`${getBackendBaseUrl()}/intelligence/assistant/stream`, {
      method: 'POST',
      headers,
      body: bodyText,
      cache: 'no-store',
      signal: request.signal,
    });
  };

  try {
    let refreshedTokens = null;
    if (!accessToken && refreshToken) {
      refreshedTokens = await refreshAccessTokens(refreshToken);
      if (refreshedTokens) {
        accessToken = refreshedTokens.accessToken;
        refreshToken = refreshedTokens.refreshToken;
      }
    }

    let upstream = await callStream(accessToken);
    if (upstream.status === 401 && refreshToken) {
      refreshedTokens = await refreshAccessTokens(refreshToken);
      if (refreshedTokens) {
        accessToken = refreshedTokens.accessToken;
        refreshToken = refreshedTokens.refreshToken;
        upstream = await callStream(accessToken);
      }
    }

    if (!upstream.ok || !upstream.body) {
      const errText = await upstream.text().catch(() => '');
      return new NextResponse(
        errText || JSON.stringify({ success: false, error: { code: 'STREAM_FAILED', message: 'AI streaming unavailable' } }),
        {
          status: upstream.status || 502,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const res = new NextResponse(upstream.body, {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    });
    if (refreshedTokens) {
      setAuthCookies(res, {
        accessToken: refreshedTokens.accessToken,
        refreshToken: refreshedTokens.refreshToken,
        secure: isSecureRequest(request),
      });
    }
    return res;
  } catch (err) {
    if (isBackendTimeoutError(err) || request.signal?.aborted) {
      return errorJsonResponse(499, 'Stream canceled', 'STREAM_ABORTED');
    }
    return errorJsonResponse(502, err?.message || 'Streaming backend unavailable', 'BAD_GATEWAY');
  }
}
