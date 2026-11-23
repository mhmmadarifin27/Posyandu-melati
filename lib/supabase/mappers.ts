import type {
  Balita,
  PemeriksaanBalita,
  IbuHamil,
  IbuMenyusui,
  Lansia,
  PemeriksaanLansia,
  PosyanduTenant,
  PosyanduRegistrationRequest,
} from '@/types/posyandu';
import { ensureUuid, isValidUuid } from './client';

export type DbRow = Record<string, unknown>;

export function balitaToDb(b: Balita, posyanduId?: string) {
  return {
    id: ensureUuid(b.id),
    nik: b.nik,
    nama: b.nama,
    jenis_kelamin: b.jenisKelamin,
    tanggal_lahir: b.tanggalLahir,
    nama_ibu: b.namaIbu,
    nama_ayah: b.namaAyah || '-',
    alamat: b.alamat || '-',
    rt: b.rt || '01',
    rw: b.rw || '01',
    posyandu: b.posyandu || 'Posyandu',
    ...(isValidUuid(posyanduId) ? { posyandu_id: posyanduId } : {}),
    no_hp: b.noHp || '-',
    desil_ekonomi: b.desilEkonomi || 2,
    status_bansos: Boolean(b.statusBansos),
  };
}

export function dbToBalita(r: DbRow): Balita {
  return {
    id: String(r.id),
    nik: String(r.nik || ''),
    nama: String(r.nama || ''),
    jenisKelamin: (r.jenis_kelamin === 'P' ? 'P' : 'L') as 'L' | 'P',
    tanggalLahir: String(r.tanggal_lahir || ''),
    namaIbu: String(r.nama_ibu || ''),
    namaAyah: String(r.nama_ayah || '-'),
    alamat: String(r.alamat || '-'),
    rt: String(r.rt || '01'),
    rw: String(r.rw || '01'),
    posyandu: String(r.posyandu || ''),
    noHp: String(r.no_hp || '-'),
    desilEkonomi: Number(r.desil_ekonomi || 2),
    statusBansos: Boolean(r.status_bansos),
    createdAt: typeof r.created_at === 'string' ? r.created_at.split('T')[0] : '2026-01-01',
  };
}

export function dbToPemeriksaanBalita(r: DbRow): PemeriksaanBalita {
  return {
    id: String(r.id),
    balitaId: String(r.balita_id),
    tanggalPeriksa: String(r.tanggal_periksa || ''),
    usiaBulan: Number(r.usia_bulan || 0),
    beratBadan: Number(r.berat_badan || 0),
    tinggiBadan: Number(r.tinggi_badan || 0),
    lingkarKepala: Number(r.lingkar_kepala || 0),
    caraUkur: r.cara_ukur === 'berdiri' ? 'berdiri' : 'terlentang',
    zScoreBBU: Number(r.z_score_bbu || 0),
    zScoreTBU: Number(r.z_score_tbu || 0),
    zScoreBBTB: Number(r.z_score_bbtb || 0),
    statusBBU: (r.status_bbu as PemeriksaanBalita['statusBBU']) || 'Gizi Baik',
    statusTBU: (r.status_tbu as PemeriksaanBalita['statusTBU']) || 'Normal',
    statusBBTB: (r.status_bbtb as PemeriksaanBalita['statusBBTB']) || 'Normal',
    statusKMS: (r.status_kms as PemeriksaanBalita['statusKMS']) || 'N',
    kenaikanBB: Number(r.kenaikan_bb || 0),
    kbm: Number(r.kbm || 0),
    vitaminA: Boolean(r.vitamin_a),
    obatCacing: Boolean(r.obat_cacing),
    imunisasi: String(r.imunisasi || '-'),
    keluhan: String(r.keluhan || '-'),
    catatanKader: String(r.catatan_kader || '-'),
  };
}

export function bumilToDb(b: IbuHamil, posyanduId?: string) {
  return {
    id: ensureUuid(b.id),
    nik: b.nik,
    nama: b.nama,
    tanggal_lahir: b.tanggalLahir || '1996-01-01',
    nama_suami: b.namaSuami || '-',
    alamat: b.alamat || '-',
    posyandu: b.posyandu || 'Posyandu',
    ...(isValidUuid(posyanduId) ? { posyandu_id: posyanduId } : {}),
    no_hp: b.noHp || '-',
    hpht: b.hpht || '2026-01-01',
    hpl: b.hpl || '2026-10-08',
    usia_kehamilan_minggu: b.usiaKehamilanMinggu || 0,
    gravida: b.gravida || 1,
    partus: b.partus || 0,
    abortus: b.abortus || 0,
    lila_awal: b.lilaAwal || 23.5,
    lila_saat_ini: b.lilaSaatIni || 23.5,
    hb: b.hb || 11.5,
    status_kek: Boolean(b.statusKEK),
    status_anemia: Boolean(b.statusAnemia),
    desil_ekonomi: b.desilEkonomi || 2,
    buku_kia: Boolean(b.bukuKIA),
    konsumsi_ttd: b.konsumsiTTD || 30,
  };
}

