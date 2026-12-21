import { NextResponse } from 'next/server';

const LOCALE_CODES = new Set([
  'en', 'es', 'fr', 'de', 'pt', 'ar', 'zh', 'ja', 'ko', 'ru', 'it', 'nl', 'tr',
  'hi', 'mr', 'bn', 'ta', 'te', 'gu', 'ur',
]);

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/company',
  '/buyers',
  '/suppliers',
  '/products',
  '/enquiries',
  '/quotations',
  '/orders',
  '/shipments',
  '/documents',
  '/document-generation',
  '/validations',
  '/intelligence',
  '/ai-assistant',
  '/automation',
  '/audit-logs',
  '/super-admin',
  '/team',
  '/admin',
  '/account',
];

function isProtectedPath(pathname) {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function middleware(request) {
  const { pathname, search } = request.nextUrl;

  // Transparent locale-prefixed URL routing (e.g., /hi/, /es/pricing, /ar/modules)
  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0]?.toLowerCase();
  if (firstSegment && LOCALE_CODES.has(firstSegment)) {
    const restPath = `/${segments.slice(1).join('/')}`;
    const targetPath = restPath === '/' ? '/' : restPath;
    if (isProtectedPath(targetPath)) {
      const hasAccess = Boolean(request.cookies.get('em_access')?.value);
      const hasRefresh = Boolean(request.cookies.get('em_refresh')?.value);
      if (!hasAccess && !hasRefresh) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('next', `${targetPath}${search || ''}`);
        const res = NextResponse.redirect(loginUrl);
        res.cookies.set('em_lang', firstSegment, { path: '/', maxAge: 31536000, sameSite: 'lax' });
        return res;
      }
    }
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = targetPath;
    const res = NextResponse.rewrite(rewriteUrl);
    res.cookies.set('em_lang', firstSegment, { path: '/', maxAge: 31536000, sameSite: 'lax' });
    return res;
  }

  if (!isProtectedPath(pathname)) {
    return NextResponse.next();
  }

  const hasAccess = Boolean(request.cookies.get('em_access')?.value);
  const hasRefresh = Boolean(request.cookies.get('em_refresh')?.value);

  if (!hasAccess && !hasRefresh) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', `${pathname}${search || ''}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/:locale(en|es|fr|de|pt|ar|zh|ja|ko|ru|it|nl|tr|hi|mr|bn|ta|te|gu|ur)',
    '/:locale(en|es|fr|de|pt|ar|zh|ja|ko|ru|it|nl|tr|hi|mr|bn|ta|te|gu|ur)/:path*',
    '/dashboard/:path*',
    '/company/:path*',
    '/buyers/:path*',
    '/suppliers/:path*',
    '/products/:path*',
    '/enquiries/:path*',
    '/quotations/:path*',
    '/orders/:path*',
    '/shipments/:path*',
    '/documents/:path*',
    '/document-generation/:path*',
    '/validations/:path*',
    '/intelligence/:path*',
    '/ai-assistant/:path*',
    '/automation/:path*',
    '/audit-logs/:path*',
    '/super-admin/:path*',
    '/team/:path*',
    '/admin/:path*',
    '/account/:path*',
  ],
};
