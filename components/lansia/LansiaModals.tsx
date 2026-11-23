'use client';

import React, { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import type { Lansia } from '@/types/posyandu';
import { ensureUuid } from '@/lib/supabase';
import { sanitizeText } from '@/lib/utils';
import { toast } from '@/components/ui/custom-toast';

interface AddLansiaRegisterModalProps {
  isOpen: boolean;
  posyanduName: string;
  lansiaList: Lansia[];
  onClose: () => void;
  onSave: (newLansia: Lansia) => void;
  onOpenCheckupExisting: (lansiaId: string) => void;
}

export function AddLansiaRegisterModal({
  isOpen,
  posyanduName,
  lansiaList,
  onClose,
  onSave,
  onOpenCheckupExisting,
}: AddLansiaRegisterModalProps) {
  const [nama, setNama] = useState('');
  const [nik, setNik] = useState('');
  const [jk, setJk] = useState<'L' | 'P'>('L');
  const [tglLahir, setTglLahir] = useState('1955-05-10');
  const [usia, setUsia] = useState(69);
  const [namaKeluarga, setNamaKeluarga] = useState('');
  const [alamat, setAlamat] = useState('');
  const [noHp, setNoHp] = useState('');

  if (!isOpen) return null;

  const duplicateLansia = lansiaList.find(
    (l) =>
      (nik && l.nik.trim() === nik.trim()) ||
      (nama && l.nama.trim().toLowerCase() === nama.trim().toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nik || nik.length !== 16) {
      toast.warning('NIK Tidak Valid', 'NIK Lansia harus 16 digit sesuai e-KTP/Kartu Keluarga.');
      return;
    }
    if (duplicateLansia) {
      toast.error(
        'Data Sudah Terdaftar',
        `Lansia ${duplicateLansia.nama} sudah tercatat dengan NIK ${duplicateLansia.nik}.`
      );
      return;
    }

    const newL: Lansia = {
      id: ensureUuid(),
      nik: sanitizeText(nik),
      nama: sanitizeText(nama),
      jenisKelamin: jk,
      tanggalLahir: tglLahir,
      usiaTahun: usia,
      namaKeluarga: sanitizeText(namaKeluarga),
      alamat: sanitizeText(alamat) || '-',
      noHp: sanitizeText(noHp) || '-',
      posyandu: posyanduName,
      riwayatPenyakit: [],
      createdAt: new Date().toISOString().split('T')[0],
    };

    onSave(newL);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 text-xs max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">Registrasi Lansia Baru</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {duplicateLansia && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-2.5 text-red-800">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-bold">Lansia Sudah Pernah Terdaftar!</div>
              <div className="text-[11px] text-red-700 mt-0.5">
                Lansia <strong>{duplicateLansia.nama}</strong> sudah tercatat dengan NIK{' '}
                <strong>{duplicateLansia.nik}</strong>. Anda tidak perlu mendaftar ulang.
              </div>
              <button
                type="button"
                onClick={() => onOpenCheckupExisting(duplicateLansia.id)}
                className="mt-2 px-3 py-1 rounded-xl bg-red-600 text-white font-bold text-[10px] cursor-pointer"
              >
                Langsung Periksa Kesehatan &rarr;
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              NIK Lansia (16 Digit KTP) <span className="text-red-500">*</span>:
            </label>
            <input
              type="text"
              required
              maxLength={16}
              placeholder="Contoh: 1671041005550001"
              value={nik}
              onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f]"
            />
            <span className="text-[10px] text-slate-400">
              {nik.length}/16 digit {nik.length === 16 ? '✓ Lengkap' : ''}
            </span>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Nama Lengkap Lansia <span className="text-red-500">*</span>:
            </label>
            <input
              type="text"
              required
              placeholder="Nama sesuai KTP"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Jenis Kelamin:</label>
              <select
                value={jk}
                onChange={(e) => setJk(e.target.value as 'L' | 'P')}
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
              >
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Usia (Tahun):</label>
              <input
                type="number"
                required
                min={45}
                max={120}
                value={usia}
                onChange={(e) => setUsia(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Tanggal Lahir:</label>
            <input
              type="date"
              value={tglLahir}
              onChange={(e) => setTglLahir(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Keluarga Pendamping / Anak:</label>
            <input
              type="text"
              required
              placeholder="Nama anak / keluarga yang bertanggung jawab"
              value={namaKeluarga}
              onChange={(e) => setNamaKeluarga(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Alamat:</label>
              <input
                type="text"
                placeholder="RT / RW atau nama jalan"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">No HP / WhatsApp:</label>
              <input
                type="text"
                placeholder="08xxxxxxxxxx"
                value={noHp}
                onChange={(e) => setNoHp(e.target.value)}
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
              disabled={Boolean(duplicateLansia)}
              className="px-5 py-2 rounded-xl bg-[#80000f] hover:bg-[#66000c] disabled:opacity-50 text-white font-bold shadow-md shadow-[#80000f]/20 cursor-pointer"
            >
              Simpan Data Lansia
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface EditLansiaModalProps {
  lansia: Lansia | null;
  onChange: (updated: Lansia) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function EditLansiaModal({ lansia, onChange, onClose, onSubmit }: EditLansiaModalProps) {
  if (!lansia) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 text-xs max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">Edit Data Lansia</h3>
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
              value={lansia.nik}
              onChange={(e) => onChange({ ...lansia, nik: e.target.value.replace(/\D/g, '') })}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-mono tracking-wider"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap Lansia:</label>
            <input
              type="text"
              required
              value={lansia.nama}
              onChange={(e) => onChange({ ...lansia, nama: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Jenis Kelamin:</label>
              <select
                value={lansia.jenisKelamin}
                onChange={(e) => onChange({ ...lansia, jenisKelamin: e.target.value as 'L' | 'P' })}
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
              >
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Usia (Tahun):</label>
              <input
                type="number"
                required
                value={lansia.usiaTahun}
                onChange={(e) => onChange({ ...lansia, usiaTahun: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Keluarga Pendamping:</label>
            <input
              type="text"
              required
              value={lansia.namaKeluarga}
              onChange={(e) => onChange({ ...lansia, namaKeluarga: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Alamat:</label>
              <input
                type="text"
                value={lansia.alamat}
                onChange={(e) => onChange({ ...lansia, alamat: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">No HP:</label>
              <input
                type="text"
                value={lansia.noHp}
                onChange={(e) => onChange({ ...lansia, noHp: e.target.value })}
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
