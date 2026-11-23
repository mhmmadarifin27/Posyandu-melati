'use client';

import React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, ChevronUp, KeyRound, LogOut, X } from 'lucide-react';
import type { NavItemConfig } from './sidebar-nav-config';

interface MobileSidebarDrawerProps {
  open: boolean;
  onClose: () => void;
  pathname: string | null;
  isSuperAdmin: boolean;
  tenantName: string;
  profileName: string;
  profileJabatan: string;
  showProfileMenu: boolean;
  onToggleProfileMenu: () => void;
  onLogout: () => void;
  superAdminNav: NavItemConfig[];
  adminMainNav: NavItemConfig[];
  adminDataNav: NavItemConfig[];
  accountNav: NavItemConfig[];
}

export default function MobileSidebarDrawer({
  open,
  onClose,
  pathname,
  isSuperAdmin,
  tenantName,
  profileName,
  profileJabatan,
  showProfileMenu,
  onToggleProfileMenu,
  onLogout,
  superAdminNav,
  adminMainNav,
  adminDataNav,
  accountNav,
}: MobileSidebarDrawerProps) {
  const renderList = (items: NavItemConfig[], showChevron = false) => (
    <div className="space-y-1 mt-1">
      {items.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClose}
            className={`flex items-center justify-between p-2.5 rounded-xl text-xs font-semibold transition-all ${
              isActive
                ? 'bg-[#80000f] text-white font-bold shadow-md shadow-[#80000f]/25'
                : 'text-slate-700 hover:bg-[#fff5f6] hover:text-[#80000f]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className={isActive ? 'text-white' : 'text-[#80000f]'}>{item.icon}</span>
              <span>{item.name}</span>
            </div>
            {item.badge ?? (showChevron ? <ChevronRight className="w-3.5 h-3.5 opacity-50" /> : null)}
          </Link>
        );
      })}
    </div>
  );

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 280 }}
            className="relative w-[280px] max-w-[85vw] h-full bg-white shadow-2xl flex flex-col z-10 border-r border-[#fce1e4]"
          >
            <div className="p-4 border-b border-[#fce1e4] flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#fff0f2] border-[#fce1e4] border flex items-center justify-center p-1.5 shadow-xs">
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
                <div>
                  <h3 className="font-serif font-black text-xs text-slate-900 uppercase">
                    {isSuperAdmin ? (
                      <>
                        PUSKESMAS <span className="text-[#80000f]">PEMBINA</span>
                      </>
                    ) : (
                      tenantName.toUpperCase()
                    )}
                  </h3>
                  <p className="text-[10px] text-slate-500 font-semibold">
                    {isSuperAdmin ? '👑 SaaS Super Admin' : 'Admin Posyandu Terpadu'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-500 hover:text-[#80000f] hover:bg-[#fff0f2] transition-colors cursor-pointer"
                aria-label="Tutup menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {isSuperAdmin ? (
                <div>
                  <p className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#80000f]">
                    Portal Super Admin
                  </p>
                  {renderList(superAdminNav)}
                </div>
              ) : (
                <>
                  <div>
                    <p className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      Menu Pelayanan
                    </p>
                    {renderList(adminMainNav)}
                  </div>
                  <div>
                    <p className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      Data Sasaran Posyandu
                    </p>
                    {renderList(adminDataNav, true)}
                  </div>
                </>
              )}

              <div>
                <p className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Pengaturan Akun
                </p>
                {renderList(accountNav, true)}
              </div>
            </div>

            <div className="p-4 border-t border-[#fce1e4] bg-[#fffafb] space-y-3">
              <button
                type="button"
                onClick={onToggleProfileMenu}
                className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-white transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#80000f] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                    {isSuperAdmin ? '👑' : '🏥'}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">{profileName}</p>
                    <p className="text-[10px] text-slate-500 font-medium">{profileJabatan}</p>
                  </div>
                </div>
                <ChevronUp
                  className={`w-4 h-4 text-slate-400 transition-transform ${showProfileMenu ? 'rotate-180' : ''}`}
                />
              </button>

              {showProfileMenu && (
                <div className="space-y-1.5 pt-1 animate-in fade-in">
                  <Link
                    href="/pengaturan-akun"
                    onClick={onClose}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-[#fce1e4] shadow-2xs"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#80000f]" />
                    <span>Pengaturan Akun</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onLogout();
                    }}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-[#80000f] hover:text-white bg-white hover:bg-[#80000f] transition-all border border-[#fce1e4] hover:border-[#80000f] shadow-2xs cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar / Logout</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
