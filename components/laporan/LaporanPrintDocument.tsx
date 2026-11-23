'use client';

import React from 'react';
import type { Balita, PemeriksaanBalita, PosyanduKopConfig } from '@/types/posyandu';

const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

interface MonthlyPemeriksaanItem {
  balita: Balita;
  periksa: PemeriksaanBalita | null;
}

interface LaporanPrintDocumentProps {
  kopConfig: PosyanduKopConfig;
  activeTenantName: string;
  selectedMonth: number;
  selectedYear: number;
  monthLabel: string;
  balitaCount: number;
  ditimbangCount: number;
  percentDitimbang: number;
  countN: number;
  countT: number;
  count2T: number;
  countBGM: number;
  countBumilKEK: number;
  monthlyPemeriksaan: MonthlyPemeriksaanItem[];
}

export default function LaporanPrintDocument({
  kopConfig,
  activeTenantName,
  selectedMonth,
  selectedYear,
  monthLabel,
  balitaCount,
  ditimbangCount,
  percentDitimbang,
  countN,
  countT,
  count2T,
  countBGM,
  countBumilKEK,
  monthlyPemeriksaan,
}: LaporanPrintDocumentProps) {
  const puskesmasCode = (kopConfig.puskesmas || 'PKM').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 8);

  return (
    <div className="bg-white rounded-xl p-8 sm:p-12 border border-slate-300 shadow-sm max-w-[210mm] mx-auto text-black font-serif print:shadow-none print:border-none print:p-0 print:m-0 print:max-w-none print:rounded-none">
      {/* KOP SURAT DINAS RESMI */}
      <div className="flex items-center justify-between gap-4 pb-2">
        <div className="w-20 shrink-0 flex items-center justify-center">
          <img
            src={kopConfig.logoPosyandu || '/images/logo-posyandugo-maroon.png'}
            alt={`Logo ${kopConfig.namaPosyandu}`}
            className="h-20 w-auto object-contain max-w-[80px]"
          />
        </div>

        <div className="flex-1 text-center space-y-0.5">
          <h3 className="font-serif font-black text-sm uppercase tracking-wider text-black leading-tight">
            {kopConfig.pemerintahDaerah}
          </h3>
          <h4 className="font-sans font-bold text-xs uppercase tracking-wide text-black leading-tight">
            {kopConfig.dinasKesehatan}
          </h4>
          <h4 className="font-sans font-extrabold text-xs uppercase tracking-wide text-black leading-tight">
            {kopConfig.puskesmas}
          </h4>
          <h2 className="font-serif font-black text-sm sm:text-base uppercase tracking-widest text-black leading-tight pt-0.5">
            {kopConfig.namaPosyandu}
          </h2>
          <p className="text-[10px] text-black leading-tight pt-1 font-sans">{kopConfig.alamat}</p>
          <p className="text-[9.5px] text-black font-sans leading-tight">{kopConfig.kontak}</p>
        </div>

        <div className="w-20 shrink-0" aria-hidden="true" />
      </div>

      <div className="w-full border-b-[2.5px] border-black mt-1" />
      <div className="w-full border-b border-black mt-[2px] mb-5" />

      {/* Judul Laporan & Nomor Surat */}
      <div className="text-center space-y-1 mb-5">
        <h2 className="font-serif font-bold text-sm sm:text-base uppercase tracking-wider text-black underline decoration-black underline-offset-4">
          Laporan Bulanan Hasil Penimbangan dan Pemantauan Status Gizi
        </h2>
        <p className="font-sans text-xs font-semibold text-black">
          Nomor: 440 / 108 / {puskesmasCode} / {ROMAN_MONTHS[selectedMonth - 1]} / {selectedYear}
        </p>
      </div>

      {/* Identitas Wilayah & Periode */}
      <div className="mb-5 text-xs text-black font-sans leading-relaxed">
        <table className="w-full border-none">
          <tbody>
            <tr>
              <td className="w-36 font-semibold py-0.5">Unit Posyandu</td>
              <td className="w-4 py-0.5">:</td>
              <td className="py-0.5 font-bold">{activeTenantName}</td>
              <td className="w-36 font-semibold py-0.5 pl-4">Bulan / Tahun</td>
              <td className="w-4 py-0.5">:</td>
              <td className="py-0.5 font-bold">
                {monthLabel} {selectedYear}
              </td>
            </tr>
            <tr>
              <td className="font-semibold py-0.5">Puskesmas Pembina</td>
              <td className="py-0.5">:</td>
              <td className="py-0.5">{kopConfig.puskesmas}</td>
              <td className="font-semibold py-0.5 pl-4">Bidan Pembina</td>
              <td className="py-0.5">:</td>
              <td className="py-0.5">{kopConfig.namaBidan}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Bagian I: Tabel Rekapitulasi SKDN */}
      <div className="space-y-2 mb-6">
        <h4 className="font-bold text-black text-xs uppercase tracking-wider">
          I. Rekapitulasi Hasil Penimbangan (SKDN) &amp; Prioritas Gizi
        </h4>
        <table className="w-full text-xs border-collapse border border-black text-black font-sans">
          <thead>
            <tr className="bg-slate-100 font-bold border-b border-black text-center">
              <th className="border border-black p-2 w-10">No</th>
              <th className="border border-black p-2 text-left">Indikator Pelayanan Posyandu</th>
              <th className="border border-black p-2 w-28 text-center">Jumlah Sasaran</th>
              <th className="border border-black p-2 text-left">Capaian &amp; Standar Operasional Kemenkes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-black p-2 text-center font-bold">1</td>
              <td className="border border-black p-2 font-semibold">Total Sasaran Balita Terdaftar (S)</td>
              <td className="border border-black p-2 text-center font-bold">{balitaCount} Anak</td>
              <td className="border border-black p-2">
                100% data kependudukan wilayah {activeTenantName} tercatat lengkap.
              </td>
            </tr>
            <tr>
              <td className="border border-black p-2 text-center font-bold">2</td>
              <td className="border border-black p-2 font-semibold">Memiliki Buku KIA / KMS (K)</td>
              <td className="border border-black p-2 text-center font-bold">{balitaCount} Anak</td>
              <td className="border border-black p-2">Cakupan kepemilikan buku KMS mencapai 100%.</td>
            </tr>
            <tr className="bg-slate-50 font-bold">
              <td className="border border-black p-2 text-center">3</td>
              <td className="border border-black p-2">Balita Hadir &amp; Ditimbang Bulan Ini (D)</td>
              <td className="border border-black p-2 text-center text-sm font-black">{ditimbangCount} Anak</td>
              <td className="border border-black p-2">
                Tingkat Partisipasi (D/S): <strong>{percentDitimbang}%</strong>{' '}
                {percentDitimbang >= 85 ? (
                  <span className="text-emerald-800 font-bold">(Target Tercapai &ge; 85%)</span>
                ) : (
                  <span className="text-amber-800 font-bold">(Perlu Peningkatan Kunjungan Rumah)</span>
                )}
              </td>
            </tr>
            <tr>
              <td className="border border-black p-2 text-center font-bold">4</td>
              <td className="border border-black p-2">Berat Badan Naik Adekuat Sesuai KBM (N)</td>
              <td className="border border-black p-2 text-center font-bold">{countN} Anak</td>
              <td className="border border-black p-2">
                Kenaikan BB di atas Kenaikan Berat Minimal (KBM Kemenkes).
              </td>
            </tr>
            <tr>
              <td className="border border-black p-2 text-center font-bold">5</td>
              <td className="border border-black p-2 text-amber-900 font-bold">Berat Badan Tidak Naik 1 Kali (T)</td>
              <td className="border border-black p-2 text-center font-bold text-amber-900">{countT} Anak</td>
              <td className="border border-black p-2 text-amber-900">
                Diberikan konseling gizi dan pendampingan pola asuh makan.
              </td>
            </tr>
            <tr className="bg-rose-50 font-bold text-rose-900">
              <td className="border border-black p-2 text-center">6</td>
              <td className="border border-black p-2">Weight Faltering / Tidak Naik 2x Berturut (2T)</td>
              <td className="border border-black p-2 text-center text-sm font-black">{count2T} Anak</td>
              <td className="border border-black p-2">
                Prioritas Utama SPK SAW Makanan Bergizi Gratis (MBG) &amp; Rujukan Puskesmas.
              </td>
            </tr>
            <tr className="bg-red-50 font-bold text-red-900">
              <td className="border border-black p-2 text-center">7</td>
              <td className="border border-black p-2">Bawah Garis Merah (BGM / Gizi Buruk)</td>
              <td className="border border-black p-2 text-center text-sm font-black">{countBGM} Anak</td>
              <td className="border border-black p-2">
                Kasus gawat darurat stunting. Protokol tatalaksana gizi buruk aktif.
              </td>
            </tr>
            <tr>
              <td className="border border-black p-2 text-center font-bold">8</td>
              <td className="border border-black p-2">Ibu Hamil Risiko KEK (LiLA &lt; 23.5 cm)</td>
              <td className="border border-black p-2 text-center font-bold">{countBumilKEK} Ibu</td>
              <td className="border border-black p-2">
                Menerima formula PMT Pemulihan Bumil &amp; Tablet Tambah Darah (TTD).
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Bagian II: Pemantauan Balita Prioritas */}
      <div className="space-y-2 mb-6">
        <h4 className="font-bold text-black text-xs uppercase tracking-wider">
          II. Pemantauan Balita Prioritas Intervensi Gizi Periode {monthLabel} {selectedYear}
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px] border-collapse border border-black text-black font-sans">
            <thead>
              <tr className="bg-slate-100 font-bold border-b border-black text-center">
                <th className="border border-black p-1.5 w-8">No</th>
                <th className="border border-black p-1.5 text-left">Nama Balita</th>
                <th className="border border-black p-1.5 w-12">JK</th>
                <th className="border border-black p-1.5 w-14">Usia</th>
                <th className="border border-black p-1.5 w-16">BB (kg)</th>
                <th className="border border-black p-1.5 w-16">TB (cm)</th>
                <th className="border border-black p-1.5 w-14">KMS</th>
                <th className="border border-black p-1.5 w-24">Z-Score WHO</th>
                <th className="border border-black p-1.5 text-left">Tindakan / Intervensi Gizi</th>
              </tr>
            </thead>
            <tbody>
              {monthlyPemeriksaan.length === 0 ? (
                <tr>
                  <td colSpan={9} className="border border-black p-4 text-center text-slate-500 italic">
                    Belum ada data balita terdaftar pada unit {activeTenantName}.
                  </td>
                </tr>
              ) : (
                monthlyPemeriksaan.slice(0, 10).map((item, idx) => {
                  const p = item.periksa;
                  const isUrgent = p?.statusKMS === '2T' || p?.statusKMS === 'BGM';
                  return (
                    <tr key={item.balita.id} className={isUrgent ? 'bg-rose-50/70 font-semibold' : ''}>
                      <td className="border border-black p-1.5 text-center">{idx + 1}</td>
                      <td className="border border-black p-1.5">
                        <strong>{item.balita.nama}</strong>
                        <span className="block text-[9.5px] text-slate-500 font-mono">
                          NIK: {item.balita.nik.slice(0, 6)}...{item.balita.nik.slice(-4)}
                        </span>
                      </td>
                      <td className="border border-black p-1.5 text-center font-bold">{item.balita.jenisKelamin}</td>
                      <td className="border border-black p-1.5 text-center">{p ? `${p.usiaBulan} bln` : '-'}</td>
                      <td className="border border-black p-1.5 text-center font-bold">{p ? p.beratBadan : '-'}</td>
                      <td className="border border-black p-1.5 text-center">{p ? p.tinggiBadan : '-'}</td>
                      <td className="border border-black p-1.5 text-center">
                        {p ? (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-black ${
                              p.statusKMS === '2T' || p.statusKMS === 'BGM'
                                ? 'bg-rose-200 text-rose-900 border border-rose-400'
                                : p.statusKMS === 'T'
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-emerald-100 text-emerald-900'
                            }`}
                          >
                            {p.statusKMS}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="border border-black p-1.5 text-center">
                        {p ? (
                          <div>
                            <span className="block text-[10px]">{p.statusBBU}</span>
                            <span className="text-[9.5px] font-mono text-slate-500">
                              ({p.zScoreBBU > 0 ? `+${p.zScoreBBU}` : p.zScoreBBU} SD)
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="border border-black p-1.5">
                        {p ? (
                          p.statusKMS === '2T' || p.statusKMS === 'BGM'
                            ? 'Intervensi MBG Protein Hewani & Rujukan'
                            : p.statusKMS === 'T'
                            ? 'Konseling Diet PMT Tambahan'
                            : 'Pemantauan Asupan Gizi Normal'
                        ) : (
                          <span className="text-slate-400 italic">Belum ditimbang bulan ini</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bagian III: Pengesahan */}
      <div className="pt-6 text-xs text-black font-sans">
        <div className="grid grid-cols-2 text-center">
          <div className="flex flex-col justify-between h-36">
            <div>
              <p>Mengetahui / Memverifikasi,</p>
              <p className="font-bold uppercase pt-0.5">Bidan Pembina {kopConfig.puskesmas}</p>
            </div>
            <div>
              <p className="font-bold underline underline-offset-4">{kopConfig.namaBidan}</p>
              <p className="text-[10px] font-mono mt-0.5">NIP. {kopConfig.nipBidan || '-'}</p>
            </div>
          </div>

          <div className="flex flex-col justify-between h-36">
            <div>
              <p>
                Ditetapkan pada: 15 {monthLabel} {selectedYear}
              </p>
              <p className="font-bold uppercase pt-0.5">Pengelola &amp; Admin {kopConfig.namaPosyandu}</p>
            </div>
            <div>
              <p className="font-bold underline underline-offset-4">{kopConfig.namaKetua}</p>
              <p className="text-[10px] font-mono mt-0.5">Ketua Penanggung Jawab Posyandu</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
