import type {
  PosyanduTenant,
  PosyanduKopConfig,
  UserProfile,
  UserRole,
} from '@/types/posyandu';
import { INITIAL_POSYANDU, INITIAL_ACCOUNTS } from '../mock-data';
import { supabase, STORAGE_KEYS, ensureUuid, isValidUuid } from './client';

export class TenantStore {
  static getActiveUser(): UserProfile | null {
    if (typeof window === 'undefined') return null;
    try {
      const stored = localStorage.getItem('posyandu_auth_user');
      if (stored) return JSON.parse(stored) as UserProfile;
    } catch {
      // ignore invalid JSON
    }
    return null;
  }

  static getActiveRole(): UserRole {
    return this.getActiveUser()?.role || 'admin_posyandu';
  }

  static getActivePosyanduName(): string {
    const user = this.getActiveUser();
    if (user?.role === 'super_admin') {
      const filter =
        typeof window !== 'undefined'
          ? localStorage.getItem(STORAGE_KEYS.ACTIVE_FILTER_POSYANDU)
          : null;
      if (filter && filter !== 'all') return filter;
      return 'Puskesmas Pembina';
    }
    return user?.posyanduNama || user?.posyandu || 'Posyandu Unit';
  }

  static resolveActivePosyanduFilter(explicitFilter?: string): string | null {
    if (typeof window === 'undefined') return null;
    const user = this.getActiveUser();

    // Anti-IDOR Guard: Admin posyandu selalu terkunci ke unit miliknya
    if (user && (user.role === 'admin_posyandu' || user.role === 'kader' || user.role === 'bidan')) {
      return user.posyanduNama || user.posyandu || null;
    }

    if (explicitFilter) {
      return explicitFilter === 'all' ? null : explicitFilter;
    }

    if (user && user.role === 'super_admin') {
      const savedFilter = localStorage.getItem(STORAGE_KEYS.ACTIVE_FILTER_POSYANDU);
      if (savedFilter && savedFilter !== 'all') {
        return savedFilter;
      }
      return null;
    }

    return null;
  }

  static matchesPosyandu(targetName?: string, filterName?: string): boolean {
    if (!targetName || !filterName) return false;
    if (filterName === 'all') return true;
    const cleanT = targetName.trim().toLowerCase();
    const cleanF = filterName.trim().toLowerCase();
    if (cleanT === cleanF) return true;
    const normT = cleanT.replace(/^(posyandu|pos)\s+/i, '').trim();
    const normF = cleanF.replace(/^(posyandu|pos)\s+/i, '').trim();
    return normT === normF || cleanT.includes(normF) || cleanF.includes(normT);
  }

