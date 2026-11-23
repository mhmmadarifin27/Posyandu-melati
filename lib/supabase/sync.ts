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

const SYNC_COOLDOWN_MS = 30_000; // 30 detik cache segar untuk menghindari spam query tiap pindah menu
let activeSyncPromise: Promise<void> | null = null;
let lastSyncedAt = 0;

function saveIfChanged<T>(key: string, nextData: T[], saver: (data: T[]) => void): void {
  try {
    const prevRaw = localStorage.getItem(key);
    const nextRaw = JSON.stringify(nextData);
    if (prevRaw === nextRaw) return;
  } catch {
    // lanjut simpan
  }
  saver(nextData);
}

/**
 * Menyinkronkan data dari Cloud Supabase secara PARALEL (1 roundtrip, bukan 9 serial).
 * Dilengkapi deduplikasi request berjalan dan cooldown 30 detik (pass force=true untuk tarik paksa).
 * ZERO hardcoded credentials — seluruh akses tunduk pada autentikasi & RLS database.
 */
export async function syncFromSupabase(force = false): Promise<void> {
  if (!supabase || typeof window === 'undefined') return;

  if (!force && lastSyncedAt > 0 && Date.now() - lastSyncedAt < SYNC_COOLDOWN_MS) {
    return;
  }

  if (activeSyncPromise) {
    return activeSyncPromise;
  }

  activeSyncPromise = (async () => {
    try {
      const [
        resBalita,
        resPem,
        resBumil,
        resBusui,
        resLansia,
        resPemLansia,
        resPosyandu,
        resRegs,
        resProfiles,
      ] = await Promise.all([
        supabase.from('balita').select('*'),
        supabase.from('pemeriksaan_balita').select('*'),
        supabase.from('ibu_hamil').select('*'),
        supabase.from('ibu_menyusui').select('*'),
        supabase.from('lansia').select('*'),
        supabase.from('pemeriksaan_lansia').select('*'),
        supabase.from('posyandu').select('*'),
        supabase.from('posyandu_registrations').select('*').order('created_at', { ascending: false }),
        supabase.from('profiles').select('*'),
      ]);

      if (!resBalita.error && resBalita.data) {
        saveIfChanged(
          STORAGE_KEYS.BALITA,
          (resBalita.data as DbRow[]).map(dbToBalita),
          (d) => PatientStore.saveBalita(d)
        );
      }

      if (!resPem.error && resPem.data) {
        saveIfChanged(
          STORAGE_KEYS.PEMERIKSAAN,
          (resPem.data as DbRow[]).map(dbToPemeriksaanBalita),
          (d) => PatientStore.savePemeriksaan(d)
        );
      }

      if (!resBumil.error && resBumil.data) {
        saveIfChanged(
          STORAGE_KEYS.BUMIL,
          (resBumil.data as DbRow[]).map(dbToBumil),
          (d) => PatientStore.saveBumil(d)
        );
      }

      if (!resBusui.error && resBusui.data) {
        saveIfChanged(
          STORAGE_KEYS.BUSUI,
          (resBusui.data as DbRow[]).map(dbToBusui),
          (d) => PatientStore.saveBusui(d)
        );
      }

      if (!resLansia.error && resLansia.data) {
        saveIfChanged(
          STORAGE_KEYS.LANSIA,
          (resLansia.data as DbRow[]).map(dbToLansia),
          (d) => PatientStore.saveLansia(d)
        );
      }

      if (!resPemLansia.error && resPemLansia.data) {
        saveIfChanged(
          STORAGE_KEYS.PEMERIKSAAN_LANSIA,
          (resPemLansia.data as DbRow[]).map(dbToPemeriksaanLansia),
          (d) => PatientStore.savePemeriksaanLansia(d)
        );
      }

      if (!resPosyandu.error && resPosyandu.data) {
        saveIfChanged(
          STORAGE_KEYS.POSYANDU,
          (resPosyandu.data as DbRow[]).map(dbToPosyandu),
          (d) => TenantStore.savePosyanduList(d)
        );
      }

      let mergedRegistrations: PosyanduRegistrationRequest[] = RegistrationStore.getRegistrations();
      if (!resRegs.error && resRegs.data) {
        mergedRegistrations = (resRegs.data as DbRow[]).map(dbToRegistration);
      }

      if (!resProfiles.error && resProfiles.data && resProfiles.data.length > 0) {
        const updatedAccounts: UserProfile[] = [];
        let regChanged = !resRegs.error && Boolean(resRegs.data);

        (resProfiles.data as DbRow[]).forEach((p) => {
          const emailLower = typeof p.email === 'string' ? p.email.toLowerCase() : '';
          if (!emailLower) return;

          const role = (p.role as UserRole) || 'admin_posyandu';
          const posyanduId =
            typeof p.posyandu_id === 'string' && p.posyandu_id ? p.posyandu_id : undefined;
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
                userId: String(p.id),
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

        saveIfChanged(STORAGE_KEYS.ACCOUNTS, updatedAccounts, (d) => TenantStore.saveAccounts(d));
        if (regChanged) {
          saveIfChanged(STORAGE_KEYS.REGISTRATIONS, mergedRegistrations, (d) =>
            RegistrationStore.saveRegistrations(d)
          );
        }
      } else if (!resRegs.error && resRegs.data) {
        saveIfChanged(STORAGE_KEYS.REGISTRATIONS, mergedRegistrations, (d) =>
          RegistrationStore.saveRegistrations(d)
        );
      }

      lastSyncedAt = Date.now();
      localStorage.setItem(STORAGE_KEYS.SYNC_INITIALIZED, 'true');
    } catch (e) {
      console.warn('Sync from Supabase warning:', e);
    } finally {
      activeSyncPromise = null;
    }
  })();

  return activeSyncPromise;
}
