import type {
  Balita,
  PemeriksaanBalita,
  IbuHamil,
  IbuMenyusui,
  Lansia,
  PemeriksaanLansia,
  MenuMBG,
} from '@/types/posyandu';
import {
  INITIAL_BALITA,
  INITIAL_PEMERIKSAAN,
  INITIAL_BUMIL,
  INITIAL_BUSUI,
  INITIAL_LANSIA,
  INITIAL_PEMERIKSAAN_LANSIA,
  INITIAL_MENU_MBG,
} from '../mock-data';
import { supabase, STORAGE_KEYS, ensureUuid } from './client';
import { balitaToDb, bumilToDb, busuiToDb, lansiaToDb } from './mappers';
import { TenantStore } from './tenant-store';

/**
 * Membaca array mentah (TANPA filter tenant) dari localStorage.
 * Mencegah bug data loss di mana operasi tambah/edit/hapus milik 1 posyandu
 * menimpa dan menghapus cache milik posyandu lain.
 */
function readRawList<T>(key: string, fallback: T[]): T[] {
  if (typeof window === 'undefined') return fallback;
  const stored = localStorage.getItem(key);
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return [...fallback];
  }
  try {
    return JSON.parse(stored) as T[];
  } catch {
    return [...fallback];
  }
}

function writeRawList<T>(key: string, list: T[], eventName?: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(list));
  if (eventName) {
    window.dispatchEvent(new Event(eventName));
  }
}

function resolveTenantId(posyanduName?: string): string | undefined {
  const tenant = TenantStore.findTenant(posyanduName);
  return tenant?.id || TenantStore.getActiveUser()?.posyanduId;
}

export class PatientStore {
  // --- BALITA ---
  static getBalita(posyanduFilter?: string): Balita[] {
    const all = readRawList<Balita>(STORAGE_KEYS.BALITA, INITIAL_BALITA);
    const target = TenantStore.resolveActivePosyanduFilter(posyanduFilter);
    if (target && target !== 'all') {
      return all.filter((b) => TenantStore.matchesPosyandu(b.posyandu, target));
    }
    return all;
  }

  static saveBalita(list: Balita[]): void {
    writeRawList(STORAGE_KEYS.BALITA, list, 'posyandu_balita_updated');
  }

  static addBalita(item: Balita): void {
    const activePosyandu = item.posyandu || TenantStore.getActivePosyanduName();
    const normalized: Balita = { ...item, id: ensureUuid(item.id), posyandu: activePosyandu };
    const all = readRawList<Balita>(STORAGE_KEYS.BALITA, INITIAL_BALITA);
    all.unshift(normalized);
    this.saveBalita(all);

    if (supabase) {
      const payload = balitaToDb(normalized, resolveTenantId(activePosyandu));
      supabase
        .from('balita')
        .insert(payload)
        .then(({ error }) => {
          if (error) console.warn('Supabase addBalita error:', error.message);
        });
    }
  }

  static updateBalita(updated: Balita): void {
    const all = readRawList<Balita>(STORAGE_KEYS.BALITA, INITIAL_BALITA).map((b) =>
      b.id === updated.id ? updated : b
    );
    this.saveBalita(all);

    if (supabase) {
      const payload = balitaToDb(updated, resolveTenantId(updated.posyandu));
      supabase
        .from('balita')
        .update(payload)
        .eq('nik', updated.nik)
        .then(({ error }) => {
          if (error) console.warn('Supabase updateBalita error:', error.message);
        });
    }
  }

  static deleteBalita(id: string): void {
    const all = readRawList<Balita>(STORAGE_KEYS.BALITA, INITIAL_BALITA);
    const target = all.find((b) => b.id === id);
    this.saveBalita(all.filter((b) => b.id !== id));

    if (supabase && target) {
      supabase
        .from('balita')
        .delete()
        .eq('nik', target.nik)
        .then(({ error }) => {
          if (error) console.warn('Supabase deleteBalita error:', error.message);
        });
    }
  }

  // --- PEMERIKSAAN BALITA ---
  static getPemeriksaan(posyanduFilter?: string): PemeriksaanBalita[] {
    const all = readRawList<PemeriksaanBalita>(STORAGE_KEYS.PEMERIKSAAN, INITIAL_PEMERIKSAAN);
    const target = TenantStore.resolveActivePosyanduFilter(posyanduFilter);
    if (target && target !== 'all') {
      const allowedIds = new Set(this.getBalita(target).map((b) => b.id));
      return all.filter((p) => allowedIds.has(p.balitaId));
    }
    return all;
  }

