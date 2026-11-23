import type {
  PosyanduTenant,
  PosyanduRegistrationRequest,
  UserProfile,
} from '@/types/posyandu';
import { INITIAL_REGISTRATIONS } from '../mock-data';
import { supabase, isSupabaseConfigured, STORAGE_KEYS, ensureUuid, isValidUuid } from './client';
import { TenantStore } from './tenant-store';

export class RegistrationStore {
  static getRegistrations(): PosyanduRegistrationRequest[] {
    if (typeof window === 'undefined') return INITIAL_REGISTRATIONS;
    const stored = localStorage.getItem(STORAGE_KEYS.REGISTRATIONS);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(INITIAL_REGISTRATIONS));
      return INITIAL_REGISTRATIONS;
    }
    try {
      return JSON.parse(stored) as PosyanduRegistrationRequest[];
    } catch {
      return INITIAL_REGISTRATIONS;
    }
  }

  static saveRegistrations(list: PosyanduRegistrationRequest[]): void {
    if (typeof window === 'undefined') return;
    try {
      // Sanitasi defensif: jangan pernah menyimpan password plaintext di localStorage registrasi
      const safeList = list.map((r) => ({ ...r, passwordAdmin: '' }));
      localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(safeList));
      window.dispatchEvent(new Event('posyandu_registrations_updated'));
    } catch (e) {
      console.warn('localStorage saveRegistrations warning:', e);
    }
  }

  static addRegistration(req: PosyanduRegistrationRequest, userId?: string | null): void {
    const normalizedId = ensureUuid(req.id);
    const safeReq: PosyanduRegistrationRequest = {
      ...req,
      id: normalizedId,
      emailAdmin: req.emailAdmin.toLowerCase(),
      passwordAdmin: '',
    };

    const list = this.getRegistrations();
    list.unshift(safeReq);
    this.saveRegistrations(list);

    // Simpan ke tabel cloud public.posyandu_registrations agar tersinkronisasi lintas perangkat
    if (isSupabaseConfigured && supabase) {
      supabase
        .from('posyandu_registrations')
        .insert({
          id: normalizedId,
          user_id: isValidUuid(userId) ? userId : null,
          nama_posyandu: safeReq.namaPosyandu,
          strata_posyandu: safeReq.strataPosyandu || 'Mandiri',
          logo_url: safeReq.logoUrl || null,
          puskesmas: safeReq.puskesmas || 'UPTD Puskesmas Pembina',
          provinsi: safeReq.provinsi || 'Sumatera Selatan',
          kota_kab: safeReq.kotaKab || 'Kota Palembang',
          kecamatan: safeReq.kecamatan || 'Kecamatan Sako',
          kelurahan: safeReq.kelurahan,
          rw: safeReq.rw,
          rt: safeReq.rt || '01',
          alamat: safeReq.alamat,
          kode_pos: safeReq.kodePos || '30164',
          nama_ketua: safeReq.namaKetua,
          no_whatsapp: safeReq.noWhatsapp,
          email_admin: safeReq.emailAdmin,
          status: 'pending',
          notes: safeReq.notes || null,
        })
        .then(({ error }) => {
          if (error) {
            console.warn('Supabase posyandu_registrations insert warning:', error.message);
          }
        });
    }
  }

  static approveRegistration(
    id: string
  ): { tenant: PosyanduTenant; account: UserProfile } | null {
    const list = this.getRegistrations();
    const target = list.find((r) => r.id === id);
    if (!target) return null;

    const approvedAt = new Date().toISOString();
    target.status = 'approved';
    target.approvedAt = approvedAt;
    this.saveRegistrations(list);

    // 1. Buat SATU UUID tunggal agar konsisten 100% antara posyandu.id dan profiles.posyandu_id
    const tenantUuid = ensureUuid();
    const newTenant: PosyanduTenant = TenantStore.addPosyandu({
      id: tenantUuid,
      kode: `POS-${String(TenantStore.getPosyanduList().length + 1).padStart(2, '0')}`,
      nama: target.namaPosyandu,
      logo: target.logoUrl || '/images/logo-posyandugo-maroon.png',
      pemerintahDaerah: 'Pemerintah Daerah',
      dinasKesehatan: 'Dinas Kesehatan',
      puskesmas: target.puskesmas || 'UPTD Puskesmas Pembina',
      provinsi: target.provinsi || 'Sumatera Selatan',
      kotaKab: target.kotaKab,
      kecamatan: target.kecamatan,
      kelurahan: target.kelurahan,
      rw: target.rw,
      rt: target.rt || '01',
      alamat: target.alamat,
      kodePos: target.kodePos || '30164',
      namaKetua: target.namaKetua,
      namaBidan: 'Bdn. Pembina, S.Tr.Keb',
      noHp: target.noWhatsapp,
      email: target.emailAdmin,
      status: 'approved',
      createdAt: approvedAt.split('T')[0],
    });

    // 2. Aktifkan akun Admin Posyandu (tanpa password plaintext)
    const existingAcc = TenantStore.getAccounts().find(
      (a) => a.email.toLowerCase() === target.emailAdmin.toLowerCase()
    );
    const newAccount: UserProfile = {
      id: existingAcc?.id || ensureUuid(),
      nama: `Admin ${target.namaPosyandu} (${target.namaKetua})`,
      email: target.emailAdmin.toLowerCase(),
      role: 'admin_posyandu',
      posyanduId: newTenant.id,
      posyanduNama: newTenant.nama,
      posyandu: newTenant.nama,
      noHp: target.noWhatsapp,
      jabatan: `Ketua & Admin ${newTenant.nama}`,
      status: 'approved',
      createdAt: approvedAt.split('T')[0],
    };
    TenantStore.addAccount(newAccount);

    // 3. Sinkronisasi update ke Supabase Cloud: profiles.posyandu_id & posyandu_registrations.status
    if (isSupabaseConfigured && supabase) {
      supabase
        .from('profiles')
        .update({
          posyandu_id: newTenant.id,
          posyandu: newTenant.nama,
          role: 'admin_posyandu',
          no_hp: target.noWhatsapp,
        })
        .eq('email', target.emailAdmin.toLowerCase())
        .then(({ error }) => {
          if (error) console.warn('Supabase profile approve update warning:', error.message);
        });

      if (isValidUuid(target.id)) {
        supabase
          .from('posyandu_registrations')
          .update({ status: 'approved', approved_at: approvedAt })
          .eq('id', target.id)
          .then(({ error }) => {
            if (error) console.warn('Supabase registration approve update warning:', error.message);
          });
      }
    }

    return { tenant: newTenant, account: newAccount };
  }

  static rejectRegistration(id: string, notes?: string): void {
    const list = this.getRegistrations();
    const target = list.find((r) => r.id === id);
    const rejectedNotes = notes || target?.notes || 'Pendaftaran ditolak oleh Super Admin Puskesmas.';

    const updated = list.map((r) =>
      r.id === id
        ? {
            ...r,
            status: 'rejected' as const,
            notes: rejectedNotes,
          }
        : r
    );
    this.saveRegistrations(updated);

    if (isSupabaseConfigured && supabase && target && isValidUuid(target.id)) {
      supabase
        .from('posyandu_registrations')
        .update({ status: 'rejected', notes: rejectedNotes })
        .eq('id', target.id)
        .then(({ error }) => {
          if (error) console.warn('Supabase registration reject warning:', error.message);
        });
    }
  }
}
