import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

// =========================================================================
// HERO COLLAGE IMAGES (Sequential Left-to-Right: /1.jpg, /2.jpg, /3.jpg)
// =========================================================================
export const BANNER_IMAGES = [
  {
    id: 1,
    url: '/1.jpg',
    alt: 'Tero Parbaan Heritage Saree Collection — Left Panel',
  },
  {
    id: 2,
    url: '/2.jpg',
    alt: 'Tero Parbaan Heritage Saree Collection — Center Panel',
  },
  {
    id: 3,
    url: '/3.jpg',
    alt: 'Tero Parbaan Heritage Saree Collection — Right Panel',
  },
];

export default function Hero() {
  const { t, language } = useLanguage();

  return (
    <section className="relative w-full h-[460px] md:h-[560px] overflow-hidden bg-brand-canvas select-none">
      
      {/* =====================================================================
          1. 3-COLUMN SEQUENTIAL BACKGROUND COLLAGE (/1.jpg, /2.jpg, /3.jpg)
          ===================================================================== */}
      <div className="absolute inset-0 w-full h-full bg-[#FAF8F5]">
        <div className="grid grid-cols-3 w-full h-full divide-x divide-[#C5A059]/35">
          {BANNER_IMAGES.map((img) => (
            <div key={img.id} className="relative w-full h-full overflow-hidden">
              <img
                src={img.url}
                alt={img.alt}
                className="w-full h-full object-cover object-[center_20%] transform hover:scale-105 transition-transform duration-1000 ease-out"
                loading="eager"
              />
            </div>
          ))}
        </div>

        {/* ===================================================================
            2. PASTEL-IVORY FROSTED GRADIENT OVERLAY
            =================================================================== */}
        <div className="absolute inset-0 bg-[#FAF8F5]/55 backdrop-blur-[1.5px] bg-gradient-to-b from-[#FAF8F5]/65 via-[#FAF8F5]/50 to-[#FAF8F5]/70 z-10 pointer-events-none" />
      </div>

      {/* =====================================================================
          3. CENTERED EDITORIAL OVERLAY WITH GLASSMORPHISM
          ===================================================================== */}
      <div className="relative z-20 w-full h-full flex items-center justify-center px-4 sm:px-6 py-6 sm:py-10">
        <div className="max-w-2xl w-full bg-white/85 sm:bg-white/90 backdrop-blur-md p-6 sm:p-9 md:p-11 border border-brand-gold/40 shadow-gallery relative text-center">
          
          {/* Subtle Geometric Antique Gold Hairline Inset */}
          <div className="absolute inset-1.5 sm:inset-2.5 border border-brand-gold/30 pointer-events-none" />

          {/* Brand Emblem Accent & Eyebrow */}
          <div className="inline-flex items-center justify-center gap-2.5 mb-2.5 sm:mb-3">
            <img
              src="/Tero-Parbaan_logo.png"
              alt="Tero Parbaan"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-full object-cover shrink-0 shadow-sm"
            />
            <span className="text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.24em] font-sans text-brand-crimson font-medium">
              {t('hero_eyebrow')}
            </span>
          </div>

          {/* Brand Heading */}
          <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-[44px] text-brand-black tracking-widest uppercase font-medium leading-none mb-2.5 sm:mb-3">
            {t('brand_name')}
          </h1>

          {/* The Official Poetic Bengali Tagline */}
          <p className="font-bengali text-sm sm:text-base md:text-xl text-brand-black leading-snug font-normal max-w-lg mx-auto">
            &ldquo;{t('tagline_bengali')}&rdquo;
          </p>

          {/* Subtitle / Poetic translation in English mode */}
          {language === 'en' && (
            <p className="text-[10.5px] sm:text-xs text-brand-stone font-sans italic mt-1 max-w-md mx-auto">
              {t('tagline')}
            </p>
          )}

          {/* Antique Gold Divider Line */}
          <div className="w-10 sm:w-12 h-[1px] bg-brand-gold mx-auto my-3 sm:my-4"></div>

          {/* Single Crimson Action Button */}
          <div className="pt-0.5">
            <Link
              to="/shop"
              className="inline-flex items-center justify-center bg-brand-crimson hover:bg-brand-crimson-hover text-white px-7 py-3 sm:px-9 sm:py-3.5 text-xs font-sans font-medium tracking-[0.18em] uppercase transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 shadow-sm"
            >
              <span>{t('hero_cta_shop')}</span>
              <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 ml-2 stroke-[1.5]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>

          {/* Dhaka Heritage Trust Markers */}
          <div className="mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-brand-border/70 flex items-center justify-center gap-3 sm:gap-7 text-center text-xs font-sans text-brand-stone">
            <span className="flex items-center gap-1 sm:gap-1.5">
              <span className="text-brand-crimson text-xs">✦</span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-wider">{t('hero_badge1_lbl')}</span>
            </span>
            <span className="text-brand-border">&bull;</span>
            <span className="flex items-center gap-1 sm:gap-1.5">
              <span className="text-brand-black text-xs">✦</span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-wider">{t('hero_badge2_lbl')}</span>
            </span>
            <span className="text-brand-border">&bull;</span>
            <span className="flex items-center gap-1 sm:gap-1.5">
              <span className="text-brand-crimson text-xs">✦</span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-wider">{t('hero_badge3_lbl')}</span>
            </span>
          </div>

        </div>
      </div>

    </section>
  );
}