  static savePemeriksaan(list: PemeriksaanBalita[]): void {
    writeRawList(STORAGE_KEYS.PEMERIKSAAN, list, 'posyandu_balita_updated');
  }

  static addPemeriksaan(item: PemeriksaanBalita): void {
    const all = readRawList<PemeriksaanBalita>(STORAGE_KEYS.PEMERIKSAAN, INITIAL_PEMERIKSAAN);
    const existingIdx = all.findIndex(
      (p) => p.balitaId === item.balitaId && p.tanggalPeriksa === item.tanggalPeriksa
    );
    if (existingIdx >= 0) {
      all[existingIdx] = { ...item, id: all[existingIdx].id };
    } else {
      all.unshift({ ...item, id: ensureUuid(item.id) });
    }
    this.savePemeriksaan(all);

    if (supabase) {
      const targetBalita = readRawList<Balita>(STORAGE_KEYS.BALITA, INITIAL_BALITA).find(
        (b) => b.id === item.balitaId
      );
      if (targetBalita) {
        supabase
          .from('balita')
          .select('id')
          .eq('nik', targetBalita.nik)
          .maybeSingle()
          .then(({ data: balitaRow }) => {
            if (!balitaRow?.id || !supabase) return;
            supabase
              .from('pemeriksaan_balita')
              .insert({
                balita_id: balitaRow.id,
                tanggal_periksa: item.tanggalPeriksa,
                usia_bulan: item.usiaBulan,
                berat_badan: item.beratBadan,
                tinggi_badan: item.tinggiBadan,
                lingkar_kepala: item.lingkarKepala,
                cara_ukur: item.caraUkur,
                z_score_bbu: item.zScoreBBU,
                z_score_tbu: item.zScoreTBU,
                z_score_bbtb: item.zScoreBBTB,
                status_bbu: item.statusBBU,
                status_tbu: item.statusTBU,
                status_bbtb: item.statusBBTB,
                status_kms: item.statusKMS,
                kenaikan_bb: item.kenaikanBB,
                kbm: item.kbm,
                vitamin_a: item.vitaminA,
                obat_cacing: item.obatCacing,
                imunisasi: item.imunisasi,
                keluhan: item.keluhan,
                catatan_kader: item.catatanKader,
              })
              .then(({ error }) => {
                if (error) console.warn('Supabase addPemeriksaan error:', error.message);
              });
          });
      }
    }
  }

  // --- IBU HAMIL ---
  static getBumil(posyanduFilter?: string): IbuHamil[] {
    const all = readRawList<IbuHamil>(STORAGE_KEYS.BUMIL, INITIAL_BUMIL);
    const target = TenantStore.resolveActivePosyanduFilter(posyanduFilter);
    if (target && target !== 'all') {
      return all.filter((b) => TenantStore.matchesPosyandu(b.posyandu, target));
    }
    return all;
  }

  static saveBumil(list: IbuHamil[]): void {
    writeRawList(STORAGE_KEYS.BUMIL, list, 'posyandu_bumil_updated');
  }

  static addBumil(item: IbuHamil): void {
    const activePosyandu = item.posyandu || TenantStore.getActivePosyanduName();
    const normalized: IbuHamil = { ...item, id: ensureUuid(item.id), posyandu: activePosyandu };
    const all = readRawList<IbuHamil>(STORAGE_KEYS.BUMIL, INITIAL_BUMIL);
    all.unshift(normalized);
    this.saveBumil(all);

    if (supabase) {
      supabase
        .from('ibu_hamil')
        .insert(bumilToDb(normalized, resolveTenantId(activePosyandu)))
        .then(({ error }) => {
          if (error) console.warn('Supabase addBumil error:', error.message);
        });
    }
  }

  static updateBumil(updated: IbuHamil): void {
    const all = readRawList<IbuHamil>(STORAGE_KEYS.BUMIL, INITIAL_BUMIL).map((b) =>
      b.id === updated.id ? updated : b
    );
    this.saveBumil(all);

    if (supabase) {
      supabase
        .from('ibu_hamil')
        .update(bumilToDb(updated, resolveTenantId(updated.posyandu)))
        .eq('nik', updated.nik)
        .then(({ error }) => {
          if (error) console.warn('Supabase updateBumil error:', error.message);
        });
    }
  }

