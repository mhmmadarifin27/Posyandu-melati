-- =========================================================================
-- MIGRATION: SECURITY HARDENING, STRICT MULTI-TENANT RLS & REGISTRATIONS
-- =========================================================================
-- Jalankan skrip ini di Supabase SQL Editor untuk:
-- 1. Membuat tabel cloud public.posyandu_registrations (antrean lintas perangkat)
-- 2. Memperbaiki trigger handle_new_user() agar dinamis membaca metadata posyandu & no_hp
-- 3. Menghapus seluruh policy RLS permisif "Full access ... TO anon" yang berbahaya
-- 4. Menerapkan isolasi tenant ketat (is_super_admin() OR posyandu_id = current_user_posyandu_id())
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TABEL ANTREAN PENDAFTARAN POSYANDU MANDIRI (MULTI-DEVICE)
CREATE TABLE IF NOT EXISTS public.posyandu_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  nama_posyandu VARCHAR(150) NOT NULL,
  strata_posyandu VARCHAR(50) DEFAULT 'Mandiri',
  logo_url TEXT,
  puskesmas VARCHAR(150) NOT NULL DEFAULT 'UPTD Puskesmas Pembina',
  provinsi VARCHAR(100) DEFAULT 'Sumatera Selatan',
  kota_kab VARCHAR(100) NOT NULL DEFAULT 'Kota Palembang',
  kecamatan VARCHAR(100) DEFAULT 'Kecamatan Sako',
  kelurahan VARCHAR(100) NOT NULL,
  rw VARCHAR(10) NOT NULL,
  rt VARCHAR(10) DEFAULT '01',
  alamat TEXT NOT NULL,
  kode_pos VARCHAR(10) DEFAULT '30164',
  nama_ketua VARCHAR(150) NOT NULL,
  no_whatsapp VARCHAR(20) NOT NULL,
  email_admin VARCHAR(150) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  notes TEXT,
  approved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_posyandu_reg_email ON public.posyandu_registrations(email_admin);
CREATE INDEX IF NOT EXISTS idx_posyandu_reg_status ON public.posyandu_registrations(status);

-- 2. PERBAIKI TRIGGER AUTO-PROFILE (DINAMIS SESUAI METADATA PENDAFTARAN)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, nama, email, role, posyandu, no_hp)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nama', 'Admin Posyandu'),
    NEW.email,
    CASE
      WHEN (NEW.raw_user_meta_data->>'role') IN ('super_admin', 'admin_posyandu')
      THEN NEW.raw_user_meta_data->>'role'
      ELSE 'admin_posyandu'
    END,
    COALESCE(NEW.raw_user_meta_data->>'posyandu', 'Posyandu Baru'),
    NEW.raw_user_meta_data->>'no_hp'
  )
  ON CONFLICT (id) DO UPDATE SET
    nama = EXCLUDED.nama,
    email = EXCLUDED.email,
    posyandu = COALESCE(EXCLUDED.posyandu, public.profiles.posyandu),
    no_hp = COALESCE(EXCLUDED.no_hp, public.profiles.no_hp);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. FUNGSI HELPER MULTI-TENANT RLS
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'super_admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.current_user_posyandu_id()
RETURNS UUID AS $$
DECLARE
  v_posy_id UUID;
BEGIN
  SELECT posyandu_id INTO v_posy_id FROM public.profiles WHERE id = auth.uid();
  RETURN v_posy_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.current_user_posyandu_name()
RETURNS TEXT AS $$
DECLARE
  v_posy_name TEXT;
BEGIN
  SELECT posyandu INTO v_posy_name FROM public.profiles WHERE id = auth.uid();
  RETURN v_posy_name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. HAPUS SELURUH POLICY PERMISIF LAMA YANG TERBUKA UNTUK ANON
DROP POLICY IF EXISTS "Full access to profiles" ON public.profiles;
DROP POLICY IF EXISTS "Full access to balita" ON public.balita;
DROP POLICY IF EXISTS "Full access to pemeriksaan balita" ON public.pemeriksaan_balita;
DROP POLICY IF EXISTS "Full access to ibu hamil" ON public.ibu_hamil;
DROP POLICY IF EXISTS "Full access to ibu menyusui" ON public.ibu_menyusui;
DROP POLICY IF EXISTS "Full access to lansia" ON public.lansia;
DROP POLICY IF EXISTS "Full access to pemeriksaan lansia" ON public.pemeriksaan_lansia;
DROP POLICY IF EXISTS "Full access to menu mbg" ON public.menu_mbg;
DROP POLICY IF EXISTS "Full access to distribusi mbg" ON public.distribusi_mbg;
DROP POLICY IF EXISTS "Full access to landing galeri" ON public.landing_galeri;
DROP POLICY IF EXISTS "Full access to landing jadwal" ON public.landing_jadwal;

-- 5. KEBIJAKAN RLS KETAT UNTUK POSYANDU_REGISTRATIONS
ALTER TABLE public.posyandu_registrations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "registrations_public_insert" ON public.posyandu_registrations;
CREATE POLICY "registrations_public_insert" ON public.posyandu_registrations
  FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'pending');

