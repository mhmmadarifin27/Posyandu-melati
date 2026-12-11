'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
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
  pendingHref: string | null;
  startNavigation: (href: string) => void;
  setSession: React.Dispatch<React.SetStateAction<PortalSessionUser | null>>;
}

const PortalSessionContext = createContext<PortalSessionContextValue>({
  session: null,
  isClientReady: false,
  pendingHref: null,
  startNavigation: () => {},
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
  '/panduan',
];

function isPortalRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return PORTAL_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function readLocalSession(): PortalSessionUser | null {
  const localUser = PosyanduStore.getActiveUser();
  if (!localUser) return null;
  return {
    id: localUser.id || '',
    email: localUser.email || '',
    role: localUser.role || 'admin_posyandu',
    nama: localUser.nama || '',
    posyanduId: localUser.posyanduId,
    posyanduNama: localUser.posyanduNama || localUser.posyandu,
    jabatan: localUser.jabatan,
    noHp: localUser.noHp,
  };
}

interface PortalShellProps {
  children: React.ReactNode;
}

export default function PortalShell({ children }: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isClientReady = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const [session, setSession] = useState<PortalSessionUser | null>(null);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [showProgressBar, setShowProgressBar] = useState(false);
  const hasVerifiedServerRef = useRef(false);
  const hasInitialCloudSyncRef = useRef(false);
  const progressTimerRef = useRef<number | null>(null);

  const inPortal = isPortalRoute(pathname);

  const startNavigation = useCallback(
    (href: string) => {
      if (!href || href === pathname) return;
      setPendingHref(href);
      if (progressTimerRef.current) {
        window.clearTimeout(progressTimerRef.current);
      }
      // Hanya tampilkan indikator tipis jika transisi > 120ms (mis. cold compile di dev)
      progressTimerRef.current = window.setTimeout(() => {
        setShowProgressBar(true);
      }, 120);
    },
    [pathname]
  );

  // Bersihkan indikator navigasi segera setelah pathname baru aktif
  useEffect(() => {
    if (progressTimerRef.current) {
      window.clearTimeout(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    queueMicrotask(() => {
      setPendingHref(null);
      setShowProgressBar(false);
    });
  }, [pathname]);

  // Inisialisasi sesi instan dari localStorage + sinkronisasi lintas event
  useEffect(() => {
    const syncFromLocalUser = () => {
      const local = readLocalSession();
      if (!local) return;
      setSession((prev) => ({
        id: local.id || prev?.id || '',
        email: local.email || prev?.email || '',
        role: local.role || prev?.role || 'admin_posyandu',
        nama: local.nama || prev?.nama || '',
        posyanduId: local.posyanduId || prev?.posyanduId,
        posyanduNama: local.posyanduNama || prev?.posyanduNama,
        jabatan: local.jabatan || prev?.jabatan,
        noHp: local.noHp || prev?.noHp,
      }));
    };

    queueMicrotask(syncFromLocalUser);

    const handleAuthChanged = (event: Event) => {
      const customEvent = event as CustomEvent<PortalSessionUser | null | undefined>;
      if (customEvent.detail === null) {
        setSession(null);
        hasVerifiedServerRef.current = false;
        hasInitialCloudSyncRef.current = false;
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

  // Verifikasi sesi server 1x di latar belakang (non-blocking) & sync awal Supabase 1x
  useEffect(() => {
    if (!inPortal) return;

    if (!hasVerifiedServerRef.current) {
      hasVerifiedServerRef.current = true;
      fetch('/api/auth/session', { cache: 'no-store' })
        .then(async (res) => {
          if (!res.ok) {
            if (res.status === 401) {
              localStorage.removeItem('posyandu_auth_user');
              localStorage.removeItem('posyandu_active_role');
              setSession(null);
              router.replace('/login');
            }
            return;
          }
          const data = (await res.json()) as {
            authenticated?: boolean;
            user?: PortalSessionUser;
          };
          if (data?.authenticated && data.user) {
            setSession(data.user);
            try {
              localStorage.setItem(
                'posyandu_auth_user',
                JSON.stringify({ ...data.user, posyandu: data.user.posyanduNama })
              );
              localStorage.setItem('posyandu_active_role', data.user.role);
            } catch {
              // ignore storage errors
            }
          }
        })
        .catch(() => {});
    }

    if (!hasInitialCloudSyncRef.current) {
      hasInitialCloudSyncRef.current = true;
      PosyanduStore.syncFromSupabase().catch(() => {});
    }
  }, [inPortal, router]);

  const contextValue = useMemo(
    () => ({ session, isClientReady, pendingHref, startNavigation, setSession }),
    [session, isClientReady, pendingHref, startNavigation]
  );

  return (
    <PortalSessionContext.Provider value={contextValue}>
      {inPortal ? (
        <div className="flex min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-[#fce1e4] selection:text-[#80000f] print:bg-white print:min-h-0 print:block">
          {showProgressBar && (
            <div className="fixed top-0 left-0 right-0 h-0.5 z-50 bg-[#fce1e4] overflow-hidden pointer-events-none no-print print:hidden">
              <div className="h-full w-1/2 bg-[#80000f] animate-pulse rounded-r-full" />
            </div>
          )}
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
