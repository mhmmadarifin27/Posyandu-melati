-- =========================================================================
-- SKEMA INTI DATABASE SUPABASE (POSTGRESQL) — POSYANDUGO SAAS
-- =========================================================================
-- Catatan: Setelah menjalankan skrip tabel ini, jalankan:
--   1. supabase/migration_multitenant_saas.sql
--   2. supabase/migration_security_and_registrations.sql
-- untuk mengaktifkan tabel posyandu, posyandu_registrations, trigger, dan RLS ketat.
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nama VARCHAR(150) NOT NULL,
  email VARCHAR(150),
  role VARCHAR(50) NOT NULL DEFAULT 'admin_posyandu'
    CHECK (role IN ('super_admin', 'admin_posyandu', 'admin', 'bidan', 'kader', 'petugas', 'warga')),
  no_hp VARCHAR(20),
  posyandu VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trigger_update_profiles_updated_at ON public.profiles;
CREATE TRIGGER trigger_update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 2. BALITA
CREATE TABLE IF NOT EXISTS public.balita (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nik VARCHAR(16) UNIQUE NOT NULL,
  nama VARCHAR(150) NOT NULL,
  jenis_kelamin CHAR(1) NOT NULL CHECK (jenis_kelamin IN ('L', 'P')),
  tanggal_lahir DATE NOT NULL,
  nama_ibu VARCHAR(150) NOT NULL,
  nama_ayah VARCHAR(150),
  alamat TEXT NOT NULL,
  rt VARCHAR(5) DEFAULT '01',
  rw VARCHAR(5) DEFAULT '01',
  posyandu VARCHAR(100),
  no_hp VARCHAR(20),
  desil_ekonomi INT DEFAULT 2 CHECK (desil_ekonomi BETWEEN 1 AND 5),
  status_bansos BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trigger_update_balita_updated_at ON public.balita;
CREATE TRIGGER trigger_update_balita_updated_at
BEFORE UPDATE ON public.balita
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 3. PEMERIKSAAN BALITA
CREATE TABLE IF NOT EXISTS public.pemeriksaan_balita (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  balita_id UUID NOT NULL REFERENCES public.balita(id) ON DELETE CASCADE,
  tanggal_periksa DATE NOT NULL DEFAULT CURRENT_DATE,
  usia_bulan INT NOT NULL CHECK (usia_bulan >= 0),
  berat_badan NUMERIC(5,2) NOT NULL CHECK (berat_badan > 0),
  tinggi_badan NUMERIC(5,2) NOT NULL CHECK (tinggi_badan > 0),
  lingkar_kepala NUMERIC(5,2),
  cara_ukur VARCHAR(20) DEFAULT 'terlentang' CHECK (cara_ukur IN ('terlentang', 'berdiri')),
  z_score_bbu NUMERIC(4,2),
  z_score_tbu NUMERIC(4,2),
  z_score_bbtb NUMERIC(4,2),
  status_bbu VARCHAR(50) CHECK (status_bbu IN ('Gizi Buruk', 'Gizi Kurang', 'Gizi Baik', 'Risiko Lebih')),
  status_tbu VARCHAR(50) CHECK (status_tbu IN ('Sangat Pendek', 'Pendek', 'Normal', 'Tinggi')),
  status_bbtb VARCHAR(50) CHECK (status_bbtb IN ('Gizi Buruk (Wasting)', 'Gizi Kurang', 'Normal', 'Beresiko Obesitas')),
  status_kms VARCHAR(10) NOT NULL CHECK (status_kms IN ('N', 'T', '2T', 'BGM', 'O', 'B')),
  kenaikan_bb NUMERIC(5,2) DEFAULT 0,
  kbm NUMERIC(5,2) DEFAULT 0,
  vitamin_a BOOLEAN DEFAULT false,
  obat_cacing BOOLEAN DEFAULT false,
  imunisasi VARCHAR(150) DEFAULT '-',
  keluhan TEXT,
  catatan_kader TEXT,
  petugas_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. IBU HAMIL
CREATE TABLE IF NOT EXISTS public.ibu_hamil (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nik VARCHAR(16) UNIQUE NOT NULL,
  nama VARCHAR(150) NOT NULL,
  tanggal_lahir DATE NOT NULL,
  nama_suami VARCHAR(150),
  alamat TEXT NOT NULL,
  posyandu VARCHAR(100),
  no_hp VARCHAR(20),
  hpht DATE,
  hpl DATE,
  usia_kehamilan_minggu INT DEFAULT 0,
  gravida INT DEFAULT 1,
  partus INT DEFAULT 0,
  abortus INT DEFAULT 0,
  lila_awal NUMERIC(4,1),
  lila_saat_ini NUMERIC(4,1),
  hb NUMERIC(4,1),
  status_kek BOOLEAN DEFAULT false,
  status_anemia BOOLEAN DEFAULT false,
  desil_ekonomi INT DEFAULT 2 CHECK (desil_ekonomi BETWEEN 1 AND 5),
  buku_kia BOOLEAN DEFAULT true,
  konsumsi_ttd INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trigger_update_ibu_hamil_updated_at ON public.ibu_hamil;
CREATE TRIGGER trigger_update_ibu_hamil_updated_at
BEFORE UPDATE ON public.ibu_hamil
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 5. IBU MENYUSUI
CREATE TABLE IF NOT EXISTS public.ibu_menyusui (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nik VARCHAR(16) UNIQUE NOT NULL,
  nama VARCHAR(150) NOT NULL,
  tanggal_lahir DATE NOT NULL,
  nama_suami VARCHAR(150),
  alamat TEXT NOT NULL,
  posyandu VARCHAR(100),
  no_hp VARCHAR(20),
  nama_bayi VARCHAR(150) NOT NULL,
  usia_bayi_bulan INT NOT NULL DEFAULT 0,
  status_asi_eksklusif BOOLEAN DEFAULT true,
  lila NUMERIC(4,1),
  status_kek BOOLEAN DEFAULT false,
  vitamin_a_nifas BOOLEAN DEFAULT true,
  konsumsi_ttd INT DEFAULT 0,
  keluhan TEXT,
  desil_ekonomi INT DEFAULT 2 CHECK (desil_ekonomi BETWEEN 1 AND 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trigger_update_ibu_menyusui_updated_at ON public.ibu_menyusui;
CREATE TRIGGER trigger_update_ibu_menyusui_updated_at
BEFORE UPDATE ON public.ibu_menyusui
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 6. LANSIA
CREATE TABLE IF NOT EXISTS public.lansia (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nik VARCHAR(16) UNIQUE NOT NULL,
  nama VARCHAR(150) NOT NULL,
  jenis_kelamin CHAR(1) NOT NULL CHECK (jenis_kelamin IN ('L', 'P')),
  tanggal_lahir DATE NOT NULL,
  usia_tahun INT NOT NULL,
  nama_keluarga VARCHAR(150),
  alamat TEXT NOT NULL,
  no_hp VARCHAR(20),
  posyandu VARCHAR(100),
  golongan_darah VARCHAR(3),
  riwayat_penyakit TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trigger_update_lansia_updated_at ON public.lansia;
CREATE TRIGGER trigger_update_lansia_updated_at
BEFORE UPDATE ON public.lansia
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 7. PEMERIKSAAN LANSIA
CREATE TABLE IF NOT EXISTS public.pemeriksaan_lansia (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lansia_id UUID NOT NULL REFERENCES public.lansia(id) ON DELETE CASCADE,
  tanggal_periksa DATE NOT NULL DEFAULT CURRENT_DATE,
  berat_badan NUMERIC(5,2) NOT NULL,
  tinggi_badan NUMERIC(5,2) NOT NULL,
  imt NUMERIC(4,1),
  status_gizi VARCHAR(50) CHECK (status_gizi IN ('Kurus', 'Normal', 'Kelebihan Berat', 'Obesitas')),
  tensi_sistolik INT NOT NULL,
  tensi_diastolik INT NOT NULL,
  status_tensi VARCHAR(50) CHECK (status_tensi IN ('Hipotensi', 'Normal', 'Pre-Hipertensi', 'Hipertensi')),
  gula_darah NUMERIC(5,1) NOT NULL,
  status_gula_darah VARCHAR(50) CHECK (status_gula_darah IN ('Normal', 'Pre-Diabetes', 'Tinggi (Diabetes)')),
  kolesterol NUMERIC(5,1),
  asam_urat NUMERIC(4,1),
  keluhan TEXT,
  tindakan_edukasi TEXT,
  petugas VARCHAR(100),
  petugas_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. MENU MBG & DISTRIBUSI
CREATE TABLE IF NOT EXISTS public.menu_mbg (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama_menu VARCHAR(200) NOT NULL,
  kategori VARCHAR(100) NOT NULL CHECK (kategori IN (
    'Balita Gizi Kurang', 'Balita Stunting', 'Bumil KEK',
    'Busui Gizi Tambahan', 'Lansia Gizi Khusus', 'Gizi Seimbang Umum'
  )),
  target_sasaran VARCHAR(50) NOT NULL CHECK (target_sasaran IN ('Balita', 'Bumil', 'Busui', 'Lansia', 'Semua')),
  deskripsi TEXT,
  komposisi TEXT[] DEFAULT '{}',
  kalori INT NOT NULL,
  protein NUMERIC(5,2) NOT NULL,
  zat_besi NUMERIC(5,2) NOT NULL,
  anjuran_pemberian TEXT,
  foto_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trigger_update_menu_mbg_updated_at ON public.menu_mbg;
CREATE TRIGGER trigger_update_menu_mbg_updated_at
BEFORE UPDATE ON public.menu_mbg
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.distribusi_mbg (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
  sasaran_id UUID NOT NULL,
  nama_sasaran VARCHAR(150) NOT NULL,
  jenis_sasaran VARCHAR(20) NOT NULL CHECK (jenis_sasaran IN ('Balita', 'Bumil', 'Busui', 'Lansia')),
  menu_id UUID REFERENCES public.menu_mbg(id) ON DELETE SET NULL,
  nama_menu VARCHAR(200) NOT NULL,
  porsi INT DEFAULT 1,
  skor_saw NUMERIC(5,4),
  ranking INT,
  prioritas VARCHAR(50) CHECK (prioritas IN ('Sangat Mendesak', 'Prioritas Tinggi', 'Prioritas Sedang', 'Pemantauan Rutin')),
  keterangan TEXT,
  petugas VARCHAR(100),
  status_konsumsi VARCHAR(50) DEFAULT 'Habis',
  evaluasi_bb NUMERIC(5,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. CMS LANDING PAGE
CREATE TABLE IF NOT EXISTS public.landing_galeri (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  src TEXT NOT NULL,
  alt VARCHAR(255) DEFAULT 'Dokumentasi Pelayanan PosyanduGo',
  urutan INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.landing_jadwal (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_date INT NOT NULL DEFAULT 15,
  session_month VARCHAR(30) NOT NULL DEFAULT 'November',
  session_year INT NOT NULL DEFAULT 2026,
  session_day_name VARCHAR(30) NOT NULL DEFAULT 'Kamis',
  session_time VARCHAR(50) NOT NULL DEFAULT '08.00 - 12.00 WIB',
  session_location VARCHAR(200) NOT NULL DEFAULT 'Balai Pertemuan Warga',
  address TEXT NOT NULL DEFAULT 'Kelurahan Sukamaju',
  target_summary TEXT NOT NULL DEFAULT 'Balita (0-59 bln), Ibu Hamil, Busui, dan Lansia',
  contact_person_name VARCHAR(100) NOT NULL DEFAULT 'Bidan Pembina',
  contact_whatsapp VARCHAR(30) NOT NULL DEFAULT '6281278901234',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trigger_update_landing_jadwal_updated_at ON public.landing_jadwal;
CREATE TRIGGER trigger_update_landing_jadwal_updated_at
BEFORE UPDATE ON public.landing_jadwal
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 10. INDEXING
CREATE INDEX IF NOT EXISTS idx_balita_nik ON public.balita(nik);
CREATE INDEX IF NOT EXISTS idx_pemeriksaan_balita_id ON public.pemeriksaan_balita(balita_id);
CREATE INDEX IF NOT EXISTS idx_pemeriksaan_tanggal ON public.pemeriksaan_balita(tanggal_periksa);
CREATE INDEX IF NOT EXISTS idx_pemeriksaan_status_kms ON public.pemeriksaan_balita(status_kms);
CREATE INDEX IF NOT EXISTS idx_ibu_hamil_nik ON public.ibu_hamil(nik);
CREATE INDEX IF NOT EXISTS idx_ibu_menyusui_nik ON public.ibu_menyusui(nik);
CREATE INDEX IF NOT EXISTS idx_lansia_nik ON public.lansia(nik);
CREATE INDEX IF NOT EXISTS idx_pemeriksaan_lansia_id ON public.pemeriksaan_lansia(lansia_id);
CREATE INDEX IF NOT EXISTS idx_distribusi_sasaran_id ON public.distribusi_mbg(sasaran_id);

-- 11. ENABLE RLS + PUBLIC READ ONLY FOR LANDING & MENU
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.balita ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pemeriksaan_balita ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ibu_hamil ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ibu_menyusui ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lansia ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pemeriksaan_lansia ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_mbg ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.distribusi_mbg ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.landing_galeri ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.landing_jadwal ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active landing gallery" ON public.landing_galeri;
CREATE POLICY "Public can view active landing gallery"
  ON public.landing_galeri FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Public can view active landing schedule" ON public.landing_jadwal;
CREATE POLICY "Public can view active landing schedule"
  ON public.landing_jadwal FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Public can view active MBG menu" ON public.menu_mbg;
CREATE POLICY "Public can view active MBG menu"
  ON public.menu_mbg FOR SELECT USING (true);
