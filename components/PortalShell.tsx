'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { PosyanduStore } from '@/lib/supabase';
import type { UserRole } from '@/types/posyandu';

export interface PortalSessionUser {
  id: string;
  email: string;
  role: UserRole;
  nama: string;
  posyanduId?: string;
  posyanduNama?: string;
  jabatan?: string;
  noHp?: string;
}

interface PortalSessionContextValue {
  session: PortalSessionUser | null;
  isClientReady: boolean;
  setSession: React.Dispatch<React.SetStateAction<PortalSessionUser | null>>;
}

const PortalSessionContext = createContext<PortalSessionContextValue>({
  session: null,
  isClientReady: false,
  setSession: () => {},
});

export function usePortalSession() {
  return useContext(PortalSessionContext);
}

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const PORTAL_ROUTE_PREFIXES = [
  '/super-admin',
  '/pengaturan-akun',
  '/dashboard',
  '/balita',
  '/bumil',
  '/lansia',
  '/e-kms',
  '/rekomendasi-mbg',
  '/laporan',
];

function isPortalRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return PORTAL_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function mirrorSessionToLocalStorage(user: PortalSessionUser | null) {
  if (typeof window === 'undefined' || !user) return;
  try {
    const existingRaw = localStorage.getItem('posyandu_auth_user');
    const existing = existingRaw ? (JSON.parse(existingRaw) as Record<string, unknown>) : null;
    if (
      !existing ||
      existing.email !== user.email ||
      existing.role !== user.role ||
      existing.id !== user.id
    ) {
      localStorage.setItem(
        'posyandu_auth_user',
        JSON.stringify({
          ...user,
          posyandu: user.posyanduNama,
        })
      );
      localStorage.setItem('posyandu_active_role', user.role);
    }
  } catch {
    // ignore storage errors
  }
}

interface PortalShellProps {
  initialSession: PortalSessionUser | null;
  children: React.ReactNode;
}

export default function PortalShell({ initialSession, children }: PortalShellProps) {
  const pathname = usePathname();
  const isClientReady = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const [session, setSession] = useState<PortalSessionUser | null>(initialSession);
  const hasInitialCloudSyncRef = useRef(false);

  // Sinkronkan sesi jika server RootLayout mengirimkan payload baru (mis. setelah router.refresh)
  useEffect(() => {
    if (initialSession) {
      mirrorSessionToLocalStorage(initialSession);
    }
    queueMicrotask(() => {
      setSession((prev) => {
        if (!initialSession && !prev) return prev;
        if (
          prev &&
          initialSession &&
          prev.id === initialSession.id &&
          prev.email === initialSession.email &&
          prev.role === initialSession.role &&
          prev.nama === initialSession.nama &&
          prev.posyanduNama === initialSession.posyanduNama &&
          prev.jabatan === initialSession.jabatan
        ) {
          return prev;
        }
        return initialSession;
      });
    });
  }, [initialSession]);

  // Jaga sinkronisasi lintas event (login, logout, update profil)
  useEffect(() => {
    const syncFromLocalUser = () => {
      const localUser = PosyanduStore.getActiveUser();
      if (!localUser) return;
      setSession((prev) => ({
        id: localUser.id || prev?.id || '',
        email: localUser.email || prev?.email || '',
        role: localUser.role || prev?.role || 'admin_posyandu',
        nama: localUser.nama || prev?.nama || '',
        posyanduId: localUser.posyanduId || prev?.posyanduId,
        posyanduNama: localUser.posyanduNama || localUser.posyandu || prev?.posyanduNama,
        jabatan: localUser.jabatan || prev?.jabatan,
        noHp: localUser.noHp || prev?.noHp,
      }));
    };

    const handleAuthChanged = (event: Event) => {
      const customEvent = event as CustomEvent<PortalSessionUser | null | undefined>;
      if (customEvent.detail === null) {
        setSession(null);
        return;
      }
      if (customEvent.detail && typeof customEvent.detail === 'object') {
        setSession(customEvent.detail);
        return;
      }
      syncFromLocalUser();
    };

    window.addEventListener('posyandu_auth_changed', handleAuthChanged);
    window.addEventListener('posyandu_profile_updated', syncFromLocalUser);
    window.addEventListener('storage', syncFromLocalUser);

    return () => {
      window.removeEventListener('posyandu_auth_changed', handleAuthChanged);
      window.removeEventListener('posyandu_profile_updated', syncFromLocalUser);
      window.removeEventListener('storage', syncFromLocalUser);
    };
  }, []);

  const inPortal = isPortalRoute(pathname);

  // Sinkronisasi awal Supabase satu kali saat pertama memasuki portal
  useEffect(() => {
    if (!inPortal || !session || hasInitialCloudSyncRef.current) return;
    hasInitialCloudSyncRef.current = true;
    PosyanduStore.syncFromSupabase().catch(() => {});
  }, [inPortal, session]);

  const contextValue = useMemo(
    () => ({ session, isClientReady, setSession }),
    [session, isClientReady]
  );

  return (
    <PortalSessionContext.Provider value={contextValue}>
      {inPortal ? (
        <div className="flex min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-[#fce1e4] selection:text-[#80000f] print:bg-white print:min-h-0 print:block">
          <Sidebar className="no-print print:hidden" />
          <div className="flex-1 flex flex-col min-w-0 print:w-full print:block">
            <Header />
            {children}
          </div>
        </div>
      ) : (
        children
      )}
    </PortalSessionContext.Provider>
  );
}
