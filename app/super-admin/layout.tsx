import React from 'react';

/**
 * Super Admin Portal Layout
 * Otorisasi server-side (verifikasi cookie HttpOnly HMAC-SHA256 role super_admin)
 * sudah ditegakkan sebelum route ini dirender oleh proxy.ts (matcher: /super-admin/:path*).
 * Menjaga layout ini tetap ringan & statis memungkinkan Next.js melakukan full route prefetching
 * sehingga perpindahan antar menu Super Admin berlangsung instan tanpa roundtrip server.
 */
export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
