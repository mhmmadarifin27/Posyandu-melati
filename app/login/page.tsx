'use client';

import * as React from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, type Variants } from 'framer-motion';
import { ImageSlider } from '@/components/ui/image-slider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { supabase, isSupabaseConfigured, PosyanduStore } from '@/lib/supabase';
import { toast } from '@/components/ui/custom-toast';

const POSYANDU_IMAGES = [
  '/images/hero_posyandu.jpg',
  '/images/dok_timbang_balita.jpg',
  '/images/dok_bumil_checkup.jpg',
  '/images/galeri_imunisasi.jpg',
  '/images/galeri_lansia.jpg',
  '/images/galeri_pmt.jpg',
];

const BLOCKED_LEGACY_EMAILS = [
  'kadermelati@gmail.com',
  'bidanmelati@gmail.com',
  'kader@gmail.com',
  'bidan@gmail.com',
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.12 },
  },
};

const itemVariants: Variants = {
  hidden: { y: 16, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: 'spring', stiffness: 110, damping: 14 },
  },
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setErrorMessage('Mohon masukkan email dan kata sandi dengan benar.');
      setIsLoading(false);
      return;
    }

    if (BLOCKED_LEGACY_EMAILS.includes(cleanEmail)) {
      setErrorMessage(
        'Akun kader dan bidan lama telah dinonaktifkan. Peran operasional kini dilebur menjadi Admin Posyandu terdaftar atau Super Admin.'
      );
      setIsLoading(false);
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setErrorMessage(
        'Konfigurasi autentikasi Supabase tidak ditemukan. Hubungi administrator sistem.'
      );
      setIsLoading(false);
      return;
    }

    try {
      // 1. Autentikasi resmi ke Supabase Auth (wajib kredensial valid, tanpa fallback demo)
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPassword,
      });

      if (error || !data?.session?.access_token) {
        const errMsg = error?.message || '';
        setErrorMessage(
          errMsg === 'Invalid login credentials'
            ? 'Email atau kata sandi salah. Silakan periksa kembali kredensial Anda.'
            : errMsg.toLowerCase().includes('email not confirmed')
            ? 'Email akun belum terkonfirmasi di Supabase. Cek inbox email Anda atau minta Super Admin menonaktifkan "Confirm email" di Supabase Auth Settings.'
            : `Gagal masuk: ${errMsg || 'Kredensial tidak valid.'}`
        );
        setIsLoading(false);
        return;
      }

      // 2. Verifikasi token & otoritas role secara server-side + terbitkan cookie HttpOnly bertanda tangan HMAC
      const sessionRes = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: data.session.access_token }),
      });

      const sessionJson = await sessionRes.json();

      if (!sessionRes.ok || !sessionJson?.authenticated || !sessionJson?.user) {
        await supabase.auth.signOut();
        const msg = sessionJson?.error || 'Sesi gagal diverifikasi oleh server.';
        setErrorMessage(msg);
        if (sessionJson?.code === 'PENDING_APPROVAL') {
          toast.warning('Akun Belum Di-ACC', msg);
        }
        setIsLoading(false);
        return;
      }

      const verifiedUser = sessionJson.user;

      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'posyandu_auth_user',
          JSON.stringify({
            ...verifiedUser,
            loggedAt: new Date().toISOString(),
          })
        );
        localStorage.setItem('posyandu_active_role', verifiedUser.role);
        window.dispatchEvent(new CustomEvent('posyandu_auth_changed', { detail: verifiedUser }));
      }

      // Tarik data terbaru sesuai hak akses & RLS Supabase (force=true setelah login baru)
      PosyanduStore.syncFromSupabase(true).catch(() => {});

      const isSuper = verifiedUser.role === 'super_admin';
      setSuccessMessage(
        isSuper
          ? `Login berhasil sebagai Super Admin (${verifiedUser.nama})! Mengalihkan ke Portal Puskesmas...`
          : `Login berhasil sebagai Admin ${verifiedUser.posyanduNama || 'Posyandu'} (${verifiedUser.nama})!`
      );

      setTimeout(() => {
        router.push(isSuper ? '/super-admin/dashboard' : '/dashboard');
      }, 150);
    } catch (err) {
      console.error('Login error:', err);
      setErrorMessage('Terjadi kesalahan jaringan saat masuk. Silakan coba lagi.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 p-4 sm:p-6 lg:p-8">
      <Link
        href="/"
        className="fixed top-5 left-5 z-30 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-xs hover:text-[#80000f] hover:border-[#80000f]/30 hover:bg-white transition-all group"
      >
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
        <span>Kembali ke Beranda</span>
      </Link>

      <motion.div
        className="w-full max-w-5xl min-h-[620px] lg:h-[680px] grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden shadow-2xl bg-white border border-rose-100"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      >
        <div className="hidden lg:block relative w-full h-full overflow-hidden bg-slate-900 select-none">
          <ImageSlider images={POSYANDU_IMAGES} interval={4500} className="w-full h-full" />
        </div>

        <div className="w-full h-full flex flex-col justify-center p-6 sm:p-10 lg:p-12 overflow-y-auto bg-white">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="w-full max-w-md mx-auto space-y-6"
          >
            <motion.div variants={itemVariants} className="space-y-3">
              <div className="flex items-center gap-2.5">
                <Image
                  src="/images/logo-posyandugo-maroon.png"
                  alt="Logo PosyanduGo"
                  width={150}
                  height={38}
                  className="h-8 w-auto object-contain"
                  priority
                />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-serif font-black text-slate-900 tracking-tight">
                  Masuk ke Portal
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Masuk sebagai <strong>Admin Posyandu</strong> atau <strong>Super Admin Puskesmas</strong> untuk mengelola layanan kesehatan warga.
                </p>
              </div>
            </motion.div>

            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </motion.div>
            )}

            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </motion.div>
            )}

            <motion.form variants={itemVariants} onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-bold text-slate-700">
                  Email Petugas / Admin
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="pl-9 text-xs sm:text-sm bg-slate-50/50 border-slate-200 focus:bg-white focus:border-[#80000f] focus-visible:ring-[#80000f]/20 h-10 rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-bold text-slate-700">
                    Kata Sandi (Password)
                  </Label>
                  <button
                    type="button"
                    onClick={() =>
                      toast.info(
                        'Bantuan Kata Sandi',
                        'Untuk reset kata sandi, silakan hubungi Bidan Pembina di Puskesmas Pembina.'
                      )
                    }
                    className="text-[11px] font-semibold text-[#80000f] hover:underline cursor-pointer"
                  >
                    Lupa sandi?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="pl-9 pr-10 text-xs sm:text-sm bg-slate-50/50 border-slate-200 focus:bg-white focus:border-[#80000f] focus-visible:ring-[#80000f]/20 h-10 rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-0.5 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-xl bg-[#80000f] hover:bg-[#9c0013] text-white font-bold text-xs sm:text-sm shadow-md shadow-rose-950/20 transition-all cursor-pointer"
              >
                {isLoading ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Memverifikasi Sesi...</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Masuk ke Portal</span>
                  </span>
                )}
              </Button>
            </motion.form>

            <motion.div variants={itemVariants} className="pt-1">
              <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200/80 text-center space-y-2">
                <p className="text-xs text-slate-700 font-medium">
                  Belum memiliki akun unit Posyandu?
                </p>
                <Link
                  href="/daftar"
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-white hover:bg-rose-100/60 border border-rose-300 text-rose-700 font-bold text-xs shadow-2xs transition-all"
                >
                  <span>Daftarkan Unit Posyandu Anda</span>
                  <ArrowRight className="w-3.5 h-3.5 text-rose-600" />
                </Link>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="text-center pt-1">
              <p className="text-[11px] text-slate-400">
                PosyanduGo — Platform SaaS Manajemen Posyandu Multi-Tenant Terpadu
              </p>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
