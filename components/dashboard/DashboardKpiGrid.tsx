'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Plus } from 'lucide-react';

interface DashboardKpiGridProps {
  isBidan: boolean;
  tenantName: string;
  balitaCount: number;
  ditimbangCount: number;
  percentDitimbang: number;
  giziBaikCount: number;
  percentGiziBaik: number;
  urgentBalitaCount: number;
  unvisitedCount: number;
  bumilCount: number;
  bumilKEKCount: number;
  onOpenWeighing: () => void;
}

const cardStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, #ffffff 0%, #fff5f6 50%, #fde8e9 100%)',
  backgroundColor: '#fff5f6',
};

export default function DashboardKpiGrid({
  isBidan,
  tenantName,
  balitaCount,
  ditimbangCount,
  percentDitimbang,
  giziBaikCount,
  percentGiziBaik,
  urgentBalitaCount,
  unvisitedCount,
  bumilCount,
  bumilKEKCount,
  onOpenWeighing,
}: DashboardKpiGridProps) {
  if (isBidan) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div
          className="p-6 rounded-3xl border-2 border-[#fce1e4] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
          style={cardStyle}
        >
          <div className="flex items-center justify-between text-slate-700">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#80000f] text-white flex items-center justify-center text-xs font-bold shadow-xs">
                👶
              </span>
              <span className="text-xs font-bold text-slate-800">Master Data Balita</span>
            </div>
            <Link
              href="/balita"
              className="w-8 h-8 rounded-full border border-[#fce1e4] bg-white flex items-center justify-center text-[#80000f] hover:bg-[#fff5f6] transition-colors shadow-2xs"
              title="Buka Data Balita"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div>
            <div className="text-4xl font-black tracking-tight text-[#80000f]">{balitaCount}</div>
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fce1e4] text-[11px] font-bold text-[#80000f] border border-[#f8c8c8]">
              <span>
                Cakupan D/S: {percentDitimbang}% ({ditimbangCount}/{balitaCount})
              </span>
            </div>
          </div>
        </div>

        <div
          className="p-6 rounded-3xl border-2 border-[#fce1e4] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
          style={cardStyle}
        >
          <div className="flex items-center justify-between text-slate-700">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#80000f] text-white flex items-center justify-center text-xs font-black shadow-xs">
                🚨
              </span>
              <span className="text-xs font-bold text-slate-800">Risiko Stunting (2T / BGM)</span>
            </div>
            <Link
              href="/rekomendasi-mbg"
              className="w-8 h-8 rounded-full border border-[#fce1e4] bg-white flex items-center justify-center text-[#80000f] hover:bg-[#fff5f6] transition-colors shadow-2xs"
              title="Buka Rekomendasi Menu MBG"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div>
            <div className="text-4xl font-black tracking-tight text-[#80000f]">{urgentBalitaCount}</div>
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fce1e4] text-[11px] font-bold text-[#80000f] border border-[#f8c8c8]">
              <span>{ditimbangCount > 0 ? 'Wajib Rekomendasi MBG SAW' : 'Menunggu Sesi (0)'}</span>
            </div>
          </div>
        </div>

        <div
          className="p-6 rounded-3xl border-2 border-[#fce1e4] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
          style={cardStyle}
        >
          <div className="flex items-center justify-between text-slate-700">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#80000f] text-white flex items-center justify-center text-xs font-bold shadow-xs">
                🤰
              </span>
              <span className="text-xs font-bold text-slate-800">Bumil Risiko KEK (LiLA &lt; 23.5)</span>
            </div>
            <Link
              href="/bumil"
              className="w-8 h-8 rounded-full border border-[#fce1e4] bg-white flex items-center justify-center text-[#80000f] hover:bg-[#fff5f6] transition-colors shadow-2xs"
              title="Buka KIA Ibu Hamil"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div>
            <div className="text-4xl font-black tracking-tight text-[#80000f]">{bumilKEKCount}</div>
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fce1e4] border border-[#f8c8c8] text-[11px] font-bold text-[#80000f]">
              <span>Dari {bumilCount} Bumil Terdaftar</span>
            </div>
          </div>
        </div>

        <div
          className="p-6 rounded-3xl border-2 border-[#fce1e4] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
          style={cardStyle}
        >
          <div className="flex items-center justify-between text-slate-700">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#80000f] text-white flex items-center justify-center text-xs font-bold shadow-xs">
                📄
              </span>
              <span className="text-xs font-bold text-slate-800">Laporan Resmi Puskesmas</span>
            </div>
            <Link
              href="/laporan"
              className="w-8 h-8 rounded-full border border-[#fce1e4] bg-white flex items-center justify-center text-[#80000f] hover:bg-[#fff5f6] transition-colors shadow-2xs"
              title="Buka Laporan Puskesmas"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div>
            <div className="text-4xl font-black tracking-tight text-[#80000f]">
              {ditimbangCount > 0 ? 'Siap' : 'Pending'}
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fce1e4] border border-[#f8c8c8] text-[11px] font-bold text-[#80000f]">
              <span>PDF Ber-kop &amp; Ekspor CSV</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div
        className="p-6 rounded-3xl border-2 border-[#fce1e4] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
        style={cardStyle}
      >
        <div className="flex items-center justify-between text-slate-700">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#80000f] text-white flex items-center justify-center text-xs font-bold shadow-xs">
              ⚖️
            </span>
            <span className="text-xs font-bold text-slate-800">Sudah Hadir &amp; Ditimbang</span>
          </div>
          <button
            type="button"
            onClick={onOpenWeighing}
            className="w-8 h-8 rounded-full border border-[#fce1e4] bg-white flex items-center justify-center text-[#80000f] hover:bg-[#fff5f6] transition-colors shadow-2xs cursor-pointer"
            title="Tambah Penimbangan"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div>
          <div className="text-4xl font-black tracking-tight text-[#80000f]">{ditimbangCount}</div>
          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fce1e4] text-[11px] font-bold text-[#80000f] border border-[#f8c8c8]">
            <span>
              {percentDitimbang}% dari {balitaCount} Balita {tenantName}
            </span>
          </div>
        </div>
      </div>

      <div
        className="p-6 rounded-3xl border-2 border-[#fce1e4] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
        style={cardStyle}
      >
        <div className="flex items-center justify-between text-slate-700">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#80000f] text-white flex items-center justify-center text-xs font-bold shadow-xs">
              ✓
            </span>
            <span className="text-xs font-bold text-slate-800">Berat Badan Naik (N)</span>
          </div>
          <Link
            href="/e-kms"
            className="w-8 h-8 rounded-full border border-[#fce1e4] bg-white flex items-center justify-center text-[#80000f] hover:bg-[#fff5f6] transition-colors shadow-2xs"
            title="Lihat Kurva KMS"
          >
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
        <div>
          <div className="text-4xl font-black tracking-tight text-[#80000f]">{giziBaikCount}</div>
          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fce1e4] text-[11px] font-bold text-[#80000f] border border-[#f8c8c8]">
            <span>{percentGiziBaik}% Balita Pertumbuhan Baik</span>
          </div>
        </div>
      </div>

      <div
        className="p-6 rounded-3xl border-2 border-[#fce1e4] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
        style={cardStyle}
      >
        <div className="flex items-center justify-between text-slate-700">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#80000f] text-white flex items-center justify-center text-xs font-bold shadow-xs">
              🏃
            </span>
            <span className="text-xs font-bold text-slate-800">Belum Hadir (Perlu Sweeping)</span>
          </div>
          <Link
            href="/balita"
            className="w-8 h-8 rounded-full border border-[#fce1e4] bg-white flex items-center justify-center text-[#80000f] hover:bg-[#fff5f6] transition-colors shadow-2xs"
            title="Lihat Daftar Balita"
          >
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
        <div>
          <div className="text-4xl font-black tracking-tight text-[#80000f]">{unvisitedCount}</div>
          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fce1e4] border border-[#f8c8c8] text-[11px] font-bold text-[#80000f]">
            <span>Kader Siap Hubungi &amp; Kunjungi</span>
          </div>
        </div>
      </div>

      <div
        className="p-6 rounded-3xl border-2 border-[#fce1e4] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
        style={cardStyle}
      >
        <div className="flex items-center justify-between text-slate-700">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#80000f] text-white flex items-center justify-center text-xs font-bold shadow-xs">
              🍱
            </span>
            <span className="text-xs font-bold text-slate-800">Distribusi Paket MBG / PMT</span>
          </div>
          <Link
            href="/e-kms"
            className="w-8 h-8 rounded-full border border-[#fce1e4] bg-white flex items-center justify-center text-[#80000f] hover:bg-[#fff5f6] transition-colors shadow-2xs"
            title="Lihat Konseling MBG"
          >
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
        <div>
          <div className="text-4xl font-black tracking-tight text-[#80000f]">{ditimbangCount}</div>
          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fce1e4] border border-[#f8c8c8] text-[11px] font-bold text-[#80000f]">
            <span>Paket Disalurkan ke Sasaran Hadir</span>
          </div>
        </div>
      </div>
    </div>
  );
}
