'use client';

import React, { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import type { IbuHamil } from '@/types/posyandu';
import { ensureUuid } from '@/lib/supabase';
import { sanitizeText } from '@/lib/utils';
import { toast } from '@/components/ui/custom-toast';

function getDefaultHpl(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 4);
  return d.toISOString().split('T')[0];
}

interface AddBumilModalProps {
  isOpen: boolean;
  posyanduName: string;
  bumilList: IbuHamil[];
  onClose: () => void;
  onSave: (newBumil: IbuHamil) => void;
}

export function AddBumilModal({ isOpen, posyanduName, bumilList, onClose, onSave }: AddBumilModalProps) {
  const [namaBumil, setNamaBumil] = useState('');
  const [nikBumil, setNikBumil] = useState('');
  const [suamiBumil, setSuamiBumil] = useState('');
  const [usiaMinggu, setUsiaMinggu] = useState(20);
  const [lilaBumil, setLilaBumil] = useState(22.5);
  const [hbBumil, setHbBumil] = useState(10.5);
  const [alamatBumil, setAlamatBumil] = useState('');
  const [noHpBumil, setNoHpBumil] = useState('');
  const [hplBumil, setHplBumil] = useState(getDefaultHpl);

  if (!isOpen) return null;

  const duplicateBumil = bumilList.find(
    (b) =>
      (nikBumil && b.nik.trim() === nikBumil.trim()) ||
      (namaBumil && b.nama.trim().toLowerCase() === namaBumil.trim().toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nikBumil || nikBumil.length !== 16) {
      toast.warning('NIK Tidak Valid', 'NIK Ibu Hamil wajib 16 digit angka sesuai KTP/KK.');
      return;
    }
    if (duplicateBumil) {
      toast.error(
        'Data Sudah Terdaftar',
        `Ibu ${duplicateBumil.nama} sudah terdaftar dengan NIK ${duplicateBumil.nik}.`
      );
      return;
    }

    const newB: IbuHamil = {
      id: ensureUuid(),
      nik: sanitizeText(nikBumil),
      nama: sanitizeText(namaBumil),
      tanggalLahir: '1996-01-01',
      namaSuami: sanitizeText(suamiBumil),
      alamat: sanitizeText(alamatBumil) || '-',
      posyandu: posyanduName,
      noHp: sanitizeText(noHpBumil) || '-',
      hpht: new Date().toISOString().split('T')[0],
      hpl: hplBumil,
      usiaKehamilanMinggu: usiaMinggu,
      gravida: 1,
      partus: 0,
      abortus: 0,
      lilaAwal: lilaBumil,
      lilaSaatIni: lilaBumil,
      hb: hbBumil,
      statusKEK: lilaBumil < 23.5,
      statusAnemia: hbBumil < 11,
      desilEkonomi: 2,
      bukuKIA: true,
      konsumsiTTD: 30,
    };

    onSave(newB);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 text-xs max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">Registrasi Ibu Hamil Baru</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {duplicateBumil && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-2.5 text-red-800">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-bold">Data Sudah Pernah Terdaftar!</div>
              <div className="text-[11px] text-red-700 mt-0.5">
                Ibu <strong>{duplicateBumil.nama}</strong> sudah tercatat dengan NIK{' '}
                <strong>{duplicateBumil.nik}</strong>. Anda tidak perlu mendaftar ulang.
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              NIK Ibu Hamil (16 Digit KTP) <span className="text-red-500">*</span>:
            </label>
            <input
              type="text"
              required
              maxLength={16}
              placeholder="Contoh: 1671044502960001"
              value={nikBumil}
              onChange={(e) => setNikBumil(e.target.value.replace(/\D/g, ''))}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-mono tracking-wider focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] focus:outline-none"
            />
            <span className="text-[10px] text-slate-400">
              {nikBumil.length}/16 digit {nikBumil.length === 16 ? '✓ Lengkap' : ''}
            </span>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Nama Lengkap Ibu Hamil <span className="text-red-500">*</span>:
            </label>
            <input
              type="text"
              required
              placeholder="Nama sesuai KTP"
              value={namaBumil}
              onChange={(e) => setNamaBumil(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nama Suami:</label>
            <input
              type="text"
              required
              placeholder="Nama suami / kepala keluarga"
              value={suamiBumil}
              onChange={(e) => setSuamiBumil(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Usia Kehamilan (Minggu):</label>
              <input
                type="number"
                required
                min={1}
                max={45}
                value={usiaMinggu}
                onChange={(e) => setUsiaMinggu(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">LiLA Awal (cm):</label>
              <input
                type="number"
                step="0.1"
                required
                value={lilaBumil}
                onChange={(e) => setLilaBumil(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kadar Hb (g/dL):</label>
              <input
                type="number"
                step="0.1"
                required
                value={hbBumil}
                onChange={(e) => setHbBumil(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Perkiraan Lahir (HPL):</label>
              <input
                type="date"
                required
                value={hplBumil}
                onChange={(e) => setHplBumil(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Alamat Domisili:</label>
              <input
                type="text"
                placeholder="RT / RW atau nama jalan"
                value={alamatBumil}
                onChange={(e) => setAlamatBumil(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nomor WhatsApp / HP:</label>
              <input
                type="text"
                placeholder="08xxxxxxxxxx"
                value={noHpBumil}
                onChange={(e) => setNoHpBumil(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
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
              disabled={Boolean(duplicateBumil)}
              className="px-5 py-2 rounded-xl bg-[#80000f] hover:bg-[#66000c] disabled:opacity-50 text-white font-bold shadow-md shadow-[#80000f]/20 cursor-pointer"
            >
              Simpan Data Ibu Hamil
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface EditBumilModalProps {
  bumil: IbuHamil | null;
  onChange: (updated: IbuHamil) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function EditBumilModal({ bumil, onChange, onClose, onSubmit }: EditBumilModalProps) {
  if (!bumil) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 text-xs max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">Edit Data Ibu Hamil</h3>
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
              value={bumil.nik}
              onChange={(e) => onChange({ ...bumil, nik: e.target.value.replace(/\D/g, '') })}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-mono tracking-wider"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nama Ibu Hamil:</label>
            <input
              type="text"
              required
              value={bumil.nama}
              onChange={(e) => onChange({ ...bumil, nama: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nama Suami:</label>
            <input
              type="text"
              required
              value={bumil.namaSuami}
              onChange={(e) => onChange({ ...bumil, namaSuami: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Usia Kehamilan (Minggu):</label>
              <input
                type="number"
                required
                value={bumil.usiaKehamilanMinggu}
                onChange={(e) => onChange({ ...bumil, usiaKehamilanMinggu: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">LiLA Saat Ini (cm):</label>
              <input
                type="number"
                step="0.1"
                required
                value={bumil.lilaSaatIni}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  onChange({ ...bumil, lilaSaatIni: val, statusKEK: val < 23.5 });
                }}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kadar Hb (g/dL):</label>
              <input
                type="number"
                step="0.1"
                required
                value={bumil.hb}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  onChange({ ...bumil, hb: val, statusAnemia: val < 11 });
                }}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Perkiraan Lahir (HPL):</label>
              <input
                type="date"
                value={bumil.hpl}
                onChange={(e) => onChange({ ...bumil, hpl: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Alamat:</label>
            <input
              type="text"
              value={bumil.alamat}
              onChange={(e) => onChange({ ...bumil, alamat: e.target.value })}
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
