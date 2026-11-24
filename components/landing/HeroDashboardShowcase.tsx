'use client';

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MessageCircle,
  Calendar,
  FileText,
  LayoutDashboard,
  Sparkles,
  LineChart,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { Language } from '@/lib/translations';

interface HeroDashboardShowcaseProps {
  lang: Language;
  badge1: string;
  badge2: string;
  badge3: string;
}

interface PreviewSlide {
  id: string;
  labelId: string;
  labelEn: string;
  urlPath: string;
  image: string;
  alt: string;
  roleTagId: string;
  roleTagEn: string;
  icon: React.ReactNode;
}

const PREVIEW_SLIDES: PreviewSlide[] = [
  {
    id: 'admin',
    labelId: 'Dashboard Posyandu',
    labelEn: 'Posyandu Dashboard',
    urlPath: 'posyandugo.vercel.app/dashboard',
    image: '/images/preview/dashboard-admin.webp',
    alt: 'Preview Dashboard Operasional Admin Posyandu Anggrek',
    roleTagId: 'Admin Posyandu',
    roleTagEn: 'Posyandu Admin',
    icon: <LayoutDashboard className="w-3.5 h-3.5" />,
  },
  {
    id: 'ekms',
    labelId: 'Kurva e-KMS WHO',
    labelEn: 'WHO e-KMS Curve',
    urlPath: 'posyandugo.vercel.app/e-kms',
    image: '/images/preview/ekms-who.webp',
    alt: 'Preview Grafik Kurva Pertumbuhan e-KMS Standar WHO',
    roleTagId: 'Standar WHO',
    roleTagEn: 'WHO Standard',
    icon: <LineChart className="w-3.5 h-3.5" />,
  },
  {
    id: 'saw',
    labelId: 'SPK Menu MBG (SAW)',
    labelEn: 'SAW Nutrition DSS',
    urlPath: 'posyandugo.vercel.app/rekomendasi-mbg',
    image: '/images/preview/spk-saw-mbg.webp',
    alt: 'Preview Sistem Pendukung Keputusan Rekomendasi Menu MBG Metode SAW',
    roleTagId: 'Metode SAW',
    roleTagEn: 'SAW Method',
    icon: <Sparkles className="w-3.5 h-3.5" />,
  },
];

