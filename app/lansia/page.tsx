'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Activity,
  Plus,
  HeartPulse,
  Calendar,
  Users,
  CalendarCheck,
  Droplet,
} from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import AddLansiaModal from '@/components/AddLansiaModal';
import LansiaTable from '@/components/lansia/LansiaTable';
import { AddLansiaRegisterModal, EditLansiaModal } from '@/components/lansia/LansiaModals';
import { PosyanduStore } from '@/lib/supabase';
import type { Lansia, PemeriksaanLansia, UserRole } from '@/types/posyandu';
import { toast } from '@/components/ui/custom-toast';
import { getCurrentPeriod, sanitizeText } from '@/lib/utils';

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function buildMonthOptions() {
  const { year, month } = getCurrentPeriod();
  const offsets = [-2, -1, 0, 1];
  return offsets.map((offset) => {
    const d = new Date(year, month - 1 + offset, 1);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const value = `${y}-${String(m).padStart(2, '0')}`;
    const label = `${MONTH_NAMES[m - 1]} ${y}`;
    return { value, label };
  });
}

export default function LansiaPage() {
  const monthOptions = useMemo(() => buildMonthOptions(), []);
  const [currentRole, setCurrentRole] = useState<UserRole>('admin_posyandu');
  const [posyanduName, setPosyanduName] = useState<string>('Posyandu');
  const [viewMode, setViewMode] = useState<'sesi_bulan_ini' | 'master_tersimpan'>('sesi_bulan_ini');
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentPeriod().monthKey);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lansiaList, setLansiaList] = useState<Lansia[]>([]);
  const [pemeriksaanList, setPemeriksaanList] = useState<PemeriksaanLansia[]>([]);

  const [isCheckupOpen, setIsCheckupOpen] = useState(false);
  const [activeLansiaId, setActiveLansiaId] = useState('');
  const [isAddLansiaOpen, setIsAddLansiaOpen] = useState(false);
  const [editingLansia, setEditingLansia] = useState<Lansia | null>(null);

  const loadData = useCallback(() => {
    setPosyanduName(PosyanduStore.getActivePosyanduName());
    setCurrentRole(PosyanduStore.getActiveRole());
    setLansiaList(PosyanduStore.getLansia());
    setPemeriksaanList(PosyanduStore.getPemeriksaanLansia());
  }, []);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) loadData();
    });
    PosyanduStore.syncFromSupabase().then(() => {
      if (active) loadData();
    });
    return () => {
      active = false;
    };
  }, [loadData]);

  const handleSaveLansia = (newL: Lansia) => {
    PosyanduStore.addLansia(newL);
    toast.success(
      'Lansia Berhasil Didaftarkan',
      `Data atas nama ${newL.nama} (NIK: ${newL.nik}, ${newL.usiaTahun} tahun) berhasil disimpan ke ${posyanduName}.`
    );
    setIsAddLansiaOpen(false);
    loadData();
  };

  const handleUpdateLansia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLansia) return;
    if (!editingLansia.nik || editingLansia.nik.length !== 16) {
      toast.warning('NIK Tidak Valid', 'NIK Lansia harus 16 digit.');
      return;
    }

    PosyanduStore.updateLansia({
      ...editingLansia,
      nama: sanitizeText(editingLansia.nama),
      namaKeluarga: sanitizeText(editingLansia.namaKeluarga),
      alamat: sanitizeText(editingLansia.alamat),
      noHp: sanitizeText(editingLansia.noHp),
    });
    toast.success('Data Lansia Diperbarui', `Perubahan data untuk ${editingLansia.nama} berhasil disimpan.`);
    setEditingLansia(null);
    loadData();
  };

  const handleDeleteLansia = (lansia: Lansia) => {
    toast.confirm(
      'Hapus Data Lansia?',
      `Apakah Anda yakin ingin menghapus data sasaran lansia ${lansia.nama} (NIK: ${lansia.nik})? Seluruh riwayat rekam medis skrining juga akan dihapus.`,
      () => {
        PosyanduStore.deleteLansia(lansia.id);
        toast.success('Data Berhasil Dihapus', `Data sasaran lansia ${lansia.nama} telah dihapus.`);
        loadData();
      }
    );
  };

  const filteredLansia = lansiaList.filter((l) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      l.nama.toLowerCase().includes(q) ||
      l.nik.includes(q) ||
      l.namaKeluarga.toLowerCase().includes(q)
    );
  });

  const pemeriksaanBulanTerpilih = pemeriksaanList.filter((p) =>
    p.tanggalPeriksa.startsWith(selectedMonth)
  );
  const lansiaDiskriningIds = new Set(pemeriksaanBulanTerpilih.map((p) => p.lansiaId));
  const sudahDiskriningCount = filteredLansia.filter((l) => lansiaDiskriningIds.has(l.id)).length;
  const belumDiskriningCount = filteredLansia.length - sudahDiskriningCount;

  const hipertensiBulanIni = pemeriksaanBulanTerpilih.filter(
    (p) => p.statusTensi === 'Hipertensi'
  ).length;
  const diabetesBulanIni = pemeriksaanBulanTerpilih.filter(
    (p) => p.statusGulaDarah === 'Tinggi (Diabetes)'
  ).length;

  const activeMonthLabel =
    monthOptions.find((m) => m.value === selectedMonth)?.label || selectedMonth;

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header currentRole={currentRole} onRoleChange={setCurrentRole} />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1 overflow-y-auto">
          {/* Header Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#fff5f6] border border-[#fce1e4] text-[#80000f] flex items-center justify-center font-bold">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  Posyandu Lansia ({posyanduName})
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Skrining Penyakit Tidak Menular (Hipertensi, Diabetes, Kolesterol, Asam Urat) &amp; Status IMT Lansia
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsAddLansiaOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-[#fff5f6] text-slate-700 hover:text-[#80000f] font-bold text-xs border border-slate-300 hover:border-[#fce1e4] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#80000f]" />
                <span>+ Daftar Lansia Baru</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveLansiaId(lansiaList[0]?.id || '');
                  setIsCheckupOpen(true);
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#80000f] hover:bg-[#66000c] text-white font-bold text-xs shadow-md shadow-[#80000f]/20 transition-transform hover:scale-102 cursor-pointer"
              >
                <HeartPulse className="w-3.5 h-3.5" />
                <span>+ Input Skrining Kesehatan</span>
              </button>
            </div>
          </div>

          {/* Dual Mode Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-1.5 p-1 bg-slate-200/70 rounded-full w-fit">
              <button
                type="button"
                onClick={() => setViewMode('sesi_bulan_ini')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'sesi_bulan_ini'
                    ? 'bg-[#80000f] text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                <span>Skrining Sesi Bulan Ini ({sudahDiskriningCount}/{filteredLansia.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('master_tersimpan')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'master_tersimpan'
                    ? 'bg-[#80000f] text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Master Lansia Tersimpan ({lansiaList.length})</span>
              </button>
            </div>

            {viewMode === 'sesi_bulan_ini' && (
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-slate-700">Bulan Skrining:</span>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white font-bold text-[#80000f] text-xs focus:ring-2 focus:ring-[#80000f]/20 focus:outline-none cursor-pointer"
                >
                  {monthOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Context Banner */}
          {viewMode === 'sesi_bulan_ini' ? (
            <div className="bg-[#fff5f6] border border-[#fce1e4] p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#80000f] text-white flex items-center justify-center font-bold shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-[#80000f] text-sm">
                    Status Pelayanan Lansia: Periode {activeMonthLabel}
                  </div>
                  <p className="text-slate-600 mt-0.5">
                    Menampilkan daftar lansia yang sudah diskrining tensi/gula darah vs belum hadir pada bulan ini. Riwayat bulan sebelumnya tetap tersimpan.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                  ✓ {sudahDiskriningCount} Selesai
                </span>
                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[11px]">
                  {belumDiskriningCount} Belum
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-slate-100 border border-slate-200 p-4 rounded-2xl flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-slate-800 text-white flex items-center justify-center font-bold shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-sm">
                    Buku Master Register Lansia {posyanduName} (Data Tersimpan Permanen)
                  </div>
                  <p className="text-slate-600 mt-0.5">
                    Data pokok kependudukan lansia (NIK 16 digit, jenis kelamin, usia, keluarga pendamping, alamat).
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-1">
              <div className="text-xs font-semibold text-slate-400">Total Lansia Terbina</div>
              <div className="text-2xl font-black text-slate-900">{filteredLansia.length} Orang</div>
              <p className="text-[11px] text-slate-400">
                {viewMode === 'sesi_bulan_ini'
                  ? `${sudahDiskriningCount} hadir pada sesi ${activeMonthLabel}`
                  : `Tercatat di ${posyanduName}`}
              </p>
            </div>

            <div className="p-5 rounded-3xl border border-[#fce1e4] bg-[#fff5f6] shadow-xs space-y-1">
              <div className="text-xs font-bold text-[#80000f] flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-[#80000f]" />
                <span>Hipertensi ({activeMonthLabel})</span>
              </div>
              <div className="text-2xl font-black text-[#80000f]">{hipertensiBulanIni} Orang</div>
              <p className="text-[11px] text-[#80000f]/80">Tensi &ge; 140/90 mmHg</p>
            </div>

            <div className="p-5 rounded-3xl border border-amber-200 bg-amber-50/40 shadow-xs space-y-1">
              <div className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
                <Droplet className="w-4 h-4 text-amber-600" />
                <span>Gula Darah Tinggi ({activeMonthLabel})</span>
              </div>
              <div className="text-2xl font-black text-amber-800">{diabetesBulanIni} Orang</div>
              <p className="text-[11px] text-amber-700/80">Kadar GDS &ge; 200 mg/dL</p>
            </div>
          </div>

          <LansiaTable
            viewMode={viewMode}
            selectedMonth={selectedMonth}
            monthLabel={activeMonthLabel}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            filteredLansia={filteredLansia}
            pemeriksaanList={pemeriksaanList}
            onOpenCheckup={(id) => {
              setActiveLansiaId(id);
              setIsCheckupOpen(true);
            }}
            onEdit={setEditingLansia}
            onDelete={handleDeleteLansia}
          />
        </main>
      </div>

      <AddLansiaRegisterModal
        key={isAddLansiaOpen ? 'open' : 'closed'}
        isOpen={isAddLansiaOpen}
        posyanduName={posyanduName}
        lansiaList={lansiaList}
        onClose={() => setIsAddLansiaOpen(false)}
        onSave={handleSaveLansia}
        onOpenCheckupExisting={(id) => {
          setIsAddLansiaOpen(false);
          setActiveLansiaId(id);
          setIsCheckupOpen(true);
        }}
      />

      <EditLansiaModal
        lansia={editingLansia}
        onChange={setEditingLansia}
        onClose={() => setEditingLansia(null)}
        onSubmit={handleUpdateLansia}
      />

      <AddLansiaModal
        isOpen={isCheckupOpen}
        onClose={() => setIsCheckupOpen(false)}
        lansiaList={lansiaList}
        selectedLansiaId={activeLansiaId}
        onSuccess={loadData}
      />
    </div>
  );
}