  static deleteBumil(id: string): void {
    const all = readRawList<IbuHamil>(STORAGE_KEYS.BUMIL, INITIAL_BUMIL);
    const target = all.find((b) => b.id === id);
    this.saveBumil(all.filter((b) => b.id !== id));

    if (supabase && target) {
      supabase
        .from('ibu_hamil')
        .delete()
        .eq('nik', target.nik)
        .then(({ error }) => {
          if (error) console.warn('Supabase deleteBumil error:', error.message);
        });
    }
  }

  // --- IBU MENYUSUI (BUSUI) ---
  static getBusui(posyanduFilter?: string): IbuMenyusui[] {
    const all = readRawList<IbuMenyusui>(STORAGE_KEYS.BUSUI, INITIAL_BUSUI);
    const target = TenantStore.resolveActivePosyanduFilter(posyanduFilter);
    if (target && target !== 'all') {
      return all.filter((b) => TenantStore.matchesPosyandu(b.posyandu, target));
    }
    return all;
  }

  static saveBusui(list: IbuMenyusui[]): void {
    writeRawList(STORAGE_KEYS.BUSUI, list, 'posyandu_bumil_updated');
  }

  static addBusui(item: IbuMenyusui): void {
    const activePosyandu = item.posyandu || TenantStore.getActivePosyanduName();
    const normalized: IbuMenyusui = { ...item, id: ensureUuid(item.id), posyandu: activePosyandu };
    const all = readRawList<IbuMenyusui>(STORAGE_KEYS.BUSUI, INITIAL_BUSUI);
    all.unshift(normalized);
    this.saveBusui(all);

    if (supabase) {
      supabase
        .from('ibu_menyusui')
        .insert(busuiToDb(normalized, resolveTenantId(activePosyandu)))
        .then(({ error }) => {
          if (error) console.warn('Supabase addBusui error:', error.message);
        });
    }
  }

  static updateBusui(updated: IbuMenyusui): void {
    const all = readRawList<IbuMenyusui>(STORAGE_KEYS.BUSUI, INITIAL_BUSUI).map((b) =>
      b.id === updated.id ? updated : b
    );
    this.saveBusui(all);

    if (supabase) {
      supabase
        .from('ibu_menyusui')
        .update(busuiToDb(updated, resolveTenantId(updated.posyandu)))
        .eq('nik', updated.nik)
        .then(({ error }) => {
          if (error) console.warn('Supabase updateBusui error:', error.message);
        });
    }
  }

  static deleteBusui(id: string): void {
    const all = readRawList<IbuMenyusui>(STORAGE_KEYS.BUSUI, INITIAL_BUSUI);
    const target = all.find((b) => b.id === id);
    this.saveBusui(all.filter((b) => b.id !== id));

    if (supabase && target) {
      supabase
        .from('ibu_menyusui')
        .delete()
        .eq('nik', target.nik)
        .then(({ error }) => {
          if (error) console.warn('Supabase deleteBusui error:', error.message);
        });
    }
  }

  // --- LANSIA ---
  static getLansia(posyanduFilter?: string): Lansia[] {
    const all = readRawList<Lansia>(STORAGE_KEYS.LANSIA, INITIAL_LANSIA);
    const target = TenantStore.resolveActivePosyanduFilter(posyanduFilter);
    if (target && target !== 'all') {
      return all.filter((l) => TenantStore.matchesPosyandu(l.posyandu, target));
    }
    return all;
  }

  static saveLansia(list: Lansia[]): void {
    writeRawList(STORAGE_KEYS.LANSIA, list);
  }

  static addLansia(item: Lansia): void {
    const activePosyandu = item.posyandu || TenantStore.getActivePosyanduName();
    const normalized: Lansia = { ...item, id: ensureUuid(item.id), posyandu: activePosyandu };
    const all = readRawList<Lansia>(STORAGE_KEYS.LANSIA, INITIAL_LANSIA);
    all.unshift(normalized);
    this.saveLansia(all);

    if (supabase) {
      supabase
        .from('lansia')
        .insert(lansiaToDb(normalized, resolveTenantId(activePosyandu)))
        .then(({ error }) => {
          if (error) console.warn('Supabase addLansia error:', error.message);
        });
    }
  }

