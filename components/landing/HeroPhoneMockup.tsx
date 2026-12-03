'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Language } from '@/lib/translations';

export interface MobileScreenSlide {
  id: string;
  image: string;
  altId: string;
  altEn: string;
  urlBar: string;
}

export const MOBILE_SCREENS: MobileScreenSlide[] = [
  {
    id: 'dashboard',
    image: '/images/preview/mobile-dashboard.webp',
    altId: 'Tampilan mobile asli Dashboard Posyandu Anggrek',
    altEn: 'Real mobile view of Posyandu Anggrek Dashboard',
    urlBar: 'posyandugo.vercel.app/dashboard',
  },
  {
    id: 'ekms',
    image: '/images/preview/mobile-ekms.webp',
    altId: 'Tampilan mobile asli e-KMS Digital WHO PosyanduGo',
    altEn: 'Real mobile view of WHO Digital e-KMS',
    urlBar: 'posyandugo.vercel.app/e-kms',
  },
  {
    id: 'saw',
    image: '/images/preview/mobile-spk-saw.webp',
    altId: 'Tampilan mobile asli SPK Menu MBG Metode SAW',
    altEn: 'Real mobile view of SAW Nutrition DSS',
    urlBar: 'posyandugo.vercel.app/rekomendasi-mbg',
  },
];

interface HeroPhoneMockupProps {
  lang: Language;
  /** Indeks layar asli sistem (0: Dashboard, 1: e-KMS WHO, 2: SPK SAW) */
  activeSlideIndex?: number;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export default function HeroPhoneMockup({
  lang,
  activeSlideIndex = 0,
}: HeroPhoneMockupProps) {
  const screen = MOBILE_SCREENS[activeSlideIndex] || MOBILE_SCREENS[0];

  return (
    <div className="relative mx-auto w-[300px] sm:w-[316px] xl:w-[330px] select-none">
      {/* Soft ambient shadow behind phone */}
      <div className="absolute -inset-4 rounded-[54px] bg-black/22 blur-2xl pointer-events-none" />

      {/* iPhone Outer Titanium/Dark Bezel */}
      <div className="relative rounded-[46px] bg-[#141416] p-[10px] shadow-[0_32px_70px_-15px_rgba(0,0,0,0.48)] ring-1 ring-white/20">
        {/* Side Hardware Buttons */}
        <div className="absolute -left-[2.5px] top-24 h-8 w-[2.5px] rounded-l bg-zinc-700" />
        <div className="absolute -left-[2.5px] top-36 h-12 w-[2.5px] rounded-l bg-zinc-700" />
        <div className="absolute -right-[2.5px] top-32 h-16 w-[2.5px] rounded-r bg-zinc-700" />

        {/* Inner Phone Viewport (Exact 390:730 ratio matching real mobile captures) */}
        <div className="relative rounded-[37px] bg-[#faf6f6] overflow-hidden flex flex-col h-[585px] sm:h-[612px] xl:h-[636px] text-slate-900">
          {/* iOS Status Bar + Dynamic Island */}
          <div className="relative pt-3 pb-2 px-6 flex items-center justify-between text-[11px] font-bold text-slate-900 bg-white shrink-0 z-20">
            <span>09:41</span>
            <div className="w-[76px] h-[22px] rounded-full bg-[#111113] absolute left-1/2 -translate-x-1/2 top-2.5 flex items-center justify-end pr-2">
              <span className="w-2 h-2 rounded-full bg-[#1e293b] ring-1 ring-slate-700" />
            </div>
            <div className="flex items-center gap-1.5">
              <div className="flex items-end gap-[1.5px] h-2.5">
                <span className="w-[2px] h-1 bg-slate-900 rounded-full" />
                <span className="w-[2px] h-1.5 bg-slate-900 rounded-full" />
                <span className="w-[2px] h-2 bg-slate-900 rounded-full" />
                <span className="w-[2px] h-2.5 bg-slate-900 rounded-full" />
              </div>
              <div className="w-5 h-2.5 rounded-[3px] border border-slate-900 p-[1px] flex items-center">
                <div className="w-full h-full bg-emerald-500 rounded-[1.5px]" />
              </div>
            </div>
          </div>

          {/* Real Live Screenshot of PosyanduGo Mobile Web App */}
          <div className="relative flex-1 w-full overflow-hidden bg-[#faf6f6]">
            <AnimatePresence initial={false} mode="sync">
              <motion.img
                key={screen.id}
                src={screen.image}
                alt={lang === 'id' ? screen.altId : screen.altEn}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.42, ease: SMOOTH_EASE }}
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
            </AnimatePresence>
          </div>

          {/* Compact Safari-Style Mobile Address Bar & Home Indicator */}
          <div className="px-4 pt-2 pb-1.5 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shrink-0 z-20 flex flex-col items-center gap-1.5">
            <div className="w-full px-3 py-1 rounded-full bg-slate-100 border border-slate-200/80 flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="text-[9.5px] font-mono text-slate-600 truncate">
                {screen.urlBar}
              </span>
            </div>
            <div className="w-24 h-1 rounded-full bg-slate-900/25" />
          </div>
        </div>
      </div>
    </div>
  );
}
