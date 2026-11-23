'use client';

import React from 'react';
import { X, Download, FileSpreadsheet, Baby, HeartPulse, Users, CheckCircle2 } from 'lucide-react';
import type { Balita, PemeriksaanBalita, IbuHamil, Lansia } from '@/types/posyandu';
import { PosyanduStore } from '@/lib/supabase';
import { toast } from '@/components/ui/custom-toast';
import {
  MONTH_NAMES,
  buildBalitaDataset,
  buildBumilDataset,
  buildLansiaDataset,
  downloadExcelSheet,
  downloadCsvFile,
} from '@/lib/export-datasets';
import { getCurrentPeriod } from '@/lib/utils';

interface ExportReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  balitaList: Balita[];
  pemeriksaanList: PemeriksaanBalita[];
  bumilList: IbuHamil[];
  lansiaList?: Lansia[];
  selectedMonth?: number;
  selectedYear?: number;
  posyanduName?: string;
}

export default function ExportReportModal({
  isOpen,
  onClose,
  balitaList,
  pemeriksaanList = [],
  bumilList,
  lansiaList = [],
  selectedMonth,
  selectedYear,
  posyanduName,
}: ExportReportModalProps) {
  if (!isOpen) return null;

  const period = getCurrentPeriod();
  const month = selectedMonth ?? period.month;
  const year = selectedYear ?? period.year;
  const currentMonthName = MONTH_NAMES[month - 1] || 'November';
  const activePosyandu = posyanduName || PosyanduStore.getActivePosyanduName();
  const safeSlug = activePosyandu.replace(/[^a-zA-Z0-9]+/g, '_');

  const handleExport = (type: 'balita' | 'bumil' | 'lansia', format: 'xlsx' | 'csv') => {
    const dateStamp = `${year}_${String(month).padStart(2, '0')}`;
    const periksaLansiaList = type === 'lansia' ? PosyanduStore.getPemeriksaanLansia() : [];

    const config =
      type === 'balita'
        ? {
            dataset: buildBalitaDataset(balitaList, pemeriksaanList, month, year, activePosyandu),
            sheet: 'Data Balita & KMS',
            base: `Data_Balita_Antropometri_${safeSlug}_${dateStamp}`,
          }
        : type === 'bumil'
        ? {
            dataset: buildBumilDataset(bumilList, activePosyandu),
            sheet: 'Data Bumil & KIA',
            base: `Data_Ibu_Hamil_KIA_${safeSlug}_${dateStamp}`,
          }
        : {
            dataset: buildLansiaDataset(lansiaList, periksaLansiaList, activePosyandu),
            sheet: 'Data Lansia PTM',
            base: `Data_Lansia_PTM_${safeSlug}_${dateStamp}`,
          };

    const filename = `${config.base}.${format}`;
    if (format === 'xlsx') {
      downloadExcelSheet(config.dataset, config.sheet, filename);
      toast.success(
        'File Excel (.xlsx) Berhasil Diunduh',
        `File ${filename} telah diunduh dengan proteksi formula & NIK 16 digit utuh.`
      );
    } else {
      downloadCsvFile(config.dataset, filename);
      toast.success(
        'File CSV Berhasil Diunduh',
        `File ${filename} telah diunduh dengan proteksi formula & NIK 16 digit.`
      );
    }
  };

  const cards = [
    {
      type: 'balita' as const,
      title: 'Data Balita & Antropometri KMS',
      countLabel: `${balitaList.length} Balita`,
      badgeCls: 'bg-emerald-100 text-emerald-800',
      iconCls: 'bg-emerald-600',
      icon: <Baby className="w-3.5 h-3.5" />,
      desc: 'Master balita, NIK 16 digit, orang tua, hasil timbang BB/TB, Z-Score WHO, status KMS (N/T/2T/BGM), vitamin A, dan obat cacing.',
    },
    {
      type: 'bumil' as const,
      title: 'Data Ibu Hamil Maternal & LiLA',
      countLabel: `${bumilList.length} Bumil`,
      badgeCls: 'bg-pink-100 text-pink-800',
      iconCls: 'bg-pink-600',
      icon: <HeartPulse className="w-3.5 h-3.5" />,
      desc: 'Data antenatal HPHT, HPL, usia gestasi, pengukuran LiLA, skrining risiko KEK, kadar Hb anemia, dan buku KIA.',
    },
    {
      type: 'lansia' as const,
      title: 'Data Posyandu Lansia & Skrining PTM',
      countLabel: `${lansiaList.length} Lansia`,
      badgeCls: 'bg-blue-100 text-blue-800',
      iconCls: 'bg-blue-600',
      icon: <Users className="w-3.5 h-3.5" />,
      desc: 'Data lansia, tensi hipertensi, skrining gula darah, asam urat, kolesterol total, dan konseling gizi.',
    },
  ];

  return (
    <div className="no-print print:hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-150">
        <div className="p-6 border-b border-[#fce1e4] flex items-center justify-between bg-gradient-to-r from-[#fff5f6] to-white">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#80000f] text-white flex items-center justify-center font-bold shadow-md shadow-[#80000f]/20">
              <FileSpreadsheet className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-extrabold text-slate-900">Ekspor Data {activePosyandu}</h3>
                <span className="px-2 py-0.5 rounded-full bg-[#fce1e4] text-[#80000f] text-[10px] font-bold border border-[#f8c8c8]">
                  {currentMonthName} {year}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Pilih format <strong>Excel (.xlsx)</strong> atau <strong>CSV</strong> dengan sanitasi sel &amp; NIK 16 digit utuh.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Tutup dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs max-h-[70vh] overflow-y-auto">
          {cards.map((card) => (
            <div
              key={card.type}
              className="p-4 bg-slate-50 hover:bg-slate-50/80 border border-slate-200 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3.5 transition-colors"
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-lg ${card.iconCls} text-white flex items-center justify-center text-xs font-bold shrink-0`}>
                    {card.icon}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm">{card.title}</h4>
                  <span className={`px-2 py-0.5 rounded-full ${card.badgeCls} text-[10px] font-bold`}>
                    {card.countLabel}
                  </span>
                </div>
                <p className="text-slate-500 text-[11px] leading-relaxed pl-8">{card.desc}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0 pl-8 md:pl-0">
                <button
                  type="button"
                  onClick={() => handleExport(card.type, 'xlsx')}
                  className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs shadow-sm transition-all cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Unduh Excel (.xlsx)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport(card.type, 'csv')}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[11px] text-emerald-800 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Format <strong>Excel (.xlsx)</strong> otomatis mengatur lebar kolom, mencegah Formula Injection, &amp; menjaga NIK 16 digit.
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-xs transition-colors cursor-pointer shrink-0"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
