import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('http')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const STORAGE_KEYS = {
  BALITA: 'posyandu_melati_balita_v4',
  PEMERIKSAAN: 'posyandu_melati_pemeriksaan_v4',
  BUMIL: 'posyandu_melati_bumil_v4',
  BUSUI: 'posyandu_melati_busui_v4',
  LANSIA: 'posyandu_melati_lansia_v4',
  PEMERIKSAAN_LANSIA: 'posyandu_melati_pem_lansia_v4',
  MENU_MBG: 'posyandu_melati_menu_mbg_v4',
  POSYANDU: 'posyandu_saas_tenants_v2',
  ACCOUNTS: 'posyandu_saas_accounts_v2',
  REGISTRATIONS: 'posyandu_saas_registrations_v2',
  ACTIVE_FILTER_POSYANDU: 'posyandu_active_filter_posyandu',
  SYNC_INITIALIZED: 'posyandu_melati_supabase_synced_v1',
} as const;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value?: string | null): value is string {
  return Boolean(value && UUID_REGEX.test(value));
}

/**
 * Memastikan ID berformat UUID v4 yang valid untuk kolom UUID PostgreSQL Supabase.
 * Jika input sudah berupa UUID valid, dikembalikan apa adanya.
 */
export function ensureUuid(id?: string): string {
  if (isValidUuid(id)) return id;

  try {
    if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    if (typeof globalThis !== 'undefined' && globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
      return globalThis.crypto.randomUUID();
    }
  } catch {
    // fallback ke generator RFC4122 di bawah
  }

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
