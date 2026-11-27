import { NextResponse } from 'next/server';
import { verifyToken, COOKIE } from './lib/session';

const ROLE_ROUTES = {
  '/admin': ['admin'],
  '/verifikasi': ['ketua'],
  '/persetujuan': ['hrd'],
};

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE)?.value;
  const sesi = token ? await verifyToken(token) : null;

  if (!sesi) return NextResponse.redirect(new URL('/login', req.url));

  for (const [prefix, roles] of Object.entries(ROLE_ROUTES)) {
    if (pathname.startsWith(prefix) && !roles.includes(sesi.role)) {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!login|_next/static|_next/image|favicon.ico).*)'],
};
