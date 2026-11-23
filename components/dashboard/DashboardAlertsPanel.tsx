'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { Balita, PemeriksaanBalita, IbuHamil } from '@/types/posyandu';

export interface MonthlyBalitaItem {
  balita: Balita;
  periksa: PemeriksaanBalita | null;
}

interface DashboardAlertsPanelProps {
  isBidan: boolean;
  tenantName: string;
  monthLabel: string;
  selectedYear: number;
  balitaCount: number;
  ditimbangCount: number;
  giziBaikCount: number;
  percentGiziBaik: number;
  urgentBalita: MonthlyBalitaItem[];
  unvisitedBalita: MonthlyBalitaItem[];
  bumilKEKList: IbuHamil[];
  onOpenWeighing: () => void;
}

export default function DashboardAlertsPanel({
  isBidan,
  tenantName,
  monthLabel,
  selectedYear,
  balitaCount,
  ditimbangCount,
  giziBaikCount,
  percentGiziBaik,
  urgentBalita,
  unvisitedBalita,
  bumilKEKList,
  onOpenWeighing,
}: DashboardAlertsPanelProps) {
  const bumilKEKCount = bumilKEKList.length;

  const priorityCases = [
    ...urgentBalita.map((item) => ({
      id: `balita-${item.balita.id}`,
      nama: item.balita.nama,
      kategori: `Balita (${item.periksa?.usiaBulan ?? 0} bln)`,
      status:
        item.periksa?.statusKMS === '2T'
          ? '2T (Weight Faltering - 2 Bulan BB Tidak Naik)'
          : item.periksa?.statusKMS === 'BGM'
          ? 'BGM (Bawah Garis Merah / Gizi Buruk)'
          : 'Perlu Perhatian Gizi',
      badge: item.periksa?.statusKMS === '2T' ? 'Intervensi MBG' : 'Rujukan Segera',
      badgeColor: 'bg-red-700 text-white shadow-xs',
      tindakan: 'Rekomendasikan porsi protein MBG & pantau z-score',
    })),
    ...bumilKEKList.map((item) => ({
      id: `bumil-${item.id}`,
      nama: item.nama,
      kategori: `Ibu Hamil (Usia ${item.usiaKehamilanMinggu} mgg)`,
      status: `LiLA ${item.lilaSaatIni} cm (Risiko KEK) • Hb: ${item.hb} g/dL`,
      badge: 'Bumil KEK',
      badgeColor: 'bg-amber-600 text-white shadow-xs',
      tindakan: 'Pemberian PMT padat kalori & tablet tambah darah',
    })),
  ].slice(0, 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {isBidan ? (
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border-2 border-[#fce1e4] shadow-sm space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-[#fce1e4]">
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2 flex-wrap">
                <span>Audit Kasus Gizi Prioritas &amp; Intervensi Medis</span>
                <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-bold border border-red-300">
                  {urgentBalita.length + bumilKEKCount} Kasus Perlu Tindakan
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Evaluasi rujukan balita 2T/BGM, ibu hamil KEK, dan skrining hipertensi lansia
              </p>
            </div>
            <Link
              href="/rekomendasi-mbg"
              className="text-xs font-bold text-[#80000f] hover:underline flex items-center gap-1 shrink-0 px-3 py-1 rounded-full bg-[#fff5f6] border border-[#fce1e4]"
            >
              <span>Formula SAW</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {ditimbangCount === 0 && bumilKEKCount === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-[#fff5f6]/50 border border-[#fce1e4] space-y-3 my-2">
              <div className="w-10 h-10 rounded-2xl bg-[#fce1e4] text-[#80000f] flex items-center justify-center mx-auto font-black text-sm shadow-xs">
                0
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">
                  Belum Ada Kasus Gizi Terdeteksi Bulan Ini ({monthLabel} {selectedYear})
                </h4>
                <p className="text-[11px] text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
                  Sesi penimbangan belum terlaksana. Sesuai standar Kemenkes RI, data indikator bulanan otomatis berada
                  di angka 0 sampai sesi posyandu dimulai oleh kader.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {priorityCases.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 bg-[#fff5f6]/50 hover:bg-[#fff5f6] rounded-2xl border border-[#fce1e4] flex items-center justify-between gap-3 transition-colors shadow-2xs"
                >
                  <div>
                    <div className="font-bold text-slate-900 text-xs sm:text-sm">{item.nama}</div>
                    <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                      <span>{item.kategori}</span> &bull;{' '}
                      <span className="text-[#80000f] font-semibold">{item.status}</span>
                    </div>
                    <div className="text-[10.5px] text-slate-400 mt-0.5 italic">
                      Tindakan Medis Bidan: {item.tindakan}
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border-2 border-[#fce1e4] shadow-sm space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-[#fce1e4]">
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2 flex-wrap">
                <span>Daftar Balita Belum Hadir (Sasaran Sweeping)</span>
                <span className="px-2 py-0.5 rounded-full bg-[#fce1e4] text-[#80000f] text-[10px] font-bold border border-[#f8c8c8]">
                  {unvisitedBalita.length} Anak Belum Datang
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Tugas kader untuk menghubungi atau melakukan kunjungan rumah agar cakupan 100%
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenWeighing}
              className="text-xs font-bold text-[#80000f] hover:underline flex items-center gap-1 shrink-0 px-3 py-1 rounded-full bg-[#fff5f6] border border-[#fce1e4] cursor-pointer"
            >
              <span>+ Timbang Sekarang</span>
            </button>
          </div>

          {unvisitedBalita.length === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-[#fff5f6]/50 border border-[#fce1e4] space-y-2 my-2">
              <div className="w-10 h-10 rounded-2xl bg-[#fce1e4] text-[#80000f] flex items-center justify-center mx-auto text-lg shadow-xs font-black">
                ✓
              </div>
              <h4 className="text-xs font-bold text-slate-900">
                {balitaCount > 0
                  ? 'Luar Biasa! Semua Balita Telah Hadir Ditimbang'
                  : 'Belum Ada Data Balita Terdaftar'}
              </h4>
              <p className="text-[11px] text-slate-600 max-w-md mx-auto">
                {balitaCount > 0
                  ? `Seluruh ${balitaCount} balita terdaftar telah tercatat pada sesi bulan ini.`
                  : 'Tambahkan data sasaran balita terlebih dahulu di menu Data Balita & E-KMS.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {unvisitedBalita.slice(0, 6).map((item) => (
                <div
                  key={item.balita.id}
                  className="p-3 bg-[#fffafb] hover:bg-[#fff5f6] rounded-2xl border border-[#fce1e4] flex items-center justify-between gap-2 transition-colors shadow-2xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#fce1e4] text-[#80000f] flex items-center justify-center text-sm font-bold shrink-0">
                      👶
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                        {item.balita.nama} ({item.balita.jenisKelamin === 'L' ? 'L' : 'P'})
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium truncate">
                        Ibu: {item.balita.namaIbu} &bull; Alamat: {item.balita.alamat} &bull; NIK: {item.balita.nik}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenWeighing}
                    className="px-3 py-1.5 rounded-xl bg-[#80000f] hover:bg-[#66000c] text-white text-[11px] font-bold shadow-2xs transition-colors shrink-0 cursor-pointer"
                  >
                    Catat Timbang
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="p-3 rounded-2xl bg-[#fff5f6] border border-[#fce1e4] text-[11px] text-[#80000f] flex items-start gap-2">
            <span className="text-base leading-none">ℹ️</span>
            <div>
              <strong>Pemberitahuan Wewenang:</strong> Ekspor file CSV mentah dan Cetak Laporan PDF resmi berkop
              disahkan secara legal oleh penanggung jawab posyandu &amp; bidan pembina wilayah.
            </div>
          </div>
        </div>
      )}

      {/* Donut Progress Gauge */}
      <div className="lg:col-span-5 bg-white rounded-3xl p-6 border-2 border-[#fce1e4] shadow-sm flex flex-col justify-between space-y-4">
        <div>
          <h3 className="font-bold text-slate-900 text-sm sm:text-base">
            Distribusi Status Gizi Balita ({monthLabel} {selectedYear})
          </h3>
          <p className="text-xs text-slate-400">
            {ditimbangCount > 0
              ? `${ditimbangCount} dari ${balitaCount} balita telah ditimbang`
              : 'Belum ada data penimbangan bulan ini'}
          </p>
        </div>

        <div className="py-2 flex flex-col items-center justify-center">
          <div className="relative w-40 h-40 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" stroke="#fce1e4" strokeWidth="12" fill="transparent" />
              {ditimbangCount > 0 && (
                <>
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#80000f"
                    strokeWidth="12"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 * (1 - percentGiziBaik / 100)}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#f8c8c8"
                    strokeWidth="12"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 * (1 - urgentBalita.length / (ditimbangCount || 1))}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </>
              )}
            </svg>
            <div className="absolute flex flex-col items-center text-center px-2">
              <span className="text-3xl font-black text-slate-900">
                {ditimbangCount > 0 ? `${percentGiziBaik}%` : '0%'}
              </span>
              <span className="text-[10px] text-[#80000f] font-bold uppercase tracking-wider">
                {ditimbangCount > 0 ? 'Gizi Baik (N)' : 'Belum Ditimbang'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-700 mt-2 font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#80000f]" />
              <span>Gizi Baik (N): {giziBaikCount}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f8c8c8]" />
              <span>2T / BGM: {urgentBalita.length}</span>
            </div>
          </div>
        </div>

        <div className="p-3 bg-[#fff5f6] border border-[#fce1e4] rounded-2xl text-xs text-[#80000f] text-center font-bold">
          {ditimbangCount > 0
            ? `Target Bebas Gagal Tumbuh ${tenantName} ${selectedYear}`
            : 'Menunggu Pelaksanaan Hari-H Posyandu Periode Ini'}
        </div>
      </div>
    </div>
  );
}
