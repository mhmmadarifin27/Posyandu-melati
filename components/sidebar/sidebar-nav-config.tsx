'use client';

import React from 'react';
import {
  LayoutDashboard,
  PanelsTopLeft,
  Sparkles,
  LineChart,
  Baby,
  HeartPulse,
  Activity,
  FileSpreadsheet,
  KeyRound,
  Building2,
  BookOpen,
} from 'lucide-react';

export interface NavItemConfig {
  name: string;
  href: string;
  icon: React.ReactNode;
  badge?: React.ReactNode;
}

export function buildSuperAdminNav(pendingCount: number, activeTenantCount: number): NavItemConfig[] {
  return [
    {
      name: 'Dashboard Supervisi',
      href: '/super-admin/dashboard',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
      badge: null,
    },
    {
      name: 'Master Unit Posyandu',
      href: '/super-admin/posyandu',
      icon: <Building2 className="w-4 h-4 shrink-0" />,
      badge:
        pendingCount > 0 ? (
          <span className="px-1.5 py-0.5 rounded-full bg-[#80000f] text-white text-[9.5px] font-black uppercase shadow-xs animate-pulse">
            {pendingCount} ACC Baru
          </span>
        ) : (
          <span className="px-1.5 py-0.5 rounded-full bg-[#fff0f2] text-[#80000f] text-[9.5px] font-black uppercase border border-[#fce1e4]">
            {activeTenantCount} Unit
          </span>
        ),
    },
    {
      name: 'Audit Rekapitulasi Wilayah',
      href: '/super-admin/rekapitulasi',
      icon: <LineChart className="w-4 h-4 shrink-0" />,
      badge: (
        <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9.5px] font-black uppercase border border-emerald-200">
          Semua
        </span>
      ),
    },
    {
      name: 'Kelola Landing Page',
      href: '/super-admin/kelola-landing',
      icon: <PanelsTopLeft className="w-4 h-4 shrink-0" />,
      badge: null,
    },
  ];
}

export const ADMIN_MAIN_NAV: NavItemConfig[] = [
  {
    name: 'Dashboard Overview',
    href: '/dashboard',
    icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
    badge: null,
  },
  {
    name: 'Rekomendasi MBG (SAW)',
    href: '/rekomendasi-mbg',
    icon: <Sparkles className="w-4 h-4 shrink-0" />,
    badge: (
      <span className="px-1.5 py-0.5 rounded-full bg-[#fce1e4] text-[#80000f] text-[9.5px] font-black uppercase border border-[#f8c8c8]">
        SAW
      </span>
    ),
  },
  {
    name: 'E-KMS Digital WHO',
    href: '/e-kms',
    icon: <LineChart className="w-4 h-4 shrink-0" />,
    badge: null,
  },
];

export const ADMIN_DATA_NAV: NavItemConfig[] = [
  { name: 'Balita & Timbang Rutin', href: '/balita', icon: <Baby className="w-4 h-4 shrink-0" /> },
  { name: 'Ibu Hamil & Menyusui', href: '/bumil', icon: <HeartPulse className="w-4 h-4 shrink-0" /> },
  { name: 'Posyandu Lansia', href: '/lansia', icon: <Activity className="w-4 h-4 shrink-0" /> },
  { name: 'Laporan Posyandu', href: '/laporan', icon: <FileSpreadsheet className="w-4 h-4 shrink-0" /> },
  { name: 'Panduan Penggunaan', href: '/panduan', icon: <BookOpen className="w-4 h-4 shrink-0" /> },
];

export const ACCOUNT_NAV: NavItemConfig[] = [
  { name: 'Pengaturan Akun', href: '/pengaturan-akun', icon: <KeyRound className="w-4 h-4 shrink-0" /> },
];

export const SIDEBAR_TOKENS: React.CSSProperties = {
  '--background': '#ffffff',
  '--foreground': '#0f172a',
  '--muted-foreground': '#80000f',
  '--primitive-text-secondary': '#64748b',
  '--border': '#fce1e4',
  '--primitive-surface-selected': 'transparent',
  '--primitive-surface-hover': '#fff5f6',
  '--primitive-radius-item': '0.75rem',
} as React.CSSProperties;
