'use client';

import React from 'react';
import { Calculator, Sparkles, X } from 'lucide-react';
import type { SAWStepDetail } from '@/types/posyandu';

interface SAWCalculationModalProps {
  isOpen: boolean;
  onClose: () => void;
  stepDetail: SAWStepDetail | null;
  subtitle?: string;
}

export default function SAWCalculationModal({
  isOpen,
  onClose,
  stepDetail,
  subtitle,
}: SAWCalculationModalProps) {
  if (!isOpen || !stepDetail) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-[#fce1e4] w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden text-xs">
        <div className="p-5 sm:p-6 border-b border-[#fce1e4] flex items-center justify-between bg-[#fff5f6]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#fce1e4] text-[#80000f] flex items-center justify-center font-bold shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Transparansi Langkah Perhitungan Metode SAW
              </h3>
              {subtitle && (
                <p className="text-xs text-slate-500 mt-0.5">
                  Simple Additive Weighting &bull; {subtitle}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal perhitungan SAW"
            className="w-8 h-8 rounded-full bg-white hover:bg-[#fce1e4] text-slate-500 hover:text-[#80000f] flex items-center justify-center transition-colors cursor-pointer border border-[#fce1e4]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-slate-700">
          {/* Rumus Matematis */}
          <div className="p-4 bg-[#fff5f6] rounded-2xl border border-[#fce1e4] space-y-2">
            <div className="font-bold text-[#80000f] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#80000f]" />
              <span>Formula Matematis Simple Additive Weighting (SAW):</span>
            </div>
            <p className="text-slate-700 leading-relaxed">
              1. <strong>Normalisasi Matriks Keputusan (R):</strong>{' '}
              <code className="font-mono bg-white px-2 py-0.5 rounded border border-[#fce1e4] text-[#80000f]">
                R<sub>ij</sub> = x<sub>ij</sub> / max(x<sub>j</sub>)
              </code>{' '}
              (kriteria benefit).
              <br />
              2. <strong>Nilai Preferensi Akhir (V<sub>i</sub>):</strong>{' '}
              <code className="font-mono bg-white px-2 py-0.5 rounded border border-[#fce1e4] text-[#80000f]">
                V<sub>i</sub> = &Sigma; (w<sub>j</sub> &times; R<sub>ij</sub>)
              </code>
              , dengan w<sub>j</sub> adalah bobot kriteria.
            </p>
          </div>

          {/* 1. Matriks Keputusan (X) */}
          <div>
            <h4 className="font-bold text-slate-800 mb-2">1. Matriks Keputusan (X):</h4>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left font-mono text-[11px]">
                <thead className="bg-slate-100 font-sans font-bold text-slate-700">
                  <tr>
                    <th className="p-2.5">Alternatif</th>
                    {stepDetail.kriteria.map((c) => (
                      <th key={c.kode} className="p-2.5 text-right">
                        {c.kode}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stepDetail.alternatif.map((alt, i) => (
                    <tr key={`${alt}-${i}`}>
                      <td className="p-2.5 font-sans font-medium text-slate-900">{alt}</td>
                      {stepDetail.matriksKeputusan[i]?.map((v, j) => (
                        <td key={j} className="p-2.5 text-right">
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. Matriks Normalisasi (R) */}
          <div>
            <h4 className="font-bold text-slate-800 mb-2">2. Matriks Normalisasi (R):</h4>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left font-mono text-[11px]">
                <thead className="bg-slate-100 font-sans font-bold text-slate-700">
                  <tr>
                    <th className="p-2.5">Alternatif</th>
                    {stepDetail.kriteria.map((c) => (
                      <th key={c.kode} className="p-2.5 text-right">
                        {c.kode}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stepDetail.alternatif.map((alt, i) => (
                    <tr key={`${alt}-${i}`}>
                      <td className="p-2.5 font-sans font-medium text-slate-900">{alt}</td>
                      {stepDetail.matriksNormalisasi[i]?.map((v, j) => (
                        <td key={j} className="p-2.5 text-right text-[#80000f] font-semibold">
                          {v.toFixed(4)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3. Skor Preferensi Akhir */}
          <div>
            <h4 className="font-bold text-slate-800 mb-2">
              3. Skor Preferensi Akhir (V<sub>i</sub>) &amp; Ranking:
            </h4>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-slate-100 font-bold text-slate-700">
                  <tr>
                    <th className="p-2.5 w-16 text-center">Rank</th>
                    <th className="p-2.5">Nama Sasaran</th>
                    <th className="p-2.5 text-right font-mono">
                      Nilai V<sub>i</sub>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stepDetail.skorAkhir.slice(0, 20).map((s) => (
                    <tr key={s.id} className={s.rank === 1 ? 'bg-amber-50 font-bold' : ''}>
                      <td className="p-2.5 text-center font-bold">#{s.rank}</td>
                      <td className="p-2.5 font-medium text-slate-900">{s.nama}</td>
                      <td className="p-2.5 text-right font-mono font-bold text-[#80000f]">
                        {s.skor.toFixed(4)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#80000f] hover:bg-[#66000c] text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
            >
              Tutup Rincian
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
