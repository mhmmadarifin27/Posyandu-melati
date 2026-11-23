'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Baby, Plus, Scale, Search, Calendar, Clock, Users } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import AddWeighingModal from '@/components/AddWeighingModal';
import KMSLegendCard from '@/components/KMSLegendCard';
import { AddBalitaModal, EditBalitaModal } from '@/components/balita/BalitaModals';
import { BalitaMonthlySessionTable, BalitaMasterTable } from '@/components/balita/BalitaTables';
import { PosyanduStore } from '@/lib/supabase';
import type { Balita, PemeriksaanBalita, UserRole } from '@/types/posyandu';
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

export default function BalitaPage() {
  const initialPeriod = getCurrentPeriod();
  const [currentRole, setCurrentRole] = useState<UserRole>('admin_posyandu');
  const [posyanduName, setPosyanduName] = useState<string>('Posyandu');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'sesi_bulan_ini' | 'semua_tersimpan'>('sesi_bulan_ini');
  const [selectedMonth, setSelectedMonth] = useState<number>(initialPeriod.month);
  const [selectedYear, setSelectedYear] = useState<number>(initialPeriod.year);
  const [kehadiranFilter, setKehadiranFilter] = useState<'semua' | 'sudah' | 'belum'>('semua');

  const [balitaList, setBalitaList] = useState<Balita[]>([]);
  const [pemeriksaanList, setPemeriksaanList] = useState<PemeriksaanBalita[]>([]);
  const [isWeighingOpen, setIsWeighingOpen] = useState<boolean>(false);
  const [activeBalitaId, setActiveBalitaId] = useState<string>('');
  const [isAddBalitaOpen, setIsAddBalitaOpen] = useState<boolean>(false);
  const [editBalita, setEditBalita] = useState<Balita | null>(null);

  const loadData = useCallback(() => {
    setPosyanduName(PosyanduStore.getActivePosyanduName());
    setCurrentRole(PosyanduStore.getActiveRole());
    setBalitaList(PosyanduStore.getBalita());
    setPemeriksaanList(PosyanduStore.getPemeriksaan());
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

  const handleSaveBalita = (newB: Balita) => {
    PosyanduStore.addBalita(newB);
    toast.success(
      'Balita Berhasil Didaftarkan',
      `Ananda ${newB.nama} (NIK: ${newB.nik}) berhasil terdaftar di master data ${posyanduName}.`
    );
    setIsAddBalitaOpen(false);
    loadData();
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editBalita) return;
    PosyanduStore.updateBalita({
      ...editBalita,
      nama: sanitizeText(editBalita.nama),
      namaIbu: sanitizeText(editBalita.namaIbu),
      namaAyah: sanitizeText(editBalita.namaAyah),
      alamat: sanitizeText(editBalita.alamat),
      noHp: sanitizeText(editBalita.noHp),
    });
    toast.success('Profil Balita Diperbarui', `Data ananda ${editBalita.nama} berhasil diperbarui.`);
    setEditBalita(null);
    loadData();
  };

  const handleDeleteBalita = (b: Balita) => {
    toast.confirm({
      title: 'Hapus Data Balita',
      description: `Apakah Anda yakin ingin menghapus ananda ${b.nama} (NIK: ${b.nik}) dari master sasaran ${posyanduName}? Seluruh riwayat penimbangan terkait akan terhapus.`,
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      type: 'danger',
      onConfirm: () => {
        PosyanduStore.deleteBalita(b.id);
        toast.success('Data Balita Dihapus', `Data ananda ${b.nama} telah dihapus dari sistem.`);
        loadData();
      },
    });
  };

  const targetMonthStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
  const balitaWithMonthExam = balitaList.map((b) => {
    const records = pemeriksaanList
      .filter((p) => p.balitaId === b.id && p.tanggalPeriksa.startsWith(targetMonthStr))
      .sort((x, y) => new Date(y.tanggalPeriksa).getTime() - new Date(x.tanggalPeriksa).getTime());
    return { balita: b, periksaBulanIni: records[0] || null };
  });

  const weighedInMonth = balitaWithMonthExam.filter((item) => item.periksaBulanIni !== null);
  const unweighedInMonth = balitaWithMonthExam.filter((item) => item.periksaBulanIni === null);

  const filteredList = balitaWithMonthExam.filter(({ balita, periksaBulanIni }) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (
        !balita.nama.toLowerCase().includes(q) &&
        !balita.namaIbu.toLowerCase().includes(q) &&
        !balita.nik.includes(q)
      ) {
        return false;
      }
    }
    if (viewMode === 'sesi_bulan_ini') {
      if (kehadiranFilter === 'sudah' && !periksaBulanIni) return false;
      if (kehadiranFilter === 'belum' && periksaBulanIni) return false;
    }
    return true;
  });

  const yearOptions = Array.from(new Set([initialPeriod.year - 1, initialPeriod.year, initialPeriod.year + 1]));

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header currentRole={currentRole} onRoleChange={setCurrentRole} />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1 overflow-y-auto max-w-[1600px] mx-auto w-full">
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#fff5f6] border border-[#fce1e4] text-[#80000f] flex items-center justify-center font-bold shadow-2xs">
                <Baby className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  Data Sasaran Balita &amp; Pelayanan
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  {posyanduName} &bull; Terhubung dengan NIK resmi, register kohort bulanan, dan grafik kurva WHO.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => setIsAddBalitaOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-[#fff5f6] text-slate-700 hover:text-[#80000f] font-bold text-xs border border-slate-300 hover:border-[#fce1e4] shadow-2xs transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#80000f]" />
                <span>Registrasi Balita Baru (NIK)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveBalitaId(balitaList[0]?.id || '');
                  setIsWeighingOpen(true);
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#80000f] hover:bg-[#66000c] text-white font-bold text-xs shadow-md shadow-[#80000f]/20 transition-transform hover:scale-102 cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Catat Penimbangan Baru</span>
              </button>
            </div>
          </div>

          {/* Two Main Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2 flex-wrap">
            <button
              type="button"
              onClick={() => setViewMode('sesi_bulan_ini')}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'sesi_bulan_ini'
                  ? 'bg-[#80000f] text-white shadow-md shadow-[#80000f]/20'
                  : 'bg-white text-slate-600 hover:bg-[#fff5f6] border border-slate-200'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>
                Pelayanan Sesi Bulan Ini ({MONTH_NAMES[selectedMonth - 1]} {selectedYear})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('semua_tersimpan')}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'semua_tersimpan'
                  ? 'bg-[#80000f] text-white shadow-md shadow-[#80000f]/20'
                  : 'bg-white text-slate-600 hover:bg-[#fff5f6] border border-slate-200'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Semua Data Tersimpan (Master Kohort: {balitaList.length} Anak)</span>
            </button>
          </div>

          {viewMode === 'sesi_bulan_ini' ? (
            <div className="space-y-4">
              {/* Period Picker */}
              <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#fff5f6] border border-[#fce1e4] text-[#80000f] flex items-center justify-center font-bold shadow-2xs shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        Periode Penimbangan Posyandu
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          weighedInMonth.length > 0
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {weighedInMonth.length > 0 ? 'Sesi Berlangsung' : 'Belum Ada Penimbangan (0)'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Capaian: <strong>{weighedInMonth.length}</strong> sudah ditimbang &bull;{' '}
                      <strong>{unweighedInMonth.length}</strong> belum ditimbang dari total {balitaList.length} balita terdaftar.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <label className="text-[11px] font-bold text-slate-600">Bulan:</label>
                    <select
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(Number(e.target.value))}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 cursor-pointer"
                    >
                      {MONTH_NAMES.map((name, idx) => (
                        <option key={idx + 1} value={idx + 1}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <label className="text-[11px] font-bold text-slate-600">Tahun:</label>
                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(Number(e.target.value))}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 cursor-pointer"
                    >
                      {yearOptions.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Attendance Filter & Search */}
              <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                  <span className="font-bold text-slate-700">Filter Status:</span>
                  <button
                    type="button"
                    onClick={() => setKehadiranFilter('semua')}
                    className={`px-3 py-1.5 rounded-full font-bold text-[11px] transition-colors cursor-pointer ${
                      kehadiranFilter === 'semua'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Semua ({balitaList.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setKehadiranFilter('sudah')}
                    className={`px-3 py-1.5 rounded-full font-bold text-[11px] transition-colors cursor-pointer ${
                      kehadiranFilter === 'sudah'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                    }`}
                  >
                    Sudah Ditimbang ({weighedInMonth.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setKehadiranFilter('belum')}
                    className={`px-3 py-1.5 rounded-full font-bold text-[11px] transition-colors cursor-pointer ${
                      kehadiranFilter === 'belum'
                        ? 'bg-amber-700 text-white'
                        : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    Belum Ditimbang ({unweighedInMonth.length})
                  </button>
                </div>

                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Cari balita, NIK, atau ibu..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-3 py-1.5 bg-slate-50 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 font-medium"
                  />
                </div>
              </div>

              <BalitaMonthlySessionTable
                rows={filteredList}
                onWeigh={(id) => {
                  setActiveBalitaId(id);
                  setIsWeighingOpen(true);
                }}
              />
            </div>
          ) : (
            <BalitaMasterTable
              posyanduName={posyanduName}
              balitaList={balitaList}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onEdit={(b) => setEditBalita({ ...b })}
              onDelete={handleDeleteBalita}
            />
          )}

          <KMSLegendCard />
        </main>
      </div>

      <AddBalitaModal
        key={isAddBalitaOpen ? 'open' : 'closed'}
        isOpen={isAddBalitaOpen}
        posyanduName={posyanduName}
        balitaList={balitaList}
        onClose={() => setIsAddBalitaOpen(false)}
        onSave={handleSaveBalita}
        onWeighExisting={(id) => {
          setIsAddBalitaOpen(false);
          setActiveBalitaId(id);
          setIsWeighingOpen(true);
        }}
      />

      <EditBalitaModal
        balita={editBalita}
        onChange={setEditBalita}
        onClose={() => setEditBalita(null)}
        onSubmit={handleSaveEdit}
      />

      <AddWeighingModal
        isOpen={isWeighingOpen}
        onClose={() => setIsWeighingOpen(false)}
        balitaList={balitaList}
        selectedBalitaId={activeBalitaId}
        onSuccess={loadData}
      />
    </div>
  );
}
