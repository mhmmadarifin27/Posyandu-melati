'use client';

import React from 'react';
import Link from 'next/link';
import {
  BookOpen,
  ExternalLink,
  LayoutDashboard,
  Baby,
  HeartPulse,
  Sparkles,
  FileSpreadsheet,
  KeyRound,
  ArrowUpRight,
} from 'lucide-react';
import { usePortalSession } from '@/components/PortalShell';

const PDF_DASHBOARD_URL = '/docs/Buku_Pedoman_PosyanduGo_Tahap2_Fitur_Dashboard.pdf';
const PDF_DAFTAR_URL = '/docs/Buku_Pedoman_PosyanduGo_Tahap1_Daftar_Login.pdf';

const GUIDE_MODULES = [
  {
    bab: 'BAB I',
    title: 'Dashboard & Sesi Bulanan',
    desc: 'Membaca 4 KPI bulanan, mengganti periode bulan, daftar sweeping, & pencarian Ctrl+K.',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    bab: 'BAB II',
    title: 'Balita, Timbang & e-KMS WHO',
    desc: 'Registrasi NIK balita, modal input antropometri & Z-Score realtime, serta grafik WHO 2006.',
    href: '/balita',
    icon: Baby,
  },
  {
    bab: 'BAB III',
    title: 'Bumil, Busui & Lansia PTM',
    desc: 'Deteksi otomatis Ibu Hamil KEK/Anemia, pantau ASI Eksklusif, & skrining PTM Lansia.',
    href: '/bumil',
    icon: HeartPulse,
  },
  {
    bab: 'BAB IV',
    title: 'SPK Menu MBG (Metode SAW)',
    desc: 'Memahami bobot C1–C5, tabel prioritas Vi, transparansi matriks SAW, & alokasi MBG.',
    href: '/rekomendasi-mbg',
    icon: Sparkles,
  },
  {
    bab: 'BAB V',
    title: 'Laporan Resmi & Ekspor Excel',
    desc: 'Kustomisasi KOP surat, cetak lembar dinas A4 / PDF, dan ekspor data ke Excel.',
    href: '/laporan',
    icon: FileSpreadsheet,
  },
  {
    bab: 'BAB VI',
    title: 'Pengaturan Profil & Sandi',
    desc: 'Memperbarui data penanggung jawab unit dan mengganti kata sandi login secara berkala.',
    href: '/pengaturan-akun',
    icon: KeyRound,
  },
];

export default function PanduanPenggunaanPage() {
  const { session } = usePortalSession();
  const unitName = session?.posyanduNama || 'Unit Posyandu';

  return (
    <div className="space-y-6 pb-10">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#80000f] via-[#6b000d] to-[#4a0009] text-white p-6 sm:p-8 shadow-lg shadow-rose-950/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold uppercase tracking-wider text-rose-100">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Panduan Operasional • {unitName}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-tight">
            Buku Pedoman Penggunaan Fitur Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed">
            Panduan lengkap langkah demi langkah (6 BAB • 12 Halaman A4) dilengkapi tangkapan layar beranotasi untuk
            mengoperasikan seluruh fitur pelayanan di <strong>{unitName}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={PDF_DASHBOARD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[#80000f] hover:bg-rose-50 font-extrabold text-xs uppercase tracking-wider shadow-md transition-all"
          >
            <BookOpen className="w-4 h-4" />
            <span>Baca Buku Pedoman</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Peta Pintas 6 BAB */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {GUIDE_MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.bab}
              href={mod.href}
              className="group bg-white rounded-2xl border border-slate-200/90 hover:border-[#80000f]/40 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[#80000f] text-[10px] font-black uppercase tracking-wider">
                    <Icon className="w-3 h-3" />
                    <span>{mod.bab}</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#80000f] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
                <h2 className="text-sm font-bold text-slate-900 group-hover:text-[#80000f] transition-colors">
                  {mod.title}
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed">{mod.desc}</p>
              </div>
              <span className="text-[11px] font-bold text-[#80000f]">Buka Halaman Fitur &rarr;</span>
            </Link>
          );
        })}
      </section>

      {/* Embedded PDF Viewer */}
      <section className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-[#80000f] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Buku Pedoman PosyanduGo — Tahap 2 (Fitur Dashboard)
              </h2>
              <p className="text-xs text-slate-500">
                Baca langsung di layar atau klik tombol kanan untuk membuka layar penuh
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={PDF_DAFTAR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors"
            >
              <span>Panduan Daftar &amp; Login</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>
            <a
              href={PDF_DASHBOARD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#80000f] hover:bg-[#66000c] text-white font-bold text-xs transition-colors"
            >
              <span>Buka Layar Penuh</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="w-full h-[680px] sm:h-[780px] bg-slate-100">
          <iframe
            src={`${PDF_DASHBOARD_URL}#view=FitH`}
            title="Buku Pedoman PosyanduGo Tahap 2 - Panduan Fitur Dashboard"
            className="w-full h-full border-0"
          />
        </div>
      </section>
    </div>
  );
}
