'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Sparkles, Calculator, Info, ArrowRight } from 'lucide-react';
import SAWCalculationModal from '@/components/mbg/SAWCalculationModal';
import { usePortalSession } from '@/components/PortalShell';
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
} from '@/types/posyandu';
import { buildSAWCandidates, buildSAWRecommendations, KRITERIA_MBG } from '@/lib/mcdm-engine';

export default function RekomendasiMBGPage() {
  const { session, isClientReady } = usePortalSession();
  const initialFilter = isClientReady
    ? PosyanduStore.resolveActivePosyanduFilter() ?? undefined
    : session?.posyanduNama;

  const [filterSasaran, setFilterSasaran] = useState<'Semua' | 'Balita' | 'Bumil' | 'Busui' | 'Lansia'>('Semua');
  const [kuotaPorsi, setKuotaPorsi] = useState<number>(10);

  const [balitaList, setBalitaList] = useState<Balita[]>(() =>
    isClientReady ? PosyanduStore.getBalita(initialFilter) : []
  );
  const [pemeriksaanList, setPemeriksaanList] = useState<PemeriksaanBalita[]>(() =>
    isClientReady ? PosyanduStore.getPemeriksaan(initialFilter) : []
  );
  const [bumilList, setBumilList] = useState<IbuHamil[]>(() =>
    isClientReady ? PosyanduStore.getBumil(initialFilter) : []
  );
  const [busuiList, setBusuiList] = useState<IbuMenyusui[]>(() =>
    isClientReady ? PosyanduStore.getBusui(initialFilter) : []
  );
  const [lansiaList, setLansiaList] = useState<Lansia[]>(() =>
    isClientReady ? PosyanduStore.getLansia(initialFilter) : []
  );
  const [pemeriksaanLansia, setPemeriksaanLansia] = useState<PemeriksaanLansia[]>(() =>
    isClientReady ? PosyanduStore.getPemeriksaanLansia(initialFilter) : []
  );
  const [menuList, setMenuList] = useState<MenuMBG[]>(() =>
    isClientReady ? PosyanduStore.getMenuMBG() : []
  );

  const [isCalcModalOpen, setIsCalcModalOpen] = useState<boolean>(false);
  const [stepDetail, setStepDetail] = useState<SAWStepDetail | null>(null);
  const [activePosyanduName, setActivePosyanduName] = useState<string>(
    () => session?.posyanduNama || (isClientReady ? PosyanduStore.getActivePosyanduName() : 'Posyandu')
  );
  const isSuperAdmin = session?.role === 'super_admin';

  useEffect(() => {
    let active = true;
    const syncState = () => {
      if (!active) return;
      const resolved = PosyanduStore.resolveActivePosyanduFilter() ?? undefined;
      const displayName = resolved || session?.posyanduNama || PosyanduStore.getActivePosyanduName();
      setActivePosyanduName(displayName);
      setBalitaList(PosyanduStore.getBalita(resolved));
      setPemeriksaanList(PosyanduStore.getPemeriksaan(resolved));
      setBumilList(PosyanduStore.getBumil(resolved));
      setBusuiList(PosyanduStore.getBusui(resolved));
      setLansiaList(PosyanduStore.getLansia(resolved));
      setPemeriksaanLansia(PosyanduStore.getPemeriksaanLansia(resolved));
      setMenuList(PosyanduStore.getMenuMBG());
    };

    queueMicrotask(syncState);
    PosyanduStore.syncFromSupabase().then(syncState);
    return () => {
      active = false;
    };
  }, [session?.posyanduNama]);

  const candidates = useMemo(
    () =>
      buildSAWCandidates({
        balitaList,
        pemeriksaanList,
        bumilList,
        busuiList,
        lansiaList,
        pemeriksaanLansia,
        fallbackPosyandu: activePosyanduName,
      }),
    [balitaList, pemeriksaanList, bumilList, busuiList, lansiaList, pemeriksaanLansia, activePosyanduName]
  );

  const { results, steps } = useMemo(
    () => buildSAWRecommendations(candidates, menuList, kuotaPorsi),
    [candidates, menuList, kuotaPorsi]
  );

  const filteredResults = useMemo(
    () => (filterSasaran === 'Semua' ? results : results.filter((r) => r.jenisSasaran === filterSasaran)),
    [results, filterSasaran]
  );

  return (
    <>
      <main className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1 overflow-y-auto max-w-[1600px] mx-auto w-full">
          {/* Header Card (Maroon Gradient) */}
          <div className="bg-gradient-to-r from-[#80000f] via-[#990012] to-[#66000c] p-5 sm:p-7 rounded-3xl text-white shadow-md shadow-[#80000f]/25 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-white/20 border border-white/30 text-white flex items-center justify-center font-bold shadow-xs">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
                      Sistem Rekomendasi Menu MBG Tambahan (Metode SAW)
                    </h1>
                    <p className="text-xs text-white/90 mt-0.5 font-medium">
                      {activePosyanduName} &bull; Seleksi cerdas alokasi menu bergizi untuk Balita, Ibu Hamil, Ibu Menyusui, dan Lansia
                    </p>
                  </div>
                </div>
                {isSuperAdmin && (
                  <div className="mt-3">
                    <Link
                      href={`/super-admin/rekomendasi-mbg?posyandu=${encodeURIComponent(activePosyanduName)}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold border border-white/30 transition-all"
                    >
                      <span>Buka di Portal SAW Super Admin (Pilih Posyandu)</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setStepDetail(steps);
                  setIsCalcModalOpen(true);
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#fff5f6] text-[#80000f] font-bold text-xs shadow-sm transition-transform hover:scale-102 shrink-0 self-start sm:self-auto cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5 text-[#80000f]" />
                <span>Lihat Langkah Perhitungan SAW</span>
              </button>
            </div>

            {/* Filter Sasaran & Kuota Porsi */}
            <div className="pt-4 border-t border-white/25 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 overflow-x-auto max-w-full pb-1">
                <span className="text-xs font-bold text-white shrink-0">Filter Sasaran:</span>
                <div className="inline-flex p-1 bg-white/20 backdrop-blur rounded-full border border-white/30 shrink-0">
                  {(['Semua', 'Balita', 'Bumil', 'Busui', 'Lansia'] as const).map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setFilterSasaran(t)}
                      className={`px-4 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        filterSasaran === t
                          ? 'bg-white text-[#80000f] shadow-sm'
                          : 'text-white/90 hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-white">
                <span className="font-bold">Alokasi Kuota MBG:</span>
                <div className="flex items-center gap-1.5 bg-white/20 px-3.5 py-1.5 rounded-full border border-white/30 font-bold">
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={kuotaPorsi}
                    onChange={(e) => setKuotaPorsi(Math.max(1, Number(e.target.value) || 1))}
                    className="w-10 text-center font-black text-white bg-transparent focus:outline-none placeholder-white"
                  />
                  <span className="text-white/90 font-medium">Porsi Tambahan</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bobot Kriteria SAW */}
          <div className="bg-white p-5 rounded-3xl border border-[#fce1e4] shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-[#fce1e4] text-[#80000f] flex items-center justify-center font-bold">
                <Info className="w-4 h-4" />
              </div>
              <span className="font-bold text-slate-800">
                Bobot Kriteria SAW (Total Bobot = 100%):
              </span>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px]">
              {KRITERIA_MBG.map((k) => (
                <span
                  key={k.kode}
                  className="px-3 py-1.5 bg-[#fff5f6] border border-[#fce1e4] rounded-xl text-[#80000f] font-semibold"
                >
                  <strong>{k.kode}:</strong> {k.nama.split('(')[0].trim()} ({(k.bobot * 100).toFixed(0)}%)
                </span>
              ))}
            </div>
          </div>

          {/* Tabel Hasil Ranking Rekomendasi SAW */}
          <div className="bg-white rounded-3xl p-6 border border-[#fce1e4] shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#fce1e4]">
              <div>
                <h3 className="font-bold text-slate-900 text-sm md:text-base">
                  Daftar Prioritas Penerima Menu MBG Tambahan (Hasil SAW)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Diurutkan otomatis dari nilai preferensi V<sub>i</sub> tertinggi ke terendah
                </p>
              </div>
              <span className="text-xs px-3.5 py-1.5 rounded-full font-bold bg-[#80000f] text-white shadow-xs">
                Kuota Terpilih: {Math.min(kuotaPorsi, filteredResults.length)} Sasaran
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#fff5f6] text-[#80000f] font-bold border-b border-[#fce1e4]">
                    <th className="p-3.5 w-16 text-center">Peringkat</th>
                    <th className="p-3.5">Nama Sasaran &amp; Kategori</th>
                    <th className="p-3.5 text-center">Skor SAW (V<sub>i</sub>)</th>
                    <th className="p-3.5">Alasan Klinis Gizi Rendah</th>
                    <th className="p-3.5">Rekomendasi Menu MBG Tambahan</th>
                    <th className="p-3.5 text-center">Status Intervensi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#fce1e4]">
                  {filteredResults.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-10 text-center text-slate-400">
                        Belum ada sasaran dengan data pemeriksaan di {activePosyanduName}.
                      </td>
                    </tr>
                  ) : (
                    filteredResults.map((item) => (
                      <tr
                        key={item.sasaranId}
                        className={`hover:bg-[#fff5f6]/50 transition-colors ${
                          item.rank === 1
                            ? 'bg-[#fff5f6] font-medium'
                            : item.terpilihMBG
                            ? 'bg-[#fff5f6]/40'
                            : ''
                        }`}
                      >
                        <td className="p-3.5 text-center">
                          <span
                            className={`w-7 h-7 rounded-full inline-flex items-center justify-center font-black text-xs ${
                              item.rank === 1
                                ? 'bg-[#80000f] text-white shadow-sm'
                                : item.rank <= kuotaPorsi
                                ? 'bg-[#fce1e4] text-[#80000f] font-bold border border-[#f8c8c8]'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            #{item.rank}
                          </span>
                        </td>

                        <td className="p-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900 text-sm">{item.nama}</span>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                item.jenisSasaran === 'Lansia'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : item.jenisSasaran === 'Busui'
                                  ? 'bg-[#fff5f6] text-[#80000f] border border-[#fce1e4]'
                                  : 'bg-[#fce1e4] text-[#80000f] border border-[#f8c8c8]'
                              }`}
                            >
                              {item.jenisSasaran}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            Usia: {item.usia} &bull; {item.posyandu || activePosyanduName}
                          </div>
                        </td>

                        <td className="p-3.5 text-center">
                          <div className="font-mono font-black text-[#80000f] text-sm">
                            {item.skorPreferensi.toFixed(4)}
                          </div>
                          <span
                            className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              item.prioritas === 'Sangat Mendesak'
                                ? 'bg-[#80000f] text-white shadow-xs'
                                : item.prioritas === 'Prioritas Tinggi'
                                ? 'bg-[#fce1e4] text-[#80000f] border border-[#f8c8c8]'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {item.prioritas}
                          </span>
                        </td>

                        <td className="p-3.5 max-w-xs">
                          <ul className="space-y-1">
                            {item.alasanKlinis.map((alasan, idx) => (
                              <li
                                key={idx}
                                className="text-[11px] text-slate-700 flex items-start gap-1.5 leading-snug"
                              >
                                <span className="text-[#80000f] font-bold shrink-0">&bull;</span>
                                <span>{alasan}</span>
                              </li>
                            ))}
                          </ul>
                        </td>

                        <td className="p-3.5 max-w-xs">
                          {item.rekomendasiMenu ? (
                            <div className="p-3 bg-[#fff5f6] rounded-2xl border border-[#fce1e4] space-y-1">
                              <div className="font-bold text-slate-900 text-xs">
                                {item.rekomendasiMenu.namaMenu}
                              </div>
                              <div className="text-[11px] text-slate-600 line-clamp-1">
                                {item.rekomendasiMenu.deskripsi}
                              </div>
                              <div className="flex items-center gap-2 text-[10px] text-[#80000f] font-bold pt-0.5">
                                <span>{item.rekomendasiMenu.kalori} kkal</span>
                                <span>&bull;</span>
                                <span>Protein: {item.rekomendasiMenu.protein}g</span>
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">Menu standar</span>
                          )}
                        </td>

                        <td className="p-3.5 text-center">
                          <span
                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-block ${
                              item.terpilihMBG
                                ? 'bg-[#80000f] text-white shadow-sm shadow-[#80000f]/25'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {item.terpilihMBG ? 'Dialokasikan MBG' : 'Pemantauan Rutin'}
                          </span>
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
        subtitle={activePosyanduName}
      />
    </>
  );
}
