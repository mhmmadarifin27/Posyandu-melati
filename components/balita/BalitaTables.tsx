'use client';

import React from 'react';
import Link from 'next/link';
import { Scale, LineChart, Check, Clock, Edit3, Trash2, Search } from 'lucide-react';
import { type Balita, type PemeriksaanBalita, KMS_STATUS_INFO } from '@/types/posyandu';

export interface BalitaMonthExamRow {
  balita: Balita;
  periksaBulanIni: PemeriksaanBalita | null;
}

interface BalitaMonthlySessionTableProps {
  rows: BalitaMonthExamRow[];
  onWeigh: (balitaId: string) => void;
}

export function BalitaMonthlySessionTable({ rows, onWeigh }: BalitaMonthlySessionTableProps) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <th className="p-3">Balita &amp; NIK Resmi</th>
              <th className="p-3">Ibu Kandung</th>
              <th className="p-3 text-center">Kehadiran Bulan Ini</th>
              <th className="p-3 text-right">BB Bulan Ini</th>
              <th className="p-3 text-right">TB Bulan Ini</th>
              <th className="p-3 text-center">Z-Score BB/U</th>
              <th className="p-3 text-center">Status KMS</th>
              <th className="p-3 text-center">Aksi Sesi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-10 text-center text-slate-400">
                  Belum ada data balita sesuai filter pencarian ini.
                </td>
              </tr>
            ) : (
              rows.map(({ balita: b, periksaBulanIni: p }) => {
                const kmsInfo = p ? KMS_STATUS_INFO[p.statusKMS] : null;
                return (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{b.nama}</span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            b.jenisKelamin === 'L'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-[#fff5f6] text-[#80000f] border border-[#fce1e4]'
                          }`}
                        >
                          {b.jenisKelamin === 'L' ? 'L' : 'P'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5 flex items-center gap-1.5">
                        <span>NIK: {b.nik}</span>
                        <span>&bull;</span>
                        <span>Lahir: {b.tanggalLahir}</span>
                      </div>
                    </td>

                    <td className="p-3 text-slate-700 font-medium">Ny. {b.namaIbu}</td>

                    <td className="p-3 text-center">
                      {p ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-[10.5px] bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs">
                          <Check className="w-3 h-3 text-emerald-700" />
                          <span>Sudah Ditimbang</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-[10.5px] bg-amber-50 text-amber-800 border border-amber-200">
                          <Clock className="w-3 h-3 text-amber-600" />
                          <span>Belum Ditimbang</span>
                        </span>
                      )}
                    </td>

                    <td className="p-3 text-right font-bold text-slate-900">
                      {p ? `${p.beratBadan} kg` : <span className="text-slate-400 font-normal">-</span>}
                    </td>

                    <td className="p-3 text-right font-medium text-slate-700">
                      {p ? `${p.tinggiBadan} cm` : <span className="text-slate-400 font-normal">-</span>}
                    </td>

                    <td className="p-3 text-center">
                      {p ? (
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
                            p.zScoreBBU < -3
                              ? 'bg-red-100 text-red-800 font-bold border border-red-200'
                              : p.zScoreBBU < -2
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-[#fff5f6] text-[#80000f] border border-[#fce1e4]'
                          }`}
                        >
                          {p.zScoreBBU} SD
                        </span>
                      ) : (
                        <span className="text-slate-400 font-normal">-</span>
                      )}
                    </td>

                    <td className="p-3 text-center">
                      {p && kmsInfo ? (
                        <span
                          className={`px-2.5 py-1 rounded-full font-bold text-[11px] border ${kmsInfo.warnaBadge}`}
                          title={kmsInfo.arti}
                        >
                          {p.statusKMS} - {kmsInfo.nama}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-normal">-</span>
                      )}
                    </td>

                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => onWeigh(b.id)}
                          className={`px-3 py-1 rounded-full font-bold text-[11px] transition-all cursor-pointer flex items-center gap-1 ${
                            p
                              ? 'bg-slate-100 hover:bg-[#fff5f6] text-slate-700 hover:text-[#80000f] border border-slate-300'
                              : 'bg-[#80000f] hover:bg-[#66000c] text-white shadow-xs hover:scale-102'
                          }`}
                        >
                          <Scale className="w-3 h-3" />
                          <span>{p ? 'Update BB' : 'Timbang Sekarang'}</span>
                        </button>

                        <Link
                          href={`/e-kms?id=${b.id}`}
                          className="px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] flex items-center gap-1 transition-colors"
                        >
                          <LineChart className="w-3 h-3" />
                          <span>E-KMS</span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface BalitaMasterTableProps {
  posyanduName: string;
  balitaList: Balita[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onEdit: (b: Balita) => void;
  onDelete: (b: Balita) => void;
}

export function BalitaMasterTable({
  posyanduName,
  balitaList,
  searchQuery,
  onSearchChange,
  onEdit,
  onDelete,
}: BalitaMasterTableProps) {
  const filtered = balitaList.filter((b) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return b.nama.toLowerCase().includes(q) || b.nik.includes(q) || b.namaIbu.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div>
          <h3 className="font-bold text-slate-900 text-sm">
            Master Data Balita Terdaftar ({balitaList.length} Anak)
          </h3>
          <p className="text-slate-500 text-[11px] mt-0.5">
            Data induk kependudukan balita {posyanduName}. Anda dapat mengedit identitas atau menghapus data jika anak pindah domisili.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            placeholder="Cari NIK, nama balita, atau orang tua..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-3 py-1.5 bg-slate-50 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 font-medium"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <th className="p-3 w-10 text-center">No</th>
                <th className="p-3">NIK Resmi (16 Digit)</th>
                <th className="p-3">Nama Lengkap Balita</th>
                <th className="p-3 text-center">JK</th>
                <th className="p-3">Tanggal Lahir</th>
                <th className="p-3">Orang Tua (Ibu / Ayah)</th>
                <th className="p-3">Alamat Domisili</th>
                <th className="p-3 text-center">Aksi Manajemen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-10 text-center text-slate-400">
                    Tidak ada data balita ditemukan.
                  </td>
                </tr>
              ) : (
                filtered.map((b, idx) => (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 text-center text-slate-500 font-medium">{idx + 1}</td>
                    <td className="p-3 font-mono font-bold text-slate-900">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200">{b.nik}</span>
                    </td>
                    <td className="p-3 font-bold text-slate-900 text-sm">{b.nama}</td>
                    <td className="p-3 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          b.jenisKelamin === 'L'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-[#fff5f6] text-[#80000f] border border-[#fce1e4]'
                        }`}
                      >
                        {b.jenisKelamin === 'L' ? 'Laki-laki (L)' : 'Perempuan (P)'}
                      </span>
                    </td>
                    <td className="p-3 text-slate-700">{b.tanggalLahir}</td>
                    <td className="p-3 text-slate-700">
                      <div>
                        Ibu: <strong>{b.namaIbu}</strong>
                      </div>
                      <div className="text-[10.5px] text-slate-400">Ayah: {b.namaAyah}</div>
                    </td>
                    <td className="p-3 text-slate-700">{b.alamat}</td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEdit(b)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-blue-700 hover:bg-blue-50 border border-slate-200 transition-colors cursor-pointer"
                          title="Edit Data Balita"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(b)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-red-700 hover:bg-red-50 border border-slate-200 transition-colors cursor-pointer"
                          title="Hapus Data Balita"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <Link
                          href={`/e-kms?id=${b.id}`}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#80000f] hover:text-white text-slate-700 font-bold text-[11px] transition-all"
                          title="Buka Grafik E-KMS"
                        >
                          E-KMS
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
