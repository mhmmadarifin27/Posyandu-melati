'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  HeartPulse,
  Plus,
  ShieldAlert,
  Baby,
  CheckCircle2,
  Calendar,
  CalendarCheck,
  Users,
} from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { AddBumilModal, EditBumilModal } from '@/components/bumil/BumilModals';
import { AddBusuiModal, EditBusuiModal } from '@/components/bumil/BusuiModals';
import { BumilTable, BusuiTable } from '@/components/bumil/BumilBusuiTables';
import { PosyanduStore } from '@/lib/supabase';
import type { IbuHamil, IbuMenyusui, UserRole } from '@/types/posyandu';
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
  return [-2, -1, 0, 1].map((offset) => {
    const d = new Date(year, month - 1 + offset, 1);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    return {
      value: `${y}-${String(m).padStart(2, '0')}`,
      label: `${MONTH_NAMES[m - 1]} ${y}`,
    };
  });
}

export default function IbuPage() {
  const monthOptions = useMemo(() => buildMonthOptions(), []);
  const [currentRole, setCurrentRole] = useState<UserRole>('admin_posyandu');
  const [posyanduName, setPosyanduName] = useState<string>('Posyandu');
  const [activeTab, setActiveTab] = useState<'bumil' | 'busui'>('bumil');
  const [viewMode, setViewMode] = useState<'sesi_bulan_ini' | 'master_tersimpan'>('sesi_bulan_ini');
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentPeriod().monthKey);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [bumilList, setBumilList] = useState<IbuHamil[]>([]);
  const [busuiList, setBusuiList] = useState<IbuMenyusui[]>([]);

  const [isAddBumilOpen, setIsAddBumilOpen] = useState<boolean>(false);
  const [isAddBusuiOpen, setIsAddBusuiOpen] = useState<boolean>(false);
  const [editingBumil, setEditingBumil] = useState<IbuHamil | null>(null);
  const [editingBusui, setEditingBusui] = useState<IbuMenyusui | null>(null);

  const loadData = useCallback(() => {
    setPosyanduName(PosyanduStore.getActivePosyanduName());
    setCurrentRole(PosyanduStore.getActiveRole());
    setBumilList(PosyanduStore.getBumil());
    setBusuiList(PosyanduStore.getBusui());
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

  const handleSaveBumil = (newB: IbuHamil) => {
    PosyanduStore.addBumil(newB);
    toast.success(
      'Data Ibu Hamil Ditambahkan',
      `Ibu ${newB.nama} (NIK: ${newB.nik}) berhasil didaftarkan di ${posyanduName}.`
    );
    setIsAddBumilOpen(false);
    loadData();
  };

  const handleUpdateBumil = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBumil) return;
    if (!editingBumil.nik || editingBumil.nik.length !== 16) {
      toast.warning('NIK Tidak Valid', 'NIK Ibu Hamil harus 16 digit angka.');
      return;
    }
    PosyanduStore.updateBumil({
      ...editingBumil,
      nama: sanitizeText(editingBumil.nama),
      namaSuami: sanitizeText(editingBumil.namaSuami),
      alamat: sanitizeText(editingBumil.alamat),
    });
    toast.success('Data Ibu Hamil Diperbarui', `Perubahan data untuk Ibu ${editingBumil.nama} berhasil disimpan.`);
    setEditingBumil(null);
    loadData();
  };

  const handleDeleteBumil = (bumil: IbuHamil) => {
    toast.confirm(
      'Hapus Data Ibu Hamil?',
      `Apakah Anda yakin ingin menghapus data sasaran Ibu ${bumil.nama} (NIK: ${bumil.nik})? Data yang dihapus tidak dapat dipulihkan.`,
      () => {
        PosyanduStore.deleteBumil(bumil.id);
        toast.success('Data Berhasil Dihapus', `Data sasaran Ibu ${bumil.nama} telah dihapus.`);
        loadData();
      }
    );
  };

  const handleSaveBusui = (newB: IbuMenyusui) => {
    PosyanduStore.addBusui(newB);
    toast.success(
      'Data Ibu Menyusui Ditambahkan',
      `Ibu ${newB.nama} (Bayi: ${newB.namaBayi}, ${newB.usiaBayiBulan} Bulan) berhasil didaftarkan di ${posyanduName}.`
    );
    setIsAddBusuiOpen(false);
    loadData();
  };

  const handleUpdateBusui = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBusui) return;
    if (!editingBusui.nik || editingBusui.nik.length !== 16) {
      toast.warning('NIK Tidak Valid', 'NIK Ibu Menyusui harus 16 digit angka.');
      return;
    }
    PosyanduStore.updateBusui({
      ...editingBusui,
      nama: sanitizeText(editingBusui.nama),
      namaSuami: sanitizeText(editingBusui.namaSuami),
      namaBayi: sanitizeText(editingBusui.namaBayi),
      keluhan: sanitizeText(editingBusui.keluhan),
    });
    toast.success('Data Ibu Menyusui Diperbarui', `Perubahan data untuk Ibu ${editingBusui.nama} berhasil disimpan.`);
    setEditingBusui(null);
    loadData();
  };

  const handleDeleteBusui = (busui: IbuMenyusui) => {
    toast.confirm(
      'Hapus Data Ibu Menyusui?',
      `Apakah Anda yakin ingin menghapus data sasaran Ibu ${busui.nama} (NIK: ${busui.nik})? Data yang dihapus tidak dapat dipulihkan.`,
      () => {
        PosyanduStore.deleteBusui(busui.id);
        toast.success('Data Berhasil Dihapus', `Data sasaran Ibu ${busui.nama} telah dihapus.`);
        loadData();
      }
    );
  };

  const filteredBumil = bumilList.filter((b) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return b.nama.toLowerCase().includes(q) || b.nik.includes(q) || b.namaSuami.toLowerCase().includes(q);
  });

  const filteredBusui = busuiList.filter((b) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return b.nama.toLowerCase().includes(q) || b.nik.includes(q) || b.namaBayi.toLowerCase().includes(q);
  });

  const bumilKekCount = filteredBumil.filter((b) => b.statusKEK || b.lilaSaatIni < 23.5).length;
  const busuiKekCount = filteredBusui.filter((b) => b.statusKEK || b.lila < 23.5).length;
  const activeMonthLabel = monthOptions.find((m) => m.value === selectedMonth)?.label || selectedMonth;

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
                <HeartPulse className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  Kesehatan Ibu Hamil &amp; Menyusui (KIA)
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  {posyanduName} &bull; Pemantauan status gizi (LiLA &lt; 23.5 cm), pencegahan anemia, dan kelancaran ASI Eksklusif
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {activeTab === 'bumil' ? (
                <button
                  type="button"
                  onClick={() => setIsAddBumilOpen(true)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#80000f] hover:bg-[#66000c] text-white font-bold text-xs shadow-md shadow-[#80000f]/20 transition-transform hover:scale-102 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Registrasi Ibu Hamil Baru</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAddBusuiOpen(true)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#80000f] hover:bg-[#66000c] text-white font-bold text-xs shadow-md shadow-[#80000f]/20 transition-transform hover:scale-102 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Registrasi Ibu Menyusui Baru</span>
                </button>
              )}
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setActiveTab('bumil')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'bumil'
                    ? 'bg-[#80000f] text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <HeartPulse className="w-4 h-4" />
                <span>Ibu Hamil ({bumilList.length})</span>
                {bumilKekCount > 0 && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-red-600 text-white font-black">
                    {bumilKekCount} KEK
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('busui')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'busui'
                    ? 'bg-[#80000f] text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <Baby className="w-4 h-4" />
                <span>Ibu Menyusui ({busuiList.length})</span>
                {busuiKekCount > 0 && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-red-600 text-white font-black">
                    {busuiKekCount} KEK
                  </span>
                )}
              </button>
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-slate-200/70 rounded-full w-fit">
              <button
                type="button"
                onClick={() => setViewMode('sesi_bulan_ini')}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'sesi_bulan_ini'
                    ? 'bg-[#80000f] text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                <span>Pelayanan Sesi Bulan Ini</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('master_tersimpan')}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'master_tersimpan'
                    ? 'bg-[#80000f] text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Semua Data Tersimpan</span>
              </button>
            </div>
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
                    Sesi Pemeriksaan &amp; Pemantauan Gizi: {activeMonthLabel}
                  </div>
                  <p className="text-slate-600 mt-0.5">
                    Menampilkan hasil pemeriksaan LiLA, kadar hemoglobin (Hb), dan konsumsi TTD. Data tersimpan tetap aman saat berganti bulan.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-semibold text-slate-700">Pilih Bulan:</span>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white font-bold text-[#80000f] text-xs focus:ring-2 focus:ring-[#80000f]/20 focus:outline-none cursor-pointer"
                >
                  {monthOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="bg-slate-100 border border-slate-200 p-4 rounded-2xl flex items-center gap-3 text-xs">
              <div className="w-8 h-8 rounded-xl bg-slate-800 text-white flex items-center justify-center font-bold shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-slate-900 text-sm">
                  Master Data Tersimpan ({activeTab === 'bumil' ? 'Ibu Hamil' : 'Ibu Menyusui'} &mdash; {posyanduName})
                </div>
                <p className="text-slate-600 mt-0.5">
                  Daftar seluruh warga sasaran yang tercatat secara permanen dengan NIK 16 digit.
                </p>
              </div>
            </div>
          )}

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-1">
              <div className="text-slate-400 font-semibold">
                Total {activeTab === 'bumil' ? 'Ibu Hamil' : 'Ibu Menyusui'} Terdaftar
              </div>
              <div className="text-2xl font-black text-slate-900">
                {activeTab === 'bumil' ? filteredBumil.length : filteredBusui.length} Orang
              </div>
              <p className="text-[11px] text-slate-400">Wilayah {posyanduName}</p>
            </div>

            <div className="p-5 rounded-3xl border border-[#fce1e4] bg-[#fff5f6] shadow-xs space-y-1">
              <div className="text-[#80000f] font-bold flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-[#80000f]" />
                <span>Risiko KEK (LiLA &lt; 23.5 cm)</span>
              </div>
              <div className="text-2xl font-black text-[#80000f]">
                {activeTab === 'bumil' ? bumilKekCount : busuiKekCount} Orang
              </div>
              <p className="text-[11px] text-[#80000f]/80">Wajib Menu MBG Tambahan</p>
            </div>

            <div className="p-5 rounded-3xl border border-[#fce1e4] bg-[#fff5f6] shadow-xs space-y-1">
              <div className="text-[#80000f] font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#80000f]" />
                <span>{activeTab === 'bumil' ? 'Buku KIA & TTD' : 'ASI Eksklusif 0-6 Bulan'}</span>
              </div>
              <div className="text-2xl font-black text-[#80000f]">
                {activeTab === 'bumil' ? '100% Memiliki' : 'Aktif Menyusui'}
              </div>
              <p className="text-[11px] text-[#80000f]/80">Terverifikasi oleh Bidan Pembina</p>
            </div>
          </div>

          {activeTab === 'bumil' ? (
            <BumilTable
              viewMode={viewMode}
              monthLabel={activeMonthLabel}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filteredBumil={filteredBumil}
              onEdit={setEditingBumil}
              onDelete={handleDeleteBumil}
            />
          ) : (
            <BusuiTable
              viewMode={viewMode}
              monthLabel={activeMonthLabel}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filteredBusui={filteredBusui}
              onEdit={setEditingBusui}
              onDelete={handleDeleteBusui}
            />
          )}
        </main>
      </div>

      <AddBumilModal
        key={`add-bumil-${isAddBumilOpen}`}
        isOpen={isAddBumilOpen}
        posyanduName={posyanduName}
        bumilList={bumilList}
        onClose={() => setIsAddBumilOpen(false)}
        onSave={handleSaveBumil}
      />

      <EditBumilModal
        bumil={editingBumil}
        onChange={setEditingBumil}
        onClose={() => setEditingBumil(null)}
        onSubmit={handleUpdateBumil}
      />

      <AddBusuiModal
        key={`add-busui-${isAddBusuiOpen}`}
        isOpen={isAddBusuiOpen}
        posyanduName={posyanduName}
        busuiList={busuiList}
        onClose={() => setIsAddBusuiOpen(false)}
        onSave={handleSaveBusui}
      />

      <EditBusuiModal
        busui={editingBusui}
        onChange={setEditingBusui}
        onClose={() => setEditingBusui(null)}
        onSubmit={handleUpdateBusui}
      />
    </div>
  );
}