export function dbToBumil(r: DbRow): IbuHamil {
  return {
    id: String(r.id),
    nik: String(r.nik || ''),
    nama: String(r.nama || ''),
    tanggalLahir: String(r.tanggal_lahir || ''),
    namaSuami: String(r.nama_suami || '-'),
    alamat: String(r.alamat || '-'),
    posyandu: String(r.posyandu || ''),
    noHp: String(r.no_hp || '-'),
    hpht: String(r.hpht || ''),
    hpl: String(r.hpl || ''),
    usiaKehamilanMinggu: Number(r.usia_kehamilan_minggu || 0),
    gravida: Number(r.gravida || 1),
    partus: Number(r.partus || 0),
    abortus: Number(r.abortus || 0),
    lilaAwal: Number(r.lila_awal || 23.5),
    lilaSaatIni: Number(r.lila_saat_ini || 23.5),
    hb: Number(r.hb || 11.5),
    statusKEK: Boolean(r.status_kek),
    statusAnemia: Boolean(r.status_anemia),
    desilEkonomi: Number(r.desil_ekonomi || 2),
    bukuKIA: Boolean(r.buku_kia),
    konsumsiTTD: Number(r.konsumsi_ttd || 0),
  };
}

export function busuiToDb(b: IbuMenyusui, posyanduId?: string) {
  return {
    id: ensureUuid(b.id),
    nik: b.nik,
    nama: b.nama,
    tanggal_lahir: b.tanggalLahir || '1997-01-01',
    nama_suami: b.namaSuami || '-',
    alamat: b.alamat || '-',
    posyandu: b.posyandu || 'Posyandu',
    ...(isValidUuid(posyanduId) ? { posyandu_id: posyanduId } : {}),
    no_hp: b.noHp || '-',
    nama_bayi: b.namaBayi || '-',
    usia_bayi_bulan: b.usiaBayiBulan || 0,
    status_asi_eksklusif: Boolean(b.statusAsiEksklusif),
    lila: b.lila || 23.5,
    status_kek: Boolean(b.statusKEK),
    vitamin_a_nifas: Boolean(b.vitaminANifas),
    konsumsi_ttd: b.konsumsiTTD || 30,
    keluhan: b.keluhan || '-',
    desil_ekonomi: b.desilEkonomi || 2,
  };
}

export function dbToBusui(r: DbRow): IbuMenyusui {
  return {
    id: String(r.id),
    nik: String(r.nik || ''),
    nama: String(r.nama || ''),
    tanggalLahir: String(r.tanggal_lahir || ''),
    namaSuami: String(r.nama_suami || '-'),
    alamat: String(r.alamat || '-'),
    posyandu: String(r.posyandu || ''),
    noHp: String(r.no_hp || '-'),
    namaBayi: String(r.nama_bayi || '-'),
    usiaBayiBulan: Number(r.usia_bayi_bulan || 0),
    statusAsiEksklusif: Boolean(r.status_asi_eksklusif),
    lila: Number(r.lila || 23.5),
    statusKEK: Boolean(r.status_kek),
    vitaminANifas: Boolean(r.vitamin_a_nifas),
    konsumsiTTD: Number(r.konsumsi_ttd || 0),
    keluhan: String(r.keluhan || '-'),
    desilEkonomi: Number(r.desil_ekonomi || 2),
    createdAt: typeof r.created_at === 'string' ? r.created_at.split('T')[0] : '2026-01-01',
  };
}

export function lansiaToDb(l: Lansia, posyanduId?: string) {
  return {
    id: ensureUuid(l.id),
    nik: l.nik,
    nama: l.nama,
    jenis_kelamin: l.jenisKelamin,
    tanggal_lahir: l.tanggalLahir || '1955-01-01',
    usia_tahun: l.usiaTahun || 60,
    nama_keluarga: l.namaKeluarga || '-',
    alamat: l.alamat || '-',
    no_hp: l.noHp || '-',
    posyandu: l.posyandu || 'Posyandu',
    ...(isValidUuid(posyanduId) ? { posyandu_id: posyanduId } : {}),
    riwayat_penyakit: l.riwayatPenyakit || [],
  };
}

