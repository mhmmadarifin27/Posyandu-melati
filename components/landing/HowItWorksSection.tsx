'use client';

import React, { useRef, useState } from 'react';
import { Users, ShieldCheck, Check } from 'lucide-react';
import type { Language } from '@/lib/translations';
import { TRANSLATIONS } from '@/lib/translations';

interface HowItWorksSectionProps {
  lang: Language;
  howItWorks: (typeof TRANSLATIONS)[Language]['howItWorks'];
}

export default function HowItWorksSection({ lang, howItWorks }: HowItWorksSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const cards = [
    {
      id: 'card1',
      icon: <Users className="w-5 h-5 sm:w-6 sm:h-6" />,
      data: howItWorks.card1,
    },
    {
      id: 'card2',
      icon: <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />,
      data: howItWorks.card2,
    },
  ];

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) return;
    const progress = el.scrollLeft / maxScroll;
    setActiveIndex(progress >= 0.45 ? 1 : 0);
  };

  const scrollToCard = (idx: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const child = el.children[idx] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({
        left: child.offsetLeft - 16,
        behavior: 'smooth',
      });
    }
    setActiveIndex(idx);
  };

  return (
    <section
      id="cara-kerja"
      className="pt-12 sm:pt-18 pb-16 sm:pb-24 bg-[#faf6f6] border-b border-[#80000f]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-14 space-y-2.5 sm:space-y-3">
          <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            {howItWorks.title}
          </h2>
          <p className="text-xs sm:text-base text-slate-600 leading-relaxed">{howItWorks.desc}</p>
        </div>

        {/* Mobile: Horizontal Peek-Swipe Carousel | Desktop: 2-Column Grid Centered */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex md:grid md:grid-cols-2 gap-4 md:gap-8 max-w-5xl -mx-4 px-4 md:mx-auto md:px-0 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {cards.map((card) => (
            <div
              key={card.id}
              className="w-[86%] sm:w-[76%] md:w-auto shrink-0 snap-center p-6 sm:p-8 rounded-3xl bg-white border border-[#80000f]/15 hover:border-[#80000f]/40 shadow-sm hover:shadow-xl hover:shadow-[#80000f]/10 md:hover:-translate-y-1 transition-all duration-300 space-y-3.5 sm:space-y-4 group cursor-pointer flex flex-col"
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#80000f]/5 group-hover:bg-[#80000f]/10 border border-[#80000f]/15 text-[#80000f] flex items-center justify-center transition-colors shrink-0">
                {card.icon}
              </div>
              <div>
                <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-[#80000f]">
                  {card.data.tag}
                </span>
                <h3 className="font-serif text-lg sm:text-2xl font-bold text-slate-900 mt-0.5">
                  {card.data.title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{card.data.desc}</p>
              <ul className="space-y-2 sm:space-y-2.5 text-xs text-slate-600 pt-3 border-t border-[#80000f]/10 mt-auto">
                {card.data.bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#80000f] shrink-0 mt-0.5" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Mobile Swipe Indicator Dots */}
        <div className="flex md:hidden items-center justify-center gap-2 mt-4">
          {cards.map((card, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => scrollToCard(idx)}
                aria-label={card.data.title}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  isCurrent ? 'w-7 bg-[#80000f]' : 'w-2 bg-[#80000f]/25'
                }`}
              />
            );
          })}
          <span className="text-[10.5px] font-semibold text-slate-400 ml-1">
            {lang === 'id' ? 'Geser kartu' : 'Swipe cards'}
          </span>
        </div>
      </div>
    </section>
  );
}
