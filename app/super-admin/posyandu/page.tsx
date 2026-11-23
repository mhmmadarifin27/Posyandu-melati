'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Building2,
  Plus,
  Search,
  MapPin,
  Phone,
  User,
  Trash2,
  Edit,
  Users,
  Baby,
  HeartPulse,
  Activity,
  ArrowRight,
  ClipboardCheck,
} from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import { usePortalSession } from '@/components/PortalShell';
import PosyanduFormModal from '@/components/super-admin/PosyanduFormModal';
import { PosyanduStore } from '@/lib/supabase';
import { PosyanduTenant, PosyanduRegistrationRequest } from '@/types/posyandu';
import { toast } from '@/components/ui/custom-toast';

function computeTenantStats(tenantList: PosyanduTenant[]) {
  const allBalita = PosyanduStore.getBalita('all');
  const allBumil = PosyanduStore.getBumil('all');
  const allLansia = PosyanduStore.getLansia('all');
  const stats: Record<string, { balita: number; bumil: number; lansia: number }> = {};
  tenantList.forEach((t) => {
    stats[t.nama] = {
      balita: allBalita.filter((b) => PosyanduStore.matchesPosyandu(b.posyandu, t.nama)).length,
      bumil: allBumil.filter((b) => PosyanduStore.matchesPosyandu(b.posyandu, t.nama)).length,
      lansia: allLansia.filter((l) => PosyanduStore.matchesPosyandu(l.posyandu, t.nama)).length,
    };
  });
  return stats;
}

