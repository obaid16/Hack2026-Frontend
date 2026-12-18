import { NextResponse } from 'next/server';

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
];

function isProtectedPath(pathname) {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function middleware(request) {
  const { pathname, search } = request.nextUrl;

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
  ],
};
