'use client';

import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  Smartphone,
  Tablet,
  Monitor,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import HeroPhoneMockup from '@/components/landing/HeroPhoneMockup';
import type { Language } from '@/lib/translations';
import { TRANSLATIONS } from '@/lib/translations';

interface ScrollHeroSectionProps {
  lang: Language;
  t: (typeof TRANSLATIONS)[Language];
}

interface WebPreviewSlide {
  id: string;
  labelId: string;
  labelEn: string;
  urlPath: string;
  image: string;
  alt: string;
}

const WEB_PREVIEWS: WebPreviewSlide[] = [
  {
    id: 'dashboard',
    labelId: 'Dashboard Posyandu',
    labelEn: 'Posyandu Dashboard',
    urlPath: 'posyandugo.vercel.app/dashboard',
    image: '/images/preview/dashboard-admin.webp',
    alt: 'Dashboard Posyandu Anggrek',
  },
  {
    id: 'ekms',
    labelId: 'Kurva e-KMS WHO',
    labelEn: 'WHO e-KMS Curve',
    urlPath: 'posyandugo.vercel.app/e-kms',
    image: '/images/preview/ekms-who.webp',
    alt: 'Kurva e-KMS WHO PosyanduGo',
  },
  {
    id: 'saw',
    labelId: 'SPK Menu MBG (SAW)',
    labelEn: 'SAW Nutrition DSS',
    urlPath: 'posyandugo.vercel.app/rekomendasi-mbg',
    image: '/images/preview/spk-saw-mbg.webp',
    alt: 'SPK Menu MBG Metode SAW',
  },
];

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export default function ScrollHeroSection({ lang, t }: ScrollHeroSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webSlideIndex, setWebSlideIndex] = useState(0);
  const [inScene2, setInScene2] = useState(false);

  // Auto-cycle desktop & mobile real previews smoothly across the 3 views
  useEffect(() => {
    const id = window.setInterval(() => {
      setWebSlideIndex((prev) => (prev + 1) % WEB_PREVIEWS.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, []);

  const activeWebSlide = WEB_PREVIEWS[webSlideIndex] || WEB_PREVIEWS[0];

  // Scroll-driven Spendee-style transition (Desktop sticky stage)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.35,
  });

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const isPhase2 = latest >= 0.45;
    if (isPhase2 !== inScene2) {
      setInScene2(isPhase2);
    }
  });

  // Giant circular maroon curtain expanding from right (behind the iPhone) to cover entire screen
  const circleScale = useTransform(smoothProgress, [0.1, 0.62], [0, 3.1]);
  const circleOpacity = useTransform(smoothProgress, [0.06, 0.14], [0, 1]);

  // Scene 1 (Light Hero Text) exits smoothly upward
  const scene1Opacity = useTransform(smoothProgress, [0.0, 0.28], [1, 0]);
  const scene1Y = useTransform(smoothProgress, [0.0, 0.32], [0, -56]);
  const scene1PointerEvents = useTransform(smoothProgress, (v) => (v < 0.4 ? 'auto' : 'none'));

  // Scene 2 (Maroon "Satu akun di setiap layar" + rising Web Dashboard) enters smoothly
  const scene2Opacity = useTransform(smoothProgress, [0.42, 0.68], [0, 1]);
  const scene2Y = useTransform(smoothProgress, [0.42, 0.72], [52, 0]);
  const scene2PointerEvents = useTransform(smoothProgress, (v) => (v >= 0.45 ? 'auto' : 'none'));
  const webWindowY = useTransform(smoothProgress, [0.48, 0.8], [96, 0]);
  const webWindowOpacity = useTransform(smoothProgress, [0.48, 0.76], [0, 1]);

  // Subtle depth lift on the pinned iPhone during transition
  const phoneScale = useTransform(smoothProgress, [0, 0.45, 1], [1, 1.03, 1]);

  const scene2Title =
    lang === 'id' ? 'Satu akun di setiap layar' : 'One account on every screen';
  const scene2Subtitle =
    lang === 'id'
      ? 'Catat penimbangan balita & skrining KIA dari ponsel di posyandu, dan sedetik kemudian langsung tersinkron di laptop dan dashboard Puskesmas.'
      : 'Record child weigh-ins and maternal screenings on mobile at the post, and seconds later they sync live to your tablet and clinic web dashboard.';

  return (
    <section className="relative w-full">
      {/* ================================================================= */}
      {/* DESKTOP (>= lg): STICKY SCROLL-DRIVEN MAROON IRIS TRANSITION      */}
      {/* ================================================================= */}
      <div ref={containerRef} className="hidden lg:block relative h-[230vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#faf6f6]">
          {/* Scene 1 Soft Ambient Pearl-Blush Mesh Background */}
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_70%_55%_at_18%_22%,rgba(128,0,15,0.08),transparent),radial-gradient(ellipse_60%_55%_at_82%_18%,rgba(251,113,133,0.11),transparent),radial-gradient(ellipse_70%_50%_at_50%_100%,rgba(254,226,226,0.35),transparent)]" />

          {/* Expanding Giant Circular Maroon Curtain (Spendee-style iris wipe!) */}
          <motion.div
            style={{ scale: circleScale, opacity: circleOpacity }}
            className="absolute right-[24%] top-1/2 -translate-y-1/2 translate-x-1/2 w-[90vmax] h-[90vmax] rounded-full pointer-events-none z-10 origin-center"
          >
            <div
              className="w-full h-full rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 65% 35%, #a10014 0%, #80000f 48%, #54000a 100%)',
              }}
            />
          </motion.div>

          {/* Main 2-Column Pinned Stage */}
          <div className="relative z-20 h-full max-w-7xl mx-auto px-8 xl:px-10 pt-24 pb-0 grid grid-cols-12 gap-8 items-center">
            {/* LEFT COLUMN: Scene 1 (Light Hero) <-> Scene 2 (Maroon Multi-Screen) */}
            <div className="col-span-7 relative h-full flex items-center">
              {/* SCENE 1 CONTENT (Initial Pearl Hero) */}
              <motion.div
                style={{ opacity: scene1Opacity, y: scene1Y, pointerEvents: scene1PointerEvents }}
                className="w-full max-w-2xl space-y-6 pr-4 pb-8"
              >
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#fce1e4] shadow-2xs text-xs font-bold text-[#80000f]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>
                    {lang === 'id'
                      ? 'Platform SaaS Multi-Tenant Posyandu'
                      : 'Multi-Tenant Community Healthcare SaaS'}
                  </span>
                </div>

                <h1 className="font-serif text-5xl xl:text-[58px] font-black text-[#18181b] tracking-tight leading-[1.08]">
                  {t.hero.titleLine1}{' '}
                  <span className="text-[#80000f]">{t.hero.titleHighlight}</span>
                </h1>

                <p className="text-zinc-600 text-base xl:text-[17px] leading-relaxed max-w-xl font-medium">
                  {t.hero.subtitle}
                </p>

                <div className="pt-2 flex items-center gap-3.5 flex-wrap">
                  <Link
                    href="/daftar"
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#80000f] hover:bg-[#9c0013] text-white font-bold text-sm shadow-lg shadow-[#80000f]/25 transition-all hover:scale-102 active:scale-98 group"
                  >
                    <span>{t.hero.ctaPrimary}</span>
                    <ArrowRight className="w-4 h-4 text-rose-200 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-zinc-50 text-zinc-900 font-bold text-sm border border-zinc-200/90 shadow-xs transition-all hover:scale-102 active:scale-98"
                  >
                    <span>{t.hero.ctaSecondary}</span>
                  </Link>
                </div>

                {/* Subtle Trust Row (like Spendee bottom badges) */}
                <div className="pt-4 border-t border-[#80000f]/10 flex items-center gap-6 text-xs font-semibold text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#80000f]" />
                    <span>{t.hero.badge1}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#80000f]" />
                    <span>{t.hero.badge2}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#80000f]" />
                    <span>{t.hero.badge3}</span>
                  </div>
                </div>
              </motion.div>

              {/* SCENE 2 CONTENT (Maroon Multi-Screen + Rising Desktop Web Dashboard) */}
              <motion.div
                style={{ opacity: scene2Opacity, y: scene2Y, pointerEvents: scene2PointerEvents }}
                className="absolute inset-x-0 top-6 bottom-0 flex flex-col justify-between pr-4"
              >
                <div className="space-y-4 max-w-xl">
                  <h2 className="font-serif text-5xl xl:text-[56px] font-black text-white tracking-tight leading-[1.08]">
                    {scene2Title}
                  </h2>
                  <p className="text-rose-100/90 text-base xl:text-[17px] leading-relaxed font-medium">
                    {scene2Subtitle}
                  </p>

                  {/* 3 Clean Device / Platform Pills (Interactive View Switcher) */}
                  <div className="pt-1 flex items-center gap-2.5 flex-wrap">
                    {[
                      {
                        idx: 0,
                        label: lang === 'id' ? 'Dashboard Web' : 'Web Dashboard',
                        icon: <Monitor className="w-3.5 h-3.5" />,
                      },
                      {
                        idx: 1,
                        label: lang === 'id' ? 'Kurva e-KMS WHO' : 'WHO e-KMS Curve',
                        icon: <Tablet className="w-3.5 h-3.5" />,
                      },
                      {
                        idx: 2,
                        label: lang === 'id' ? 'SPK Menu MBG (SAW)' : 'SAW Nutrition DSS',
                        icon: <Smartphone className="w-3.5 h-3.5" />,
                      },
                    ].map((pill) => {
                      const active = webSlideIndex === pill.idx;
                      return (
                        <button
                          key={pill.label}
                          type="button"
                          onClick={() => setWebSlideIndex(pill.idx)}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                            active
                              ? 'bg-white text-[#80000f] shadow-md'
                              : 'bg-white/15 text-white border border-white/30 hover:bg-white/25'
                          }`}
                        >
                          {pill.icon}
                          <span>{pill.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Rising Real HD Desktop Dashboard Window (mirrors Spendee Web App bottom-left!) */}
                <motion.div
                  style={{ y: webWindowY, opacity: webWindowOpacity }}
                  className="mt-5 w-full rounded-t-3xl bg-white/95 p-2 pb-0 shadow-[0_28px_70px_rgba(20,0,4,0.45)] border border-white/50 overflow-hidden"
                >
                  <div className="rounded-t-2xl overflow-hidden border border-slate-200/90 bg-slate-50">
                    <div className="h-8 px-3.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                      </div>
                      <span className="px-3 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-mono text-slate-500">
                        {activeWebSlide.urlPath}
                      </span>
                      <span className="text-[9.5px] font-extrabold text-[#80000f] uppercase">
                        Live Sync
                      </span>
                    </div>
                    <div className="relative h-[285px] xl:h-[325px] w-full overflow-hidden bg-[#f8fafc]">
                      <AnimatePresence initial={false} mode="sync">
                        <motion.img
                          key={activeWebSlide.id}
                          src={activeWebSlide.image}
                          alt={activeWebSlide.alt}
                          initial={{ opacity: 0, x: 24 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -24 }}
                          transition={{ duration: 0.42, ease: SMOOTH_EASE }}
                          className="absolute inset-0 w-full h-full object-cover object-top"
                        />
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </div>

            {/* RIGHT COLUMN: PINNED FLOATING iPHONE (Real PosyanduGo Mobile UI!) */}
            <motion.div
              style={{ scale: phoneScale }}
              className="col-span-5 flex items-center justify-center pb-8 z-30"
            >
              <HeroPhoneMockup
                lang={lang}
                activeSlideIndex={inScene2 ? webSlideIndex : 0}
              />
            </motion.div>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* MOBILE & TABLET (< lg): CLEAN 2-BEAT PEARL -> MAROON SHOWCASE     */}
      {/* ================================================================= */}
      <div className="lg:hidden">
        {/* Mobile Beat 1: Light Pearl Hero + Live iPhone Mockup */}
        <div className="relative overflow-hidden bg-[#faf6f6] pt-24 sm:pt-28 pb-12 px-4 sm:px-6">
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_85%_45%_at_50%_0%,rgba(128,0,15,0.09),transparent)]" />
          <div className="relative z-10 max-w-xl mx-auto text-center space-y-4">
            <h1 className="font-serif text-3xl sm:text-4xl font-black text-[#18181b] tracking-tight leading-[1.12]">
              {t.hero.titleLine1}{' '}
              <span className="text-[#80000f]">{t.hero.titleHighlight}</span>
            </h1>
            <p className="text-zinc-600 text-xs sm:text-sm leading-relaxed max-w-md mx-auto">
              {t.hero.subtitle}
            </p>
            <div className="pt-1 flex items-center justify-center gap-2.5">
              <Link
                href="/daftar"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#80000f] hover:bg-[#9c0013] text-white font-bold text-xs shadow-md shadow-[#80000f]/20"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowRight className="w-3.5 h-3.5 text-rose-200" />
              </Link>
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-full bg-white text-zinc-800 font-bold text-xs border border-zinc-200 shadow-2xs"
              >
                {t.hero.ctaSecondary}
              </Link>
            </div>
          </div>

          <div className="relative z-10 mt-8">
            <HeroPhoneMockup lang={lang} activeSlideIndex={0} />
          </div>
        </div>

        {/* Mobile Beat 2: Deep Maroon Multi-Screen Showcase */}
        <div
          className="relative overflow-hidden pt-12 pb-16 px-4 sm:px-6 text-white"
          style={{
            background:
              'radial-gradient(circle at 80% 15%, #a10014 0%, #80000f 50%, #54000a 100%)',
          }}
        >
          <div className="max-w-xl mx-auto space-y-5 text-center">
            <h2 className="font-serif text-3xl sm:text-4xl font-black tracking-tight leading-[1.12]">
              {scene2Title}
            </h2>
            <p className="text-rose-100/90 text-xs sm:text-sm leading-relaxed">
              {scene2Subtitle}
            </p>

            <div className="flex items-center justify-center gap-2 flex-wrap">
              {WEB_PREVIEWS.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setWebSlideIndex(idx)}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                    webSlideIndex === idx
                      ? 'bg-white text-[#80000f] shadow-sm'
                      : 'bg-white/15 text-white border border-white/25'
                  }`}
                >
                  {lang === 'id' ? slide.labelId : slide.labelEn}
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-white/95 p-1.5 shadow-2xl border border-white/40">
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                <div className="h-7 px-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-rose-400" />
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  </div>
                  <span className="text-[9.5px] font-mono text-slate-500 truncate px-2">
                    {activeWebSlide.urlPath}
                  </span>
                  <span className="text-[8.5px] font-bold text-[#80000f]">LIVE</span>
                </div>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f8fafc]">
                  <AnimatePresence initial={false} mode="sync">
                    <motion.img
                      key={activeWebSlide.id}
                      src={activeWebSlide.image}
                      alt={activeWebSlide.alt}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -24 }}
                      transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                      className="absolute inset-0 w-full h-full object-cover object-top"
                    />
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
