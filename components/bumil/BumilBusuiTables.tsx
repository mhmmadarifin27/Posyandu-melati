'use client';

import React from 'react';
import Link from 'next/link';
import { Search, MapPin, UtensilsCrossed, Edit, Trash2 } from 'lucide-react';
import type { IbuHamil, IbuMenyusui } from '@/types/posyandu';

interface BumilTableProps {
  viewMode: 'sesi_bulan_ini' | 'master_tersimpan';
  monthLabel: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filteredBumil: IbuHamil[];
  onEdit: (b: IbuHamil) => void;
  onDelete: (b: IbuHamil) => void;
}

export function BumilTable({
  viewMode,
  monthLabel,
  searchQuery,
  onSearchChange,
  filteredBumil,
  onEdit,
  onDelete,
}: BumilTableProps) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h3 className="font-bold text-slate-900 text-sm md:text-base">
            {viewMode === 'sesi_bulan_ini'
              ? `Hasil Pemantauan Ibu Hamil (${monthLabel})`
              : 'Data Master Lengkap Ibu Hamil (Tersimpan)'}
          </h3>
          <p className="text-[11px] text-slate-400">
            {viewMode === 'sesi_bulan_ini'
              ? 'Rekap LiLA, kadar Hb, dan intervensi gizi'
              : 'Daftar identitas resmi dengan NIK 16 digit, alamat, dan kontak keluarga'}
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            placeholder="Cari nama ibu atau NIK 16 digit..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-3 py-1.5 bg-slate-50 rounded-full border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f]"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <th className="p-3">Nama Bumil &amp; NIK</th>
              <th className="p-3">Suami &amp; Domisili</th>
              <th className="p-3">Usia Kehamilan</th>
              <th className="p-3 text-center">LiLA Saat Ini</th>
              <th className="p-3 text-center">Kadar Hb</th>
              <th className="p-3 text-center">Status Gizi</th>
              <th className="p-3 text-center">Aksi / Kontrol</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredBumil.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-slate-400">
                  Tidak ada data ibu hamil ditemukan.
                </td>
              </tr>
            ) : (
              filteredBumil.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-3">
                    <div className="font-bold text-slate-900 text-sm">{b.nama}</div>
                    <div className="text-[11px] text-slate-500 font-mono">NIK: {b.nik}</div>
                  </td>

                  <td className="p-3">
                    <div className="font-semibold text-slate-800">Suami: {b.namaSuami}</div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>
                        {b.alamat} &bull; {b.noHp}
                      </span>
                    </div>
                  </td>

                  <td className="p-3 text-slate-700">
                    <span className="font-semibold text-slate-900">{b.usiaKehamilanMinggu} Minggu</span>
                    <div className="text-[10px] text-slate-400">HPL: {b.hpl || '-'}</div>
                  </td>

                  <td className="p-3 text-center font-mono font-bold">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] ${
                        b.lilaSaatIni < 23.5
                          ? 'bg-red-100 text-red-800 font-black border border-red-200'
                          : 'bg-[#fff5f6] text-[#80000f] border border-[#fce1e4]'
                      }`}
                    >
                      {b.lilaSaatIni} cm
                    </span>
                  </td>

                  <td className="p-3 text-center font-mono font-bold">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] ${
                        b.hb < 11
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-[#fff5f6] text-[#80000f] border border-[#fce1e4]'
                      }`}
                    >
                      {b.hb} g/dL
                    </span>
                  </td>

                  <td className="p-3 text-center">
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                        b.statusKEK
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-[#fff5f6] text-[#80000f] border border-[#fce1e4]'
                      }`}
                    >
                      {b.statusKEK ? 'Risiko KEK' : 'Normal'}
                    </span>
                  </td>

                  <td className="p-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      {viewMode === 'sesi_bulan_ini' && (
                        <Link
                          href="/rekomendasi-mbg"
                          className="px-3 py-1.5 rounded-full bg-[#fff5f6] hover:bg-[#80000f] hover:text-white text-[#80000f] font-bold text-[11px] inline-flex items-center gap-1 transition-colors"
                        >
                          <UtensilsCrossed className="w-3.5 h-3.5" />
                          <span>Menu MBG</span>
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => onEdit(b)}
                        title="Edit Data Ibu Hamil"
                        className="p-1.5 rounded-xl text-slate-500 hover:text-[#80000f] hover:bg-[#fff5f6] border border-slate-200 transition-colors cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(b)}
                        title="Hapus Data Ibu Hamil"
                        className="p-1.5 rounded-xl text-slate-400 hover:text-red-700 hover:bg-red-50 border border-slate-200 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface BusuiTableProps {
  viewMode: 'sesi_bulan_ini' | 'master_tersimpan';
  monthLabel: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filteredBusui: IbuMenyusui[];
  onEdit: (b: IbuMenyusui) => void;
  onDelete: (b: IbuMenyusui) => void;
}

export function BusuiTable({
  viewMode,
  monthLabel,
  searchQuery,
  onSearchChange,
  filteredBusui,
  onEdit,
  onDelete,
}: BusuiTableProps) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h3 className="font-bold text-slate-900 text-sm md:text-base">
            {viewMode === 'sesi_bulan_ini'
              ? `Hasil Pemantauan Ibu Menyusui (${monthLabel})`
              : 'Data Master Lengkap Ibu Menyusui (Tersimpan)'}
          </h3>
          <p className="text-[11px] text-slate-400">
            {viewMode === 'sesi_bulan_ini'
              ? 'Pemantauan ASI Eksklusif 0-6 bulan, LiLA, dan kesehatan laktasi'
              : 'Daftar identitas resmi warga sasaran menyusui dengan NIK 16 digit'}
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            placeholder="Cari nama ibu, bayi, atau NIK..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-3 py-1.5 bg-slate-50 rounded-full border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f]"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <th className="p-3">Nama Ibu &amp; NIK</th>
              <th className="p-3">Bayi yang Disusui</th>
              <th className="p-3 text-center">ASI Eksklusif</th>
              <th className="p-3 text-center">LiLA Saat Ini</th>
              <th className="p-3 text-center">Status Gizi</th>
              <th className="p-3">Keluhan Laktasi</th>
              <th className="p-3 text-center">Aksi / Kontrol</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredBusui.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-slate-400">
                  Tidak ada data ibu menyusui ditemukan.
                </td>
              </tr>
            ) : (
              filteredBusui.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-3">
                    <div className="font-bold text-slate-900 text-sm">{b.nama}</div>
                    <div className="text-[11px] text-slate-500 font-mono">NIK: {b.nik}</div>
                    <div className="text-[10px] text-slate-400">
                      Suami: {b.namaSuami} &bull; {b.noHp}
                    </div>
                  </td>

                  <td className="p-3 text-slate-700">
                    <div className="font-semibold text-slate-900">{b.namaBayi}</div>
                    <div className="text-[10px] text-slate-400">Usia: {b.usiaBayiBulan} Bulan</div>
                  </td>

                  <td className="p-3 text-center">
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                        b.statusAsiEksklusif
                          ? 'bg-[#fff5f6] text-[#80000f] border border-[#fce1e4]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {b.statusAsiEksklusif ? 'Ya (ASI Eksklusif)' : 'MPASI Lanjutan'}
                    </span>
                  </td>

                  <td className="p-3 text-center font-mono font-bold">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] ${
                        b.lila < 23.5
                          ? 'bg-red-100 text-red-800 font-black border border-red-200'
                          : 'bg-[#fff5f6] text-[#80000f] border border-[#fce1e4]'
                      }`}
                    >
                      {b.lila} cm
                    </span>
                  </td>

                  <td className="p-3 text-center">
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                        b.statusKEK
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-[#fff5f6] text-[#80000f] border border-[#fce1e4]'
                      }`}
                    >
                      {b.statusKEK ? 'Risiko KEK' : 'Normal'}
                    </span>
                  </td>

                  <td className="p-3 text-slate-600 max-w-xs">
                    <div className="truncate font-medium">{b.keluhan}</div>
                    <div className="text-[10px] text-slate-400">
                      Vit A Nifas: {b.vitaminANifas ? 'Lengkap (2 Kapsul)' : 'Belum'}
                    </div>
                  </td>

                  <td className="p-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      {viewMode === 'sesi_bulan_ini' && (
                        <Link
                          href="/rekomendasi-mbg"
                          className="px-3 py-1.5 rounded-full bg-[#fff5f6] hover:bg-[#80000f] hover:text-white text-[#80000f] font-bold text-[11px] inline-flex items-center gap-1 transition-colors"
                        >
                          <UtensilsCrossed className="w-3.5 h-3.5" />
                          <span>Menu MBG</span>
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => onEdit(b)}
                        title="Edit Data Ibu Menyusui"
                        className="p-1.5 rounded-xl text-slate-500 hover:text-[#80000f] hover:bg-[#fff5f6] border border-slate-200 transition-colors cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(b)}
                        title="Hapus Data Ibu Menyusui"
                        className="p-1.5 rounded-xl text-slate-400 hover:text-red-700 hover:bg-red-50 border border-slate-200 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
