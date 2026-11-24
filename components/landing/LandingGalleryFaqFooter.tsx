'use client';

import React from 'react';
import Link from 'next/link';
import { MessageCircle, X, Check, ChevronDown } from 'lucide-react';
import TiltedGridHero from '@/components/ui/tilted-grid-hero';
import type { ServiceStackItem } from '@/components/ui/stacking-cards';
import type { GalleryPhoto } from '@/lib/landing-store';
import type { Language } from '@/lib/translations';
import { TRANSLATIONS } from '@/lib/translations';

interface LandingGalleryFaqFooterProps {
  lang: Language;
  t: (typeof TRANSLATIONS)[Language];
  galleryImages: GalleryPhoto[];
  openFaqIndex: number | null;
  onToggleFaq: (idx: number) => void;
  activeModalCard: ServiceStackItem | null;
  onCloseModal: () => void;
}

export default function LandingGalleryFaqFooter({
  lang,
  t,
  galleryImages,
  openFaqIndex,
  onToggleFaq,
  activeModalCard,
  onCloseModal,
}: LandingGalleryFaqFooterProps) {
  return (
    <>
      {/* 6. GALERI DOKUMENTASI KEGIATAN */}
      <section id="galeri" className="py-16 sm:py-20 bg-white border-b border-stone-200/80 overflow-hidden scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 text-center space-y-3">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            {t.gallery.title}
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">{t.gallery.desc}</p>
        </div>

        <TiltedGridHero
          images={galleryImages}
          speed={4}
          tileHeight={30}
          aspectRatio={16 / 9}
          gap={6}
          curve={75}
          fade={14}
          className="h-[460px] sm:h-[520px] lg:h-[560px] w-full bg-gradient-to-b from-stone-50/40 via-white to-white"
        >
          <div className="relative z-10 flex h-full flex-col items-center justify-between py-10 text-center pointer-events-none">
            <div className="px-6 space-y-1 pointer-events-auto">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#80000f]">
                Ekosistem Posyandu Terpadu
              </span>
            </div>
            <p className="max-w-md text-balance px-6 text-xs text-slate-400 font-medium pointer-events-auto">
              Pencegahan stunting, pemantauan kurva KMS WHO, dan penyaluran menu gizi tambahan secara transparan.
            </p>
          </div>
        </TiltedGridHero>
      </section>

      {/* 7. FAQ */}
      <section
        id="faq"
        className="relative py-20 sm:py-24 bg-[#80000f] text-white border-b-0 scroll-mt-20 overflow-hidden"
      >
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_75%_50%_at_50%_0%,rgba(255,255,255,0.08),transparent)]" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">{t.faq.title}</h2>
            <p className="text-sm text-rose-100/90 leading-relaxed">{t.faq.desc}</p>
          </div>

          <div className="space-y-3.5">
            {t.faq.items.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-stone-200/90 shadow-md overflow-hidden transition-all text-slate-800"
                >
                  <button
                    type="button"
                    onClick={() => onToggleFaq(idx)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-stone-50/80 transition-colors"
                  >
                    <span className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                      {item.question}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-transform duration-200 ${
                        isOpen
                          ? 'bg-[#80000f] text-white border-[#80000f] rotate-180'
                          : 'bg-stone-100 text-slate-600 border-stone-200'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-stone-100 bg-[#fffdfd]">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. MODAL LIGHTBOX DETAIL FITUR */}
      {activeModalCard && (
        <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-rose-200 animate-in fade-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto">
            <div className="h-8 px-3.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="text-[11px] font-mono text-slate-500 truncate">
                {activeModalCard.previewPath || 'posyandugo.vercel.app'}
              </span>
              <button
                type="button"
                onClick={onCloseModal}
                className="w-6 h-6 rounded-full bg-slate-200/80 text-slate-700 hover:bg-[#80000f] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Tutup Detail"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="relative aspect-[16/10] bg-[#f8fafc] border-b border-slate-200">
              <img
                src={activeModalCard.image}
                alt={activeModalCard.title}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-1">
                  Modul #{activeModalCard.number} &bull; {activeModalCard.title}
                </p>
                <h3 className="font-serif text-xl font-bold text-slate-900">{activeModalCard.headline}</h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-2">{activeModalCard.description}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#fff8fa] border border-rose-100 space-y-2">
                <div className="text-xs font-bold text-slate-900">Keunggulan Modul:</div>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {activeModalCard.features.map((feat, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Penanggung Jawab</span>
                  <span className="font-bold text-slate-800">{activeModalCard.lead}</span>
                </div>
                <button
                  type="button"
                  onClick={onCloseModal}
                  className="px-5 py-2.5 rounded-full bg-[#80000f] hover:bg-[#9c0013] text-white font-bold text-xs shadow-md shadow-rose-950/20 transition-colors cursor-pointer"
                >
                  {lang === 'id' ? 'Tutup' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 9. FOOTER SAAS PLATFORM */}
      <footer className="relative bg-white text-slate-700 text-xs overflow-hidden">
        <div className="w-full bg-[#80000f] overflow-hidden leading-none select-none">
          <svg
            viewBox="0 0 1440 90"
            className="w-full h-12 sm:h-16 lg:h-20 text-white fill-current block"
            preserveAspectRatio="none"
          >
            <path d="M0,50 C360,95 720,10 1140,40 C1280,50 1380,25 1440,30 L1440,90 L0,90 Z" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-8 sm:pt-10 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <img
                  src="/images/logo-posyandugo-maroon.png"
                  alt="Logo PosyanduGo"
                  className="h-7 sm:h-8 w-auto object-contain"
                />
                <span className="text-slate-400 hidden sm:inline">|</span>
                <p className="text-[11px] font-sans text-slate-500 font-semibold tracking-wider uppercase">
                  {t.footer.tagline}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 pt-2 text-xs text-slate-600">
                <div className="sm:col-span-5 space-y-2.5">
                  <div className="font-bold text-xs uppercase tracking-wider text-[#80000f]">
                    {t.footer.aboutTitle}
                  </div>
                  <p className="text-slate-600 text-xs leading-relaxed text-justify">{t.footer.aboutDesc}</p>
                </div>

                <div className="sm:col-span-3 space-y-2.5 font-semibold">
                  <div className="font-bold text-xs uppercase tracking-wider text-slate-700">
                    {t.footer.exploreTitle}
                  </div>
                  <div>
                    <Link href="/" className="hover:text-[#80000f] transition-colors">
                      {t.footer.links.home}
                    </Link>
                  </div>
                  <div>
                    <a href="#cara-kerja" className="hover:text-[#80000f] transition-colors">
                      {t.footer.links.howItWorks}
                    </a>
                  </div>
                  <div>
                    <a href="#fitur-saas" className="hover:text-[#80000f] transition-colors">
                      {t.footer.links.features}
                    </a>
                  </div>
                  <div>
                    <a href="#galeri" className="hover:text-[#80000f] transition-colors">
                      {t.footer.links.documentation}
                    </a>
                  </div>
                  <div>
                    <a href="#faq" className="hover:text-[#80000f] transition-colors">
                      {t.footer.links.faq}
                    </a>
                  </div>
                </div>

                <div className="sm:col-span-4 space-y-2.5 font-semibold">
                  <div className="font-bold text-xs uppercase tracking-wider text-slate-700">
                    {t.footer.servicesTitle}
                  </div>
                  <div>
                    <a href="#fitur-saas" className="hover:text-[#80000f] transition-colors">
                      {t.footer.links.ekms}
                    </a>
                  </div>
                  <div>
                    <a href="#fitur-saas" className="hover:text-[#80000f] transition-colors">
                      {t.footer.links.saw}
                    </a>
                  </div>
                  <div>
                    <a href="#fitur-saas" className="hover:text-[#80000f] transition-colors">
                      {t.footer.links.screening}
                    </a>
                  </div>
                  <div>
                    <a href="#cara-kerja" className="hover:text-[#80000f] transition-colors">
                      {t.footer.links.kop}
                    </a>
                  </div>
                  <div>
                    <a href="#cara-kerja" className="hover:text-[#80000f] transition-colors">
                      {t.footer.links.dashboard}
                    </a>
                  </div>
                  <div>
                    <a href="#fitur-saas" className="hover:text-[#80000f] transition-colors">
                      {t.footer.links.stunting}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col items-center lg:items-end justify-center space-y-4">
              <div className="relative w-64 h-36 pointer-events-none select-none">
                <svg viewBox="0 0 240 140" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M185 30 A12 12 0 0 1 205 24 A15 15 0 0 1 228 35 A10 10 0 0 1 220 50 L180 50 A10 10 0 0 1 185 30 Z"
                    fill="#67b8e3"
                    opacity="0.9"
                  />
                  <path
                    d="M135 48 A10 10 0 0 1 152 42 A12 12 0 0 1 170 52 A9 9 0 0 1 164 64 L130 64 A8 8 0 0 1 135 48 Z"
                    fill="#7bc5eb"
                    opacity="0.85"
                  />
                  <g transform="translate(210, 50)">
                    <line x1="0" y1="-28" x2="0" y2="-38" stroke="#f6a93b" strokeWidth="4" strokeLinecap="round" />
                    <line x1="20" y1="-20" x2="28" y2="-28" stroke="#f6a93b" strokeWidth="4" strokeLinecap="round" />
                    <line x1="28" y1="0" x2="38" y2="0" stroke="#f6a93b" strokeWidth="4" strokeLinecap="round" />
                    <line x1="20" y1="20" x2="28" y2="28" stroke="#f6a93b" strokeWidth="4" strokeLinecap="round" />
                    <line x1="-20" y1="-20" x2="-28" y2="-28" stroke="#f6a93b" strokeWidth="4" strokeLinecap="round" />
                    <circle cx="0" cy="0" r="22" fill="#fed049" stroke="#f6a93b" strokeWidth="2.5" />
                    <circle cx="-6" cy="-4" r="2.5" fill="#5c3c10" />
                    <circle cx="6" cy="-4" r="2.5" fill="#5c3c10" />
                    <path d="M-7 4 Q0 12 7 4" stroke="#5c3c10" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <circle cx="-10" cy="3" r="2" fill="#f87171" opacity="0.8" />
                    <circle cx="10" cy="3" r="2" fill="#f87171" opacity="0.8" />
                  </g>
                  <path d="M0 135 Q100 125 180 132 Q210 135 240 130 L240 140 L0 140 Z" fill="#b1cf7c" />
                  <g
                    transform="translate(192, 70)"
                    stroke="#8cb861"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  >
                    <path d="M20 65 L20 15 A8 8 0 0 1 28 15 L28 65" />
                    <path d="M20 40 L6 40 L6 25" />
                    <path d="M28 34 L40 34 L40 18" />
                  </g>
                  <g transform="translate(148, 92)" stroke="#98c36f" strokeWidth="6" strokeLinecap="round" fill="none">
                    <path d="M12 40 L12 12" />
                    <path d="M12 26 L2 26 L2 16" />
                  </g>
                </svg>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
            <p>{t.footer.copyright}</p>
            <a
              href="https://wa.me/6281234567890?text=Halo%20Tim%20PosyanduGo,%20saya%20ingin%20berkonsultasi%20mengenai%20platform%20SaaS%20PosyanduGo"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#f4b63f] hover:bg-[#e6a832] text-slate-900 font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all hover:scale-105 active:scale-95 shrink-0 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-slate-900 stroke-none" />
              <span>{t.footer.consultButton}</span>
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