export default function SuperAdminPosyanduPage() {
  const { isClientReady } = usePortalSession();
  const [tenants, setTenants] = useState<PosyanduTenant[]>(() =>
    isClientReady ? PosyanduStore.getPosyanduList() : []
  );
  const [registrations, setRegistrations] = useState<PosyanduRegistrationRequest[]>(() =>
    isClientReady ? PosyanduStore.getRegistrations() : []
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<PosyanduTenant | null>(null);
  const [tenantStats, setTenantStats] = useState<Record<string, { balita: number; bumil: number; lansia: number }>>(() =>
    isClientReady ? computeTenantStats(PosyanduStore.getPosyanduList()) : {}
  );
  const [isDataLoaded, setIsDataLoaded] = useState<boolean>(isClientReady);

  const refreshData = () => {
    const tenantList = PosyanduStore.getPosyanduList();
    setTenants(tenantList);
    setRegistrations(PosyanduStore.getRegistrations());
    setTenantStats(computeTenantStats(tenantList));
    setIsDataLoaded(true);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('tab') === 'registrations') {
        window.location.replace('/super-admin/persetujuan');
        return;
      }
    }
    let active = true;
    queueMicrotask(() => {
      if (active) refreshData();
    });
    PosyanduStore.syncFromSupabase().then(() => {
      if (active) refreshData();
    });
    window.addEventListener('posyandu_tenants_updated', refreshData);
    window.addEventListener('posyandu_registrations_updated', refreshData);
    return () => {
      active = false;
      window.removeEventListener('posyandu_tenants_updated', refreshData);
      window.removeEventListener('posyandu_registrations_updated', refreshData);
    };
  }, []);

  const handleSaveTenant = async (tenant: PosyanduTenant, isEdit: boolean) => {
    if (isEdit) {
      PosyanduStore.updatePosyandu(tenant);
      toast.success('Posyandu Diperbarui', `Data unit ${tenant.nama} berhasil disimpan.`);
    } else {
      const res = await PosyanduStore.addPosyanduAsync(tenant);
      if (res.error) {
        toast.error('Gagal Menyimpan ke Supabase', res.error);
        return;
      }
      toast.success('Posyandu Terdaftar', `Unit ${tenant.nama} berhasil ditambahkan ke platform SaaS.`);
    }
    setIsModalOpen(false);
    setEditingTenant(null);
    refreshData();
  };

  const handleDelete = (id: string, nama: string) => {
    toast.confirm({
      title: 'Hapus Unit Posyandu?',
      description: `Apakah Anda yakin ingin menghapus ${nama} dari daftar tenant SaaS? Tindakan ini tidak dapat dibatalkan.`,
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      type: 'danger',
      onConfirm: () => {
        PosyanduStore.deletePosyandu(id);
        toast.success('Terhapus', `Unit ${nama} telah dihapus.`);
        refreshData();
      },
    });
  };

  const pendingRegistrationsCount = registrations.filter((r) => r.status === 'pending').length;

  const filteredTenants = tenants.filter(
    (t) =>
      t.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.kelurahan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.kotaKab && t.kotaKab.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (t.puskesmas && t.puskesmas.toLowerCase().includes(searchQuery.toLowerCase())) ||
      t.rw.includes(searchQuery) ||
      t.namaKetua.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <main className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1 overflow-y-auto max-w-[1600px] mx-auto w-full">
          <Breadcrumbs
            items={[
              { label: 'Dashboard', href: '/super-admin/dashboard' },
              { label: 'Master Unit Posyandu' },
            ]}
            backHref="/super-admin/dashboard"
            backLabel="Kembali ke Dashboard"
          />

          {/* Header Card */}
          <div
            className="p-6 sm:p-8 rounded-3xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-[#f8c8c8]"
            style={{
              background: 'linear-gradient(135deg, #4a0009 0%, #80000f 50%, #66000c 100%)',
              backgroundColor: '#80000f',
            }}
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/20 text-white border border-white/30">
                  SaaS Multi-Tenant Management
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  {tenants.length} Unit Posyandu Aktif
                </span>
                {pendingRegistrationsCount > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white border border-rose-400 animate-pulse">
                    {pendingRegistrationsCount} Menunggu Verifikasi
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight font-serif">
                Manajemen Unit Posyandu &amp; Pendaftaran
              </h1>
              <p className="text-xs sm:text-sm text-red-100 max-w-2xl leading-relaxed">
                Kelola jaringan tenant Posyandu dan verifikasi permohonan pendaftaran mandiri dari landing page publik dengan konfirmasi langsung ke WhatsApp pengurus.
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap shrink-0">
              <Link
                href="/super-admin/persetujuan"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-[#fff5f6] text-[#80000f] font-black text-xs uppercase tracking-wider shadow-lg hover:shadow-xl transition-all hover:scale-102 active:scale-98 shrink-0 cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4 text-[#80000f]" />
                <span>Persetujuan &amp; ACC Posyandu</span>
                {pendingRegistrationsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#80000f] text-white text-[10px] font-black animate-pulse">
                    {pendingRegistrationsCount} Baru
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => {
                  setEditingTenant(null);
                  setIsModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold text-xs uppercase tracking-wider border border-white/40 shadow-sm transition-all hover:scale-102 active:scale-98 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-white" />
                <span>Daftarkan Unit Manual</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-2">
            <div className="px-4 py-2 rounded-2xl bg-[#fff0f2] text-[#80000f] border border-[#fce1e4] text-xs font-bold flex items-center gap-2 shadow-2xs">
              <Building2 className="w-4 h-4 text-[#80000f]" />
              <span>Daftar Unit Posyandu Aktif ({tenants.length} Unit)</span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari nama posyandu, RW, kelurahan, kota, puskesmas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#80000f] focus:bg-white transition-colors"
              />
            </div>

            <div className="text-xs text-slate-500 font-medium">
              Menampilkan {filteredTenants.length} dari {tenants.length} unit posyandu aktif
            </div>
          </div>

          {/* Grid Unit Posyandu */}
          {!isDataLoaded ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-72 rounded-3xl bg-white border border-slate-200/70 animate-pulse"
                />
              ))}
            </div>
          ) : filteredTenants.length === 0 ? (
            <div className="p-12 rounded-3xl bg-white border border-slate-200 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#fff0f2] text-[#80000f] flex items-center justify-center mx-auto font-bold">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-black text-lg text-slate-900">
                Unit Posyandu Tidak Ditemukan
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {searchQuery
                  ? `Tidak ada unit posyandu yang cocok dengan pencarian "${searchQuery}".`
                  : 'Belum ada unit posyandu yang terdaftar.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTenants.map((tenant) => {
                const stats = tenantStats[tenant.nama] || { balita: 0, bumil: 0, lansia: 0 };

                return (
                  <div
                    key={tenant.id}
                    className="bg-white rounded-3xl border-2 border-slate-200/80 hover:border-[#f8c8c8] p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-13 h-13 rounded-2xl bg-[#fff0f2] border border-[#fce1e4] p-1.5 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform overflow-hidden shadow-2xs">
                            {tenant.logo ? (
                              <img src={tenant.logo} alt={tenant.nama} className="w-full h-full object-contain" />
                            ) : (
                              <Building2 className="w-6 h-6 text-[#80000f]" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded-full text-[9.5px] font-mono font-bold bg-slate-100 text-slate-600 uppercase border border-slate-200">
                                {tenant.kode}
                              </span>
                              <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Aktif
                              </span>
                            </div>
                            <h3 className="font-serif font-black text-base text-slate-900 mt-0.5">
                              {tenant.nama}
                            </h3>
                            <p className="text-[11px] text-[#80000f] font-bold">
                              RW {tenant.rw} {tenant.kelurahan ? `• Kel. ${tenant.kelurahan}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTenant(tenant);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-[#80000f] transition-colors cursor-pointer"
                            title="Edit Posyandu"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(tenant.id, tenant.nama)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                            title="Hapus Posyandu"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                        <div className="flex items-start gap-2">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span className="text-[11px] font-bold text-slate-800 line-clamp-1">
                            {tenant.puskesmas || 'Puskesmas Pembina'}
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span className="text-[11px] line-clamp-2 leading-relaxed">
                            {tenant.alamat} {tenant.kotaKab ? `• ${tenant.kotaKab}` : ''}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="text-[11px] font-semibold">Ketua: {tenant.namaKetua}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="text-[11px] font-mono">{tenant.noHp}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="text-[10px] text-slate-400 font-bold flex items-center justify-center gap-1">
                            <Baby className="w-3 h-3 text-[#80000f]" /> Balita
                          </div>
                          <div className="text-sm font-black text-slate-900 mt-0.5">{stats.balita}</div>
                        </div>
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="text-[10px] text-slate-400 font-bold flex items-center justify-center gap-1">
                            <HeartPulse className="w-3 h-3 text-pink-600" /> Bumil
                          </div>
                          <div className="text-sm font-black text-slate-900 mt-0.5">{stats.bumil}</div>
                        </div>
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="text-[10px] text-slate-400 font-bold flex items-center justify-center gap-1">
                            <Activity className="w-3 h-3 text-emerald-600" /> Lansia
                          </div>
                          <div className="text-sm font-black text-slate-900 mt-0.5">{stats.lansia}</div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 mt-2">
                      <Link
                        href={`/super-admin/pengguna?posyandu=${encodeURIComponent(tenant.nama)}`}
                        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#fff0f2] hover:bg-[#80000f] text-[#80000f] hover:text-white font-bold text-xs transition-all border border-[#fce1e4] hover:border-[#80000f] cursor-pointer group/btn"
                      >
                        <Users className="w-4 h-4" />
                        <span>Kelola Akun Admin</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

      <PosyanduFormModal
        key={editingTenant ? editingTenant.id : `new-${isModalOpen}`}
        isOpen={isModalOpen}
        editingTenant={editingTenant}
        nextKode={`POS-${String(tenants.length + 1).padStart(2, '0')}`}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTenant(null);
        }}
        onSave={handleSaveTenant}
      />
    </>
  );
}
