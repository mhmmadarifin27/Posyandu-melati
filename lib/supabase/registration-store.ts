import type {
  PosyanduTenant,
  PosyanduRegistrationRequest,
  UserProfile,
} from '@/types/posyandu';
import { INITIAL_REGISTRATIONS } from '../mock-data';
import { supabase, isSupabaseConfigured, STORAGE_KEYS, ensureUuid, isValidUuid } from './client';
import { TenantStore } from './tenant-store';

export interface ApproveRegistrationResult {
  ok: boolean;
  tenant?: PosyanduTenant;
  account?: UserProfile;
  profileLinked?: boolean;
  error?: string;
}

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
      const safeList = list.map((r) => ({ ...r, passwordAdmin: '' }));
      localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(safeList));
      window.dispatchEvent(new Event('posyandu_registrations_updated'));
    } catch (e) {
      console.warn('localStorage saveRegistrations warning:', e);
    }
  }

  static addRegistration(req: PosyanduRegistrationRequest, userId?: string | null): void {
    void this.addRegistrationAsync(req, userId);
  }

  static async addRegistrationAsync(
    req: PosyanduRegistrationRequest,
    userId?: string | null
  ): Promise<{ ok: boolean; error?: string }> {
    const normalizedId = ensureUuid(req.id);
    const validUserId = isValidUuid(userId) ? userId : undefined;
    const safeReq: PosyanduRegistrationRequest = {
      ...req,
      id: normalizedId,
      userId: validUserId,
      emailAdmin: req.emailAdmin.toLowerCase(),
      passwordAdmin: '',
    };

    const list = this.getRegistrations();
    list.unshift(safeReq);
    this.saveRegistrations(list);

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('posyandu_registrations').insert({
        id: normalizedId,
        user_id: validUserId || null,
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
      });

      if (error) {
        console.warn('Supabase posyandu_registrations insert warning:', error.message);
        return { ok: false, error: error.message };
      }
    }

    return { ok: true };
  }

  static approveRegistration(
    id: string
  ): { tenant: PosyanduTenant; account: UserProfile } | null {
    const list = this.getRegistrations();
    const target = list.find((r) => r.id === id);
    if (!target) return null;
    void this.approveRegistrationAsync(id);
    return null;
  }

  /**
   * Menyetujui pendaftaran secara berurutan (await) di Supabase Cloud:
   * 1. Buat / upsert unit di tabel public.posyandu -> dapatkan UUID definitif
   * 2. Tautkan public.profiles.posyandu_id ke UUID unit tersebut
   * 3. Tandai public.posyandu_registrations.status = 'approved'
   */
  static async approveRegistrationAsync(id: string): Promise<ApproveRegistrationResult> {
    const list = this.getRegistrations();
    const target = list.find((r) => r.id === id);
    if (!target) {
      return { ok: false, error: 'Data permohonan pendaftaran tidak ditemukan.' };
    }

    const approvedAt = new Date().toISOString();
    const cleanEmail = target.emailAdmin.toLowerCase();
    const existingCount = TenantStore.getPosyanduList().length;
    const uniqueSuffix = String(Date.now()).slice(-3);

    // 1. Simpan unit Posyandu ke tabel public.posyandu TERLEBIH DAHULU (wajib selesai sebelum update FK profiles)
    const { tenant: newTenant, error: posError } = await TenantStore.addPosyanduAsync({
      id: ensureUuid(),
      kode: `POS-${String(existingCount + 1).padStart(2, '0')}-${uniqueSuffix}`,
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
      email: cleanEmail,
      status: 'approved',
      createdAt: approvedAt.split('T')[0],
    });

    if (posError) {
      return {
        ok: false,
        error: `Gagal menyimpan unit ke tabel posyandu Supabase: ${posError}`,
      };
    }

    // 2. Tautkan profil akun pendaftar di public.profiles ke posyandu_id yang baru dibuat
    let profileLinked = false;
    let linkedProfileId = target.userId || ensureUuid();

    if (isSupabaseConfigured && supabase) {
      const profileUpdatePayload = {
        posyandu_id: newTenant.id,
        posyandu: newTenant.nama,
        role: 'admin_posyandu',
        no_hp: target.noWhatsapp,
      };

      const query = isValidUuid(target.userId)
        ? supabase.from('profiles').update(profileUpdatePayload).eq('id', target.userId).select('id')
        : supabase.from('profiles').update(profileUpdatePayload).ilike('email', cleanEmail).select('id');

      const { data: updatedProfiles, error: profError } = await query;

      if (profError) {
        console.warn('Supabase profile approve update warning:', profError.message);
      } else if (updatedProfiles && updatedProfiles.length > 0) {
        profileLinked = true;
        linkedProfileId = String(updatedProfiles[0].id);
      }

      // 3. Tandai status registrasi di cloud sebagai approved
      if (isValidUuid(target.id)) {
        const { error: regError } = await supabase
          .from('posyandu_registrations')
          .update({ status: 'approved', approved_at: approvedAt })
          .eq('id', target.id);
        if (regError) {
          console.warn('Supabase registration approve update warning:', regError.message);
        }
      }
    }

    // 4. Perbarui state lokal
    const updatedList = list.map((r) =>
      r.id === id ? { ...r, status: 'approved' as const, approvedAt } : r
    );
    this.saveRegistrations(updatedList);

    const newAccount: UserProfile = {
      id: linkedProfileId,
      nama: `Admin ${target.namaPosyandu} (${target.namaKetua})`,
      email: cleanEmail,
      role: 'admin_posyandu',
      posyanduId: newTenant.id,
      posyanduNama: newTenant.nama,
      posyandu: newTenant.nama,
      noHp: target.noWhatsapp,
      jabatan: `Ketua & Admin ${newTenant.nama}`,
      status: 'approved',
      createdAt: approvedAt.split('T')[0],
    };
    const accounts = TenantStore.getAccounts();
    const accIdx = accounts.findIndex((a) => a.email.toLowerCase() === cleanEmail);
    if (accIdx >= 0) {
      accounts[accIdx] = { ...accounts[accIdx], ...newAccount };
    } else {
      accounts.push(newAccount);
    }
    TenantStore.saveAccounts(accounts);

    return {
      ok: true,
      tenant: newTenant,
      account: newAccount,
      profileLinked,
    };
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
