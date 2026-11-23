'use client';

import React, { useState } from 'react';
import { KeyRound, Lock, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { toast } from '@/components/ui/custom-toast';

export default function PasswordChangeCard() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isPasswordValid = newPassword.length >= 6;
  const isMatch = newPassword.length > 0 && newPassword === confirmPassword;

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPasswordValid) {
      toast.warning('Kata Sandi Terlalu Pendek', 'Kata sandi baru minimal terdiri dari 6 karakter.');
      return;
    }
    if (!isMatch) {
      toast.warning('Kata Sandi Tidak Cocok', 'Konfirmasi kata sandi harus sama persis dengan kata sandi baru.');
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      toast.error('Auth Tidak Aktif', 'Konfigurasi Supabase Auth tidak tersedia.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        toast.error('Gagal Memperbarui Kata Sandi', error.message);
        return;
      }
      toast.success(
        'Kata Sandi Berhasil Diperbarui!',
        'Kata sandi akun Anda telah diperbarui secara aman di Supabase Auth.'
      );
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(
        'Terjadi Kesalahan',
        err instanceof Error ? err.message : 'Tidak dapat memperbarui kata sandi saat ini.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#fce1e4] shadow-xs space-y-6">
      <div>
        <h3 className="font-serif text-lg font-bold text-slate-900 flex items-center gap-2">
          <Lock className="w-5 h-5 text-[#80000f]" />
          <span>Ganti Kata Sandi (Password)</span>
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Kata sandi disimpan terenkripsi langsung di Supabase Auth dan tidak pernah disimpan dalam bentuk teks terbuka di browser.
        </p>
      </div>

      <form onSubmit={handleChangePassword} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Kata Sandi Baru
          </label>
          <div className="relative">
            <input
              type={showNewPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Masukkan minimal 6 karakter..."
              required
              autoComplete="new-password"
              className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-[#fce1e4] text-xs font-medium focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <div className="flex items-center gap-2 mt-1.5 text-[11px]">
            <span className={`flex items-center gap-1 font-semibold ${isPasswordValid ? 'text-emerald-600' : 'text-slate-400'}`}>
              <CheckCircle2 className="w-3.5 h-3.5" />
              Minimal 6 karakter
            </span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Konfirmasi Kata Sandi Baru
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang kata sandi baru..."
              required
              autoComplete="new-password"
              className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-[#fce1e4] text-xs font-medium focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {confirmPassword.length > 0 && (
            <div className="flex items-center gap-2 mt-1.5 text-[11px]">
              {isMatch ? (
                <span className="flex items-center gap-1 font-semibold text-emerald-600">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Kata sandi cocok
                </span>
              ) : (
                <span className="flex items-center gap-1 font-semibold text-rose-600">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Kata sandi belum sama
                </span>
              )}
            </div>
          )}
        </div>

        <div className="pt-3">
          <button
            type="submit"
            disabled={isSubmitting || !isPasswordValid || !isMatch}
            className="w-full sm:w-auto px-8 py-3 rounded-full bg-[#80000f] hover:bg-[#66000c] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-[#80000f]/20 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <KeyRound className="w-4 h-4" />
            <span>{isSubmitting ? 'Menyimpan Kata Sandi...' : 'Perbarui Kata Sandi'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