const AUTO_SLIDE_MS = 4500;
const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export default function HeroDashboardShowcase({
  lang,
  badge1,
  badge2,
  badge3,
}: HeroDashboardShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const activeSlide = PREVIEW_SLIDES[activeIndex] || PREVIEW_SLIDES[0];

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % PREVIEW_SLIDES.length);
    }, AUTO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const goToSlide = (nextIdx: number) => {
    const normalized = (nextIdx + PREVIEW_SLIDES.length) % PREVIEW_SLIDES.length;
    setDirection(nextIdx >= activeIndex ? 1 : -1);
    setActiveIndex(normalized);
  };

  return (
    <div
      className="relative max-w-6xl mx-auto px-4 sm:px-6"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Subtle maroon radial glow behind mockup */}
      <div className="absolute -inset-x-6 top-10 bottom-4 pointer-events-none rounded-[48px] bg-gradient-to-b from-[#80000f]/[0.11] via-[#80000f]/[0.04] to-transparent blur-3xl" />

      {/* Single Active Slide Title Pill (Smooth Auto-Transition) */}
      <div className="relative z-20 flex flex-col items-center justify-center gap-2.5 mb-5 sm:mb-6">
        <div className="inline-flex items-center gap-1.5 p-1 rounded-full bg-white/95 backdrop-blur-md border border-[#fce1e4] shadow-md shadow-stone-200/50">
          <button
            type="button"
            onClick={() => goToSlide(activeIndex - 1)}
            aria-label="Slide sebelumnya"
            className="w-7 h-7 rounded-full flex items-center justify-center text-slate-500 hover:text-[#80000f] hover:bg-[#fff5f6] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="relative h-8 min-w-[185px] sm:min-w-[215px] flex items-center justify-center overflow-hidden px-2">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.42, ease: SMOOTH_EASE }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#80000f] text-white text-xs font-bold shadow-xs whitespace-nowrap"
              >
                {activeSlide.icon}
                <span>{lang === 'id' ? activeSlide.labelId : activeSlide.labelEn}</span>
              </motion.div>
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => goToSlide(activeIndex + 1)}
            aria-label="Slide berikutnya"
            className="w-7 h-7 rounded-full flex items-center justify-center text-slate-500 hover:text-[#80000f] hover:bg-[#fff5f6] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Minimal Slide Progress Dots */}
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Pilih tampilan preview">
          {PREVIEW_SLIDES.map((slide, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={lang === 'id' ? slide.labelId : slide.labelEn}
                onClick={() => goToSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-400 cursor-pointer ${
                  isCurrent
                    ? 'w-7 bg-[#80000f]'
                    : 'w-2 bg-[#80000f]/25 hover:bg-[#80000f]/45'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Main Browser Frame Stage */}
      <div className="relative z-10">
        {/* Decorative dot grids */}
        <div className="hidden lg:grid absolute -left-8 top-14 z-0 grid-cols-3 gap-2 opacity-40 pointer-events-none select-none">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="w-8 h-8 rounded-xl bg-[#80000f]/[0.08]" />
          ))}
        </div>
        <div className="hidden lg:grid absolute -right-8 bottom-14 z-0 grid-cols-3 gap-2 opacity-40 pointer-events-none select-none">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="w-8 h-8 rounded-xl bg-[#80000f]/[0.08]" />
          ))}
        </div>

        {/* Floating Accent Glass Badges (Desktop) */}
        <div className="hidden lg:flex absolute -left-4 xl:-left-7 bottom-20 z-30 bg-white/95 backdrop-blur-md border border-[#fce1e4] shadow-lg shadow-stone-300/40 rounded-full px-4 py-2 items-center gap-2 text-xs font-bold text-slate-800 whitespace-nowrap">
          <MessageCircle className="w-3.5 h-3.5 text-[#80000f]" />
          <span>{badge1}</span>
        </div>

        <div className="hidden lg:flex absolute -right-4 xl:-right-7 top-[46%] z-30 bg-white/95 backdrop-blur-md border border-[#fce1e4] shadow-lg shadow-stone-300/40 rounded-full px-4 py-2 items-center gap-2 text-xs font-bold text-slate-800 whitespace-nowrap">
          <Calendar className="w-3.5 h-3.5 text-[#80000f]" />
          <span>{badge2}</span>
        </div>

        <div className="hidden lg:flex absolute right-8 -bottom-4 z-30 bg-white/95 backdrop-blur-md border border-[#fce1e4] shadow-lg shadow-stone-300/40 rounded-full px-4 py-2 items-center gap-2 text-xs font-bold text-slate-800 whitespace-nowrap">
          <FileText className="w-3.5 h-3.5 text-[#80000f]" />
          <span>{badge3}</span>
        </div>

        {/* Browser Window Mockup */}
        <div className="relative rounded-2xl sm:rounded-3xl bg-white p-1.5 sm:p-2.5 border border-[#fce1e4] shadow-[0_28px_70px_-20px_rgba(128,0,15,0.22)] ring-1 ring-slate-200/80">
          <div className="rounded-xl sm:rounded-2xl overflow-hidden border border-slate-200/90 bg-slate-50">
            {/* Browser Top Chrome Bar */}
            <div className="h-9 sm:h-10 px-3 sm:px-4 bg-slate-100/95 border-b border-slate-200/90 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>

              <div className="flex-1 max-w-md mx-auto">
                <div className="px-3 py-1 rounded-full bg-white border border-slate-200/90 text-[10px] sm:text-[11px] font-mono text-slate-500 truncate text-center shadow-2xs">
                  https://{activeSlide.urlPath}
                </div>
              </div>

              <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#fff0f2] border border-[#fce1e4] text-[10px] font-bold text-[#80000f] shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>{lang === 'id' ? activeSlide.roleTagId : activeSlide.roleTagEn}</span>
              </div>
            </div>

            {/* Live HD Auto-Sliding Dashboard Screenshot Viewport */}
            <div className="relative aspect-[16/10] w-full bg-[#f8fafc] overflow-hidden">
              <AnimatePresence initial={false} mode="sync" custom={direction}>
                <motion.img
                  key={activeSlide.id}
                  src={activeSlide.image}
                  alt={activeSlide.alt}
                  custom={direction}
                  initial={{ opacity: 0, x: direction > 0 ? 48 : -48, scale: 1.01 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: direction > 0 ? -48 : 48, scale: 0.995 }}
                  transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                  className="absolute inset-0 w-full h-full object-cover object-top"
                />
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Compact Badges Row on Mobile/Tablet */}
        <div className="lg:hidden flex flex-wrap items-center justify-center gap-2 mt-4">
          <div className="bg-white/95 border border-[#fce1e4] shadow-xs rounded-full px-3 py-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
            <MessageCircle className="w-3.5 h-3.5 text-[#80000f]" />
            <span>{badge1}</span>
          </div>
          <div className="bg-white/95 border border-[#fce1e4] shadow-xs rounded-full px-3 py-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
            <Calendar className="w-3.5 h-3.5 text-[#80000f]" />
            <span>{badge2}</span>
          </div>
          <div className="bg-white/95 border border-[#fce1e4] shadow-xs rounded-full px-3 py-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
            <FileText className="w-3.5 h-3.5 text-[#80000f]" />
            <span>{badge3}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
