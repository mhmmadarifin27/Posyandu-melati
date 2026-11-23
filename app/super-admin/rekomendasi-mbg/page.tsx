'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Sparkles,
  Calculator,
  Baby,
  HeartPulse,
  Activity,
  ArrowLeft,
  Building2,
  Printer,
  Info,
  CheckCircle2,
} from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import { usePortalSession } from '@/components/PortalShell';
import SAWCalculationModal from '@/components/mbg/SAWCalculationModal';
import { PosyanduStore } from '@/lib/supabase';
import {
  Balita,
  PemeriksaanBalita,
  IbuHamil,
  IbuMenyusui,
  Lansia,
  PemeriksaanLansia,
  MenuMBG,
  SAWStepDetail,
  PosyanduTenant,
} from '@/types/posyandu';
import { buildSAWCandidates, buildSAWRecommendations, KRITERIA_MBG } from '@/lib/mcdm-engine';

function SuperAdminSAWContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isClientReady } = usePortalSession();
  const posyanduParam = searchParams.get('posyandu') || 'all';
  const initialFilterArg = posyanduParam === 'all' ? undefined : posyanduParam;

  const [tenants, setTenants] = useState<PosyanduTenant[]>(() =>
    isClientReady ? PosyanduStore.getPosyanduList() : []
  );
  const selectedPosyandu = posyanduParam;
  const [filterSasaran, setFilterSasaran] = useState<'Semua' | 'Balita' | 'Bumil' | 'Busui' | 'Lansia'>('Semua');
  const [kuotaPorsi, setKuotaPorsi] = useState<number>(15);

  const [balitaList, setBalitaList] = useState<Balita[]>(() =>
    isClientReady ? PosyanduStore.getBalita(initialFilterArg) : []
  );
  const [pemeriksaanList, setPemeriksaanList] = useState<PemeriksaanBalita[]>(() =>
    isClientReady ? PosyanduStore.getPemeriksaan(initialFilterArg) : []
  );
  const [bumilList, setBumilList] = useState<IbuHamil[]>(() =>
    isClientReady ? PosyanduStore.getBumil(initialFilterArg) : []
  );
  const [busuiList, setBusuiList] = useState<IbuMenyusui[]>(() =>
    isClientReady ? PosyanduStore.getBusui(initialFilterArg) : []
  );
  const [lansiaList, setLansiaList] = useState<Lansia[]>(() =>
    isClientReady ? PosyanduStore.getLansia(initialFilterArg) : []
  );
  const [pemeriksaanLansia, setPemeriksaanLansia] = useState<PemeriksaanLansia[]>(() =>
    isClientReady ? PosyanduStore.getPemeriksaanLansia(initialFilterArg) : []
  );
  const [menuList, setMenuList] = useState<MenuMBG[]>(() =>
    isClientReady ? PosyanduStore.getMenuMBG() : []
  );

  const [isCalcModalOpen, setIsCalcModalOpen] = useState<boolean>(false);
  const [stepDetail, setStepDetail] = useState<SAWStepDetail | null>(null);

  useEffect(() => {
    let active = true;
    const syncScope = () => {
      if (!active) return;
      setTenants(PosyanduStore.getPosyanduList());
      const filterArg = selectedPosyandu === 'all' ? undefined : selectedPosyandu;
      setBalitaList(PosyanduStore.getBalita(filterArg));
      setPemeriksaanList(PosyanduStore.getPemeriksaan(filterArg));
      setBumilList(PosyanduStore.getBumil(filterArg));
      setBusuiList(PosyanduStore.getBusui(filterArg));
      setLansiaList(PosyanduStore.getLansia(filterArg));
      setPemeriksaanLansia(PosyanduStore.getPemeriksaanLansia(filterArg));
      setMenuList(PosyanduStore.getMenuMBG());
    };
    queueMicrotask(syncScope);
    PosyanduStore.syncFromSupabase().then(syncScope);
    return () => {
      active = false;
    };
  }, [selectedPosyandu]);

  const handlePosyanduChange = (val: string) => {
    const url =
      val === 'all'
        ? '/super-admin/rekomendasi-mbg'
        : `/super-admin/rekomendasi-mbg?posyandu=${encodeURIComponent(val)}`;
    router.replace(url);
  };

  const candidates = useMemo(
    () =>
      buildSAWCandidates({
        balitaList,
        pemeriksaanList,
        bumilList,
        busuiList,
        lansiaList,
        pemeriksaanLansia,
        fallbackPosyandu: selectedPosyandu === 'all' ? 'Posyandu' : selectedPosyandu,
      }),
    [balitaList, pemeriksaanList, bumilList, busuiList, lansiaList, pemeriksaanLansia, selectedPosyandu]
  );

  const { results, steps } = useMemo(
    () => buildSAWRecommendations(candidates, menuList, kuotaPorsi),
    [candidates, menuList, kuotaPorsi]
  );

  const filteredResults = useMemo(
    () => (filterSasaran === 'Semua' ? results : results.filter((r) => r.jenisSasaran === filterSasaran)),
    [results, filterSasaran]
  );

  const activePosyanduLabel =
    selectedPosyandu === 'all' ? 'Seluruh Posyandu Se-Kecamatan' : selectedPosyandu;

  return (
    <>
      <main className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1 overflow-y-auto max-w-[1600px] mx-auto w-full">
          {/* Breadcrumb & Lokasi Navigasi */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <Breadcrumbs
              items={[
                { label: 'Dashboard', href: '/super-admin/dashboard' },
                { label: 'Audit Rekapitulasi', href: '/super-admin/rekapitulasi' },
                { label: 'Kalkulasi SAW Rekomendasi MBG' },
              ]}
            />

            <Link
              href="/super-admin/rekapitulasi"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:text-[#80000f] hover:bg-[#fff5f6] hover:border-[#fce1e4] transition-all shadow-2xs self-start cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Audit Wilayah</span>
            </Link>
          </div>

          {/* Header Card */}
          <div className="bg-gradient-to-r from-[#80000f] via-[#990012] to-[#66000c] p-6 sm:p-7 rounded-3xl text-white shadow-lg shadow-[#80000f]/20 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/30 text-white flex items-center justify-center font-bold shadow-xs text-xl">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
                      Kalkulasi SAW Rekomendasi MBG
                    </h1>
                    <span className="px-2.5 py-0.5 rounded-full bg-white text-[#80000f] text-[10px] font-black uppercase shadow-xs">
                      Supervisi Super Admin
                    </span>
                  </div>
                  <p className="text-xs text-white/90 mt-1 font-medium">
                    {activePosyanduLabel} &bull; Perangkingan multi-kriteria berbasis bobot klinis &amp; ekonomi untuk penetapan sasaran Makanan Bergizi Gratis (MBG).
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setStepDetail(steps);
                    setIsCalcModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-[#fff5f6] text-[#80000f] font-bold text-xs shadow-sm transition-transform hover:scale-102 shrink-0 cursor-pointer"
                >
                  <Calculator className="w-3.5 h-3.5 text-[#80000f]" />
                  <span>Lihat Langkah Matriks SAW</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white border border-white/30 font-bold text-xs shadow-xs transition-transform hover:scale-102 shrink-0 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-white" />
                  <span>Cetak / Ekspor Laporan</span>
                </button>
              </div>
            </div>

            {/* Selector Posyandu & Kuota */}
            <div className="pt-4 border-t border-white/25 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 bg-white/15 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/30">
                <Building2 className="w-4 h-4 text-white shrink-0" />
                <span className="text-xs font-bold text-white shrink-0">Pilih Unit Posyandu:</span>
                <select
                  value={selectedPosyandu}
                  onChange={(e) => handlePosyanduChange(e.target.value)}
                  className="px-3 py-1 bg-white text-[#80000f] rounded-xl text-xs font-bold shadow-2xs focus:outline-none cursor-pointer border-0"
                >
                  <option value="all">Seluruh Posyandu Se-Kecamatan ({tenants.length} Unit)</option>
                  {tenants.map((t) => (
                    <option key={t.id} value={t.nama}>
                      {t.nama} (RW {t.rw})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 bg-white/15 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/30">
                <span className="text-xs font-bold text-white">Alokasi Kuota MBG:</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={kuotaPorsi}
                    onChange={(e) => setKuotaPorsi(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-14 px-2 py-1 rounded-xl bg-white text-[#80000f] font-black text-center text-xs shadow-2xs focus:outline-none"
                  />
                  <span className="text-xs text-white/90 font-bold">Porsi</span>
                </div>
              </div>
            </div>

            {/* Filter Sasaran */}
            <div className="pt-3 border-t border-white/15 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-white shrink-0 mr-1">Filter Sasaran:</span>
              {(['Semua', 'Balita', 'Bumil', 'Busui', 'Lansia'] as const).map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => setFilterSasaran(t)}
                  className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    filterSasaran === t
                      ? 'bg-white text-[#80000f] shadow-sm scale-105'
                      : 'bg-white/15 text-white/90 hover:text-white hover:bg-white/25 border border-white/20'
                  }`}
                >
                  {t}
                </button>
              ))}
              <span className="text-xs text-white/80 font-medium ml-auto">
                Total Kandidat: <strong>{filteredResults.length}</strong> sasaran
              </span>
            </div>
          </div>

          {/* Bobot Kriteria SAW */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Info className="w-4 h-4 text-[#80000f]" />
              <span>Matriks Bobot 5 Kriteria Standar SPK SAW (Total Bobot = 100%):</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {KRITERIA_MBG.map((k) => (
                <div
                  key={k.kode}
                  className="p-3 rounded-2xl bg-[#fff5f6] border border-[#fce1e4] space-y-1 hover:border-[#80000f] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-[#80000f]">{k.kode}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#80000f] text-white text-[10px] font-black">
                      {(k.bobot * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-slate-900 line-clamp-1">{k.nama}</div>
                  <div className="text-[10px] text-slate-500 line-clamp-2 leading-tight">{k.deskripsi}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Tabel Hasil Ranking Rekomendasi SAW */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-[#fff5f6] to-white">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#80000f] text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  #1
                </div>
                <div>
                  <h3 className="font-serif font-black text-slate-900 text-base">
                    Daftar Prioritas Penerima Menu MBG Tambahan (Hasil SAW)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Kandidat dengan nilai preferensi (V<sub>i</sub>) tertinggi mendapat prioritas utama intervensi porsi gizi.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                  {results.filter((r) => r.terpilihMBG).length} Terpilih Kuota
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold border border-slate-200">
                  {results.filter((r) => !r.terpilihMBG).length} Cadangan
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider">
                    <th className="py-3.5 px-4 text-center">Rank</th>
                    <th className="py-3.5 px-4">Nama Sasaran &amp; Unit</th>
                    <th className="py-3.5 px-4">Kategori &amp; Usia</th>
                    <th className="py-3.5 px-4">Alasan Klinis / Diagnosa Kritis</th>
                    <th className="py-3.5 px-4 text-center">Skor SAW (V<sub>i</sub>)</th>
                    <th className="py-3.5 px-4">Rekomendasi Menu MBG</th>
                    <th className="py-3.5 px-4 text-center">Status Alokasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredResults.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-slate-400">
                        Belum ada kandidat pemeriksaan yang tercatat di {activePosyanduLabel}.
                      </td>
                    </tr>
                  ) : (
                    filteredResults.map((item) => (
                      <tr
                        key={item.sasaranId}
                        className={`hover:bg-[#fff5f6]/50 transition-colors ${
                          item.terpilihMBG ? 'bg-white' : 'bg-slate-50/40 text-slate-500'
                        }`}
                      >
                        <td className="py-4 px-4 text-center font-black">
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-black ${
                              item.rank === 1
                                ? 'bg-amber-400 text-amber-950 shadow-xs'
                                : item.terpilihMBG
                                ? 'bg-[#80000f] text-white'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            #{item.rank}
                          </span>
                        </td>

                        <td className="py-4 px-4">
                          <div className="font-bold text-slate-900 text-sm">{item.nama}</div>
                          <div className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-full bg-[#fff0f2] text-[#80000f] border border-[#fce1e4] text-[10px] font-bold">
                            <Building2 className="w-3 h-3" />
                            <span>{item.posyandu}</span>
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <div className="flex items-center gap-1.5 font-bold text-slate-800">
                            {item.jenisSasaran === 'Balita' && <Baby className="w-3.5 h-3.5 text-[#80000f]" />}
                            {item.jenisSasaran === 'Bumil' && <HeartPulse className="w-3.5 h-3.5 text-pink-600" />}
                            {item.jenisSasaran === 'Busui' && <HeartPulse className="w-3.5 h-3.5 text-purple-600" />}
                            {item.jenisSasaran === 'Lansia' && <Activity className="w-3.5 h-3.5 text-emerald-600" />}
                            <span>{item.jenisSasaran}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-medium">{item.usia}</div>
                        </td>

                        <td className="py-4 px-4 max-w-xs">
                          <ul className="space-y-1">
                            {item.alasanKlinis.map((alasan, idx) => (
                              <li key={idx} className="flex items-start gap-1 text-[11px] leading-tight text-slate-700">
                                <span className="text-[#80000f] font-black shrink-0">&bull;</span>
                                <span>{alasan}</span>
                              </li>
                            ))}
                          </ul>
                        </td>

                        <td className="py-4 px-4 text-center">
                          <div className="font-black text-sm text-[#80000f] font-mono">
                            {item.skorPreferensi.toFixed(4)}
                          </div>
                          <div className="w-20 bg-slate-100 h-1.5 rounded-full mx-auto mt-1 overflow-hidden border border-slate-200">
                            <div
                              className="bg-[#80000f] h-full rounded-full"
                              style={{ width: `${Math.min(100, item.skorPreferensi * 100)}%` }}
                            />
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          {item.rekomendasiMenu ? (
                            <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/80 max-w-xs">
                              <div className="font-bold text-slate-900 text-xs">
                                {item.rekomendasiMenu.namaMenu}
                              </div>
                              <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                                {item.rekomendasiMenu.kalori} kkal &bull; Prot {item.rekomendasiMenu.protein}g
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">Menu standar</span>
                          )}
                        </td>

                        <td className="py-4 px-4 text-center">
                          {item.terpilihMBG ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Terpilih Kuota
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold border border-slate-200">
                              Cadangan Intervensi
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>

      <SAWCalculationModal
        isOpen={isCalcModalOpen}
        onClose={() => setIsCalcModalOpen(false)}
        stepDetail={stepDetail}
        subtitle={`Posyandu: ${activePosyanduLabel}`}
      />
    </>
  );
}

export default function SuperAdminSAWPage() {
  return (
    <Suspense
      fallback={
        <main className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1 max-w-[1600px] mx-auto w-full">
          <div className="h-44 rounded-3xl bg-white border border-slate-200/70 animate-pulse" />
          <div className="h-64 rounded-3xl bg-white border border-slate-200/70 animate-pulse" />
        </main>
      }
    >
      <SuperAdminSAWContent />
    </Suspense>
  );
}
