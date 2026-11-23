export { supabase, isSupabaseConfigured, ensureUuid, isValidUuid } from './supabase/client';
import { TenantStore } from './supabase/tenant-store';
import { RegistrationStore } from './supabase/registration-store';
import { PatientStore } from './supabase/patient-store';
import { syncFromSupabase } from './supabase/sync';

/**
 * Facade PosyanduStore — mempertahankan kompatibilitas API di seluruh halaman
 * sembari mendelegasikan tanggung jawab ke modul terpisah di lib/supabase/*.
 */
export class PosyanduStore {
  // Sync
  static syncFromSupabase = syncFromSupabase;

  // Auth, Tenant Context, Kop & Accounts
  static getActiveUser = TenantStore.getActiveUser.bind(TenantStore);
  static getActiveRole = TenantStore.getActiveRole.bind(TenantStore);
  static getActivePosyanduName = TenantStore.getActivePosyanduName.bind(TenantStore);
  static resolveActivePosyanduFilter = TenantStore.resolveActivePosyanduFilter.bind(TenantStore);
  static matchesPosyandu = TenantStore.matchesPosyandu.bind(TenantStore);
  static setActivePosyanduFilter = TenantStore.setActivePosyanduFilter.bind(TenantStore);
  static findTenant = TenantStore.findTenant.bind(TenantStore);
  static getPosyanduList = TenantStore.getPosyanduList.bind(TenantStore);
  static savePosyanduList = TenantStore.savePosyanduList.bind(TenantStore);
  static addPosyandu = TenantStore.addPosyandu.bind(TenantStore);
  static addPosyanduAsync = TenantStore.addPosyanduAsync.bind(TenantStore);
  static updatePosyandu = TenantStore.updatePosyandu.bind(TenantStore);
  static deletePosyandu = TenantStore.deletePosyandu.bind(TenantStore);
  static getKopConfig = TenantStore.getKopConfig.bind(TenantStore);
  static saveKopConfig = TenantStore.saveKopConfig.bind(TenantStore);
  static getAccounts = TenantStore.getAccounts.bind(TenantStore);
  static saveAccounts = TenantStore.saveAccounts.bind(TenantStore);
  static addAccount = TenantStore.addAccount.bind(TenantStore);
  static updateAccount = TenantStore.updateAccount.bind(TenantStore);
  static deleteAccount = TenantStore.deleteAccount.bind(TenantStore);

  // Self-Registration & Approval
  static getRegistrations = RegistrationStore.getRegistrations.bind(RegistrationStore);
  static saveRegistrations = RegistrationStore.saveRegistrations.bind(RegistrationStore);
  static addRegistration = RegistrationStore.addRegistration.bind(RegistrationStore);
  static addRegistrationAsync = RegistrationStore.addRegistrationAsync.bind(RegistrationStore);
  static approveRegistration = RegistrationStore.approveRegistration.bind(RegistrationStore);
  static approveRegistrationAsync = RegistrationStore.approveRegistrationAsync.bind(RegistrationStore);
  static rejectRegistration = RegistrationStore.rejectRegistration.bind(RegistrationStore);

  // Patients & Examinations
  static getBalita = PatientStore.getBalita.bind(PatientStore);
  static saveBalita = PatientStore.saveBalita.bind(PatientStore);
  static addBalita = PatientStore.addBalita.bind(PatientStore);
  static updateBalita = PatientStore.updateBalita.bind(PatientStore);
  static deleteBalita = PatientStore.deleteBalita.bind(PatientStore);
  static getPemeriksaan = PatientStore.getPemeriksaan.bind(PatientStore);
  static savePemeriksaan = PatientStore.savePemeriksaan.bind(PatientStore);
  static addPemeriksaan = PatientStore.addPemeriksaan.bind(PatientStore);
  static getBumil = PatientStore.getBumil.bind(PatientStore);
  static saveBumil = PatientStore.saveBumil.bind(PatientStore);
  static addBumil = PatientStore.addBumil.bind(PatientStore);
  static updateBumil = PatientStore.updateBumil.bind(PatientStore);
  static deleteBumil = PatientStore.deleteBumil.bind(PatientStore);
  static getBusui = PatientStore.getBusui.bind(PatientStore);
  static saveBusui = PatientStore.saveBusui.bind(PatientStore);
  static addBusui = PatientStore.addBusui.bind(PatientStore);
  static updateBusui = PatientStore.updateBusui.bind(PatientStore);
  static deleteBusui = PatientStore.deleteBusui.bind(PatientStore);
  static getLansia = PatientStore.getLansia.bind(PatientStore);
  static saveLansia = PatientStore.saveLansia.bind(PatientStore);
  static addLansia = PatientStore.addLansia.bind(PatientStore);
  static updateLansia = PatientStore.updateLansia.bind(PatientStore);
  static deleteLansia = PatientStore.deleteLansia.bind(PatientStore);
  static getPemeriksaanLansia = PatientStore.getPemeriksaanLansia.bind(PatientStore);
  static savePemeriksaanLansia = PatientStore.savePemeriksaanLansia.bind(PatientStore);
  static addPemeriksaanLansia = PatientStore.addPemeriksaanLansia.bind(PatientStore);
  static getMenuMBG = PatientStore.getMenuMBG.bind(PatientStore);
}
