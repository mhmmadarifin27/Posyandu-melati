"use client";

import React from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export interface ServiceStackItem {
  id: number;
  number: string;
  title: string;
  headline: string;
  description: string;
  features: string[];
  schedule: string;
  lead: string;
  image: string;
  previewPath?: string;
  themeGradient?: string;
  ctaText?: string;
}

export const defaultServicesData: ServiceStackItem[] = [
  {
    id: 1,
    number: "01",
    title: "Pemantauan Balita & KMS WHO",
    headline: "Deteksi Dini Stunting & Pertumbuhan Optimal Buah Hati",
    description:
      "Penimbangan berat badan balita (BB), pengukuran tinggi badan (TB), dan lingkar kepala secara rutin menggunakan timbangan digital terstandar. Plotting otomatis ke kurva Z-Score WHO untuk deteksi dini stunting dan pemantauan weight faltering (2T).",
    features: [
      "Plotting Kurva Z-Score KMS WHO Digital",
      "Imunisasi Dasar Lengkap (Polio, DPT-HB-Hib, MR)",
      "Distribusi Menu MBG Tambahan (Protein Hewani)",
      "Pemberian Vitamin A & Obat Cacing Rutin",
    ],
    schedule: "Setiap Tanggal 15 (08.30 - 12.00 WIB)",
    lead: "Bdn. Siti Rahma, S.Tr.Keb & Tim Kader",
    image: "/images/deteksi_stunting_balita.jpg",
    themeGradient: "from-white via-[#fff7f8] to-[#ffedf0]",
  },
  {
    id: 2,
    number: "02",
    title: "Ibu Hamil & Konseling Laktasi",
    headline: "Pemeriksaan Antenatal Menyeluruh & Persiapan Melahirkan Aman",
    description:
      "Pemeriksaan antenatal menyeluruh meliputi pengukuran tekanan darah, tinggi fundus, dan pita lingkar lengan atas (LiLA) guna mencegah risiko Kurang Energi Kronis (KEK) dan anemia. Dilengkapi bimbingan laktasi serta persiapan persalinan aman.",
    features: [
      "Skrining LiLA (< 23.5 cm) & Deteksi Dini KEK",
      "Pemeriksaan Tekanan Darah & Buku KIA",
      "Pemberian Tablet Tambah Darah (TTD)",
      "Bimbingan Perlekatan Menyusui & Manajemen ASI",
    ],
    schedule: "Setiap Tanggal 15 (09.00 - 11.30 WIB)",
    lead: "Bidan Pembina Puskesmas Pembina",
    image: "/images/dok_bumil_checkup.jpg",
    themeGradient: "from-white via-[#fff9f6] to-[#fff1ea]",
  },
  {
    id: 3,
    number: "03",
    title: "Posyandu Lansia & Skrining PTM",
    headline: "Skrining Penyakit Tidak Menular & Kebugaran Usia Emas",
    description:
      "Pemeriksaan kesehatan terpadu faktor risiko Penyakit Tidak Menular (PTM) bagi para lanjut usia di lingkungan RW 03. Meliputi tensi darah digital, cek gula darah sewaktu (GDS), kolesterol, asam urat berkala, dan senam kebugaran lansia bersama.",
    features: [
      "Pemeriksaan Tekanan Darah & Hipertensi",
      "Tes Laboratorium Sederhana (GDS & Asam Urat)",
      "Senam Jantung & Kebugaran Lansia Bersama",
      "Konsultasi Diet Rendah Garam & Kolesterol",
    ],
    schedule: "Setiap Tanggal 15 (08.00 - 11.00 WIB)",
    lead: "Tim Medis Puskesmas & Kader Lansia",
    image: "/images/galeri_lansia.jpg",
    themeGradient: "from-white via-[#faf6fc] to-[#f4ebf8]",
  },
  {
    id: 4,
    number: "04",
    title: "Pendampingan Menu MBG & PMT",
    headline: "Distribusi Menu Makanan Bergizi Tambahan Kaya Protein Hewani",
    description:
      "Distribusi makanan bergizi tambahan berbasis protein hewani lokal, panduan Isi Piringku Kemenkes RI, serta pendampingan pola asuh makan anak untuk mewujudkan generasi bebas stunting di RW 03 Sukamaju.",
    features: [
      "Menu Tambahan Berbasis Protein Hewani",
      "Formula Rekomendasi Menu MBG Teruji",
      "Pendampingan Pola Makan Balita 2T",
      "Konsultasi Ahli Gizi Binaan Puskesmas",
    ],
    schedule: "Setiap Tanggal 15 (08.30 - 12.00 WIB)",
    lead: "Bidan Desa & Ahli Gizi Puskesmas",
    image: "/images/galeri_pmt.jpg",
    themeGradient: "from-white via-[#f6faf7] to-[#eaf5ec]",
  },
];

interface StackingCardsProps {
  services?: ServiceStackItem[];
  onSelectService?: (service: ServiceStackItem) => void;
}

