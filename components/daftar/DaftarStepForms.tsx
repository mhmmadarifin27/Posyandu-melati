'use client';

import React from 'react';
import {
  Building2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Upload,
  Eye,
  EyeOff,
  Phone,
  Mail,
  Lock,
  User,
  ChevronDown,
  ChevronUp,
  FileCheck2,
} from 'lucide-react';

export interface DaftarStep1Props {
  namaPosyandu: string;
  setNamaPosyandu: (v: string) => void;
  puskesmas: string;
  setPuskesmas: (v: string) => void;
  rw: string;
  setRw: (v: string) => void;
  kelurahan: string;
  setKelurahan: (v: string) => void;
  kotaKab: string;
  setKotaKab: (v: string) => void;
  showAdvanced: boolean;
  setShowAdvanced: (v: boolean) => void;
  alamatKustom: string;
  setAlamatKustom: (v: string) => void;
  logoFileName: string;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onNext: (e: React.FormEvent) => void;
}

export function DaftarStep1Form(props: DaftarStep1Props) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
      <div className="flex items-center gap-3 pb-5 mb-5 border-b border-slate-100">
        <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#80000f] flex items-center justify-center font-bold">
          <Building2 className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Identitas Posyandu &amp; Wilayah Kerja
          </h2>
          <p className="text-xs text-slate-500">
            Data ini digunakan untuk identitas unit dan format KOP surat laporan resmi.
          </p>
        </div>
      </div>

      <form onSubmit={props.onNext} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Nama Unit Posyandu <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              placeholder="Contoh: Posyandu Melati / Posyandu Mawar Indah"
              value={props.namaPosyandu}
              onChange={(e) => props.setNamaPosyandu(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] text-sm font-medium transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            UPTD Puskesmas Pembina <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              placeholder="Contoh: UPTD Puskesmas Pembina / Puskesmas Sako"
              value={props.puskesmas}
              onChange={(e) => props.setPuskesmas(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] text-sm font-medium transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Rukun Warga (RW) <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: 03"
              value={props.rw}
              onChange={(e) => props.setRw(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] text-sm font-medium transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Kelurahan / Desa <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Sukamaju"
              value={props.kelurahan}
              onChange={(e) => props.setKelurahan(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] text-sm font-medium transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Kota / Kabupaten <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Kota Palembang"
              value={props.kotaKab}
              onChange={(e) => props.setKotaKab(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] text-sm font-medium transition-all"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => props.setShowAdvanced(!props.showAdvanced)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#80000f] transition-colors cursor-pointer"
          >
            {props.showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            <span>Opsi Tambahan: Logo Kustom &amp; Alamat Posko (Opsional)</span>
          </button>

          {props.showAdvanced && (
            <div className="mt-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3 transition-all">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Alamat Spesifik Posko / Balai Pertemuan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Jl. Melati No. 12, Balai Warga RW 03"
                  value={props.alamatKustom}
                  onChange={(e) => props.setAlamatKustom(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f]"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Bila dikosongkan, sistem otomatis membuatkan alamat berdasarkan RW &amp; Kelurahan.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Logo Kustom Posyandu (PNG / JPG, Maks 2 MB)
                </label>
                <div className="flex items-center gap-3">
                  <label className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer flex items-center gap-1.5 transition-colors">
                    <Upload className="w-3.5 h-3.5 text-slate-500" />
                    <span>{props.logoFileName ? 'Ganti Logo' : 'Pilih Berkas Logo'}</span>
                    <input type="file" accept="image/*" onChange={props.onLogoUpload} className="hidden" />
                  </label>
                  {props.logoFileName ? (
                    <span className="text-xs text-emerald-700 font-semibold truncate max-w-xs">
                      ✓ {props.logoFileName}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">
                      (Opsional, default menggunakan lambang resmi Posyandu)
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-[#80000f] hover:bg-[#9c0013] text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-rose-950/20 flex items-center gap-2 cursor-pointer transition-all hover:scale-101 active:scale-99"
          >
            <span>Lanjut ke Akun Admin</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

export interface DaftarStep2Props {
  namaPosyandu: string;
  puskesmas: string;
  rw: string;
  kelurahan: string;
  namaKetua: string;
  setNamaKetua: (v: string) => void;
  noWhatsapp: string;
  setNoWhatsapp: (v: string) => void;
  emailAdmin: string;
  setEmailAdmin: (v: string) => void;
  passwordAdmin: string;
  setPasswordAdmin: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  isSubmitting: boolean;
  onBack: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function DaftarStep2Form(props: DaftarStep2Props) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
      <div className="flex items-center gap-3 pb-5 mb-5 border-b border-slate-100">
        <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#80000f] flex items-center justify-center font-bold">
          <User className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Akun Admin Posyandu &amp; Kredensial Login
          </h2>
          <p className="text-xs text-slate-500">
            Akun ini digunakan untuk login dan mengelola seluruh layanan posyandu Anda.
          </p>
        </div>
      </div>

      <form onSubmit={props.onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Nama Ketua / Penanggung Jawab Posyandu <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              placeholder="Contoh: Ny. Anisa Rahmawati"
              value={props.namaKetua}
              onChange={(e) => props.setNamaKetua(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] text-sm font-medium transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Nomor WhatsApp Aktif <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="tel"
              required
              placeholder="Contoh: 081367895678"
              value={props.noWhatsapp}
              onChange={(e) => props.setNoWhatsapp(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] text-sm font-medium transition-all"
            />
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Digunakan untuk nomor kontak resmi pada KOP surat laporan posyandu.
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Email Akun Admin <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              placeholder="Contoh: admin.melati@posyandu.id"
              value={props.emailAdmin}
              onChange={(e) => props.setEmailAdmin(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] text-sm font-medium transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Kata Sandi (Min. 6 Karakter) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={props.showPassword ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Masukkan kata sandi"
                value={props.passwordAdmin}
                onChange={(e) => props.setPasswordAdmin(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] text-sm font-medium transition-all"
              />
              <button
                type="button"
                onClick={() => props.setShowPassword(!props.showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {props.showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Ulangi Kata Sandi <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={props.showPassword ? 'text' : 'password'}
                required
                placeholder="Ulangi kata sandi"
                value={props.confirmPassword}
                onChange={(e) => props.setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] text-sm font-medium transition-all"
              />
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1 mt-3">
          <div className="font-bold text-slate-800 flex items-center gap-1.5 mb-1">
            <FileCheck2 className="w-4 h-4 text-[#80000f]" />
            <span>Rangkuman Pendaftaran</span>
          </div>
          <p>
            &bull; Unit Posyandu: <strong className="text-slate-900">{props.namaPosyandu}</strong> (RW {props.rw}, Kel.{' '}
            {props.kelurahan})
          </p>
          <p>
            &bull; Puskesmas Pembina: <strong className="text-slate-900">{props.puskesmas}</strong>
          </p>
          <p>
            &bull; Kontak WhatsApp: <strong className="text-slate-900">{props.noWhatsapp || '-'}</strong>
          </p>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={props.onBack}
            className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Wilayah</span>
          </button>
          <button
            type="submit"
            disabled={props.isSubmitting}
            className="px-7 py-3 rounded-xl bg-[#80000f] hover:bg-[#9c0013] text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-rose-950/20 flex items-center gap-2 cursor-pointer transition-all hover:scale-101 active:scale-99 disabled:opacity-50"
          >
            {props.isSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Memproses Pendaftaran...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Daftarkan Posyandu Sekarang</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
