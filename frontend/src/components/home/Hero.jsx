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
    <div id="hero-top">
      {/* =====================================================================
          MOBILE (< md): SPLIT-EDITORIAL SHOWCASE
          ===================================================================== */}
      <section className="md:hidden mx-3 mt-3 mb-2 rounded-2xl overflow-hidden bg-[#F6EFE6] border border-[#C5A059]/30 shadow-sm select-none">
        {/* Upper Editorial Block */}
        <div className="px-5 pt-6 pb-5 text-center">
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 border border-[#C5A059]/35 shadow-sm mb-3">
            <img
              src="/Tero-Parbaan_logo.png"
              alt="Tero Parbaan"
              className="h-5 w-5 rounded-full object-cover shrink-0"
            />
            <span className="text-[10px] uppercase tracking-[0.18em] font-sans text-brand-crimson font-medium">
              {t('hero_eyebrow')}
            </span>
          </div>

          {/* Main Brand Heading */}
          <h1 className="font-serif text-3xl text-brand-black tracking-widest uppercase font-medium leading-tight mb-2">
            {t('brand_name')}
          </h1>

          {/* Official Poetic Bengali Tagline */}
          <p className="font-bengali text-base text-brand-black leading-snug font-normal max-w-xs mx-auto">
            &ldquo;{t('tagline_bengali')}&rdquo;
          </p>

          {language === 'en' && (
            <p className="text-[11px] text-brand-stone font-sans italic mt-1 max-w-xs mx-auto">
              {t('tagline')}
            </p>
          )}

          {/* Delicate Gold Ornament Divider */}
          <div className="my-3 text-[#C5A059] text-xs tracking-[0.25em] font-serif">
            &mdash; &#9830; &mdash;
          </div>

          {/* Full-Width Brand-Red CTA Button */}
          <Link
            to="/shop"
            className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-lg bg-[#C8102E] hover:bg-[#A50D26] text-white text-sm font-sans font-medium tracking-wider shadow-sm transition-colors"
          >
            <span>{t('hero_cta_shop')}</span>
            <span>&rarr;</span>
          </Link>

          {/* Compact 3-Point Brand Highlight Row */}
          <div className="mt-4 pt-3 border-t border-[#C5A059]/20 flex items-center justify-center flex-wrap gap-x-3 gap-y-1 text-[10px] font-sans text-brand-stone uppercase tracking-wider">
            <span className="flex items-center gap-1">
              <span className="text-brand-crimson">✦</span>
              <span>{t('hero_badge1_lbl')}</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="text-brand-black">✦</span>
              <span>{t('hero_badge2_lbl')}</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="text-brand-crimson">✦</span>
              <span>{t('hero_badge3_lbl')}</span>
            </span>
          </div>
        </div>

        {/* Lower Unobstructed 3-Photo Strip */}
        <div className="px-2.5 pb-2.5">
          <div className="grid grid-cols-3 gap-1.5">
            {BANNER_IMAGES.map((img) => (
              <div key={img.id} className="overflow-hidden rounded-lg">
                <img
                  src={img.url}
                  alt={img.alt}
                  className="h-48 sm:h-56 w-full object-cover object-[center_18%] rounded-lg"
                  loading="eager"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          DESKTOP (md and up): 3-COLUMN FULL-BLEED COLLAGE + FLOATING CARD
          ===================================================================== */}
      <section className="hidden md:block relative w-full h-[560px] overflow-hidden bg-brand-canvas select-none">
      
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
            2. LIGHT TRANSLUCENT TINT OVERLAY (Crisp Collage Visibility)
            =================================================================== */}
        <div className="absolute inset-0 bg-[#FAF7F2]/25 backdrop-blur-none z-10 pointer-events-none" />
      </div>

      {/* =====================================================================
          3. CENTERED EDITORIAL OVERLAY WITH HIGH-CONTRAST CARD
          ===================================================================== */}
      <div className="relative z-20 w-full h-full flex items-center justify-center px-4 sm:px-6 py-6 sm:py-10">
        <div className="max-w-2xl w-full bg-white/95 backdrop-blur-md p-6 sm:p-9 md:p-11 border border-brand-gold/40 shadow-gallery relative text-center">
          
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
    </div>
  );
}
