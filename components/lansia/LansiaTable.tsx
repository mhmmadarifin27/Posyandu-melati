'use client';

import React from 'react';
import { Search, CheckCircle2, Edit, Trash2 } from 'lucide-react';
import type { Lansia, PemeriksaanLansia } from '@/types/posyandu';

interface LansiaTableProps {
  viewMode: 'sesi_bulan_ini' | 'master_tersimpan';
  selectedMonth: string;
  monthLabel: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filteredLansia: Lansia[];
  pemeriksaanList: PemeriksaanLansia[];
  onOpenCheckup: (lansiaId: string) => void;
  onEdit: (lansia: Lansia) => void;
  onDelete: (lansia: Lansia) => void;
}

export default function LansiaTable({
  viewMode,
  selectedMonth,
  monthLabel,
  searchQuery,
  onSearchChange,
  filteredLansia,
  pemeriksaanList,
  onOpenCheckup,
  onEdit,
  onDelete,
}: LansiaTableProps) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h3 className="font-bold text-slate-900 text-sm md:text-base">
            {viewMode === 'sesi_bulan_ini'
              ? `Hasil Skrining Kesehatan Lansia (${monthLabel})`
              : 'Buku Register Master Lansia (Data Tersimpan)'}
          </h3>
          <p className="text-[11px] text-slate-400">
            {viewMode === 'sesi_bulan_ini'
              ? 'Hasil pengukuran tensi darah, gula darah sewaktu, dan status gizi sesi bulan ini'
              : 'Daftar identitas resmi warga sasaran lansia dengan NIK 16 digit'}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Cari nama lansia atau NIK 16 digit..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 rounded-full border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f]"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <th className="p-3">Nama Lansia &amp; NIK</th>
              <th className="p-3">Usia &amp; JK</th>
              <th className="p-3">Keluarga Pendamping</th>
              {viewMode === 'sesi_bulan_ini' ? (
                <>
                  <th className="p-3 text-center">Tensi Bulan Ini</th>
                  <th className="p-3 text-center">Gula Darah (GDS)</th>
                  <th className="p-3 text-center">Status Gizi (IMT)</th>
                  <th className="p-3">Keluhan / Edukasi</th>
                  <th className="p-3 text-center">Status &amp; Aksi</th>
                </>
              ) : (
                <>
                  <th className="p-3">Alamat Domisili</th>
                  <th className="p-3">No HP / Kontak</th>
                  <th className="p-3">Terdaftar Sejak</th>
                  <th className="p-3 text-center">Aksi / Kontrol</th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredLansia.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-8 text-slate-400">
                  Tidak ada data lansia ditemukan.
                </td>
              </tr>
            ) : (
              filteredLansia.map((l) => {
                const monthlyRecord = pemeriksaanList.find(
                  (p) => p.lansiaId === l.id && p.tanggalPeriksa.startsWith(selectedMonth)
                );
                const isScreenedThisMonth = Boolean(monthlyRecord);

                return (
                  <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3">
                      <div className="font-bold text-slate-900 text-sm">{l.nama}</div>
                      <div className="text-[11px] text-slate-500 font-mono">NIK: {l.nik}</div>
                    </td>

                    <td className="p-3 font-semibold text-slate-800">
                      {l.usiaTahun} Thn &bull; {l.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                    </td>

                    <td className="p-3 text-slate-600">
                      <div className="font-medium text-slate-800">{l.namaKeluarga}</div>
                      <div className="text-[10px] text-slate-400">{l.alamat}</div>
                    </td>

                    {viewMode === 'sesi_bulan_ini' ? (
                      <>
                        <td className="p-3 text-center">
                          {monthlyRecord ? (
                            <span
                              className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
                                monthlyRecord.statusTensi === 'Hipertensi'
                                  ? 'bg-red-100 text-red-800 font-black border border-red-200'
                                  : 'bg-[#fff5f6] text-[#80000f] border border-[#fce1e4]'
                              }`}
                            >
                              {monthlyRecord.tensiSistolik}/{monthlyRecord.tensiDiastolik} mmHg
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">Belum periksa</span>
                          )}
                        </td>

                        <td className="p-3 text-center font-mono">
                          {monthlyRecord ? (
                            <span
                              className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
                                monthlyRecord.statusGulaDarah === 'Tinggi (Diabetes)'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {monthlyRecord.gulaDarah} mg/dL
                            </span>
                          ) : (
                            '-'
                          )}
                        </td>

                        <td className="p-3 text-center">
                          {monthlyRecord ? (
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[11px]">
                              IMT {monthlyRecord.imt} ({monthlyRecord.statusGizi})
                            </span>
                          ) : (
                            '-'
                          )}
                        </td>

                        <td className="p-3 max-w-xs">
                          <div className="text-slate-800 font-medium truncate">{monthlyRecord?.keluhan || '-'}</div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {monthlyRecord?.tindakanEdukasi || '-'}
                          </div>
                        </td>

                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {isScreenedThisMonth && (
                              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>Sudah</span>
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => onOpenCheckup(l.id)}
                              className={`px-3 py-1.5 rounded-full font-bold text-[11px] transition-all cursor-pointer ${
                                isScreenedThisMonth
                                  ? 'bg-slate-100 hover:bg-[#80000f] hover:text-white text-slate-700'
                                  : 'bg-[#80000f] hover:bg-[#66000c] text-white shadow-xs'
                              }`}
                            >
                              {isScreenedThisMonth ? 'Periksa Lagi' : '+ Periksa'}
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="p-3 text-slate-700">{l.alamat}</td>
                        <td className="p-3 text-slate-600 font-mono">{l.noHp}</td>
                        <td className="p-3 text-slate-500">{l.createdAt || '-'}</td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onEdit(l)}
                              title="Edit Data Lansia"
                              className="p-1.5 rounded-xl text-slate-500 hover:text-[#80000f] hover:bg-[#fff5f6] border border-slate-200 transition-colors cursor-pointer"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(l)}
                              title="Hapus Data Lansia"
                              className="p-1.5 rounded-xl text-slate-400 hover:text-red-700 hover:bg-red-50 border border-slate-200 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </>
                    )}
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
