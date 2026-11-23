'use client';

import React, { useState } from 'react';
import { Building2, Upload, Image as ImageIcon, X } from 'lucide-react';
import type { PosyanduTenant } from '@/types/posyandu';
import { ensureUuid } from '@/lib/supabase';
import { compressImageFile, sanitizeText } from '@/lib/utils';
import { toast } from '@/components/ui/custom-toast';

const DEFAULT_LOGO = '/images/logo-posyandugo-maroon.png';

interface PosyanduFormModalProps {
  isOpen: boolean;
  editingTenant: PosyanduTenant | null;
  nextKode: string;
  onClose: () => void;
  onSave: (tenant: PosyanduTenant, isEdit: boolean) => void;
}

export default function PosyanduFormModal({
  isOpen,
  editingTenant,
  nextKode,
  onClose,
  onSave,
}: PosyanduFormModalProps) {
  const [formKode, setFormKode] = useState(editingTenant?.kode || nextKode);
  const [formNama, setFormNama] = useState(editingTenant?.nama || '');
  const [formLogo, setFormLogo] = useState(editingTenant?.logo || DEFAULT_LOGO);
  const [formPemda, setFormPemda] = useState(editingTenant?.pemerintahDaerah || 'Pemerintah Kota Palembang');
  const [formDinkes, setFormDinkes] = useState(editingTenant?.dinasKesehatan || 'Dinas Kesehatan Kota Palembang');
  const [formPuskesmas, setFormPuskesmas] = useState(editingTenant?.puskesmas || 'UPTD Puskesmas Pembina');
  const [formProvinsi, setFormProvinsi] = useState(editingTenant?.provinsi || 'Sumatera Selatan');
  const [formKotaKab, setFormKotaKab] = useState(editingTenant?.kotaKab || 'Kota Palembang');
  const [formKecamatan, setFormKecamatan] = useState(editingTenant?.kecamatan || 'Kecamatan Sako');
  const [formKelurahan, setFormKelurahan] = useState(editingTenant?.kelurahan || 'Sukamaju');
  const [formRw, setFormRw] = useState(editingTenant?.rw || '');
  const [formRt, setFormRt] = useState(editingTenant?.rt || '01');
  const [formAlamat, setFormAlamat] = useState(editingTenant?.alamat || '');
  const [formKodePos, setFormKodePos] = useState(editingTenant?.kodePos || '30164');
  const [formKetua, setFormKetua] = useState(editingTenant?.namaKetua || '');
  const [formBidan, setFormBidan] = useState(editingTenant?.namaBidan || 'Bdn. Siti Rahma, S.Tr.Keb');
  const [formNoHp, setFormNoHp] = useState(editingTenant?.noHp || '');
  const [formEmail, setFormEmail] = useState(editingTenant?.email || '');

  if (!isOpen) return null;

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.warning('Format Salah', 'Pilih berkas gambar (PNG, JPG, atau WEBP).');
      return;
    }
    try {
      const compressedDataUrl = await compressImageFile(file, 300, 300, 0.85);
      setFormLogo(compressedDataUrl);
      toast.success('Logo Dipilih', 'Logo berhasil dimuat.');
    } catch {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setFormLogo(event.target.result as string);
          toast.success('Logo Dipilih', 'Logo berhasil dimuat.');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNama = sanitizeText(formNama);
    const cleanRw = sanitizeText(formRw);
    if (!cleanNama || !cleanRw) {
      toast.warning('Validasi Gagal', 'Mohon lengkapi Nama Posyandu dan nomor RW.');
      return;
    }

    const payload: PosyanduTenant = {
      id: editingTenant ? editingTenant.id : ensureUuid(),
      kode: sanitizeText(formKode) || nextKode,
      nama: cleanNama,
      logo: formLogo || DEFAULT_LOGO,
      pemerintahDaerah: sanitizeText(formPemda) || 'Pemerintah Daerah',
      dinasKesehatan: sanitizeText(formDinkes) || 'Dinas Kesehatan',
      puskesmas: sanitizeText(formPuskesmas) || 'Puskesmas Pembina',
      provinsi: sanitizeText(formProvinsi),
      kotaKab: sanitizeText(formKotaKab),
      kecamatan: sanitizeText(formKecamatan),
      kelurahan: sanitizeText(formKelurahan),
      rw: cleanRw,
      rt: sanitizeText(formRt) || '01',
      alamat: sanitizeText(formAlamat),
      kodePos: sanitizeText(formKodePos),
      namaKetua: sanitizeText(formKetua),
      namaBidan: sanitizeText(formBidan),
      noHp: sanitizeText(formNoHp),
      email: sanitizeText(formEmail).toLowerCase(),
      createdAt: editingTenant?.createdAt || new Date().toISOString().split('T')[0],
    };

    onSave(payload, Boolean(editingTenant));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl p-6 sm:p-7 space-y-5 animate-in zoom-in-95 my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#fff0f2] text-[#80000f] flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {editingTenant ? 'Edit Unit Posyandu' : 'Daftarkan Posyandu Manual'}
              </h3>
              <p className="text-xs text-slate-500">
                Masukkan detail profil, logo kustom, dan wilayah operasional unit posyandu.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-sm font-bold cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Upload Logo Posyandu */}
          <div className="p-4 rounded-2xl bg-[#fff5f6] border border-[#fce1e4] flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white border border-[#fce1e4] p-1 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
              {formLogo ? (
                <img src={formLogo} alt="Logo Posyandu" className="w-full h-full object-contain" />
              ) : (
                <ImageIcon className="w-6 h-6 text-[#80000f]" />
              )}
            </div>
            <div className="space-y-1.5 flex-1">
              <label className="font-bold text-slate-800 block">Logo Posyandu Kustom</label>
              <p className="text-[11px] text-slate-500">
                Unggah logo resmi posyandu Anda (PNG/JPG, maks 2 MB) untuk ditampilkan di kartu &amp; kop surat.
              </p>
              <div className="flex items-center gap-2">
                <label className="px-3 py-1.5 rounded-lg bg-white border border-[#fce1e4] hover:bg-[#fff0f2] text-[#80000f] font-bold text-[11px] cursor-pointer inline-flex items-center gap-1.5 shadow-2xs">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Pilih File Logo</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                {formLogo && formLogo !== DEFAULT_LOGO && (
                  <button
                    type="button"
                    onClick={() => setFormLogo(DEFAULT_LOGO)}
                    className="text-[11px] text-slate-500 hover:underline cursor-pointer"
                  >
                    Reset ke Standar
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Identitas Utama */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Kode Posyandu</label>
              <input
                type="text"
                required
                value={formKode}
                onChange={(e) => setFormKode(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Nama Posyandu</label>
              <input
                type="text"
                required
                placeholder="Contoh: Posyandu Kasih Ibu"
                value={formNama}
                onChange={(e) => setFormNama(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Puskesmas Pembina</label>
              <input
                type="text"
                required
                value={formPuskesmas}
                onChange={(e) => setFormPuskesmas(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Dinas Kesehatan</label>
              <input
                type="text"
                value={formDinkes}
                onChange={(e) => setFormDinkes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Pemerintah Daerah (Kota/Kab)</label>
              <input
                type="text"
                value={formPemda}
                onChange={(e) => setFormPemda(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Provinsi</label>
              <input
                type="text"
                value={formProvinsi}
                onChange={(e) => setFormProvinsi(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Kota / Kabupaten</label>
              <input
                type="text"
                value={formKotaKab}
                onChange={(e) => setFormKotaKab(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Kecamatan</label>
              <input
                type="text"
                value={formKecamatan}
                onChange={(e) => setFormKecamatan(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Kelurahan / Desa</label>
              <input
                type="text"
                required
                value={formKelurahan}
                onChange={(e) => setFormKelurahan(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">RW / RT</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  required
                  placeholder="RW 03"
                  value={formRw}
                  onChange={(e) => setFormRw(e.target.value)}
                  className="w-1/2 px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f] text-center font-bold"
                />
                <input
                  type="text"
                  placeholder="RT 01"
                  value={formRt}
                  onChange={(e) => setFormRt(e.target.value)}
                  className="w-1/2 px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f] text-center font-bold"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-3 space-y-1">
              <label className="font-bold text-slate-700">Alamat Balai Posyandu</label>
              <input
                type="text"
                required
                placeholder="Contoh: Balai Pertemuan RW 03, Jl. Melati Raya No. 12"
                value={formAlamat}
                onChange={(e) => setFormAlamat(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Kode Pos</label>
              <input
                type="text"
                value={formKodePos}
                onChange={(e) => setFormKodePos(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:bg-white focus:outline-none focus:border-[#80000f] text-center"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Nama Ketua Posyandu</label>
              <input
                type="text"
                required
                placeholder="Ny. Anisa Rahmawati"
                value={formKetua}
                onChange={(e) => setFormKetua(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Bidan Pembina Wilayah</label>
              <input
                type="text"
                value={formBidan}
                onChange={(e) => setFormBidan(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">No. WhatsApp / Telepon</label>
              <input
                type="text"
                required
                placeholder="0812xxxx"
                value={formNoHp}
                onChange={(e) => setFormNoHp(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Email Resmi Posyandu (Opsional)</label>
              <input
                type="email"
                placeholder="posyandu@example.com"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#80000f]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#80000f] hover:bg-[#66000c] text-white font-bold transition-all shadow-md hover:scale-102 cursor-pointer"
            >
              {editingTenant ? 'Simpan Perubahan' : 'Daftarkan Posyandu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