export function dbToLansia(r: DbRow): Lansia {
  return {
    id: String(r.id),
    nik: String(r.nik || ''),
    nama: String(r.nama || ''),
    jenisKelamin: (r.jenis_kelamin === 'P' ? 'P' : 'L') as 'L' | 'P',
    tanggalLahir: String(r.tanggal_lahir || ''),
    usiaTahun: Number(r.usia_tahun || 60),
    namaKeluarga: String(r.nama_keluarga || '-'),
    alamat: String(r.alamat || '-'),
    noHp: String(r.no_hp || '-'),
    posyandu: String(r.posyandu || ''),
    riwayatPenyakit: Array.isArray(r.riwayat_penyakit) ? (r.riwayat_penyakit as string[]) : [],
    createdAt: typeof r.created_at === 'string' ? r.created_at.split('T')[0] : '2026-01-01',
  };
}

export function dbToPemeriksaanLansia(r: DbRow): PemeriksaanLansia {
  return {
    id: String(r.id),
    lansiaId: String(r.lansia_id),
    tanggalPeriksa: String(r.tanggal_periksa || ''),
    beratBadan: Number(r.berat_badan || 0),
    tinggiBadan: Number(r.tinggi_badan || 0),
    imt: Number(r.imt || 0),
    statusGizi: (r.status_gizi as PemeriksaanLansia['statusGizi']) || 'Normal',
    tensiSistolik: Number(r.tensi_sistolik || 120),
    tensiDiastolik: Number(r.tensi_diastolik || 80),
    statusTensi: (r.status_tensi as PemeriksaanLansia['statusTensi']) || 'Normal',
    gulaDarah: Number(r.gula_darah || 100),
    statusGulaDarah: (r.status_gula_darah as PemeriksaanLansia['statusGulaDarah']) || 'Normal',
    kolesterol: Number(r.kolesterol || 0),
    asamUrat: Number(r.asam_urat || 0),
    keluhan: String(r.keluhan || '-'),
    tindakanEdukasi: String(r.tindakan_edukasi || '-'),
    petugas: String(r.petugas || 'Admin Posyandu'),
  };
}

export function dbToPosyandu(r: DbRow): PosyanduTenant {
  const idStr = String(r.id);
  return {
    id: idStr,
    kode: String(r.kode || `POS-${idStr.substring(0, 4)}`),
    nama: String(r.nama || ''),
    logo: String(r.logo || '/images/logo-posyandugo-maroon.png'),
    pemerintahDaerah: String(r.pemerintah_daerah || 'Pemerintah Daerah'),
    dinasKesehatan: String(r.dinas_kesehatan || 'Dinas Kesehatan'),
    puskesmas: String(r.puskesmas || 'UPTD Puskesmas Pembina'),
    provinsi: String(r.provinsi || 'Sumatera Selatan'),
    kotaKab: String(r.kota_kab || 'Kota Palembang'),
    kecamatan: String(r.kecamatan || 'Kecamatan Sako'),
    kelurahan: String(r.kelurahan || 'Sukamaju'),
    rw: String(r.rw || '01'),
    rt: String(r.rt || '01'),
    alamat: String(r.alamat || '-'),
    kodePos: String(r.kode_pos || '30164'),
    namaKetua: String(r.nama_ketua || '-'),
    namaBidan: String(r.nama_bidan || 'Bdn. Pembina, S.Tr.Keb'),
    noHp: String(r.no_hp || '-'),
    email: typeof r.email === 'string' ? r.email : undefined,
    createdAt: typeof r.created_at === 'string' ? r.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
  };
}

export function dbToRegistration(r: DbRow): PosyanduRegistrationRequest {
  return {
    id: String(r.id),
    userId: typeof r.user_id === 'string' ? r.user_id : undefined,
    namaPosyandu: String(r.nama_posyandu || 'Posyandu Baru'),
    strataPosyandu: (r.strata_posyandu as PosyanduRegistrationRequest['strataPosyandu']) || 'Mandiri',
    logoUrl: typeof r.logo_url === 'string' ? r.logo_url : undefined,
    puskesmas: String(r.puskesmas || 'UPTD Puskesmas Pembina'),
    provinsi: String(r.provinsi || 'Sumatera Selatan'),
    kotaKab: String(r.kota_kab || 'Kota Palembang'),
    kecamatan: String(r.kecamatan || 'Kecamatan Sako'),
    kelurahan: String(r.kelurahan || 'Sukamaju'),
    rw: String(r.rw || '01'),
    rt: String(r.rt || '01'),
    alamat: String(r.alamat || '-'),
    kodePos: String(r.kode_pos || '30164'),
    namaKetua: String(r.nama_ketua || '-'),
    noWhatsapp: String(r.no_whatsapp || '-'),
    emailAdmin: String(r.email_admin || '').toLowerCase(),
    passwordAdmin: '',
    status: (r.status as PosyanduRegistrationRequest['status']) || 'pending',
    createdAt: typeof r.created_at === 'string' ? r.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
    approvedAt: typeof r.approved_at === 'string' ? r.approved_at : undefined,
    notes: typeof r.notes === 'string' ? r.notes : undefined,
  };
}
