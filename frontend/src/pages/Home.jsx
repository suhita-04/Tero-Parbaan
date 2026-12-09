import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/home/Hero';
import ProductGrid from '../components/product/ProductGrid';
import { useLanguage } from '../context/LanguageContext';
import { normalizeApiProduct } from '../utils/products';

export default function Home() {
  const { t, language } = useLanguage();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch('/api/products?featured=true', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.ok && Array.isArray(data.products)) {
          const normalized = data.products
            .map(normalizeApiProduct)
            .filter((p) => p.isFeatured !== false)
            .slice(0, 12);
          setFeaturedProducts(normalized);
        } else {
          setFeaturedProducts([]);
        }
      })
      .catch(() => {
        if (!cancelled) setFeaturedProducts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="bg-brand-canvas">
      {/* 1. Editorial Hero Section */}
      <Hero />

      {/* 2. Airy Boutique Gallery Product Listing Section */}
      <section className="py-12 sm:py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">

        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-2.5">
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.25em] text-brand-crimson font-sans font-medium">
            {t('home_signatures_eyebrow')}
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-brand-black font-normal">
            {t('home_signatures_title')}
          </h2>
          <div className="w-10 h-[1px] bg-brand-gold mx-auto my-3 sm:my-4"></div>
          <p className="text-xs sm:text-sm text-brand-stone font-sans font-light leading-relaxed">
            {t('home_signatures_desc')}
          </p>
        </div>

        {/* Live Boutique Product Grid or Branded Empty State */}
        {loading ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3 lg:gap-12 xl:gap-14">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="animate-pulse space-y-3">
                <div className="aspect-[3/4] bg-brand-border/50 rounded-sm" />
                <div className="h-3 bg-brand-border/50 w-2/3 mx-auto rounded" />
                <div className="h-3 bg-brand-border/40 w-1/3 mx-auto rounded" />
              </div>
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <ProductGrid products={featuredProducts} />
        ) : (
          <div className="max-w-lg mx-auto my-8 bg-white border border-[#C5A059]/35 rounded-2xl p-8 sm:p-10 text-center shadow-xs">
            <span className="text-xs uppercase tracking-[0.25em] text-brand-gold font-sans font-medium">
              ✦ {t('brand_name')} ✦
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl text-brand-black mt-3 mb-2">
              {language === 'bn' ? 'নতুন কালেকশন শীঘ্রই আসছে' : 'New Boutique Collection Coming Soon'}
            </h3>
            <p className="text-xs sm:text-sm text-brand-stone font-sans font-light leading-relaxed">
              {language === 'bn'
                ? 'আমাদের আসন্ন নিজস্ব কারুকার্যের শাড়ি ও পোশাকের কালেকশন খুব শীঘ্রই এখানে যুক্ত করা হবে।'
                : 'Our curated handloom sarees and boutique pieces are being prepared and will appear here shortly.'}
            </p>
          </div>
        )}

        {/* All Collections Link */}
        {featuredProducts.length > 0 && (
          <div className="mt-14 sm:mt-20 text-center">
            <Link
              to="/shop"
              className="inline-flex items-center text-xs uppercase tracking-[0.18em] font-sans text-brand-crimson hover:text-brand-crimson-hover border-b border-brand-crimson pb-1 font-medium transition-colors"
            >
              <span>{t('home_explore_all')}</span>
              <span className="ml-2">&rarr;</span>
            </Link>
          </div>
        )}
      </section>

      {/* 3. Poetic Brand Quote Section on White Canvas */}
      <section className="border-y border-brand-border bg-white py-14 sm:py-20 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <span className="text-[9.5px] uppercase tracking-[0.28em] text-brand-gold font-sans font-medium">
            ✦ Authentic Dhaka Heritage &bull; Slow Craftsmanship ✦
          </span>
          <blockquote className="font-serif text-xl sm:text-2xl md:text-3xl text-brand-black font-light italic leading-snug">
            &ldquo;{t('home_quote')}&rdquo;
          </blockquote>
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-brand-crimson font-sans pt-1">
            {t('home_quote_author')}
          </p>
        </div>
      </section>
    </div>
  );
}
