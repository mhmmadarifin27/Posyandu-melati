'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowLeft, Check, Sparkles } from 'lucide-react';
import { PosyanduStore, supabase, isSupabaseConfigured, ensureUuid } from '@/lib/supabase';
import type { PosyanduRegistrationRequest } from '@/types/posyandu';
import { toast } from '@/components/ui/custom-toast';
import { compressImageFile, sanitizeText } from '@/lib/utils';
import { DaftarStep1Form, DaftarStep2Form } from '@/components/daftar/DaftarStepForms';
import DaftarSuccessView from '@/components/daftar/DaftarSuccessView';

export default function DaftarPosyanduPage() {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Langkah 1: Profil Posyandu & Wilayah
  const [namaPosyandu, setNamaPosyandu] = useState('');
  const [puskesmas, setPuskesmas] = useState('');
  const [rw, setRw] = useState('');
  const [kelurahan, setKelurahan] = useState('Sukamaju');
  const [kotaKab, setKotaKab] = useState('Kota Palembang');

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [alamatKustom, setAlamatKustom] = useState('');
  const [logoBase64, setLogoBase64] = useState<string>('');
  const [logoFileName, setLogoFileName] = useState('');

  // Langkah 2: Akun Admin & Kredensial
  const [namaKetua, setNamaKetua] = useState('');
  const [noWhatsapp, setNoWhatsapp] = useState('');
  const [emailAdmin, setEmailAdmin] = useState('');
  const [passwordAdmin, setPasswordAdmin] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.warning('Format Salah', 'Harap pilih file gambar (PNG, JPG, atau WEBP).');
      return;
    }

    try {
      const compressedDataUrl = await compressImageFile(file, 300, 300, 0.85);
      setLogoBase64(compressedDataUrl);
      setLogoFileName(file.name);
      toast.success('Logo Dimuat', `Logo ${file.name} siap digunakan untuk KOP Surat.`);
    } catch {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setLogoBase64(result);
        setLogoFileName(file.name);
        toast.success('Logo Dimuat', `Logo ${file.name} siap digunakan untuk KOP Surat.`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNextStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaPosyandu.trim()) {
      toast.warning('Lengkapi Data', 'Nama Posyandu wajib diisi.');
      return;
    }
    if (!puskesmas.trim()) {
      toast.warning('Lengkapi Data', 'Nama Puskesmas Pembina wajib diisi.');
      return;
    }
    if (!rw.trim()) {
      toast.warning('Lengkapi Data', 'Nomor Rukun Warga (RW) wajib diisi.');
      return;
    }
    if (!kelurahan.trim()) {
      toast.warning('Lengkapi Data', 'Kelurahan / Desa wajib diisi.');
      return;
    }
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!namaKetua.trim()) {
      toast.warning('Data Belum Lengkap', 'Nama Ketua / Penanggung Jawab wajib diisi.');
      return;
    }
    if (!noWhatsapp.trim()) {
      toast.warning('Data Belum Lengkap', 'Nomor WhatsApp aktif wajib diisi.');
      return;
    }
    if (!emailAdmin.trim()) {
      toast.warning('Data Belum Lengkap', 'Email akun admin posyandu wajib diisi.');
      return;
    }
    if (passwordAdmin.length < 6) {
      toast.warning('Kata Sandi Lemah', 'Kata sandi minimal 6 karakter.');
      return;
    }
    if (passwordAdmin !== confirmPassword) {
      toast.warning('Kata Sandi Tidak Cocok', 'Konfirmasi kata sandi tidak sama.');
      return;
    }

    setIsSubmitting(true);

    const cleanEmail = sanitizeText(emailAdmin).toLowerCase();
    const cleanPassword = passwordAdmin.trim();
    const cleanNamaPosyandu = sanitizeText(namaPosyandu);
    const cleanPuskesmas = sanitizeText(puskesmas);
    const cleanKelurahan = sanitizeText(kelurahan);
    const cleanKotaKab = sanitizeText(kotaKab) || 'Kota Palembang';
    const cleanNamaKetua = sanitizeText(namaKetua);
    const cleanNoWhatsapp = sanitizeText(noWhatsapp);
    const cleanRw = sanitizeText(rw).replace(/^rw\s*/i, '');
    const cleanAlamat = sanitizeText(alamatKustom) || `Balai Pertemuan RW ${cleanRw}, Kel. ${cleanKelurahan}`;

    let supabaseUserId: string | null = null;

    if (isSupabaseConfigured && supabase) {
      try {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: cleanEmail,
          password: cleanPassword,
          options: {
            data: {
              nama: `Admin ${cleanNamaPosyandu} (${cleanNamaKetua})`,
              role: 'admin_posyandu',
              posyandu: cleanNamaPosyandu,
              no_hp: cleanNoWhatsapp,
            },
          },
        });

        if (authError) {
          const lowerMsg = authError.message.toLowerCase();
          if (lowerMsg.includes('rate limit')) {
            toast.error(
              'Batas Email Supabase Tercapai',
              'Supabase menolak pendaftaran sementara karena batas pengiriman email verifikasi (2 email/jam). Nonaktifkan "Confirm email" di Supabase Dashboard -> Authentication -> Providers -> Email, lalu coba lagi.'
            );
          } else if (lowerMsg.includes('already registered') || lowerMsg.includes('already exists')) {
            toast.error(
              'Email Sudah Terdaftar',
              `Email ${cleanEmail} sudah terdaftar. Silakan gunakan email lain atau langsung login jika akun sudah di-ACC.`
            );
          } else {
            toast.error(
              'Gagal Membuat Akun Autentikasi',
              `Supabase menolak pendaftaran akun: ${authError.message}`
            );
          }
          setIsSubmitting(false);
          return;
        }

        if (!authData?.user) {
          toast.error('Gagal Membuat Akun', 'Server autentikasi tidak mengembalikan data pengguna.');
          setIsSubmitting(false);
          return;
        }

        // Jika email sudah terdaftar saat Confirm Email aktif, Supabase mengembalikan identities kosong
        if (Array.isArray(authData.user.identities) && authData.user.identities.length === 0) {
          toast.error(
            'Email Sudah Terdaftar',
            `Email ${cleanEmail} sudah terdaftar sebelumnya. Gunakan email lain atau hubungi Super Admin.`
          );
          setIsSubmitting(false);
          return;
        }

        supabaseUserId = authData.user.id;
      } catch (authErr: unknown) {
        const msg = authErr instanceof Error ? authErr.message : String(authErr);
        toast.error('Gagal Menghubungi Server Autentikasi', msg);
        setIsSubmitting(false);
        return;
      }
    }

    const newRegistration: PosyanduRegistrationRequest = {
      id: ensureUuid(),
      userId: supabaseUserId || undefined,
      namaPosyandu: cleanNamaPosyandu,
      strataPosyandu: 'Mandiri',
      logoUrl: logoBase64 || undefined,
      puskesmas: cleanPuskesmas,
      provinsi: 'Sumatera Selatan',
      kotaKab: cleanKotaKab,
      kecamatan: 'Kecamatan Sako',
      kelurahan: cleanKelurahan,
      rw: cleanRw,
      rt: '01',
      alamat: cleanAlamat,
      kodePos: '30164',
      namaKetua: cleanNamaKetua,
      noWhatsapp: cleanNoWhatsapp,
      emailAdmin: cleanEmail,
      passwordAdmin: '',
      status: 'pending',
      createdAt: new Date().toISOString().split('T')[0],
      notes: 'Pendaftaran mandiri baru via formulir PosyanduGo. Menunggu verifikasi & ACC Super Admin.',
    };

    const regResult = await PosyanduStore.addRegistrationAsync(newRegistration, supabaseUserId);
    if (!regResult.ok) {
      toast.warning(
        'Catatan Sinkronisasi',
        `Akun terbuat, namun antrean cloud gagal dicatat (${regResult.error}). Super Admin tetap bisa melihat akun Anda dari sinkronisasi profil.`
      );
    }

    setIsSubmitting(false);
    setCurrentStep(3);
    toast.success(
      'Pendaftaran Berhasil Diajukan!',
      'Permohonan Anda sedang dalam proses verifikasi & persetujuan Super Admin Puskesmas.'
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-800 font-sans selection:bg-rose-200 selection:text-rose-900 pb-20">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors shadow-2xs cursor-pointer group"
              title="Kembali ke Beranda"
            >
              <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:-translate-x-0.5 transition-transform" />
              <span>Kembali</span>
            </Link>

            <Link href="/" className="flex items-center gap-3 group cursor-pointer" title="Beranda PosyanduGo">
              <img
                src="/images/logo-posyandugo-maroon.png"
                alt="Logo PosyanduGo"
                className="h-6 sm:h-7 w-auto object-contain transition-transform group-hover:scale-105"
              />
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
            >
              Beranda
            </Link>
            <span className="hidden sm:inline text-slate-300">&bull;</span>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition-all shadow-2xs cursor-pointer"
            >
              <span>Login</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
        <div className="mb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#80000f] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda Utama</span>
          </Link>
        </div>

        {currentStep !== 3 && (
          <div className="mb-6 text-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-[#80000f] text-[11px] font-bold uppercase tracking-wider mb-2.5">
              <Sparkles className="w-3 h-3 text-[#80000f]" />
              <span>Pendaftaran Cepat PosyanduGo</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Daftarkan Unit Posyandu Anda
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1.5 max-w-lg mx-auto">
              Hanya 2 langkah singkat untuk menghubungkan posyandu Anda ke platform e-KMS dan SPK Menu MBG standar WHO.
            </p>

            <div className="grid grid-cols-2 gap-3 mt-6 max-w-md mx-auto">
              <div
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  currentStep === 1
                    ? 'bg-white border-[#80000f] shadow-sm ring-2 ring-[#80000f]/15'
                    : 'bg-rose-50/70 border-rose-300 text-rose-900'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold bg-[#80000f] text-white">
                    {currentStep > 1 ? <Check className="w-3 h-3" /> : '1'}
                  </span>
                  <span className="text-xs font-bold">1. Unit &amp; Wilayah</span>
                </div>
              </div>

              <div
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  currentStep === 2
                    ? 'bg-white border-[#80000f] shadow-sm ring-2 ring-[#80000f]/15'
                    : 'bg-white/60 border-slate-200 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                      currentStep === 2 ? 'bg-[#80000f] text-white' : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    2
                  </span>
                  <span className="text-xs font-bold">2. Akun &amp; Login</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 1 && (
          <DaftarStep1Form
            namaPosyandu={namaPosyandu}
            setNamaPosyandu={setNamaPosyandu}
            puskesmas={puskesmas}
            setPuskesmas={setPuskesmas}
            rw={rw}
            setRw={setRw}
            kelurahan={kelurahan}
            setKelurahan={setKelurahan}
            kotaKab={kotaKab}
            setKotaKab={setKotaKab}
            showAdvanced={showAdvanced}
            setShowAdvanced={setShowAdvanced}
            alamatKustom={alamatKustom}
            setAlamatKustom={setAlamatKustom}
            logoFileName={logoFileName}
            onLogoUpload={handleLogoUpload}
            onNext={handleNextStep1}
          />
        )}

        {currentStep === 2 && (
          <DaftarStep2Form
            namaPosyandu={namaPosyandu}
            puskesmas={puskesmas}
            rw={rw}
            kelurahan={kelurahan}
            namaKetua={namaKetua}
            setNamaKetua={setNamaKetua}
            noWhatsapp={noWhatsapp}
            setNoWhatsapp={setNoWhatsapp}
            emailAdmin={emailAdmin}
            setEmailAdmin={setEmailAdmin}
            passwordAdmin={passwordAdmin}
            setPasswordAdmin={setPasswordAdmin}
            confirmPassword={confirmPassword}
            setConfirmPassword={setConfirmPassword}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            isSubmitting={isSubmitting}
            onBack={() => setCurrentStep(1)}
            onSubmit={handleSubmitRegistration}
          />
        )}

        {currentStep === 3 && (
          <DaftarSuccessView
            namaPosyandu={namaPosyandu}
            emailAdmin={emailAdmin}
            namaKetua={namaKetua}
            noWhatsapp={noWhatsapp}
          />
        )}
      </main>
    </div>
  );
}