DROP POLICY IF EXISTS "registrations_superadmin_manage" ON public.posyandu_registrations;
CREATE POLICY "registrations_superadmin_manage" ON public.posyandu_registrations
  FOR ALL TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- 6. KEBIJAKAN RLS KETAT UNTUK PROFILES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_strict" ON public.profiles;
CREATE POLICY "profiles_select_strict" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "profiles_update_strict" ON public.profiles;
CREATE POLICY "profiles_update_strict" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.is_super_admin())
  WITH CHECK (id = auth.uid() OR public.is_super_admin());

DROP POLICY IF EXISTS "profiles_delete_superadmin" ON public.profiles;
CREATE POLICY "profiles_delete_superadmin" ON public.profiles
  FOR DELETE TO authenticated
  USING (public.is_super_admin());

-- 7. KEBIJAKAN RLS MULTI-TENANT UNTUK SELURUH TABEL OPERASIONAL
DROP POLICY IF EXISTS "balita_tenant_policy" ON public.balita;
CREATE POLICY "balita_tenant_policy" ON public.balita
  FOR ALL TO authenticated
  USING (public.is_super_admin() OR posyandu_id = public.current_user_posyandu_id() OR posyandu = public.current_user_posyandu_name())
  WITH CHECK (public.is_super_admin() OR posyandu_id = public.current_user_posyandu_id() OR posyandu = public.current_user_posyandu_name());

DROP POLICY IF EXISTS "pemeriksaan_balita_tenant_policy" ON public.pemeriksaan_balita;
CREATE POLICY "pemeriksaan_balita_tenant_policy" ON public.pemeriksaan_balita
  FOR ALL TO authenticated
  USING (
    public.is_super_admin() OR EXISTS (
      SELECT 1 FROM public.balita b
      WHERE b.id = balita_id AND (b.posyandu_id = public.current_user_posyandu_id() OR b.posyandu = public.current_user_posyandu_name())
    )
  )
  WITH CHECK (
    public.is_super_admin() OR EXISTS (
      SELECT 1 FROM public.balita b
      WHERE b.id = balita_id AND (b.posyandu_id = public.current_user_posyandu_id() OR b.posyandu = public.current_user_posyandu_name())
    )
  );

DROP POLICY IF EXISTS "ibu_hamil_tenant_policy" ON public.ibu_hamil;
CREATE POLICY "ibu_hamil_tenant_policy" ON public.ibu_hamil
  FOR ALL TO authenticated
  USING (public.is_super_admin() OR posyandu_id = public.current_user_posyandu_id() OR posyandu = public.current_user_posyandu_name())
  WITH CHECK (public.is_super_admin() OR posyandu_id = public.current_user_posyandu_id() OR posyandu = public.current_user_posyandu_name());

DROP POLICY IF EXISTS "ibu_menyusui_tenant_policy" ON public.ibu_menyusui;
CREATE POLICY "ibu_menyusui_tenant_policy" ON public.ibu_menyusui
  FOR ALL TO authenticated
  USING (public.is_super_admin() OR posyandu_id = public.current_user_posyandu_id() OR posyandu = public.current_user_posyandu_name())
  WITH CHECK (public.is_super_admin() OR posyandu_id = public.current_user_posyandu_id() OR posyandu = public.current_user_posyandu_name());

DROP POLICY IF EXISTS "lansia_tenant_policy" ON public.lansia;
CREATE POLICY "lansia_tenant_policy" ON public.lansia
  FOR ALL TO authenticated
  USING (public.is_super_admin() OR posyandu_id = public.current_user_posyandu_id() OR posyandu = public.current_user_posyandu_name())
  WITH CHECK (public.is_super_admin() OR posyandu_id = public.current_user_posyandu_id() OR posyandu = public.current_user_posyandu_name());

DROP POLICY IF EXISTS "pemeriksaan_lansia_tenant_policy" ON public.pemeriksaan_lansia;
CREATE POLICY "pemeriksaan_lansia_tenant_policy" ON public.pemeriksaan_lansia
  FOR ALL TO authenticated
  USING (
    public.is_super_admin() OR EXISTS (
      SELECT 1 FROM public.lansia l
      WHERE l.id = lansia_id AND (l.posyandu_id = public.current_user_posyandu_id() OR l.posyandu = public.current_user_posyandu_name())
    )
  )
  WITH CHECK (
    public.is_super_admin() OR EXISTS (
      SELECT 1 FROM public.lansia l
      WHERE l.id = lansia_id AND (l.posyandu_id = public.current_user_posyandu_id() OR l.posyandu = public.current_user_posyandu_name())
    )
  );

DROP POLICY IF EXISTS "distribusi_mbg_auth_policy" ON public.distribusi_mbg;
CREATE POLICY "distribusi_mbg_auth_policy" ON public.distribusi_mbg
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "landing_galeri_superadmin_write" ON public.landing_galeri;
CREATE POLICY "landing_galeri_superadmin_write" ON public.landing_galeri
  FOR ALL TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "landing_jadwal_superadmin_write" ON public.landing_jadwal;
CREATE POLICY "landing_jadwal_superadmin_write" ON public.landing_jadwal
  FOR ALL TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());
