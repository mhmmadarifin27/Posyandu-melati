'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar,
  MessageCircle,
  ShieldCheck,
  ArrowRight,
  Users,
  FileText,
  Check,
} from 'lucide-react';
import CurvedMenu from '@/components/ui/curved-menu';
import StackingCards, { type ServiceStackItem } from '@/components/ui/stacking-cards';
import LandingGalleryFaqFooter from '@/components/landing/LandingGalleryFaqFooter';
import { LandingStore, DEFAULT_GALLERY_PHOTOS, type GalleryPhoto } from '@/lib/landing-store';
import { type Language, TRANSLATIONS } from '@/lib/translations';

const IndonesiaFlag = () => (
  <svg
    className="w-4 h-2.5 rounded-2xs shadow-2xs overflow-hidden shrink-0 border border-slate-300/40"
    viewBox="0 0 18 12"
    fill="none"
  >
    <rect width="18" height="6" fill="#E11D48" />
    <rect y="6" width="18" height="6" fill="#FFFFFF" />
  </svg>
);

const UkFlag = () => (
  <svg
    className="w-4 h-2.5 rounded-2xs shadow-2xs overflow-hidden shrink-0 border border-slate-300/40"
    viewBox="0 0 18 12"
    fill="none"
  >
    <rect width="18" height="12" fill="#012169" />
    <path d="M0 0L18 12M18 0L0 12" stroke="#FFFFFF" strokeWidth="2.4" />
    <path d="M0 0L18 12M18 0L0 12" stroke="#C8102E" strokeWidth="1.2" />
    <path d="M9 0V12M0 6H18" stroke="#FFFFFF" strokeWidth="4" />
    <path d="M9 0V12M0 6H18" stroke="#C8102E" strokeWidth="2.4" />
  </svg>
);

