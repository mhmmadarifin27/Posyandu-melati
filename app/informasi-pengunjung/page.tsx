'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ExternalLink,
  UserPlus,
  CheckCircle2,
  LogIn,
  HelpCircle,
} from 'lucide-react';

const PDF_URL = '/docs/Buku_Pedoman_PosyanduGo_Tahap1_Daftar_Login.pdf';

const CHAPTERS = [
  {
    bab: 'BAB I',
    title: 'Pengenalan & Persiapan Akses',
    desc: 'Mengenal layanan PosyanduGo, data yang perlu disiapkan sebelum mendaftar, dan cara membuka halaman utama.',
  },
  {
    bab: 'BAB II',
    title: 'Pendaftaran Unit Posyandu Baru',
    desc: 'Panduan bergambar 3 langkah mengisi identitas wilayah, membuat akun admin, hingga status pengajuan Pending.',
  },
  {
    bab: 'BAB III',
    title: 'Masuk (Login) & Keluar Aman',
    desc: 'Cara login menggunakan email & kata sandi terdaftar, mengenal Dashboard awal, dan cara logout dengan aman.',
  },
  {
    bab: 'BAB IV',
    title: 'Pemecahan Masalah (FAQ)',
    desc: 'Solusi praktis apabila menemui kendala seperti akun belum di-ACC, salah sandi, atau email sudah terdaftar.',
  },
];

export default function InformasiPengunjungPage() {
  return (
    <div className="min-h-screen bg-[#faf6f6] text-slate-800 font-sans selection:bg-rose-200 selection:text-rose-900 pb-20">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors shadow-2xs group"
            >
              <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:-translate-x-0.5 transition-transform" />
              <span>Beranda</span>
            </Link>
            <Link href="/" className="flex items-center">
              <img
                src="/images/logo-posyandugo-maroon.png"
                alt="Logo PosyanduGo"
                className="h-6 sm:h-7 w-auto object-contain"
              />
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/daftar"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#80000f]/25 bg-rose-50/70 hover:bg-rose-100/70 text-[#80000f] font-bold text-xs transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Daftar Posyandu</span>
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#80000f] hover:bg-[#66000c] text-white font-bold text-xs shadow-sm transition-colors"
            >
              <span>Login</span>
              <ArrowRight className="w-3.5 h-3.5 text-rose-200" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 space-y-8">
        {/* Hero Banner */}
        <section className="rounded-3xl bg-gradient-to-br from-[#80000f] via-[#6b000d] to-[#4a0009] text-white p-6 sm:p-10 shadow-xl shadow-rose-950/15 relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold uppercase tracking-wider text-rose-100">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Informasi Pengunjung • Buku Pedoman Resmi</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-serif font-black tracking-tight leading-tight">
              Panduan Pendaftaran Unit Posyandu &amp; Login Sistem
            </h1>
            <p className="text-sm sm:text-base text-rose-100/90 leading-relaxed">
              Baru pertama kali menggunakan <strong>PosyanduGo</strong>? Baca buku pedoman resmi bergambar di bawah
              ini untuk mempelajari cara mendaftarkan unit Posyandu baru secara mandiri, proses verifikasi akun, hingga
              cara masuk ke dashboard layanan.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#80000f] hover:bg-rose-50 font-extrabold text-xs uppercase tracking-wider shadow-md transition-all"
              >
                <BookOpen className="w-4 h-4" />
                <span>Baca Buku Pedoman (Layar Penuh)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <Link
                href="/daftar"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-xs uppercase tracking-wider transition-all"
              >
                <span>Langsung Daftar Posyandu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Ringkasan Isi 4 BAB */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CHAPTERS.map((item) => (
            <div
              key={item.bab}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-2"
            >
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[#80000f] text-[10px] font-black uppercase tracking-wider">
                {item.bab}
              </span>
              <h2 className="text-sm font-bold text-slate-900 leading-snug">{item.title}</h2>
              <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </section>

        {/* Pembaca Buku Pedoman Langsung di Halaman */}
        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 sm:px-7 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#80000f] flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  Buku Pedoman PosyanduGo — Tahap 1 (Daftar &amp; Login)
                </h2>
                <p className="text-xs text-slate-500">
                  9 Halaman A4 • Dilengkapi tangkapan layar &amp; penanda langkah bernomor
                </p>
              </div>
            </div>
            <a
              href={PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#80000f] hover:bg-[#66000c] text-white font-bold text-xs transition-colors shrink-0"
            >
              <span>Buka Layar Penuh</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="w-full h-[640px] sm:h-[760px] bg-slate-100">
            <iframe
              src={`${PDF_URL}#view=FitH`}
              title="Buku Pedoman PosyanduGo Tahap 1 - Pendaftaran dan Login"
              className="w-full h-full border-0"
            />
          </div>
        </section>

        {/* Langkah Cepat Bawah */}
        <section className="bg-white rounded-3xl border border-rose-100 p-6 sm:p-8 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#80000f]">
              <CheckCircle2 className="w-4 h-4" />
              <span>Siap Bergabung ke PosyanduGo?</span>
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">
              Daftarkan unit Posyandu Anda dalam 2 menit atau langsung masuk ke portal
            </h3>
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Panduan lengkap penggunaan fitur di dalam dashboard tersedia otomatis di menu sidebar setelah Anda login.</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/daftar"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#80000f] hover:bg-[#66000c] text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>Daftar Sekarang</span>
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wider transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Masuk Portal</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
