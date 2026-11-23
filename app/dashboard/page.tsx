'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Sparkles, FileSpreadsheet, Calendar, Play } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import AddWeighingModal from '@/components/AddWeighingModal';
import KMSLegendCard from '@/components/KMSLegendCard';
import DashboardKpiGrid from '@/components/dashboard/DashboardKpiGrid';
import DashboardAlertsPanel from '@/components/dashboard/DashboardAlertsPanel';
import { PosyanduStore } from '@/lib/supabase';
import { getCurrentPeriod } from '@/lib/utils';
import type { Balita, PemeriksaanBalita, IbuHamil, UserRole } from '@/types/posyandu';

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

export default function DashboardPage() {
  const initialPeriod = getCurrentPeriod();
  const [currentRole, setCurrentRole] = useState<UserRole>('admin_posyandu');
  const [tenantName, setTenantName] = useState('Posyandu');

  const [balitaList, setBalitaList] = useState<Balita[]>([]);
  const [pemeriksaanList, setPemeriksaanList] = useState<PemeriksaanBalita[]>([]);
  const [bumilList, setBumilList] = useState<IbuHamil[]>([]);
  const [isWeighingModalOpen, setIsWeighingModalOpen] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState<number>(initialPeriod.month);
  const [selectedYear, setSelectedYear] = useState<number>(initialPeriod.year);

  const loadData = useCallback((filter?: string) => {
    const scope = filter ?? PosyanduStore.resolveActivePosyanduFilter() ?? undefined;
    setBalitaList(PosyanduStore.getBalita(scope));
    setPemeriksaanList(PosyanduStore.getPemeriksaan(scope));
    setBumilList(PosyanduStore.getBumil(scope));
  }, []);

  useEffect(() => {
    let active = true;
    if (typeof window !== 'undefined') {
      const user = PosyanduStore.getActiveUser();
      if (user?.role === 'super_admin') {
        window.location.replace('/super-admin/dashboard');
        return;
      }
      const name = PosyanduStore.getActivePosyanduName();
      queueMicrotask(() => {
        if (!active) return;
        setTenantName(name);
        loadData(name);
      });
      PosyanduStore.syncFromSupabase().then(() => {
        if (active) loadData(name);
      });
    }
    return () => {
      active = false;
    };
  }, [loadData]);

  const handleRoleSwitch = (newRole: UserRole) => {
    setCurrentRole(newRole);
    if (typeof window !== 'undefined') {
      localStorage.setItem('posyandu_active_role', newRole);
    }
  };

  const targetMonthStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;

  const monthlyBalita = balitaList.map((b) => {
    const records = pemeriksaanList
      .filter((p) => p.balitaId === b.id && p.tanggalPeriksa.startsWith(targetMonthStr))
      .sort((x, y) => new Date(y.tanggalPeriksa).getTime() - new Date(x.tanggalPeriksa).getTime());
    return { balita: b, periksa: records[0] || null };
  });

  const ditimbangCount = monthlyBalita.filter((i) => i.periksa !== null).length;
  const percentDitimbang =
    balitaList.length > 0 ? Math.round((ditimbangCount / balitaList.length) * 100) : 0;

  const giziBaikCount = monthlyBalita.filter(
    (item) => item.periksa && item.periksa.statusKMS === 'N'
  ).length;
  const percentGiziBaik =
    ditimbangCount > 0 ? Math.round((giziBaikCount / ditimbangCount) * 100) : 0;

  const urgentBalita = monthlyBalita.filter(
    (item) =>
      item.periksa &&
      (item.periksa.statusKMS === '2T' ||
        item.periksa.statusKMS === 'BGM' ||
        item.periksa.zScoreBBU < -2)
  );

  const unvisitedBalita = monthlyBalita.filter((i) => i.periksa === null);
  const bumilKEKList = bumilList.filter((b) => b.statusKEK || b.lilaSaatIni < 23.5);
  const isBidan = currentRole === 'bidan';
  const yearOptions = Array.from(new Set([initialPeriod.year - 1, initialPeriod.year, initialPeriod.year + 1]));

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-[#fce1e4] selection:text-[#80000f]">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          currentRole={currentRole}
          onRoleChange={handleRoleSwitch}
          onOpenWeighing={() => setIsWeighingModalOpen(true)}
          urgentCount={urgentBalita.length + bumilKEKList.length}
        />

        <main className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1 overflow-y-auto max-w-[1600px] mx-auto w-full">
          {/* Top Page Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                  Dashboard <span className="text-[#80000f]">{tenantName}</span>
                </h1>
                <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase border shadow-2xs bg-[#80000f] text-white border-[#80000f]">
                  Admin Posyandu Terpadu
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Pusat operasional pelayanan {tenantName}: registrasi sasaran, penimbangan e-KMS WHO, kalkulasi rekomendasi MBG (SAW), dan laporan resmi.
              </p>
            </div>
          </div>

          {/* Operational Banner */}
          <div
            className="p-5 sm:p-6 rounded-3xl shadow-lg border border-[#f8c8c8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-white"
            style={{
              background: 'linear-gradient(135deg, #80000f 0%, #990012 50%, #66000c 100%)',
              backgroundColor: '#80000f',
            }}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0 border border-white/30 shadow-xs text-xl">
                🏥
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-sm sm:text-base text-white tracking-tight">
                    Pusat Operasional Terpadu — {tenantName}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white text-[#80000f] text-[10.5px] font-black uppercase shadow-xs">
                    Admin Unit
                  </span>
                </div>
                <p className="text-xs text-white/95 mt-1 font-medium leading-relaxed max-w-2xl">
                  Anda berwenang penuh mengelola registrasi sasaran, penimbangan e-KMS WHO, kalkulasi rekomendasi menu MBG (SAW), dan menerbitkan laporan resmi posyandu.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setIsWeighingModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white text-[#80000f] text-xs font-bold hover:bg-[#fff5f6] transition-all shadow-md shrink-0 hover:scale-102 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current text-[#80000f]" />
                <span>Catat Timbang</span>
              </button>
              <Link
                href="/rekomendasi-mbg"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/20 text-white border border-white/40 text-xs font-bold hover:bg-white/30 transition-all shadow-xs shrink-0"
              >
                <Sparkles className="w-4 h-4 text-white" />
                <span>Kalkulasi SAW MBG</span>
              </Link>
              <Link
                href="/laporan"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/20 text-white border border-white/40 text-xs font-bold hover:bg-white/30 transition-all shadow-xs shrink-0"
              >
                <FileSpreadsheet className="w-4 h-4 text-white" />
                <span>Cetak Laporan</span>
              </Link>
            </div>
          </div>

          {/* Filter Periode Sesi */}
          <div className="p-4 sm:p-5 rounded-3xl bg-white border-2 border-[#fce1e4] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#fff5f6] border border-[#fce1e4] text-[#80000f] flex items-center justify-center font-bold shadow-2xs shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Periode Sesi Pemantauan Posyandu
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      ditimbangCount > 0
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {ditimbangCount > 0 ? 'Sesi Terlaksana' : 'Belum Terlaksana (0)'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 font-medium">
                  {ditimbangCount > 0 ? (
                    <span>
                      Data sesi <strong>{MONTH_NAMES[selectedMonth - 1]} {selectedYear}</strong>: {ditimbangCount} dari{' '}
                      {balitaList.length} balita telah ditimbang ({percentDitimbang}%).
                    </span>
                  ) : (
                    <span>
                      Sesi <strong>{MONTH_NAMES[selectedMonth - 1]} {selectedYear}</strong> belum berjalan. Data
                      penimbangan bulanan otomatis 0, historis bulan lalu tetap tersimpan.
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="flex items-center gap-1.5">
                <label className="text-[11px] font-bold text-slate-600">Bulan:</label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-xl border border-[#fce1e4] bg-[#fff5f6] text-xs font-bold text-[#80000f] focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 cursor-pointer"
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
                  className="px-3 py-1.5 rounded-xl border border-[#fce1e4] bg-[#fff5f6] text-xs font-bold text-[#80000f] focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 cursor-pointer"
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

          <DashboardKpiGrid
            isBidan={isBidan}
            tenantName={tenantName}
            balitaCount={balitaList.length}
            ditimbangCount={ditimbangCount}
            percentDitimbang={percentDitimbang}
            giziBaikCount={giziBaikCount}
            percentGiziBaik={percentGiziBaik}
            urgentBalitaCount={urgentBalita.length}
            unvisitedCount={unvisitedBalita.length}
            bumilCount={bumilList.length}
            bumilKEKCount={bumilKEKList.length}
            onOpenWeighing={() => setIsWeighingModalOpen(true)}
          />

          <DashboardAlertsPanel
            isBidan={isBidan}
            tenantName={tenantName}
            monthLabel={MONTH_NAMES[selectedMonth - 1]}
            selectedYear={selectedYear}
            balitaCount={balitaList.length}
            ditimbangCount={ditimbangCount}
            giziBaikCount={giziBaikCount}
            percentGiziBaik={percentGiziBaik}
            urgentBalita={urgentBalita}
            unvisitedBalita={unvisitedBalita}
            bumilKEKList={bumilKEKList}
            onOpenWeighing={() => setIsWeighingModalOpen(true)}
          />

          <KMSLegendCard />
        </main>
      </div>

      <AddWeighingModal
        isOpen={isWeighingModalOpen}
        onClose={() => setIsWeighingModalOpen(false)}
        balitaList={balitaList}
        onSuccess={() => loadData(tenantName)}
      />
    </div>
  );
}
