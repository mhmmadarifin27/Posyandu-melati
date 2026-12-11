import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session-token';

const PROTECTED_POSYANDU_PATHS = [
  '/dashboard',
  '/balita',
  '/rekomendasi-mbg',
  '/e-kms',
  '/bumil',
  '/lansia',
  '/laporan',
  '/panduan',
  '/pengaturan-akun',
];

/**
 * Server-Side Next.js 16 Route Protection Proxy
 * Memverifikasi cookie sesi HttpOnly bertanda tangan HMAC-SHA256
 * sebelum halaman atau komponen client dirender.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(rawToken);

  // 1. Proteksi seluruh rute /super-admin/* (hanya super_admin terverifikasi)
  if (pathname.startsWith('/super-admin')) {
    if (!session || session.role !== 'super_admin') {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('error', 'unauthorized_superadmin');
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // 2. Proteksi seluruh halaman operasional Posyandu (termasuk /balita)
  const isProtectedPath = PROTECTED_POSYANDU_PATHS.some((p) => pathname.startsWith(p));
  if (isProtectedPath) {
    if (!session) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/super-admin/:path*',
    '/dashboard/:path*',
    '/balita/:path*',
    '/rekomendasi-mbg/:path*',
    '/e-kms/:path*',
    '/bumil/:path*',
    '/lansia/:path*',
    '/laporan/:path*',
    '/panduan/:path*',
    '/pengaturan-akun/:path*',
  ],
};