  static updateLansia(updated: Lansia): void {
    const all = readRawList<Lansia>(STORAGE_KEYS.LANSIA, INITIAL_LANSIA).map((l) =>
      l.id === updated.id ? updated : l
    );
    this.saveLansia(all);

    if (supabase) {
      supabase
        .from('lansia')
        .update(lansiaToDb(updated, resolveTenantId(updated.posyandu)))
        .eq('nik', updated.nik)
        .then(({ error }) => {
          if (error) console.warn('Supabase updateLansia error:', error.message);
        });
    }
  }

  static deleteLansia(id: string): void {
    const all = readRawList<Lansia>(STORAGE_KEYS.LANSIA, INITIAL_LANSIA);
    const target = all.find((l) => l.id === id);
    this.saveLansia(all.filter((l) => l.id !== id));

    if (supabase && target) {
      supabase
        .from('lansia')
        .delete()
        .eq('nik', target.nik)
        .then(({ error }) => {
          if (error) console.warn('Supabase deleteLansia error:', error.message);
        });
    }
  }

  // --- PEMERIKSAAN LANSIA ---
  static getPemeriksaanLansia(posyanduFilter?: string): PemeriksaanLansia[] {
    const all = readRawList<PemeriksaanLansia>(
      STORAGE_KEYS.PEMERIKSAAN_LANSIA,
      INITIAL_PEMERIKSAAN_LANSIA
    );
    const target = TenantStore.resolveActivePosyanduFilter(posyanduFilter);
    if (target && target !== 'all') {
      const allowedIds = new Set(this.getLansia(target).map((l) => l.id));
      return all.filter((p) => allowedIds.has(p.lansiaId));
    }
    return all;
  }

  static savePemeriksaanLansia(list: PemeriksaanLansia[]): void {
    writeRawList(STORAGE_KEYS.PEMERIKSAAN_LANSIA, list);
  }

  static addPemeriksaanLansia(item: PemeriksaanLansia): void {
    const all = readRawList<PemeriksaanLansia>(
      STORAGE_KEYS.PEMERIKSAAN_LANSIA,
      INITIAL_PEMERIKSAAN_LANSIA
    );
    const existingIdx = all.findIndex(
      (p) => p.lansiaId === item.lansiaId && p.tanggalPeriksa === item.tanggalPeriksa
    );
    if (existingIdx >= 0) {
      all[existingIdx] = { ...item, id: all[existingIdx].id };
    } else {
      all.unshift({ ...item, id: ensureUuid(item.id) });
    }
    this.savePemeriksaanLansia(all);

    if (supabase) {
      const targetLansia = readRawList<Lansia>(STORAGE_KEYS.LANSIA, INITIAL_LANSIA).find(
        (l) => l.id === item.lansiaId
      );
      if (targetLansia) {
        supabase
          .from('lansia')
          .select('id')
          .eq('nik', targetLansia.nik)
          .maybeSingle()
          .then(({ data: lansiaRow }) => {
            if (!lansiaRow?.id || !supabase) return;
            supabase
              .from('pemeriksaan_lansia')
              .insert({
                lansia_id: lansiaRow.id,
                tanggal_periksa: item.tanggalPeriksa,
                berat_badan: item.beratBadan,
                tinggi_badan: item.tinggiBadan,
                imt: item.imt,
                status_gizi: item.statusGizi,
                tensi_sistolik: item.tensiSistolik,
                tensi_diastolik: item.tensiDiastolik,
                status_tensi: item.statusTensi,
                gula_darah: item.gulaDarah,
                status_gula_darah: item.statusGulaDarah,
                kolesterol: item.kolesterol,
                asam_urat: item.asamUrat,
                keluhan: item.keluhan,
                tindakan_edukasi: item.tindakanEdukasi,
                petugas: item.petugas,
              })
              .then(({ error }) => {
                if (error) console.warn('Supabase addPemeriksaanLansia error:', error.message);
              });
          });
      }
    }
  }

  // --- MENU MBG ---
  static getMenuMBG(): MenuMBG[] {
    return readRawList<MenuMBG>(STORAGE_KEYS.MENU_MBG, INITIAL_MENU_MBG);
  }
}
