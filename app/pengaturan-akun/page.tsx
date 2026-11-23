'use client';

import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  ShieldCheck,
  User,
  Mail,
  CheckCircle2,
  Sparkles,
  Phone,
  Building2,
} from 'lucide-react';
import PasswordChangeCard from '@/components/account/PasswordChangeCard';
import { usePortalSession } from '@/components/PortalShell';
import { PosyanduStore, supabase, isSupabaseConfigured, ensureUuid } from '@/lib/supabase';
import { sanitizeText } from '@/lib/utils';
import { toast } from '@/components/ui/custom-toast';
import type { UserRole } from '@/types/posyandu';

export default function PengaturanAkunPage() {
  const { session, isClientReady, setSession } = usePortalSession();

  const resolveInitialAccount = () => {
    const localUser = isClientReady ? PosyanduStore.getActiveUser() : null;
    const accounts = isClientReady ? PosyanduStore.getAccounts() : [];
    const currentEmail = session?.email || localUser?.email || accounts[0]?.email || '';
    const matched = accounts.find((a) => a.email.toLowerCase() === currentEmail.toLowerCase());
    const currentRole: UserRole =
      session?.role || localUser?.role || matched?.role || 'admin_posyandu';
    const currentPosyandu =
      currentRole === 'super_admin'
        ? 'Puskesmas Pembina (Semua Unit)'
        : session?.posyanduNama ||
          localUser?.posyanduNama ||
          localUser?.posyandu ||
          matched?.posyanduNama ||
          'Posyandu Unit';

    return {
      id: session?.id || localUser?.id || matched?.id || '',
      email: currentEmail,
      role: currentRole,
      posyanduNama: currentPosyandu,
      nama:
        session?.nama ||
        localUser?.nama ||
        matched?.nama ||
        (currentRole === 'super_admin' ? 'Super Admin Puskesmas' : 'Admin Posyandu'),
      noHp: session?.noHp || localUser?.noHp || matched?.noHp || '',
      jabatan:
        session?.jabatan ||
        localUser?.jabatan ||
        matched?.jabatan ||
        (currentRole === 'super_admin'
          ? 'Super Admin • Puskesmas Pembina'
          : `Ketua & Admin ${currentPosyandu}`),
    };
  };

  const initial = resolveInitialAccount();
  const [activeRole, setActiveRole] = useState<UserRole>(initial.role);
  const [userEmail, setUserEmail] = useState(initial.email);
  const [userId, setUserId] = useState(initial.id);
  const [posyanduNama, setPosyanduNama] = useState(initial.posyanduNama);
  const [nama, setNama] = useState(initial.nama);
  const [noHp, setNoHp] = useState(initial.noHp);
  const [jabatan, setJabatan] = useState(initial.jabatan);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const loadAccountData = () => {
    if (typeof window === 'undefined') return;
    const activeUser = PosyanduStore.getActiveUser();
    const accounts = PosyanduStore.getAccounts();
    const currentEmail = session?.email || activeUser?.email || accounts[0]?.email || '';
    const matched = accounts.find((a) => a.email.toLowerCase() === currentEmail.toLowerCase());
    const currentRole: UserRole =
      session?.role || activeUser?.role || matched?.role || 'admin_posyandu';
    const currentPosyandu =
      currentRole === 'super_admin'
        ? 'Puskesmas Pembina (Semua Unit)'
        : session?.posyanduNama ||
          activeUser?.posyanduNama ||
          activeUser?.posyandu ||
          matched?.posyanduNama ||
          'Posyandu Unit';

    setUserId(session?.id || activeUser?.id || matched?.id || '');
    setUserEmail(currentEmail);
    setNama(
      activeUser?.nama ||
        session?.nama ||
        matched?.nama ||
        (currentRole === 'super_admin' ? 'Super Admin Puskesmas' : 'Admin Posyandu')
    );
    setNoHp(activeUser?.noHp || session?.noHp || matched?.noHp || '');
    setJabatan(
      activeUser?.jabatan ||
        session?.jabatan ||
        matched?.jabatan ||
        (currentRole === 'super_admin'
          ? 'Super Admin • Puskesmas Pembina'
          : `Ketua & Admin ${currentPosyandu}`)
    );
    setPosyanduNama(currentPosyandu);
    setActiveRole(currentRole);
  };

  useEffect(() => {
    queueMicrotask(loadAccountData);

    if (isSupabaseConfigured && supabase) {
      supabase.auth.getUser().then(({ data }) => {
        if (!data?.user) return;
        if (data.user.email) setUserEmail((prev) => prev || data.user!.email || '');
        setUserId((prev) => prev || data.user!.id);
        const metaNama = data.user.user_metadata?.nama as string | undefined;
        const metaNoHp = data.user.user_metadata?.no_hp as string | undefined;
        if (metaNama) setNama((prev) => prev || metaNama);
        if (metaNoHp) setNoHp((prev) => prev || metaNoHp);
      });
    }

    window.addEventListener('posyandu_auth_changed', loadAccountData);
    window.addEventListener('posyandu_accounts_updated', loadAccountData);
    return () => {
      window.removeEventListener('posyandu_auth_changed', loadAccountData);
      window.removeEventListener('posyandu_accounts_updated', loadAccountData);
    };
  }, [session?.id]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNama = sanitizeText(nama);
    const cleanNoHp = sanitizeText(noHp);
    const cleanJabatan = sanitizeText(jabatan);

    if (!cleanNama || !cleanNoHp || !cleanJabatan) {
      toast.warning('Data Belum Lengkap', 'Mohon lengkapi nama, nomor WhatsApp, dan jabatan Anda.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const currentUser = PosyanduStore.getActiveUser() || { id: userId, email: userEmail, role: activeRole, nama: cleanNama };
      const updatedUser = {
        ...currentUser,
        id: userId || currentUser.id,
        email: userEmail,
        role: activeRole,
        nama: cleanNama,
        noHp: cleanNoHp,
        jabatan: cleanJabatan,
        posyandu: posyanduNama,
        posyanduNama,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem('posyandu_auth_user', JSON.stringify(updatedUser));

      const matched = PosyanduStore.getAccounts().find(
        (a) => a.email.toLowerCase() === userEmail.toLowerCase()
      );
      if (matched) {
        PosyanduStore.updateAccount({
          ...matched,
          nama: cleanNama,
          noHp: cleanNoHp,
          jabatan: cleanJabatan,
        });
      }

      if (isSupabaseConfigured && supabase && userId) {
        await supabase.from('profiles').upsert({
          id: ensureUuid(userId),
          nama: cleanNama,
          email: userEmail.toLowerCase(),
          role: activeRole,
          posyandu: activeRole === 'super_admin' ? null : posyanduNama,
          no_hp: cleanNoHp,
        });
      }

      setSession((prev) =>
        prev
          ? { ...prev, nama: cleanNama, noHp: cleanNoHp, jabatan: cleanJabatan }
          : {
              id: userId,
              email: userEmail,
              role: activeRole,
              nama: cleanNama,
              noHp: cleanNoHp,
              jabatan: cleanJabatan,
              posyanduNama: activeRole === 'super_admin' ? undefined : posyanduNama,
            }
      );

      window.dispatchEvent(new Event('posyandu_profile_updated'));
      window.dispatchEvent(new Event('posyandu_accounts_updated'));
      toast.success('Profil Berhasil Diperbarui!', 'Nama, nomor kontak, dan jabatan Anda telah tersimpan.');
    } catch (err) {
      console.error('Save profile error:', err);
      toast.error(
        'Gagal Menyimpan Profil',
        err instanceof Error ? err.message : 'Terjadi kesalahan sistem.'
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <main className="p-4 sm:p-6 lg:p-8 max-w-5xl w-full mx-auto space-y-6 flex-1">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
              <span>Pengaturan Sistem</span>
              <span>&bull;</span>
              <span className="text-[#80000f]">Keamanan &amp; Akun</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
              <KeyRound className="w-6 h-6 text-[#80000f]" />
              <span>Pengaturan Akun &amp; Kata Sandi</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Kelola informasi profil penanggung jawab dan perbarui kata sandi login untuk keamanan unit {posyanduNama}.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-[#fce1e4] shadow-xs space-y-6">
              <div className="flex items-center gap-3.5 pb-5 border-b border-[#fce1e4]">
                <div className="w-14 h-14 rounded-2xl bg-[#fff0f2] border border-[#fce1e4] text-3xl flex items-center justify-center shrink-0 shadow-2xs">
                  {activeRole === 'super_admin' ? '🏛️' : '🧕'}
                </div>
                <div className="overflow-hidden">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-[#fff0f2] text-[#80000f] border border-[#fce1e4] mb-1">
                    <ShieldCheck className="w-3 h-3" />
                    {activeRole === 'super_admin' ? 'Super Admin Puskesmas' : `Admin ${posyanduNama}`}
                  </span>
                  <h3 className="font-serif text-base font-bold text-slate-900 truncate">
                    {nama || 'Admin Posyandu'}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium truncate">{userEmail}</p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Nama Lengkap / Penanggung Jawab
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 pl-9 rounded-xl border border-[#fce1e4] text-xs font-medium focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] focus:outline-none"
                    />
                    <User className="w-4 h-4 text-[#80000f] absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Unit Posyandu Terdaftar
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={posyanduNama}
                      disabled
                      className="w-full px-3.5 py-2.5 pl-9 rounded-xl border border-slate-200 bg-slate-100 text-xs font-bold text-slate-600 cursor-not-allowed"
                    />
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Nomor WhatsApp / Kontak Aktif
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={noHp}
                      onChange={(e) => setNoHp(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 pl-9 rounded-xl border border-[#fce1e4] text-xs font-medium focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] focus:outline-none"
                    />
                    <Phone className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Jabatan / Wilayah Tugas
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={jabatan}
                      onChange={(e) => setJabatan(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 pl-9 rounded-xl border border-[#fce1e4] text-xs font-medium focus:ring-2 focus:ring-[#80000f]/20 focus:border-[#80000f] focus:outline-none"
                    />
                    <Sparkles className="w-4 h-4 text-amber-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Email Akun Terdaftar
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={userEmail}
                      disabled
                      className="w-full px-3.5 py-2.5 pl-9 rounded-xl border border-slate-200 bg-slate-100 text-xs font-bold text-slate-600 cursor-not-allowed"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="w-full px-5 py-2.5 rounded-full bg-[#80000f] hover:bg-[#66000c] text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-[#80000f]/20 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isSavingProfile ? 'Menyimpan Profil...' : 'Simpan Perubahan Profil'}</span>
                  </button>
                </div>
              </form>
            </div>

            <PasswordChangeCard />
          </div>
        </main>
  );
}