export default function LandingPage() {
  const [activeModalCard, setActiveModalCard] = useState<ServiceStackItem | null>(null);
  const [lang, setLang] = useState<Language>('id');
  const [galleryImages, setGalleryImages] = useState<GalleryPhoto[]>(DEFAULT_GALLERY_PHOTOS);
  const [scrollY, setScrollY] = useState(0);
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down'>('up');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = localStorage.getItem('posyandugo_lang') as Language | null;
        if (saved === 'id' || saved === 'en') {
          setLang(saved);
        }
      } catch {}
      setGalleryImages(LandingStore.getGalleryImages());
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY <= 20) {
        setScrollDirection('up');
      } else if (currentScrollY > lastScrollY + 4) {
        setScrollDirection('down');
      } else if (currentScrollY < lastScrollY - 4) {
        setScrollDirection('up');
      }
      setScrollY(currentScrollY);
      lastScrollY = currentScrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLangChange = (newLang: Language) => {
    setLang(newLang);
    try {
      localStorage.setItem('posyandugo_lang', newLang);
    } catch {}
  };

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  const saasNavItems = [
    { heading: lang === 'id' ? 'Beranda' : 'Home', href: '/', subheading: 'Portal SaaS PosyanduGo' },
    {
      heading: t.nav.howItWorks,
      href: '#cara-kerja',
      subheading: lang === 'id' ? 'Alur Operasional & Isolasi Data' : 'Operational Workflow & Data Isolation',
    },
    { heading: t.nav.features, href: '#fitur-saas', subheading: 'e-KMS WHO & SPK MBG SAW' },
    {
      heading: t.nav.documentation,
      href: '#galeri',
      subheading: lang === 'id' ? 'Galeri Kegiatan Posyandu' : 'Healthcare Activity Gallery',
    },
    {
      heading: t.nav.faq,
      href: '#faq',
      subheading: lang === 'id' ? 'Pusat Informasi & Bantuan' : 'Information & Support',
    },
    {
      heading: lang === 'id' ? 'Daftar Mandiri' : 'Self-Register',
      href: '/daftar',
      subheading: lang === 'id' ? 'Formulir Pendaftaran Cepat' : 'Fast Registration Form',
    },
    { heading: t.nav.login, href: '/login', subheading: 'Super Admin & Admin Posyandu' },
  ];

  return (
    <div className="min-h-screen bg-[#faf6f6] text-slate-800 font-sans selection:bg-[#80000f]/20 selection:text-[#80000f] scroll-smooth">
      {/* 1. MAIN NAVBAR */}
      <header
        className={`fixed top-4 left-0 right-0 z-50 transition-all duration-300 ease-in-out px-4 flex justify-center pointer-events-none ${
          scrollDirection === 'down' && scrollY > 60
            ? '-translate-y-28 opacity-0'
            : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="w-full max-w-5xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-md shadow-slate-200/40 rounded-full px-5 sm:px-7 py-2 sm:py-2.5 flex items-center justify-between pointer-events-auto">
          <Link
            href="/"
            className="flex items-center gap-2 group cursor-pointer"
            title="PosyanduGo — Platform SaaS Multi-Tenant"
          >
            <img
              src="/images/logo-posyandugo-maroon.png"
              alt="Logo PosyanduGo"
              className="h-6 sm:h-7 md:h-7.5 w-auto object-contain transition-transform group-hover:scale-105"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
            <a href="#cara-kerja" className="hover:text-[#80000f] transition-colors">
              {t.nav.howItWorks}
            </a>
            <a href="#fitur-saas" className="hover:text-[#80000f] transition-colors">
              {t.nav.features}
            </a>
            <a href="#galeri" className="hover:text-[#80000f] transition-colors">
              {t.nav.documentation}
            </a>
            <a href="#faq" className="hover:text-[#80000f] transition-colors">
              {t.nav.faq}
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className="flex items-center rounded-full bg-slate-100/95 border border-slate-300/80 p-0.5 select-none shadow-2xs">
              <button
                type="button"
                onClick={() => handleLangChange('id')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  lang === 'id' ? 'bg-[#80000f] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Bahasa Indonesia"
              >
                <IndonesiaFlag />
                <span>ID</span>
              </button>
              <button
                type="button"
                onClick={() => handleLangChange('en')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  lang === 'en' ? 'bg-[#80000f] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="English"
              >
                <UkFlag />
                <span>EN</span>
              </button>
            </div>

            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-4.5 py-2 rounded-full bg-[#80000f] hover:bg-[#9c0013] text-white font-bold text-xs shadow-md shadow-rose-950/20 transition-all hover:scale-102 active:scale-98 cursor-pointer"
            >
              <span>{t.nav.login}</span>
              <ArrowRight className="w-3.5 h-3.5 text-rose-200" />
            </Link>
            <div className="md:hidden">
              <CurvedMenu navItems={saasNavItems} />
            </div>
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative w-full overflow-hidden bg-[#faf6f6] pt-28 sm:pt-36 pb-16 sm:pb-22">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] sm:w-[1000px] lg:w-[1300px] h-[360px] sm:h-[460px] pointer-events-none rounded-b-[100%] bg-gradient-to-b from-[#80000f]/[0.08] via-[#80000f]/[0.03] to-transparent blur-2xl" />
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_80%_45%_at_50%_0%,rgba(128,0,15,0.06),rgba(250,246,246,0))]" />

        <div className="relative z-20 max-w-2xl mx-auto px-4 sm:px-6 text-center space-y-4 mb-10 sm:mb-14">
          <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold text-[#18181B] tracking-tight leading-[1.12]">
            {t.hero.titleLine1} <br className="hidden sm:inline" />
            <span className="text-[#80000f] font-black">{t.hero.titleHighlight}</span>
          </h1>

          <p className="text-zinc-500 text-xs sm:text-sm md:text-[15px] leading-relaxed max-w-lg mx-auto">
            {t.hero.subtitle}
          </p>

          <div className="pt-2 flex items-center justify-center gap-3">
            <Link
              href="/daftar"
              className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3 rounded-full bg-[#80000f] hover:bg-[#9c0013] text-white font-medium text-xs sm:text-sm shadow-md shadow-rose-950/20 transition-all hover:scale-102 active:scale-98 group cursor-pointer"
            >
              <span>{t.hero.ctaPrimary}</span>
              <span className="w-5 h-5 rounded-full bg-[#60000b] flex items-center justify-center text-[10px] text-white font-bold group-hover:translate-x-0.5 transition-transform">
                &gt;
              </span>
            </Link>
            <Link
              href="/login"
              className="px-6 sm:px-7 py-3 rounded-full bg-white hover:bg-zinc-50 text-zinc-800 font-medium text-xs sm:text-sm border border-zinc-200 shadow-2xs transition-all hover:scale-102 active:scale-98 cursor-pointer"
            >
              {t.hero.ctaSecondary}
            </Link>
          </div>
        </div>

        {/* Floating Collage Stage */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="hidden lg:grid absolute right-[23%] xl:right-[26%] top-[110px] z-0 grid-cols-3 gap-2.5 opacity-65 pointer-events-none select-none">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="w-10 h-10 xl:w-11 xl:h-11 rounded-2xl bg-[#80000f]/[0.08]" />
            ))}
          </div>
          <div className="hidden lg:grid absolute -right-2 top-4 z-0 grid-cols-2 gap-2 opacity-35 pointer-events-none select-none">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="w-9 h-9 xl:w-10 xl:h-10 rounded-2xl bg-[#80000f]/[0.08]" />
            ))}
          </div>
          <div className="hidden lg:grid absolute left-[12%] bottom-6 z-0 grid-cols-3 gap-2 opacity-40 pointer-events-none select-none">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="w-9 h-9 xl:w-10 xl:h-10 rounded-2xl bg-[#80000f]/[0.08]" />
            ))}
          </div>

          <div className="hidden lg:block relative h-[560px] xl:h-[620px] w-full">
            <div className="absolute top-2 left-4 xl:left-8 w-44 xl:w-52 h-44 xl:h-52 rounded-2xl overflow-hidden shadow-md border-2 border-white ring-1 ring-zinc-200/50 z-10 group">
              <img
                src="/images/dok_bumil_checkup.jpg"
                alt="Pemeriksaan Ibu Hamil"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            <div className="absolute top-[145px] left-14 xl:left-20 z-30 bg-white/95 backdrop-blur-md border border-zinc-200/80 shadow-md rounded-full px-4 py-2 flex items-center gap-2 text-xs font-semibold text-zinc-800 whitespace-nowrap">
              <MessageCircle className="w-3.5 h-3.5 text-zinc-600" />
              <span>{t.hero.badge1}</span>
            </div>

            <div className="absolute top-[170px] left-28 xl:left-36 w-[340px] xl:w-[410px] h-48 xl:h-56 rounded-2xl overflow-hidden shadow-lg border-2 border-white ring-1 ring-zinc-200/50 z-10 group">
              <img
                src="/images/dok_timbang_balita.jpg"
                alt="Penimbangan Balita Serentak"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            <div className="absolute top-[290px] left-4 xl:left-8 w-44 xl:w-52 h-64 xl:h-72 rounded-2xl overflow-hidden shadow-md border-2 border-white ring-1 ring-zinc-200/50 z-10 group">
              <img
                src="/images/galeri_imunisasi.jpg"
                alt="Pelayanan Imunisasi Balita"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            <div className="absolute top-2 right-4 xl:right-8 w-56 xl:w-64 h-48 xl:h-54 rounded-2xl overflow-hidden shadow-md border-2 border-white ring-1 ring-zinc-200/50 z-10 group">
              <img
                src="/images/konseling_pilihan_tepat.jpg"
                alt="Konseling Gizi Balita & Ibu"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            <div className="absolute top-[125px] right-[24%] xl:right-[27%] z-30 bg-white/95 backdrop-blur-md border border-zinc-200/80 shadow-md rounded-full px-4 py-2 flex items-center gap-2 text-xs font-semibold text-zinc-800 whitespace-nowrap">
              <Calendar className="w-3.5 h-3.5 text-zinc-600" />
              <span>{t.hero.badge2}</span>
            </div>

            <div className="absolute top-[260px] right-[35%] xl:right-[38%] w-32 xl:w-36 h-48 xl:h-56 rounded-2xl overflow-hidden shadow-md border-2 border-white ring-1 ring-zinc-200/50 z-10 group">
              <img
                src="/images/galeri_pmt.jpg"
                alt="Distribusi Makanan Bergizi"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            <div className="absolute top-[370px] right-[37%] xl:right-[41%] z-30 bg-white/95 backdrop-blur-md border border-zinc-200/80 shadow-md rounded-full px-4 py-2 flex items-center gap-2 text-xs font-semibold text-zinc-800 whitespace-nowrap">
              <FileText className="w-3.5 h-3.5 text-zinc-600" />
              <span>{t.hero.badge3}</span>
            </div>

            <div className="absolute top-[210px] right-4 xl:right-8 w-72 xl:w-80 h-48 xl:h-56 rounded-2xl overflow-hidden shadow-lg border-2 border-white ring-1 ring-zinc-200/50 z-10 group">
              <img
                src="/images/galeri_lansia.jpg"
                alt="Pemeriksaan Kesehatan Lansia"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>

          <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            <div className="relative rounded-2xl overflow-hidden shadow-md border-2 border-white aspect-[4/3]">
              <img src="/images/dok_timbang_balita.jpg" alt="Penimbangan Balita" className="w-full h-full object-cover" />
              <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md border border-zinc-100 shadow-sm rounded-full px-3 py-1 flex items-center gap-1.5 text-[11px] font-semibold text-zinc-800">
                <MessageCircle className="w-3.5 h-3.5 text-zinc-600" />
                <span>{t.hero.badge1}</span>
              </div>
            </div>
            <div className="relative rounded-2xl overflow-hidden shadow-md border-2 border-white aspect-[4/3]">
              <img src="/images/konseling_pilihan_tepat.jpg" alt="Konseling Gizi" className="w-full h-full object-cover" />
              <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-md border border-zinc-100 shadow-sm rounded-full px-3 py-1 flex items-center gap-1.5 text-[11px] font-semibold text-zinc-800">
                <Calendar className="w-3.5 h-3.5 text-zinc-600" />
                <span>{t.hero.badge2}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. VALUE PROPOSITION STAT STRIP */}
      <section className="relative -mt-8 sm:-mt-10 z-20 max-w-5xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-white border border-[#80000f]/15 shadow-xl shadow-stone-300/40 p-6 sm:p-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center divide-y sm:divide-y-0 sm:divide-x divide-stone-100">
            <div className="pt-2 sm:pt-0">
              <div className="font-serif text-3xl font-black text-[#80000f]">{t.stats.stat1.number}</div>
              <div className="text-xs font-bold text-slate-900 mt-1">{t.stats.stat1.title}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{t.stats.stat1.desc}</div>
            </div>

            <div className="pt-4 sm:pt-0">
              <div className="font-serif text-3xl font-black text-slate-900">{t.stats.stat2.number}</div>
              <div className="text-xs font-bold text-slate-900 mt-1">{t.stats.stat2.title}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{t.stats.stat2.desc}</div>
            </div>

            <div className="pt-4 sm:pt-0">
              <div className="font-serif text-3xl font-black text-[#80000f]">{t.stats.stat3.number}</div>
              <div className="text-xs font-bold text-slate-900 mt-1">{t.stats.stat3.title}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{t.stats.stat3.desc}</div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CARA KERJA SISTEM */}
      <section id="cara-kerja" className="pt-14 sm:pt-18 pb-20 sm:pb-24 bg-[#faf6f6] border-b border-[#80000f]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
              {t.howItWorks.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{t.howItWorks.desc}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <div className="p-7 sm:p-8 rounded-3xl bg-white border border-[#80000f]/15 hover:border-[#80000f]/40 shadow-sm hover:shadow-xl hover:shadow-[#80000f]/10 hover:-translate-y-1 transition-all duration-300 space-y-4 group cursor-pointer">
              <div className="w-12 h-12 rounded-2xl bg-[#80000f]/5 group-hover:bg-[#80000f]/10 border border-[#80000f]/15 text-[#80000f] flex items-center justify-center transition-colors">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#80000f]">
                  {t.howItWorks.card1.tag}
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                  {t.howItWorks.card1.title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{t.howItWorks.card1.desc}</p>
              <ul className="space-y-2.5 text-xs text-slate-600 pt-3 border-t border-[#80000f]/10">
                {t.howItWorks.card1.bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#80000f] shrink-0 mt-0.5" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-7 sm:p-8 rounded-3xl bg-white border border-[#80000f]/15 hover:border-[#80000f]/40 shadow-sm hover:shadow-xl hover:shadow-[#80000f]/10 hover:-translate-y-1 transition-all duration-300 space-y-4 group cursor-pointer">
              <div className="w-12 h-12 rounded-2xl bg-[#80000f]/5 group-hover:bg-[#80000f]/10 border border-[#80000f]/15 text-[#80000f] flex items-center justify-center transition-colors">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#80000f]">
                  {t.howItWorks.card2.tag}
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                  {t.howItWorks.card2.title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{t.howItWorks.card2.desc}</p>
              <ul className="space-y-2.5 text-xs text-slate-600 pt-3 border-t border-[#80000f]/10">
                {t.howItWorks.card2.bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#80000f] shrink-0 mt-0.5" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FITUR UNGGULAN */}
      <section
        id="fitur-saas"
        className="relative w-full bg-[#80000f] text-white border-b border-[#60000b] pt-20 sm:pt-24 pb-20 sm:pb-28"
      >
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_75%_50%_at_50%_0%,rgba(255,255,255,0.08),transparent)]" />
        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12 sm:mb-16 space-y-4">
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.15]">
              {t.features.title}
            </h2>
            <p className="text-rose-100/90 text-sm sm:text-base lg:text-lg leading-relaxed">{t.features.desc}</p>
          </div>

          <StackingCards
            services={t.features.items as ServiceStackItem[]}
            onSelectService={(item) => setActiveModalCard(item)}
          />
        </div>
      </section>

      <LandingGalleryFaqFooter
        lang={lang}
        t={t}
        galleryImages={galleryImages}
        openFaqIndex={openFaqIndex}
        onToggleFaq={toggleFaq}
        activeModalCard={activeModalCard}
        onCloseModal={() => setActiveModalCard(null)}
      />
    </div>
  );
}