export default function StackingCards({
  services = defaultServicesData,
  onSelectService,
}: StackingCardsProps) {
  return (
    <div className="w-full relative">
      {/* Expanded Max Width Frame Container */}
      <div className="relative max-w-[1380px] mx-auto space-y-10 sm:space-y-16">
        {services.map((item, index) => {
          // Dynamic sticky top offset creating the stacked tab effect like DrDoctor
          const stickyTop = 84 + index * 22; // 84px, 106px, 128px, 150px
          const zIndex = (index + 1) * 10;
          const isLast = index === services.length - 1;

          return (
            <div
              key={item.id}
              className="sticky will-change-transform"
              style={{
                top: `${stickyTop}px`,
                zIndex,
                marginBottom: isLast ? '0px' : '6rem',
              }}
            >
              {/* Card Frame (Lebar & Mewah - Putih Bersih Kontras dengan Background Maroon) */}
              <div
                className="w-full rounded-[24px] sm:rounded-[32px] bg-white border border-slate-200/90 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] overflow-hidden transition-all duration-300"
              >
                {/* Top Tab Bar (Always visible when stacked, clean without category badge) */}
                <div className="w-full px-5 sm:px-10 py-3.5 bg-slate-50/90 backdrop-blur-md border-b border-slate-100 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <span className="font-serif font-black text-lg sm:text-xl text-[#80000f] shrink-0">
                      {item.number}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#80000f]/60 shrink-0" />
                    <span className="font-serif font-bold text-sm sm:text-base text-slate-900 tracking-wide truncate">
                      {item.title}
                    </span>
                  </div>

                  <span className="hidden sm:inline text-xs font-semibold text-slate-400 uppercase tracking-wider shrink-0">
                    PosyanduGo Platform
                  </span>
                </div>

                {/* Card Main Body */}
                <div className="p-5 sm:p-8 lg:p-10 xl:p-12">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
                    {/* Left Column: Editorial & Protocols */}
                    <div className="lg:col-span-7 space-y-4 sm:space-y-5 text-left">
                      <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-[1.2]">
                        {item.headline}
                      </h3>

                      <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                        {item.description}
                      </p>

                      {/* Mobile Only: Live Dashboard Preview moved UP (replacing checklists on mobile) */}
                      <div className="block lg:hidden pt-1">
                        <button
                          type="button"
                          onClick={() => onSelectService && onSelectService(item)}
                          className="w-full text-left rounded-2xl overflow-hidden shadow-md shadow-slate-300/50 border border-slate-200/95 bg-slate-50 group cursor-pointer transition-all hover:border-[#f8c8c8] block"
                          title={`Perbesar pratinjau ${item.title}`}
                        >
                          <div className="h-6 px-2.5 bg-slate-100/95 border-b border-slate-200/90 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1 shrink-0">
                              <span className="w-2 h-2 rounded-full bg-rose-400" />
                              <span className="w-2 h-2 rounded-full bg-amber-400" />
                              <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            </div>
                            <span className="text-[9.5px] font-mono text-slate-500 truncate px-2 py-0.5 rounded-full bg-white border border-slate-200/80">
                              {item.previewPath || 'posyandugo.vercel.app/dashboard'}
                            </span>
                            <span className="text-[8.5px] font-bold uppercase tracking-wider text-[#80000f] shrink-0">
                              Live UI
                            </span>
                          </div>
                          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f8fafc]">
                            <img
                              src={item.image}
                              alt={`Preview ${item.title}`}
                              className="w-full h-full object-cover object-top"
                            />
                          </div>
                        </button>
                      </div>

                      {/* Desktop Only: 2x2 Feature Checklist Grid */}
                      <div className="hidden lg:grid pt-2 grid-cols-2 gap-3">
                        {item.features.map((feat, fIdx) => (
                          <div
                            key={fIdx}
                            className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm font-medium text-slate-700 shadow-2xs"
                          >
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span className="line-clamp-1">{feat}</span>
                          </div>
                        ))}
                      </div>

                      {/* Footer Actions */}
                      <div className="pt-1 sm:pt-4 flex justify-center lg:justify-start">
                        <button
                          type="button"
                          onClick={() => onSelectService && onSelectService(item)}
                          className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#80000f] hover:bg-[#9c0013] text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-rose-950/20 transition-all hover:scale-102 active:scale-98 cursor-pointer"
                        >
                          <span>{item.ctaText || "Pelajari Protokol Layanan"}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Desktop Only Right Column: Live Dashboard App Preview Window */}
                    <div className="hidden lg:block lg:col-span-5">
                      <button
                        type="button"
                        onClick={() => onSelectService && onSelectService(item)}
                        className="w-full text-left rounded-2xl overflow-hidden shadow-lg shadow-slate-300/50 border border-slate-200/95 bg-slate-50 group cursor-pointer transition-all hover:shadow-xl hover:border-[#f8c8c8] block"
                        title={`Perbesar pratinjau ${item.title}`}
                      >
                        <div className="h-7 px-3 bg-slate-100/95 border-b border-slate-200/90 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="w-2 h-2 rounded-full bg-rose-400" />
                            <span className="w-2 h-2 rounded-full bg-amber-400" />
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                          </div>
                          <span className="text-[10px] font-mono text-slate-500 truncate px-2 py-0.5 rounded-full bg-white border border-slate-200/80">
                            {item.previewPath || 'posyandugo.vercel.app/dashboard'}
                          </span>
                          <span className="text-[9px] font-bold uppercase tracking-wider text-[#80000f] shrink-0">
                            Live UI
                          </span>
                        </div>
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f8fafc]">
                          <img
                            src={item.image}
                            alt={`Preview ${item.title}`}
                            className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                          />
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