  static setActivePosyanduFilter(posyanduNameOrAll: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_FILTER_POSYANDU, posyanduNameOrAll);
    window.dispatchEvent(new Event('posyandu_filter_changed'));
  }

  static findTenant(query?: string): PosyanduTenant | undefined {
    if (!query) return undefined;
    const list = this.getPosyanduList();
    const clean = query.trim().toLowerCase();
    const cleanNoPrefix = clean.replace(/^(posyandu|pos)\s+/i, '').trim();

    return (
      list.find((t) => t.id === query || t.id.toLowerCase() === clean) ||
      list.find((t) => t.nama.trim().toLowerCase() === clean) ||
      list.find((t) => {
        const tNorm = t.nama.trim().toLowerCase().replace(/^(posyandu|pos)\s+/i, '').trim();
        return tNorm === cleanNoPrefix || tNorm === clean || t.nama.trim().toLowerCase() === cleanNoPrefix;
      }) ||
      list.find((t) => t.kode.trim().toLowerCase() === clean) ||
      list.find(
        (t) =>
          (cleanNoPrefix.length > 0 && t.nama.toLowerCase().includes(cleanNoPrefix)) ||
          clean.includes(t.nama.toLowerCase())
      )
    );
  }

  static getPosyanduList(): PosyanduTenant[] {
    if (typeof window === 'undefined') return INITIAL_POSYANDU;
    const stored = localStorage.getItem(STORAGE_KEYS.POSYANDU);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.POSYANDU, JSON.stringify(INITIAL_POSYANDU));
      return INITIAL_POSYANDU;
    }
    try {
      return JSON.parse(stored) as PosyanduTenant[];
    } catch {
      return INITIAL_POSYANDU;
    }
  }

  static savePosyanduList(list: PosyanduTenant[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.POSYANDU, JSON.stringify(list));
      window.dispatchEvent(new Event('posyandu_tenants_updated'));
    } catch (e) {
      console.warn('localStorage savePosyanduList warning:', e);
    }
  }

  static addPosyandu(item: PosyanduTenant): PosyanduTenant {
    // Pastikan ID selalu UUID v4 tunggal yang konsisten di localStorage & Supabase
    const normalized: PosyanduTenant = {
      ...item,
      id: ensureUuid(item.id),
    };

    const list = this.getPosyanduList();
    if (!list.some((p) => p.id === normalized.id || p.nama.toLowerCase() === normalized.nama.toLowerCase())) {
      list.push(normalized);
      this.savePosyanduList(list);
    }

    if (supabase) {
      supabase
        .from('posyandu')
        .upsert(
          {
            id: normalized.id,
            kode: normalized.kode,
            nama: normalized.nama,
            logo: normalized.logo || '/images/logo-posyandugo-maroon.png',
            pemerintah_daerah: normalized.pemerintahDaerah || 'Pemerintah Daerah',
            dinas_kesehatan: normalized.dinasKesehatan || 'Dinas Kesehatan',
            puskesmas: normalized.puskesmas || 'UPTD Puskesmas Pembina',
            provinsi: normalized.provinsi || 'Sumatera Selatan',
            kota_kab: normalized.kotaKab || 'Kota Palembang',
            kecamatan: normalized.kecamatan || 'Kecamatan Sako',
            kelurahan: normalized.kelurahan || 'Sukamaju',
            rw: normalized.rw || '01',
            rt: normalized.rt || '01',
            alamat: normalized.alamat || '-',
            kode_pos: normalized.kodePos || '30164',
            nama_ketua: normalized.namaKetua || '-',
            nama_bidan: normalized.namaBidan || 'Bdn. Pembina, S.Tr.Keb',
            no_hp: normalized.noHp || '-',
            email: normalized.email || null,
          },
          { onConflict: 'nama' }
        )
        .then(({ error }) => {
          if (error) console.warn('Supabase addPosyandu error:', error.message);
        });
    }

    return normalized;
  }

  static updatePosyandu(updated: PosyanduTenant): void {
    const list = this.getPosyanduList().map((p) => (p.id === updated.id ? updated : p));
    this.savePosyanduList(list);

    if (supabase) {
      supabase
        .from('posyandu')
        .update({
          kode: updated.kode,
          nama: updated.nama,
          logo: updated.logo || '/images/logo-posyandugo-maroon.png',
          pemerintah_daerah: updated.pemerintahDaerah,
          dinas_kesehatan: updated.dinasKesehatan,
          puskesmas: updated.puskesmas,
          provinsi: updated.provinsi,
          kota_kab: updated.kotaKab,
          kecamatan: updated.kecamatan,
          kelurahan: updated.kelurahan,
          rw: updated.rw,
          rt: updated.rt,
          alamat: updated.alamat,
          kode_pos: updated.kodePos,
          nama_ketua: updated.namaKetua,
          nama_bidan: updated.namaBidan,
          no_hp: updated.noHp,
          email: updated.email,
        })
        .eq('id', updated.id)
        .then(({ error }) => {
          if (error) console.warn('Supabase updatePosyandu error:', error.message);
        });
    }
  }

  static deletePosyandu(id: string): void {
    const target = this.getPosyanduList().find((p) => p.id === id);
    const list = this.getPosyanduList().filter((p) => p.id !== id);
    this.savePosyanduList(list);

    if (supabase && target) {
      const query = isValidUuid(target.id)
        ? supabase.from('posyandu').delete().eq('id', target.id)
        : supabase.from('posyandu').delete().eq('nama', target.nama);
      query.then(({ error }) => {
        if (error) console.warn('Supabase deletePosyandu error:', error.message);
      });
    }
  }

  static getKopConfig(tenantNameOrId?: string): PosyanduKopConfig {
    const list = this.getPosyanduList();
    const fallbackTenant: PosyanduTenant = {
      id: 'default',
      kode: 'POS-00',
      nama: tenantNameOrId || 'Posyandu Unit',
      logo: '/images/logo-posyandugo-maroon.png',
      pemerintahDaerah: 'Pemerintah Kota Palembang',
      dinasKesehatan: 'Dinas Kesehatan Kota Palembang',
      puskesmas: 'UPTD Puskesmas Pembina',
      provinsi: 'Sumatera Selatan',
      kotaKab: 'Kota Palembang',
      kecamatan: 'Kecamatan Sako',
      kelurahan: 'Sukamaju',
      rw: '01',
      rt: '01',
      alamat: 'Puskesmas Pembina',
      kodePos: '30164',
      namaKetua: 'Ketua Posyandu',
      namaBidan: 'Bdn. Pembina, S.Tr.Keb',
      noHp: '-',
      createdAt: '2026-01-01',
    };

    const matched: PosyanduTenant = this.findTenant(tenantNameOrId) || list[0] || fallbackTenant;
    const storageKey = `posyandu_kop_config_${matched.id}`;

    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(storageKey) || sessionStorage.getItem(storageKey);
        if (stored) return JSON.parse(stored) as PosyanduKopConfig;
      } catch {
        // ignore parse error
      }
    }

    return {
      pemerintahDaerah: (matched.pemerintahDaerah || 'Pemerintah Daerah').toUpperCase(),
      dinasKesehatan: (matched.dinasKesehatan || 'Dinas Kesehatan').toUpperCase(),
      puskesmas: (matched.puskesmas || 'UPTD Puskesmas Pembina').toUpperCase(),
      namaPosyandu: matched.nama.toUpperCase(),
      alamat: `${matched.alamat}, Kel. ${matched.kelurahan}${matched.kecamatan ? `, ${matched.kecamatan}` : ''}${matched.kotaKab ? `, ${matched.kotaKab}` : ''}${matched.kodePos ? ` ${matched.kodePos}` : ''}`,
      kontak: `Telp/WA: ${matched.noHp}${matched.email ? ` | Email: ${matched.email}` : ''}`,
      logoPosyandu: matched.logo || '/images/logo-posyandugo-maroon.png',
      namaKetua: matched.namaKetua,
      namaBidan: matched.namaBidan || 'Bdn. Pembina, S.Tr.Keb',
      nipBidan: '19880412 201001 2 004',
    };
  }

  static saveKopConfig(tenantNameOrId: string, config: PosyanduKopConfig): void {
    if (typeof window === 'undefined') return;
    const tenant = this.findTenant(tenantNameOrId);
    const keyId = tenant?.id || tenantNameOrId || 'default';
    const storageKey = `posyandu_kop_config_${keyId}`;

    try {
      localStorage.setItem(storageKey, JSON.stringify(config));
    } catch {
      sessionStorage.setItem(storageKey, JSON.stringify(config));
    }

    if (tenant && config.logoPosyandu && config.logoPosyandu !== tenant.logo) {
      const updated = this.getPosyanduList().map((t) =>
        t.id === tenant.id ? { ...t, logo: config.logoPosyandu } : t
      );
      this.savePosyanduList(updated);
    }

    window.dispatchEvent(new Event('posyandu_kop_updated'));
  }

  static getAccounts(): UserProfile[] {
    if (typeof window === 'undefined') return INITIAL_ACCOUNTS;
    const stored = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(INITIAL_ACCOUNTS));
      return INITIAL_ACCOUNTS;
    }
    try {
      return JSON.parse(stored) as UserProfile[];
    } catch {
      return INITIAL_ACCOUNTS;
    }
  }

  static saveAccounts(list: UserProfile[]): void {
    if (typeof window === 'undefined') return;
    try {
      // Sanitasi defensif: pastikan tidak ada properti password plaintext tersimpan di localStorage
      const safeList = list.map((acc) => {
        const clean = { ...(acc as UserProfile & { password?: string }) };
        delete clean.password;
        return clean as UserProfile;
      });
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(safeList));
      window.dispatchEvent(new Event('posyandu_accounts_updated'));
    } catch (e) {
      console.warn('localStorage saveAccounts warning:', e);
    }
  }

  static addAccount(item: UserProfile): void {
    const normalized: UserProfile = {
      ...item,
      id: ensureUuid(item.id),
      email: item.email.toLowerCase(),
    };
    const list = this.getAccounts();
    const existingIndex = list.findIndex((a) => a.email.toLowerCase() === normalized.email);
    if (existingIndex >= 0) {
      list[existingIndex] = { ...list[existingIndex], ...normalized };
    } else {
      list.push(normalized);
    }
    this.saveAccounts(list);

    if (supabase && isValidUuid(normalized.id)) {
      supabase
        .from('profiles')
        .upsert({
          id: normalized.id,
          nama: normalized.nama,
          email: normalized.email,
          role: normalized.role,
          posyandu: normalized.posyanduNama || normalized.posyandu || null,
          posyandu_id: isValidUuid(normalized.posyanduId) ? normalized.posyanduId : null,
          no_hp: normalized.noHp || null,
        })
        .then(({ error }) => {
          if (error) console.warn('Supabase profile upsert warning:', error.message);
        });
    }
  }

  static updateAccount(updated: UserProfile): void {
    const list = this.getAccounts().map((a) => (a.id === updated.id ? updated : a));
    this.saveAccounts(list);

    if (supabase && updated.email) {
      supabase
        .from('profiles')
        .update({
          nama: updated.nama,
          role: updated.role,
          posyandu: updated.posyanduNama || updated.posyandu || null,
          posyandu_id: isValidUuid(updated.posyanduId) ? updated.posyanduId : null,
          no_hp: updated.noHp || null,
        })
        .eq('email', updated.email.toLowerCase())
        .then(({ error }) => {
          if (error) console.warn('Supabase profile update warning:', error.message);
        });
    }
  }

  static deleteAccount(id: string): void {
    const target = this.getAccounts().find((a) => a.id === id);
    const list = this.getAccounts().filter((a) => a.id !== id);
    this.saveAccounts(list);

    if (supabase) {
      const query = target?.email
        ? supabase.from('profiles').delete().eq('email', target.email.toLowerCase())
        : supabase.from('profiles').delete().eq('id', ensureUuid(id));

      query.then(({ error }) => {
        if (error) console.warn('Supabase profile delete warning:', error.message);
      });
    }
  }
}
