'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, Sparkles } from 'lucide-react';

interface DaftarSuccessViewProps {
  namaPosyandu: string;
  emailAdmin: string;
  namaKetua: string;
  noWhatsapp: string;
}

export default function DaftarSuccessView({
  namaPosyandu,
  emailAdmin,
  namaKetua,
  noWhatsapp,
}: DaftarSuccessViewProps) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-12 text-center max-w-xl mx-auto">
      <div className="w-16 h-16 sm:w-20 sm:h-20 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm">
        <Clock className="w-9 h-9 sm:w-11 sm:h-11" />
      </div>

      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200 mb-3">
        <span>Menunggu Verifikasi &amp; Persetujuan (ACC)</span>
      </div>

      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
        Pendaftaran Berhasil Diajukan!
      </h2>

      <p className="text-slate-600 text-sm sm:text-base leading-relaxed mt-2.5 max-w-lg mx-auto">
        Terima kasih! Permohonan pendaftaran unit <strong className="text-slate-900">{namaPosyandu}</strong> telah
        tercatat ke sistem <strong>PosyanduGo</strong>. Akun Anda saat ini dalam antrean verifikasi oleh{' '}
        <strong>Super Admin Puskesmas Pembina</strong>.
      </p>

      <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200 text-left text-xs sm:text-sm text-slate-800 space-y-2">
        <p className="font-bold flex items-center gap-1.5 text-amber-900">
          <Sparkles className="w-4 h-4 text-amber-700" />
          <span>Rincian Pengajuan Akun:</span>
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li>
            Unit Posyandu: <strong className="text-slate-900">{namaPosyandu}</strong>
          </li>
          <li>
            Email Admin: <strong className="text-slate-900">{emailAdmin}</strong>
          </li>
          <li>
            Nama Ketua: <span className="text-slate-900 font-semibold">{namaKetua}</span>
          </li>
          <li>
            No. WhatsApp: <span className="font-mono text-slate-900">{noWhatsapp}</span>
          </li>
          <li>
            Status:{' '}
            <span className="inline-flex items-center gap-1 font-bold text-amber-800 px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-xs">
              Menunggu Persetujuan (Pending)
            </span>
          </li>
        </ul>
        <div className="pt-2 text-[11px] text-slate-500 leading-relaxed border-t border-amber-200/60">
          Anda akan menerima konfirmasi via WhatsApp atau email setelah Super Admin memverifikasi dan menyetujui (ACC)
          akun Anda. Setelah disetujui, Anda dapat langsung login menggunakan email &amp; kata sandi yang telah dibuat.
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          href="/login"
          className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#80000f] hover:bg-[#66000c] text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-[#80000f]/20 transition-all hover:scale-101"
        >
          Menuju Halaman Login &rarr;
        </Link>
        <Link
          href="/"
          className="w-full sm:w-auto px-6 py-3 rounded-full border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wider transition-all"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
