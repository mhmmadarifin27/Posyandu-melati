'use client';

import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { Balita } from '@/types/posyandu';
import { ensureUuid } from '@/lib/supabase';
import { sanitizeText } from '@/lib/utils';
import { toast } from '@/components/ui/custom-toast';

interface AddBalitaModalProps {
  isOpen: boolean;
  posyanduName: string;
  balitaList: Balita[];
  onClose: () => void;
  onSave: (newBalita: Balita) => void;
  onWeighExisting: (balitaId: string) => void;
}

export function AddBalitaModal({
  isOpen,
  posyanduName,
  balitaList,
  onClose,
  onSave,
  onWeighExisting,
}: AddBalitaModalProps) {
  const [newNama, setNewNama] = useState('');
  const [newNik, setNewNik] = useState('');
  const [newJK, setNewJK] = useState<'L' | 'P'>('L');
  const [newTglLahir, setNewTglLahir] = useState('2024-02-10');
  const [newNamaIbu, setNewNamaIbu] = useState('');
  const [newNamaAyah, setNewNamaAyah] = useState('');
  const [newAlamat, setNewAlamat] = useState('');
  const [newNoHp, setNewNoHp] = useState('');

  if (!isOpen) return null;

  const existingBalitaByNik = newNik.trim()
    ? balitaList.find((b) => b.nik.trim() === newNik.trim())
    : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newNik.trim() || newNik.trim().length < 8) {
      toast.warning('NIK Belum Valid', 'Mohon isi NIK dengan minimal 8-16 digit angka resmi.');
      return;
    }

    if (existingBalitaByNik) {
      toast.warning(
        'NIK Sudah Terdaftar',
        `NIK ${newNik} sudah terdaftar atas nama ananda ${existingBalitaByNik.nama}. Silakan langsung catat penimbangannya.`
      );
      return;
    }

    const newB: Balita = {
      id: ensureUuid(),
      nik: sanitizeText(newNik),
      nama: sanitizeText(newNama),
      jenisKelamin: newJK,
      tanggalLahir: newTglLahir,
      namaIbu: sanitizeText(newNamaIbu),
      namaAyah: sanitizeText(newNamaAyah) || '-',
      alamat: sanitizeText(newAlamat) || '-',
      rt: '01',
      rw: '01',
      posyandu: posyanduName,
      noHp: sanitizeText(newNoHp) || '-',
      desilEkonomi: 2,
      statusBansos: true,
      createdAt: new Date().toISOString().split('T')[0],
    };

    onSave(newB);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg p-6 sm:p-7 space-y-5 text-xs animate-in zoom-in-95 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Registrasi Sasaran Balita Baru</h3>
            <p className="text-xs text-slate-500">
              Masukkan NIK 16 digit anak sebagai identitas unik utama di {posyanduName}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-bold text-slate-900 mb-1">
              Nomor Induk Kependudukan (NIK Balita) <span className="text-red-500">*</span>:
            </label>
            <input
              type="text"
              required
              maxLength={16}
              placeholder="Contoh: 1671041510200001 (16 digit angka)"
              value={newNik}
              onChange={(e) => setNewNik(e.target.value.replace(/\D/g, ''))}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-sm focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] focus:outline-none"
            />
            {existingBalitaByNik && (
              <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 space-y-1">
                <p className="font-bold flex items-center gap-1 text-[11px]">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>NIK Sudah Terdaftar:</span>
                </p>
                <p className="text-[11px]">
                  Ananda <strong>{existingBalitaByNik.nama}</strong> (Ibu: {existingBalitaByNik.namaIbu}) telah ada di
                  data tersimpan. Tidak perlu didaftarkan ulang!
                </p>
                <button
                  type="button"
                  onClick={() => onWeighExisting(existingBalitaByNik.id)}
                  className="mt-1 px-3 py-1 rounded-lg bg-amber-700 text-white font-bold text-[10.5px] hover:bg-amber-800 cursor-pointer"
                >
                  Langsung Timbang {existingBalitaByNik.nama} Bulan Ini
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Nama Lengkap Balita <span className="text-red-500">*</span>:
            </label>
            <input
              type="text"
              required
              placeholder="Nama lengkap anak sesuai Akta / KIA"
              value={newNama}
              onChange={(e) => setNewNama(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Jenis Kelamin:</label>
              <select
                value={newJK}
                onChange={(e) => setNewJK(e.target.value as 'L' | 'P')}
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
              >
                <option value="L">Laki-laki (L)</option>
                <option value="P">Perempuan (P)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tanggal Lahir:</label>
              <input
                type="date"
                required
                value={newTglLahir}
                onChange={(e) => setNewTglLahir(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Nama Ibu Kandung <span className="text-red-500">*</span>:
              </label>
              <input
                type="text"
                required
                placeholder="Nama Ibu"
                value={newNamaIbu}
                onChange={(e) => setNewNamaIbu(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Ayah:</label>
              <input
                type="text"
                placeholder="Nama Ayah"
                value={newNamaAyah}
                onChange={(e) => setNewNamaAyah(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Alamat Domisili:</label>
              <input
                type="text"
                value={newAlamat}
                onChange={(e) => setNewAlamat(e.target.value)}
                placeholder="RT / RW atau nama jalan"
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">No WhatsApp / HP:</label>
              <input
                type="text"
                value={newNoHp}
                onChange={(e) => setNewNoHp(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={Boolean(existingBalitaByNik)}
              className="px-5 py-2 rounded-xl bg-[#80000f] hover:bg-[#66000c] disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold shadow-md shadow-[#80000f]/20 cursor-pointer"
            >
              Simpan Balita
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface EditBalitaModalProps {
  balita: Balita | null;
  onChange: (updated: Balita) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function EditBalitaModal({ balita, onChange, onClose, onSubmit }: EditBalitaModalProps) {
  if (!balita) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg p-6 sm:p-7 space-y-5 text-xs animate-in zoom-in-95 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Edit Data Induk Balita</h3>
            <p className="text-xs text-slate-500">Koreksi NIK, nama, tanggal lahir, atau orang tua balita.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal edit"
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block font-bold text-slate-900 mb-1">
              Nomor Induk Kependudukan (NIK 16 Digit):
            </label>
            <input
              type="text"
              required
              maxLength={16}
              value={balita.nik}
              onChange={(e) => onChange({ ...balita, nik: e.target.value.replace(/\D/g, '') })}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-sm focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap Balita:</label>
            <input
              type="text"
              required
              value={balita.nama}
              onChange={(e) => onChange({ ...balita, nama: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Jenis Kelamin:</label>
              <select
                value={balita.jenisKelamin}
                onChange={(e) => onChange({ ...balita, jenisKelamin: e.target.value as 'L' | 'P' })}
                className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
              >
                <option value="L">Laki-laki (L)</option>
                <option value="P">Perempuan (P)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tanggal Lahir:</label>
              <input
                type="date"
                required
                value={balita.tanggalLahir}
                onChange={(e) => onChange({ ...balita, tanggalLahir: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Ibu Kandung:</label>
              <input
                type="text"
                required
                value={balita.namaIbu}
                onChange={(e) => onChange({ ...balita, namaIbu: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Ayah:</label>
              <input
                type="text"
                value={balita.namaAyah}
                onChange={(e) => onChange({ ...balita, namaAyah: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Alamat Domisili:</label>
              <input
                type="text"
                value={balita.alamat}
                onChange={(e) => onChange({ ...balita, alamat: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">No WhatsApp / HP:</label>
              <input
                type="text"
                value={balita.noHp}
                onChange={(e) => onChange({ ...balita, noHp: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#80000f] hover:bg-[#66000c] text-white font-bold shadow-md shadow-[#80000f]/20 cursor-pointer"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
