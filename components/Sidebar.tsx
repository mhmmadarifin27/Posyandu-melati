'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Sidebar as BaseSidebar,
  SidebarHeader,
  SidebarNav,
  SidebarSection,
  SidebarItem,
  SidebarFooter,
  SidebarToggle,
} from '@/components/ui/sidebar';
import { KeyRound, LogOut, ChevronUp } from 'lucide-react';
import { toast } from '@/components/ui/custom-toast';
import { PosyanduStore, supabase } from '@/lib/supabase';
import { usePortalSession } from '@/components/PortalShell';
import {
  buildSuperAdminNav,
  ADMIN_MAIN_NAV,
  ADMIN_DATA_NAV,
  ACCOUNT_NAV,
  SIDEBAR_TOKENS,
  type NavItemConfig,
} from './sidebar/sidebar-nav-config';
import MobileSidebarDrawer from './sidebar/MobileSidebarDrawer';

interface SidebarProps {
  className?: string;
}

function isNavItemActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (pathname === href) return true;
  if (
    href === '/super-admin/posyandu' &&
    (pathname.startsWith('/super-admin/persetujuan') || pathname.startsWith('/super-admin/pengguna'))
  ) {
    return true;
  }
  if (href === '/super-admin/rekapitulasi' && pathname.startsWith('/super-admin/rekomendasi-mbg')) {
    return true;
  }
  return false;
}

