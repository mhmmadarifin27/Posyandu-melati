'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  FileSpreadsheet,
  Printer,
  Download,
  Calendar,
  Lock,
  ArrowLeft,
  Settings,
} from 'lucide-react';
import ExportReportModal from '@/components/ExportReportModal';
import CustomKopModal from '@/components/laporan/CustomKopModal';
import LaporanPrintDocument from '@/components/laporan/LaporanPrintDocument';
import { usePortalSession } from '@/components/PortalShell';
import { PosyanduStore } from '@/lib/supabase';
import type {
  Balita,
  PemeriksaanBalita,
  IbuHamil,
  Lansia,
  UserRole,
  PosyanduKopConfig,
} from '@/types/posyandu';
import { toast } from '@/components/ui/custom-toast';
import { compressImageFile, getCurrentPeriod, sanitizeText } from '@/lib/utils';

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

export default function LaporanPage() {
  const { session, isClientReady } = usePortalSession();
  const initialPeriod = getCurrentPeriod();
  const initialScope = isClientReady
    ? PosyanduStore.resolveActivePosyanduFilter() ?? undefined
    : session?.posyanduNama;
  const initialDisplayName =
    initialScope ||
    session?.posyanduNama ||
    (isClientReady ? PosyanduStore.getActivePosyanduName() : 'Posyandu');

  const [currentRole, setCurrentRole] = useState<UserRole>(session?.role || 'admin_posyandu');
  const [balitaList, setBalitaList] = useState<Balita[]>(() =>
    isClientReady ? PosyanduStore.getBalita(initialScope) : []
  );
  const [pemeriksaanList, setPemeriksaanList] = useState<PemeriksaanBalita[]>(() =>
    isClientReady ? PosyanduStore.getPemeriksaan(initialScope) : []
  );
  const [bumilList, setBumilList] = useState<IbuHamil[]>(() =>
    isClientReady ? PosyanduStore.getBumil(initialScope) : []
  );
  const [lansiaList, setLansiaList] = useState<Lansia[]>(() =>
    isClientReady ? PosyanduStore.getLansia(initialScope) : []
  );
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [activeTenantName, setActiveTenantName] = useState<string>(initialDisplayName);

  const [kopConfig, setKopConfig] = useState<PosyanduKopConfig>(() =>
    PosyanduStore.getKopConfig(initialDisplayName)
  );
  const [isCustomKopOpen, setIsCustomKopOpen] = useState(false);
  const [kopForm, setKopForm] = useState<PosyanduKopConfig>(kopConfig);

  const [selectedMonth, setSelectedMonth] = useState<number>(initialPeriod.month);
  const [selectedYear, setSelectedYear] = useState<number>(initialPeriod.year);

  const loadReportData = useCallback(() => {
    const scope = PosyanduStore.resolveActivePosyanduFilter() ?? undefined;
    const displayName = scope || PosyanduStore.getActivePosyanduName();
    setActiveTenantName(displayName);

    const config = PosyanduStore.getKopConfig(displayName);
    setKopConfig(config);
    setKopForm(config);

    setBalitaList(PosyanduStore.getBalita(scope));
    setPemeriksaanList(PosyanduStore.getPemeriksaan(scope));
    setBumilList(PosyanduStore.getBumil(scope));
    setLansiaList(PosyanduStore.getLansia(scope));

    if (typeof window !== 'undefined') {
      const savedRole = localStorage.getItem('posyandu_active_role');
      if (savedRole) {
        setCurrentRole(savedRole as UserRole);
      } else {
        setCurrentRole(PosyanduStore.getActiveRole());
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) loadReportData();
    });
    PosyanduStore.syncFromSupabase().then(() => {
      if (active) loadReportData();
    });
    window.addEventListener('posyandu_filter_changed', loadReportData);
    window.addEventListener('posyandu_kop_updated', loadReportData);
    window.addEventListener('posyandu_auth_changed', loadReportData);
    return () => {
      active = false;
      window.removeEventListener('posyandu_filter_changed', loadReportData);
      window.removeEventListener('posyandu_kop_updated', loadReportData);
      window.removeEventListener('posyandu_auth_changed', loadReportData);
    };
  }, [loadReportData]);

  const handlePrint = () => {
    toast.info('Menyiapkan Lembar Cetak', 'Membuka dialog cetak laporan resmi.');
    window.print();
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.warning('Format Salah', 'Harap pilih berkas gambar (PNG, JPG, atau WEBP).');
      return;
    }

    try {
      const compressedDataUrl = await compressImageFile(file, 300, 300, 0.85);
      setKopForm((prev) => ({ ...prev, logoPosyandu: compressedDataUrl }));
      toast.success('Logo Dimuat', 'Pratinjau logo berhasil diperbarui.');
    } catch {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setKopForm((prev) => ({ ...prev, logoPosyandu: event.target?.result as string }));
          toast.success('Logo Dimuat', 'Pratinjau logo berhasil diperbarui.');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveCustomKop = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const sanitizedKop: PosyanduKopConfig = {
        ...kopForm,
        pemerintahDaerah: sanitizeText(kopForm.pemerintahDaerah),
        dinasKesehatan: sanitizeText(kopForm.dinasKesehatan),
        puskesmas: sanitizeText(kopForm.puskesmas),
        namaPosyandu: sanitizeText(kopForm.namaPosyandu),
        alamat: sanitizeText(kopForm.alamat),
        kontak: sanitizeText(kopForm.kontak),
        namaKetua: sanitizeText(kopForm.namaKetua),
        namaBidan: sanitizeText(kopForm.namaBidan),
        nipBidan: sanitizeText(kopForm.nipBidan || ''),
      };
      const matched = PosyanduStore.findTenant(activeTenantName);
      const targetId = matched?.id || activeTenantName;
      PosyanduStore.saveKopConfig(targetId, sanitizedKop);
      setKopConfig(sanitizedKop);
      setKopForm(sanitizedKop);
      setIsCustomKopOpen(false);
      toast.success(
        'Kop Surat Disimpan',
        `Kop surat untuk ${matched?.nama || activeTenantName} berhasil diperbarui.`
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan KOP surat.';
      toast.error('Gagal Menyimpan Kop', message);
    }
  };

  const handleResetKop = () => {
    const matched = PosyanduStore.findTenant(activeTenantName);
    if (matched && typeof window !== 'undefined') {
      const storageKey = `posyandu_kop_config_${matched.id}`;
      try {
        localStorage.removeItem(storageKey);
        sessionStorage.removeItem(storageKey);
      } catch {}
    }
    const fresh = PosyanduStore.getKopConfig(activeTenantName);
    setKopConfig(fresh);
    setKopForm(fresh);
    setIsCustomKopOpen(false);
    toast.info(
      'Kop Direset',
      `Kop surat untuk ${matched?.nama || activeTenantName} dikembalikan ke data profil standar.`
    );
  };

  const targetMonthStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
  const monthlyPemeriksaan = balitaList.map((b) => {
    const records = pemeriksaanList
      .filter((p) => p.balitaId === b.id && p.tanggalPeriksa.startsWith(targetMonthStr))
      .sort((x, y) => new Date(y.tanggalPeriksa).getTime() - new Date(x.tanggalPeriksa).getTime());
    return { balita: b, periksa: records[0] || null };
  });

  const ditimbangCount = monthlyPemeriksaan.filter((i) => i.periksa !== null).length;
  const percentDitimbang =
    balitaList.length > 0 ? Math.round((ditimbangCount / balitaList.length) * 100) : 0;
  const countN = monthlyPemeriksaan.filter((i) => i.periksa?.statusKMS === 'N').length;
  const countT = monthlyPemeriksaan.filter((i) => i.periksa?.statusKMS === 'T').length;
  const count2T = monthlyPemeriksaan.filter((i) => i.periksa?.statusKMS === '2T').length;
  const countBGM = monthlyPemeriksaan.filter((i) => i.periksa?.statusKMS === 'BGM').length;
  const countBumilKEK = bumilList.filter((b) => b.statusKEK || b.lilaSaatIni < 23.5).length;

  const hasAccess = currentRole === 'admin_posyandu' || currentRole === 'super_admin' || currentRole === 'bidan';
  const yearOptions = Array.from(new Set([initialPeriod.year - 1, initialPeriod.year, initialPeriod.year + 1]));

  return (
    <>
      <main className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1 overflow-y-auto max-w-[1600px] mx-auto w-full print:p-0 print:m-0 print:max-w-none print:w-full print:space-y-0 print:overflow-visible">
          {!hasAccess ? (
            <div className="p-8 sm:p-12 rounded-3xl bg-white border-2 border-[#fce1e4] shadow-sm text-center max-w-xl mx-auto my-12 space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-[#fff5f6] border border-[#fce1e4] text-[#80000f] flex items-center justify-center mx-auto shadow-xs">
                <Lock className="w-8 h-8 text-[#80000f]" />
              </div>
              <div className="space-y-2">
                <span className="px-3 py-1 rounded-full text-[10.5px] font-extrabold uppercase bg-[#fce1e4] text-[#80000f] border border-[#f8c8c8]">
                  Wewenang Khusus Admin Posyandu
                </span>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Akses Laporan Resmi Dibatasi</h2>
                <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
                  Pencetakan dokumen resmi dan ekspor file rekapitulasi data merupakan wewenang Admin Posyandu dan Super Admin Puskesmas.
                </p>
              </div>
              <div className="pt-2">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#80000f] hover:bg-[#66000c] text-white text-xs font-bold transition-all shadow-md hover:scale-102"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali ke Dashboard</span>
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="no-print print:hidden space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#fff5f6] border border-[#fce1e4] text-[#80000f] flex items-center justify-center font-bold shadow-2xs">
                      <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                        Laporan Rekapitulasi {activeTenantName}
                      </h1>
                      <p className="text-xs text-slate-500 mt-0.5 font-medium">
                        Format cetak dinas resmi bertanda tangan &bull; Kop Surat dinamis dapat dikustomisasi
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        const fresh = PosyanduStore.getKopConfig(activeTenantName);
                        setKopConfig(fresh);
                        setKopForm(fresh);
                        setIsCustomKopOpen(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs border border-slate-300 shadow-2xs transition-all cursor-pointer"
                    >
                      <Settings className="w-3.5 h-3.5 text-[#80000f]" />
                      <span>Kustomisasi Kop Surat</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsExportOpen(true)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#fff5f6] text-slate-800 hover:text-[#80000f] font-bold text-xs border border-[#fce1e4] shadow-2xs transition-all cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#80000f]" />
                      <span>Ekspor Excel / CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#80000f] hover:bg-[#66000c] text-white font-bold text-xs shadow-md shadow-[#80000f]/20 transition-transform hover:scale-102 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Cetak Lembar Resmi (A4)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Filter Periode */}
              <div className="no-print print:hidden p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-800">
                      Pilih Periode Bulan &amp; Tahun Pelaporan:
                    </span>
                    <div className="text-[11px] text-slate-500 font-medium">
                      {ditimbangCount > 0 ? (
                        <span className="text-emerald-700 font-semibold">
                          &bull; Sesi terlaksana: {ditimbangCount} dari {balitaList.length} balita telah ditimbang (
                          {percentDitimbang}%)
                        </span>
                      ) : (
                        <span className="text-amber-700 font-semibold">
                          &bull; Sesi bulan {MONTH_NAMES[selectedMonth - 1]} {selectedYear} belum berlangsung (data penimbangan dimulai dari 0)
                        </span>
                      )}
                    </div>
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

              <LaporanPrintDocument
                kopConfig={kopConfig}
                activeTenantName={activeTenantName}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
                monthLabel={MONTH_NAMES[selectedMonth - 1]}
                balitaCount={balitaList.length}
                ditimbangCount={ditimbangCount}
                percentDitimbang={percentDitimbang}
                countN={countN}
                countT={countT}
                count2T={count2T}
                countBGM={countBGM}
                countBumilKEK={countBumilKEK}
                monthlyPemeriksaan={monthlyPemeriksaan}
              />
            </>
          )}
        </main>

      <CustomKopModal
        isOpen={isCustomKopOpen}
        activeTenantName={activeTenantName}
        kopForm={kopForm}
        setKopForm={setKopForm}
        onLogoUpload={handleLogoUpload}
        onSave={handleSaveCustomKop}
        onReset={handleResetKop}
        onClose={() => setIsCustomKopOpen(false)}
      />

      <ExportReportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        balitaList={balitaList}
        pemeriksaanList={pemeriksaanList}
        bumilList={bumilList}
        lansiaList={lansiaList}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        posyanduName={activeTenantName}
      />
    </>
  );
}
