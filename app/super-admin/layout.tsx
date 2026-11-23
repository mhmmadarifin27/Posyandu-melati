import React from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session-token';

/**
 * Server-Side Super Admin Layout Guard
 * Memverifikasi cookie sesi HttpOnly bertanda tangan HMAC-SHA256 secara langsung di server
 * sebelum halaman /super-admin/* dirender, sehingga tidak ada fallback loading screen
 * atau kedipan saat berpindah antar menu portal maupun dari/ke /pengaturan-akun.
 */
export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(rawToken);

  if (!session) {
    redirect('/login?error=unauthorized_superadmin');
  }

  if (session.role !== 'super_admin') {
    redirect('/dashboard');
  }

  return <>{children}</>;
}
