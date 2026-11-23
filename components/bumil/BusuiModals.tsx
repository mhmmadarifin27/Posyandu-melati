'use client';

import React, { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import type { IbuMenyusui } from '@/types/posyandu';
import { ensureUuid } from '@/lib/supabase';
import { sanitizeText } from '@/lib/utils';
import { toast } from '@/components/ui/custom-toast';

interface AddBusuiModalProps {
  isOpen: boolean;
  posyanduName: string;
  busuiList: IbuMenyusui[];
  onClose: () => void;
  onSave: (newBusui: IbuMenyusui) => void;
}

export function AddBusuiModal({ isOpen, posyanduName, busuiList, onClose, onSave }: AddBusuiModalProps) {
  const [namaBusui, setNamaBusui] = useState('');
  const [nikBusui, setNikBusui] = useState('');
  const [suamiBusui, setSuamiBusui] = useState('');
  const [namaBayi, setNamaBayi] = useState('');
  const [usiaBayi, setUsiaBayi] = useState(3);
  const [lilaBusui, setLilaBusui] = useState(22.8);
  const [asiEksklusif, setAsiEksklusif] = useState(true);
  const [keluhanBusui, setKeluhanBusui] = useState('');
  const [alamatBusui, setAlamatBusui] = useState('');
  const [noHpBusui, setNoHpBusui] = useState('');

  if (!isOpen) return null;

  const duplicateBusui = busuiList.find(
    (b) =>
      (nikBusui && b.nik.trim() === nikBusui.trim()) ||
      (namaBusui && b.nama.trim().toLowerCase() === namaBusui.trim().toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nikBusui || nikBusui.length !== 16) {
      toast.warning('NIK Tidak Valid', 'NIK Ibu Menyusui wajib 16 digit angka sesuai KTP/KK.');
      return;
    }
    if (duplicateBusui) {
      toast.error(
        'Data Sudah Terdaftar',
        `Ibu ${duplicateBusui.nama} sudah terdaftar dengan NIK ${duplicateBusui.nik}.`
      );
      return;
    }

    const newB: IbuMenyusui = {
      id: ensureUuid(),
      nik: sanitizeText(nikBusui),
      nama: sanitizeText(namaBusui),
      tanggalLahir: '1997-01-01',
      namaSuami: sanitizeText(suamiBusui),
      alamat: sanitizeText(alamatBusui) || '-',
      posyandu: posyanduName,
      noHp: sanitizeText(noHpBusui) || '-',
      namaBayi: sanitizeText(namaBayi),
      usiaBayiBulan: usiaBayi,
      statusAsiEksklusif: asiEksklusif,
      lila: lilaBusui,
      statusKEK: lilaBusui < 23.5,
      vitaminANifas: true,
      konsumsiTTD: 30,
      keluhan: sanitizeText(keluhanBusui) || '-',
      desilEkonomi: 2,
      createdAt: new Date().toISOString().split('T')[0],
    };

    onSave(newB);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 text-xs max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">Registrasi Ibu Menyusui Baru</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {duplicateBusui && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-2.5 text-red-800">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-bold">Data Sudah Pernah Terdaftar!</div>
              <div className="text-[11px] text-red-700 mt-0.5">
                Ibu <strong>{duplicateBusui.nama}</strong> sudah tercatat dengan NIK{' '}
                <strong>{duplicateBusui.nik}</strong>. Anda tidak perlu mendaftar ulang.
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              NIK Ibu Menyusui (16 Digit) <span className="text-red-500">*</span>:
            </label>
            <input
              type="text"
              required
              maxLength={16}
              placeholder="Contoh: 1671044502970002"
              value={nikBusui}
              onChange={(e) => setNikBusui(e.target.value.replace(/\D/g, ''))}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-mono tracking-wider focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] focus:outline-none"
            />
            <span className="text-[10px] text-slate-400">
              {nikBusui.length}/16 digit {nikBusui.length === 16 ? '✓ Lengkap' : ''}
            </span>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Nama Lengkap Ibu Menyusui <span className="text-red-500">*</span>:
            </label>
            <input
              type="text"
              required
              value={namaBusui}
              onChange={(e) => setNamaBusui(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Suami:</label>
              <input
                type="text"
                required
                value={suamiBusui}
                onChange={(e) => setSuamiBusui(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Bayi:</label>
              <input
                type="text"
                required
                value={namaBayi}
                onChange={(e) => setNamaBayi(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Usia Bayi (Bulan):</label>
              <input
                type="number"
                required
                min={0}
                max={24}
                value={usiaBayi}
                onChange={(e) => setUsiaBayi(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">LiLA Ibu (cm):</label>
              <input
                type="number"
                step="0.1"
                required
                value={lilaBusui}
                onChange={(e) => setLilaBusui(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Alamat Domisili:</label>
              <input
                type="text"
                placeholder="RT / RW"
                value={alamatBusui}
                onChange={(e) => setAlamatBusui(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nomor HP / WA:</label>
              <input
                type="text"
                placeholder="08xxxxxxxxxx"
                value={noHpBusui}
                onChange={(e) => setNoHpBusui(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={asiEksklusif}
                onChange={(e) => setAsiEksklusif(e.target.checked)}
                className="rounded text-[#80000f] focus:ring-[#80000f] w-4 h-4"
              />
              <span>Status ASI Eksklusif (Hanya Diberi ASI Saja)</span>
            </label>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Keluhan Laktasi / Fisik:</label>
            <input
              type="text"
              placeholder="Contoh: Produksi ASI lancar / berkurang"
              value={keluhanBusui}
              onChange={(e) => setKeluhanBusui(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={Boolean(duplicateBusui)}
              className="px-5 py-2 rounded-xl bg-[#80000f] hover:bg-[#66000c] disabled:opacity-50 text-white font-bold shadow-md shadow-[#80000f]/20 cursor-pointer"
            >
              Simpan Data Ibu Menyusui
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface EditBusuiModalProps {
  busui: IbuMenyusui | null;
  onChange: (updated: IbuMenyusui) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function EditBusuiModal({ busui, onChange, onClose, onSubmit }: EditBusuiModalProps) {
  if (!busui) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 text-xs max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">Edit Data Ibu Menyusui</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">NIK (16 Digit):</label>
            <input
              type="text"
              required
              maxLength={16}
              value={busui.nik}
              onChange={(e) => onChange({ ...busui, nik: e.target.value.replace(/\D/g, '') })}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-mono tracking-wider"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nama Ibu Menyusui:</label>
            <input
              type="text"
              required
              value={busui.nama}
              onChange={(e) => onChange({ ...busui, nama: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Suami:</label>
              <input
                type="text"
                required
                value={busui.namaSuami}
                onChange={(e) => onChange({ ...busui, namaSuami: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Bayi:</label>
              <input
                type="text"
                required
                value={busui.namaBayi}
                onChange={(e) => onChange({ ...busui, namaBayi: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Usia Bayi (Bulan):</label>
              <input
                type="number"
                required
                value={busui.usiaBayiBulan}
                onChange={(e) => onChange({ ...busui, usiaBayiBulan: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">LiLA Ibu (cm):</label>
              <input
                type="number"
                step="0.1"
                required
                value={busui.lila}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  onChange({ ...busui, lila: val, statusKEK: val < 23.5 });
                }}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={busui.statusAsiEksklusif}
                onChange={(e) => onChange({ ...busui, statusAsiEksklusif: e.target.checked })}
                className="rounded text-[#80000f] focus:ring-[#80000f] w-4 h-4"
              />
              <span>Status ASI Eksklusif</span>
            </label>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Keluhan Laktasi:</label>
            <input
              type="text"
              value={busui.keluhan}
              onChange={(e) => onChange({ ...busui, keluhan: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#80000f] hover:bg-[#66000c] text-white font-bold shadow-md shadow-[#80000f]/20 cursor-pointer"
            >
              Perbarui Data
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
