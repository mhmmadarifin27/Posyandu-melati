import type { PosyanduRegistrationRequest, UserProfile, UserRole } from '@/types/posyandu';
import { supabase, STORAGE_KEYS } from './client';
import {
  DbRow,
  dbToBalita,
  dbToPemeriksaanBalita,
  dbToBumil,
  dbToBusui,
  dbToLansia,
  dbToPemeriksaanLansia,
  dbToPosyandu,
  dbToRegistration,
} from './mappers';
import { TenantStore } from './tenant-store';
import { RegistrationStore } from './registration-store';
import { PatientStore } from './patient-store';

/**
 * Menyinkronkan data dari Cloud Supabase menggunakan sesi JWT aktif pengguna.
 * ZERO hardcoded credentials — seluruh akses tunduk pada autentikasi & RLS database.
 */
export async function syncFromSupabase(): Promise<void> {
  if (!supabase || typeof window === 'undefined') return;

  try {
    // 1. Sync Balita & Pemeriksaan
    const { data: dbBalita, error: errBalita } = await supabase.from('balita').select('*');
    if (!errBalita && dbBalita) {
      PatientStore.saveBalita((dbBalita as DbRow[]).map(dbToBalita));
    }

    const { data: dbPem, error: errPem } = await supabase.from('pemeriksaan_balita').select('*');
    if (!errPem && dbPem) {
      PatientStore.savePemeriksaan((dbPem as DbRow[]).map(dbToPemeriksaanBalita));
    }

    // 2. Sync Ibu Hamil & Ibu Menyusui
    const { data: dbBumil, error: errBumil } = await supabase.from('ibu_hamil').select('*');
    if (!errBumil && dbBumil) {
      PatientStore.saveBumil((dbBumil as DbRow[]).map(dbToBumil));
    }

    const { data: dbBusui, error: errBusui } = await supabase.from('ibu_menyusui').select('*');
    if (!errBusui && dbBusui) {
      PatientStore.saveBusui((dbBusui as DbRow[]).map(dbToBusui));
    }

    // 3. Sync Lansia & Pemeriksaan Lansia
    const { data: dbLansia, error: errLansia } = await supabase.from('lansia').select('*');
    if (!errLansia && dbLansia) {
      PatientStore.saveLansia((dbLansia as DbRow[]).map(dbToLansia));
    }

    const { data: dbPemLansia, error: errPemLansia } = await supabase
      .from('pemeriksaan_lansia')
      .select('*');
    if (!errPemLansia && dbPemLansia) {
      PatientStore.savePemeriksaanLansia((dbPemLansia as DbRow[]).map(dbToPemeriksaanLansia));
    }

    // 4. Sync Posyandu Master Tenants
    const { data: dbPosyandu, error: errPosyandu } = await supabase.from('posyandu').select('*');
    if (!errPosyandu && dbPosyandu) {
      TenantStore.savePosyanduList((dbPosyandu as DbRow[]).map(dbToPosyandu));
    }

    // 5. Sync Antrean Registrasi Cloud (tabel posyandu_registrations jika sudah dimigrasi)
    let mergedRegistrations: PosyanduRegistrationRequest[] = RegistrationStore.getRegistrations();
    const { data: dbRegs, error: errRegs } = await supabase
      .from('posyandu_registrations')
      .select('*')
      .order('created_at', { ascending: false });

    if (!errRegs && dbRegs) {
      mergedRegistrations = (dbRegs as DbRow[]).map(dbToRegistration);
    }

    // 6. Sync Profiles & Fallback Deteksi Pendaftar Pending (posyandu_id IS NULL)
    const { data: dbProfiles, error: errProfiles } = await supabase.from('profiles').select('*');
    if (!errProfiles && dbProfiles && dbProfiles.length > 0) {
      const updatedAccounts: UserProfile[] = [];
      let regChanged = !errRegs && Boolean(dbRegs);

      (dbProfiles as DbRow[]).forEach((p) => {
        const emailLower = typeof p.email === 'string' ? p.email.toLowerCase() : '';
        if (!emailLower) return;

        const role = (p.role as UserRole) || 'admin_posyandu';
        const posyanduId = typeof p.posyandu_id === 'string' && p.posyandu_id ? p.posyandu_id : undefined;
        const posyanduName = typeof p.posyandu === 'string' ? p.posyandu : undefined;
        const nama = String(p.nama || 'Admin Posyandu');
        const noHp = typeof p.no_hp === 'string' ? p.no_hp : '-';
        const createdAt =
          typeof p.created_at === 'string'
            ? p.created_at.split('T')[0]
            : new Date().toISOString().split('T')[0];

        const isPendingTenant = role === 'admin_posyandu' && !posyanduId;

        if (isPendingTenant) {
          const hasReg = mergedRegistrations.some(
            (r) => r.emailAdmin.toLowerCase() === emailLower
          );
          if (!hasReg) {
            let extractedNamaPosyandu = posyanduName || 'Posyandu Baru';
            let extractedNamaKetua = nama;
            if (nama.includes('(')) {
              const matchPos = nama.match(/^Admin\s+(.*?)\s*\(/i);
              if (matchPos?.[1]) extractedNamaPosyandu = matchPos[1].trim();
              const matchKetua = nama.match(/\((.*?)\)/);
              if (matchKetua?.[1]) extractedNamaKetua = matchKetua[1].trim();
            }
            mergedRegistrations.unshift({
              id: `reg-${String(p.id)}`,
              namaPosyandu: extractedNamaPosyandu,
              strataPosyandu: 'Mandiri',
              puskesmas: 'UPTD Puskesmas Pembina',
              provinsi: 'Sumatera Selatan',
              kotaKab: 'Kota Palembang',
              kecamatan: 'Kecamatan Sako',
              kelurahan: 'Sukamaju',
              rw: '01',
              rt: '01',
              alamat: `Balai Pertemuan ${extractedNamaPosyandu}`,
              kodePos: '30164',
              namaKetua: extractedNamaKetua,
              noWhatsapp: noHp,
              emailAdmin: emailLower,
              passwordAdmin: '',
              status: 'pending',
              createdAt,
              notes: 'Tersinkronisasi otomatis dari akun pendaftar Supabase Cloud.',
            });
            regChanged = true;
          }
        }

        updatedAccounts.push({
          id: String(p.id),
          nama,
          email: emailLower,
          role,
          posyanduId,
          posyanduNama: posyanduName,
          posyandu: posyanduName,
          noHp,
          status: isPendingTenant ? 'pending' : 'approved',
          jabatan: `${role === 'super_admin' ? 'Super Admin' : 'Admin'} ${posyanduName || ''}`.trim(),
          createdAt,
        });
      });

      TenantStore.saveAccounts(updatedAccounts);
      if (regChanged) {
        RegistrationStore.saveRegistrations(mergedRegistrations);
      }
    } else if (!errRegs && dbRegs) {
      RegistrationStore.saveRegistrations(mergedRegistrations);
    }

    localStorage.setItem(STORAGE_KEYS.SYNC_INITIALIZED, 'true');
  } catch (e) {
    console.warn('Sync from Supabase warning:', e);
  }
}
