import { NextRequest, NextResponse } from 'next/server';
import { COOKIE } from '@/lib/auth';

// Page-level gate: unauthenticated visitors go to /login. The API still validates the token on every call.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const has = req.cookies.has(COOKIE);
  if (!has && pathname !== '/login' && !pathname.startsWith('/api/')) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.search = '';
    return NextResponse.redirect(url);
  }
  if (has && pathname === '/login') {
    const url = req.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

// static files (logo, icons…) must load on the login page too, so anything with a file extension skips the gate
export const config = { matcher: ['/((?!_next/static|_next/image|.*\\.[a-zA-Z0-9]+$).*)'] };
