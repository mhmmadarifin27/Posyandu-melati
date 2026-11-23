import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import './globals.css';
import { ToastProvider } from '@/components/ui/custom-toast';
import PortalShell, { type PortalSessionUser } from '@/components/PortalShell';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session-token';

export const metadata: Metadata = {
  title: 'PosyanduGo | Platform SaaS Manajemen Posyandu Multi-Tenant Terpadu',
  description:
    'Platform SaaS Posyandu modern terintegrasi e-KMS WHO, SPK Rekomendasi Menu MBG (metode SAW), dan rekapitulasi laporan Puskesmas se-Indonesia.',
  icons: {
    icon: '/images/logo-posyandugo-maroon.png',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const verified = await verifySessionToken(rawToken);

  const initialSession: PortalSessionUser | null = verified
    ? {
        id: verified.uid,
        email: verified.email,
        role: verified.role,
        nama: verified.nama,
        posyanduId: verified.posyanduId,
        posyanduNama: verified.posyanduNama,
        jabatan: verified.jabatan,
        noHp: verified.noHp,
      }
    : null;

  return (
    <html lang="id" className="h-full">
      <body className="min-h-full flex flex-col bg-[#faf6f6] text-slate-900 antialiased">
        <PortalShell initialSession={initialSession}>{children}</PortalShell>
        <ToastProvider />
      </body>
    </html>
  );
}