export default function Sidebar({ className = '' }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, isClientReady, pendingHref, startNavigation } = usePortalSession();
  const effectivePath = pendingHref || pathname;
  const isSuperAdmin =
    session?.role === 'super_admin' || Boolean(pathname?.startsWith('/super-admin'));
  const isRolePendingOnAccountPage =
    pathname === '/pengaturan-akun' && !session && !isClientReady;

  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [pendingCount, setPendingCount] = useState<number>(() =>
    isClientReady ? PosyanduStore.getRegistrations().filter((r) => r.status === 'pending').length : 0
  );
  const [activeTenantCount, setActiveTenantCount] = useState<number>(() =>
    isClientReady ? PosyanduStore.getPosyanduList().length : 0
  );
  const desktopFooterRef = useRef<HTMLDivElement>(null);

  const tenantName =
    session?.posyanduNama || (isSuperAdmin ? 'Puskesmas Pembina' : 'PosyanduGo');
  const profileName =
    session?.nama || (isSuperAdmin ? 'Super Admin Puskesmas' : 'Admin Posyandu');
  const profileJabatan =
    session?.jabatan ||
    (isSuperAdmin ? 'SaaS Super Admin • Puskesmas Pembina' : `Admin Pengelola ${tenantName}`);

  // Eagerly prefetch semua rute menu aktif agar perpindahan antar halaman instan
  useEffect(() => {
    const routesToPrefetch = isSuperAdmin
      ? [
          '/super-admin/dashboard',
          '/super-admin/posyandu',
          '/super-admin/persetujuan',
          '/super-admin/pengguna',
          '/super-admin/rekapitulasi',
          '/super-admin/kelola-landing',
          '/pengaturan-akun',
        ]
      : [
          '/dashboard',
          '/rekomendasi-mbg',
          '/e-kms',
          '/balita',
          '/bumil',
          '/lansia',
          '/laporan',
          '/pengaturan-akun',
        ];
    routesToPrefetch.forEach((route) => {
      try {
        router.prefetch(route);
      } catch {
        // ignore prefetch errors
      }
    });
  }, [isSuperAdmin, router]);

  useEffect(() => {
    const savedCollapsed = localStorage.getItem('posyandu_sidebar_collapsed');
    if (savedCollapsed !== null) {
      queueMicrotask(() => setCollapsed(savedCollapsed === 'true'));
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (desktopFooterRef.current && !desktopFooterRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleToggle = () => setMobileOpen((prev) => !prev);
    const handleClose = () => setMobileOpen(false);
    window.addEventListener('posyandu_toggle_mobile_sidebar', handleToggle);
    window.addEventListener('posyandu_close_mobile_sidebar', handleClose);
    return () => {
      window.removeEventListener('posyandu_toggle_mobile_sidebar', handleToggle);
      window.removeEventListener('posyandu_close_mobile_sidebar', handleClose);
    };
  }, []);

  useEffect(() => {
    const updateStats = () => {
      try {
        const regs = PosyanduStore.getRegistrations();
        setPendingCount(regs.filter((r) => r.status === 'pending').length);
        setActiveTenantCount(PosyanduStore.getPosyanduList().length);
      } catch {
        // ignore storage errors
      }
    };

    queueMicrotask(updateStats);
    window.addEventListener('storage', updateStats);
    window.addEventListener('posyandu_registrations_updated', updateStats);
    window.addEventListener('posyandu_tenants_updated', updateStats);
    window.addEventListener('posyandu_list_updated', updateStats);

    return () => {
      window.removeEventListener('storage', updateStats);
      window.removeEventListener('posyandu_registrations_updated', updateStats);
      window.removeEventListener('posyandu_tenants_updated', updateStats);
      window.removeEventListener('posyandu_list_updated', updateStats);
    };
  }, []);

  const handleCollapsedChange = (nextCollapsed: boolean) => {
    setCollapsed(nextCollapsed);
    if (typeof window !== 'undefined') {
      localStorage.setItem('posyandu_sidebar_collapsed', String(nextCollapsed));
    }
  };

  const handleLogout = () => {
    toast.confirm({
      title: 'Konfirmasi Keluar',
      description: 'Apakah Anda yakin ingin keluar dari sistem PosyanduGo?',
      confirmText: 'Ya, Keluar',
      cancelText: 'Batal',
      type: 'danger',
      onConfirm: async () => {
        try {
          if (supabase) await supabase.auth.signOut();
          await fetch('/api/auth/session', { method: 'DELETE' });
        } catch {
          // continue clearing local state
        }
        localStorage.removeItem('posyandu_auth_user');
        localStorage.removeItem('posyandu_active_role');
        window.dispatchEvent(new CustomEvent('posyandu_auth_changed', { detail: null }));
        toast.success('Berhasil Logout', 'Sesi kerja Anda telah diakhiri secara aman.');
        setTimeout(() => {
          window.location.href = '/login';
        }, 350);
      },
    });
  };

  const superAdminNav = buildSuperAdminNav(pendingCount, activeTenantCount);

  const renderDesktopItems = (items: NavItemConfig[]) =>
    items.map((item) => {
      const isActive = isNavItemActive(effectivePath, item.href);
      return (
        <SidebarItem
          key={item.href}
          icon={item.icon}
          href={item.href}
          onClick={() => startNavigation(item.href)}
          badge={!collapsed ? item.badge : null}
          active={isActive}
          className={`transition-all text-xs font-semibold rounded-xl ${
            isActive
              ? '!bg-[#80000f] !text-white font-bold shadow-md shadow-[#80000f]/25 [&_[data-slot=sidebar-item-icon]]:!text-white'
              : '!text-slate-600 hover:!bg-[#fff5f6] hover:!text-[#80000f] [&_[data-slot=sidebar-item-icon]]:!text-[#80000f]'
          }`}
        >
          {item.name}
        </SidebarItem>
      );
    });

  return (
    <>
      <div
        className={`hidden lg:block sticky top-0 h-screen shrink-0 z-40 select-none ${className}`}
        style={SIDEBAR_TOKENS}
      >
        <BaseSidebar
          variant="collapsible"
          collapsed={collapsed}
          onCollapsedChange={handleCollapsedChange}
          width={260}
          collapsedWidth={68}
          className="border-r border-[#fce1e4] bg-white shadow-xs"
        >
          <SidebarHeader className="h-[72px] shrink-0 border-b border-[#fce1e4] px-3.5 bg-white flex items-center">
            {collapsed ? (
              <div className="w-full flex items-center justify-center">
                <SidebarToggle
                  className="w-9 h-9 rounded-xl bg-[#fff0f2] border border-[#fce1e4] text-[#80000f] hover:bg-[#80000f] hover:text-white transition-all shadow-2xs flex items-center justify-center cursor-pointer"
                  title="Perluas Sidebar"
                />
              </div>
            ) : (
              <div className="flex items-center justify-between w-full">
                <div
                  className="flex items-center gap-2.5 overflow-hidden select-none"
                  title={isSuperAdmin ? 'Puskesmas Pembina (Super Admin)' : tenantName}
                >
                  <div className="relative w-8 h-8 rounded-xl bg-[#fff0f2] border-[#fce1e4] border flex items-center justify-center p-1 shrink-0 shadow-2xs">
                    {isSuperAdmin ? (
                      <span className="text-sm">👑</span>
                    ) : (
                      <img
                        src="/images/logo-posyandugo-maroon.png"
                        alt="Logo Posyandu"
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>
                  <div className="flex flex-col text-left overflow-hidden">
                    <span className="font-serif font-black text-xs tracking-wider text-slate-900 uppercase truncate">
                      {isSuperAdmin ? (
                        <>
                          PUSKESMAS <span className="text-[#80000f]">PEMBINA</span>
                        </>
                      ) : (
                        <span>{tenantName.toUpperCase()}</span>
                      )}
                    </span>
                    <span className="text-[10px] text-slate-500 font-bold truncate">
                      {isSuperAdmin ? '👑 SaaS Super Admin' : 'Admin Posyandu Terpadu'}
                    </span>
                  </div>
                </div>
                <SidebarToggle
                  className="text-[#80000f] hover:bg-[#fff5f6] hover:text-[#80000f] border border-[#fce1e4] rounded-lg transition-colors p-1 cursor-pointer"
                  title="Perkecil Sidebar"
                />
              </div>
            )}
          </SidebarHeader>

          <SidebarNav className="p-2 space-y-4 overflow-y-auto">
            {isRolePendingOnAccountPage ? (
              <div className="px-3 py-4 space-y-2.5">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-8 rounded-xl bg-slate-100/80 animate-pulse" />
                ))}
              </div>
            ) : isSuperAdmin ? (
              <SidebarSection label="Portal Super Admin">{renderDesktopItems(superAdminNav)}</SidebarSection>
            ) : (
              <>
                <SidebarSection label="Menu Pelayanan">{renderDesktopItems(ADMIN_MAIN_NAV)}</SidebarSection>
                <SidebarSection label="Data Sasaran Posyandu">{renderDesktopItems(ADMIN_DATA_NAV)}</SidebarSection>
              </>
            )}
            <SidebarSection label="Pengaturan Akun">{renderDesktopItems(ACCOUNT_NAV)}</SidebarSection>
          </SidebarNav>

          <SidebarFooter ref={desktopFooterRef} className="border-t border-[#fce1e4] bg-white p-2 relative">
            {collapsed ? (
              <div className="flex flex-col items-center gap-2 w-full relative">
                <button
                  type="button"
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="h-9 w-9 rounded-xl bg-[#80000f] text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm cursor-pointer hover:scale-105 transition-transform"
                  title="Menu akun & logout"
                >
                  {isSuperAdmin ? '👑' : '🏥'}
                </button>
                {showProfileMenu && (
                  <div className="absolute left-[calc(100%+12px)] bottom-0 w-52 bg-white rounded-2xl border border-[#fce1e4] shadow-2xl p-2.5 z-50 space-y-1">
                    <div className="px-2.5 py-1.5 border-b border-[#fce1e4]/70 mb-1">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#80000f]">
                        {isSuperAdmin ? 'Super Admin Puskesmas' : 'Admin Posyandu'}
                      </p>
                      <p className="text-xs font-bold text-slate-900 truncate">{profileName}</p>
                      <p className="text-[10px] text-slate-500 truncate">{profileJabatan}</p>
                    </div>
                    <Link
                      href="/pengaturan-akun"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2 w-full px-2.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-[#fff5f6] hover:text-[#80000f]"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-[#80000f]" />
                      <span>Pengaturan Akun</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        handleLogout();
                      }}
                      className="flex items-center gap-2 w-full px-2.5 py-2 rounded-xl text-xs font-bold text-[#80000f] hover:bg-[#80000f] hover:text-white cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Keluar / Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative w-full">
                {showProfileMenu && (
                  <div className="absolute bottom-[calc(100%+8px)] left-0 right-0 bg-white rounded-2xl border border-[#fce1e4] shadow-2xl p-2 z-50 space-y-1">
                    <div className="px-3 py-2 border-b border-[#fce1e4]/70 mb-1">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#80000f]">
                        {isSuperAdmin ? '👑 Super Admin Puskesmas' : '🏥 Admin Posyandu'}
                      </p>
                      <p className="text-xs font-bold text-slate-900 truncate">{profileName}</p>
                      <p className="text-[10px] text-slate-500 truncate">{profileJabatan}</p>
                    </div>
                    <Link
                      href="/pengaturan-akun"
                      onClick={() => setShowProfileMenu(false)}
                      className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-[#fff5f6] hover:text-[#80000f]"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-[#80000f]" />
                      <span>Pengaturan Akun</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        handleLogout();
                      }}
                      className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-xs font-bold text-[#80000f] hover:bg-[#80000f] hover:text-white cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Keluar / Logout</span>
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-[#fff5f6] transition-colors cursor-pointer text-left group"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <div className="h-8 w-8 rounded-xl bg-[#80000f] text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
                      {isSuperAdmin ? '👑' : '🏥'}
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-slate-900 truncate group-hover:text-[#80000f]">
                        {profileName}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium truncate">{profileJabatan}</p>
                    </div>
                  </div>
                  <ChevronUp
                    className={`w-3.5 h-3.5 text-slate-400 group-hover:text-[#80000f] transition-transform ${
                      showProfileMenu ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            )}
          </SidebarFooter>
        </BaseSidebar>
      </div>

      <MobileSidebarDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        pathname={pathname}
        isSuperAdmin={isSuperAdmin}
        tenantName={tenantName}
        profileName={profileName}
        profileJabatan={profileJabatan}
        showProfileMenu={showProfileMenu}
        onToggleProfileMenu={() => setShowProfileMenu((v) => !v)}
        onLogout={handleLogout}
        superAdminNav={superAdminNav}
        adminMainNav={ADMIN_MAIN_NAV}
        adminDataNav={ADMIN_DATA_NAV}
        accountNav={ACCOUNT_NAV}
      />
    </>
  );
}
