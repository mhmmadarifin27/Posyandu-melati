'use client';

import React from 'react';
import { Settings, Upload, RotateCcw, Check, X } from 'lucide-react';
import type { PosyanduKopConfig } from '@/types/posyandu';

interface CustomKopModalProps {
  isOpen: boolean;
  activeTenantName: string;
  kopForm: PosyanduKopConfig;
  setKopForm: React.Dispatch<React.SetStateAction<PosyanduKopConfig>>;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSave: (e: React.FormEvent) => void;
  onReset: () => void;
  onClose: () => void;
}

export default function CustomKopModal({
  isOpen,
  activeTenantName,
  kopForm,
  setKopForm,
  onLogoUpload,
  onSave,
  onReset,
  onClose,
}: CustomKopModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl p-6 sm:p-7 space-y-5 animate-in zoom-in-95 my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#fff0f2] text-[#80000f] flex items-center justify-center font-bold">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Kustomisasi Kop Surat — {activeTenantName}
              </h3>
              <p className="text-xs text-slate-500">
                Sesuaikan identitas lembaga, logo, dan penandatangan dokumen resmi untuk {activeTenantName}.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal kop surat"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-sm font-bold cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSave} className="space-y-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 p-1 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
              <img
                src={kopForm.logoPosyandu || '/images/logo-posyandugo-maroon.png'}
                alt="Logo Kop"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="space-y-1.5 flex-1">
              <label className="font-bold text-slate-800 block">Logo Kop Surat</label>
              <p className="text-[11px] text-slate-500">
                Gunakan logo resmi posyandu Anda untuk dicetak pada lembar A4.
              </p>
              <label className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-[11px] cursor-pointer inline-flex items-center gap-1.5 shadow-2xs">
                <Upload className="w-3.5 h-3.5" />
                <span>Ganti File Logo</span>
                <input type="file" accept="image/*" onChange={onLogoUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Baris 1: Pemerintah Daerah</label>
              <input
                type="text"
                required
                value={kopForm.pemerintahDaerah}
                onChange={(e) => setKopForm({ ...kopForm, pemerintahDaerah: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f] font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Baris 2: Dinas Kesehatan</label>
              <input
                type="text"
                required
                value={kopForm.dinasKesehatan}
                onChange={(e) => setKopForm({ ...kopForm, dinasKesehatan: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f] font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Baris 3: UPTD Puskesmas Pembina</label>
              <input
                type="text"
                required
                value={kopForm.puskesmas}
                onChange={(e) => setKopForm({ ...kopForm, puskesmas: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f] font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Baris 4: Nama Posyandu</label>
              <input
                type="text"
                required
                value={kopForm.namaPosyandu}
                onChange={(e) => setKopForm({ ...kopForm, namaPosyandu: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f] font-bold"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700">Baris 5: Alamat Lengkap &amp; Kode Pos</label>
            <textarea
              rows={2}
              required
              value={kopForm.alamat}
              onChange={(e) => setKopForm({ ...kopForm, alamat: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700">Baris 6: Kontak (Telepon / WhatsApp / Email)</label>
            <input
              type="text"
              required
              value={kopForm.kontak}
              onChange={(e) => setKopForm({ ...kopForm, kontak: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Nama Ketua Posyandu</label>
              <input
                type="text"
                required
                value={kopForm.namaKetua}
                onChange={(e) => setKopForm({ ...kopForm, namaKetua: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Nama Bidan Pembina</label>
              <input
                type="text"
                required
                value={kopForm.namaBidan}
                onChange={(e) => setKopForm({ ...kopForm, namaBidan: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">NIP Bidan Pembina</label>
              <input
                type="text"
                value={kopForm.nipBidan || ''}
                onChange={(e) => setKopForm({ ...kopForm, nipBidan: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 text-[11px] font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset ke Standar Profil</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#80000f] hover:bg-[#66000c] text-white font-bold transition-all shadow-md hover:scale-102 cursor-pointer inline-flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Terapkan Kop Surat</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
