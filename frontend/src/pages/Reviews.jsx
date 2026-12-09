import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage, toBengaliNumerals } from '../context/LanguageContext';

const PLATFORM_STYLES = {
  WhatsApp: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Facebook: 'bg-blue-50 text-blue-700 border-blue-200',
  Instagram: 'bg-pink-50 text-pink-700 border-pink-200',
};

function StarRow({ rating = 5, sizeClass = 'text-sm' }) {
  const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));
  return (
    <span className={`inline-flex items-center gap-0.5 tracking-wider ${sizeClass}`} aria-label={`${safeRating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= safeRating ? 'text-brand-gold' : 'text-stone-300'}>
          ★
        </span>
      ))}
    </span>
  );
}

export default function Reviews() {
  const { t, language } = useLanguage();
  const isBn = language === 'bn';

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchErr, setFetchErr] = useState('');
  const [activeTab, setActiveTab] = useState('website'); // 'website' | 'social'
  const [lightboxItem, setLightboxItem] = useState(null);

  // Submission form state
  const [customerName, setCustomerName] = useState('');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState('');
  const [submitErr, setSubmitErr] = useState('');

  const nameInputRef = useRef(null);
  const formBoxRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFetchErr('');

    fetch('/api/reviews')
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.ok && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        } else {
          setFetchErr(data.error || 'Failed to load reviews');
        }
      })
      .catch(() => {
        if (!cancelled) setFetchErr(isBn ? 'রিভিউ লোড করা যায়নি।' : 'Unable to load reviews right now.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isBn]);

  // Close lightbox on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    if (lightboxItem) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxItem]);

  const websiteReviews = useMemo(
    () =>
      reviews
        .filter((r) => r.review_type === 'website')
        .sort((a, b) => {
          if (Boolean(a.is_highlighted) !== Boolean(b.is_highlighted)) {
            return a.is_highlighted ? -1 : 1;
          }
          return new Date(b.created_at) - new Date(a.created_at);
        }),
    [reviews]
  );

  const socialReviews = useMemo(
    () =>
      reviews
        .filter((r) => r.review_type === 'social')
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    [reviews]
  );

  const displayedReviews = activeTab === 'website' ? websiteReviews : socialReviews;
  const countDisplay = isBn ? toBengaliNumerals(displayedReviews.length) : displayedReviews.length;

  const handleScrollToForm = () => {
    formBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 450);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanComment = comment.trim();
    if (!cleanName || !cleanComment) {
      setSubmitErr(isBn ? 'অনুগ্রহ করে আপনার নাম ও মন্তব্য লিখুন।' : 'Please enter your name and comment.');
      return;
    }

    setSubmitting(true);
    setSubmitErr('');
    setSubmitMsg('');

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          review_type: 'website',
          customer_name: cleanName,
          comment: cleanComment,
          rating,
        }),
      });
      const data = await res.json();
      if (!data.ok || !data.review) {
        throw new Error(data.error || 'Failed to submit review');
      }

      setReviews((prev) => [data.review, ...prev]);
      setActiveTab('website');
      setCustomerName('');
      setComment('');
      setRating(5);
      setHoverRating(0);
      setSubmitMsg(
        isBn
          ? 'ধন্যবাদ! আপনার মূল্যবান মতামতটি সফলভাবে প্রকাশিত হয়েছে।'
          : 'Thank you! Your review has been posted.'
      );
    } catch (err) {
      setSubmitErr(
        err.message || (isBn ? 'মতামত জমা দেওয়া যায়নি। আবার চেষ্টা করুন।' : 'Could not post your review. Please try again.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="bg-brand-canvas min-h-screen py-10 sm:py-16 lg:py-20 selection:bg-brand-crimson-soft selection:text-brand-crimson">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-12">
        {/* Navigation Breadcrumb */}
        <nav className="mb-8 text-xs uppercase tracking-wider text-brand-stone font-sans flex items-center gap-2">
          <Link to="/" className="hover:text-brand-black transition-colors">{t('nav_home')}</Link>
          <span className="text-brand-border-gold">&bull;</span>
          <span className="text-brand-crimson font-medium">{t('nav_reviews')}</span>
        </nav>

        {/* Editorial Page Header */}
        <header className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3.5">
          <div className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-crimson animate-pulse"></span>
            <p className="text-[10.5px] uppercase tracking-[0.28em] text-brand-crimson font-sans font-medium">
              {t('reviews_eyebrow')}
            </p>
            <span className="w-1.5 h-1.5 rounded-full bg-brand-crimson animate-pulse"></span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-brand-black font-normal tracking-wide leading-tight">
            {t('reviews_title')}
          </h1>

          <div className="w-14 h-[1px] bg-brand-gold mx-auto my-4"></div>

          <p className="font-sans text-xs sm:text-sm lg:text-base text-brand-stone font-light leading-relaxed max-w-xl mx-auto">
            {t('reviews_subtitle')}
          </p>

          {/* Rating Summary Pill + Adjacent Write a Review Button */}
          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-brand-border text-[11px] font-sans text-brand-black shadow-sm">
              <span className="text-brand-gold">★★★★★</span>
              <span className="font-medium">{t('reviews_all_five_stars')}</span>
            </span>

            <button
              type="button"
              onClick={handleScrollToForm}
              className="inline-flex items-center gap-2 px-4 py-2 bg-brand-crimson hover:bg-brand-crimson-hover text-white text-[11px] uppercase tracking-wider font-sans font-medium shadow-sm transition-colors"
            >
              <span>{isBn ? 'আপনার মতামত প্রদান করুন' : 'Write a Review'}</span>
              <span>&darr;</span>
            </button>
          </div>
        </header>

        {/* Two Tabs Only: All Reviews & Social Media Reviews */}
        <div className="flex justify-center items-center gap-3 mb-8">
          <button
            type="button"
            onClick={() => setActiveTab('website')}
            className={`text-xs uppercase tracking-wider px-5 py-2.5 transition-all rounded-sm border font-sans ${
              activeTab === 'website'
                ? 'bg-brand-crimson text-white border-brand-crimson font-semibold shadow-sm'
                : 'bg-white text-brand-stone hover:text-brand-black border-brand-border hover:border-brand-gold'
            }`}
          >
            {isBn ? `সব রিভিউ (${toBengaliNumerals(websiteReviews.length)})` : `All Reviews (${websiteReviews.length})`}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('social')}
            className={`text-xs uppercase tracking-wider px-5 py-2.5 transition-all rounded-sm border font-sans ${
              activeTab === 'social'
                ? 'bg-brand-crimson text-white border-brand-crimson font-semibold shadow-sm'
                : 'bg-white text-brand-stone hover:text-brand-black border-brand-border hover:border-brand-gold'
            }`}
          >
            {isBn ? `সোশ্যাল মিডিয়া রিভিউ (${toBengaliNumerals(socialReviews.length)})` : `Social Media Reviews (${socialReviews.length})`}
          </button>
        </div>

        {/* Counter Note */}
        <div className="text-right text-[11px] text-brand-stone font-sans mb-6">
          {t('reviews_showing')} <strong className="text-brand-black">{countDisplay}</strong> {t('reviews_entries')}
        </div>

        {/* Loading / Error / Empty States */}
        {loading && (
          <div className="text-center py-16 text-brand-stone font-sans text-sm">
            {isBn ? 'রিভিউ লোড হচ্ছে...' : 'Loading reviews...'}
          </div>
        )}

        {!loading && fetchErr && (
          <div className="p-4 bg-brand-red-light border border-brand-red/25 text-brand-red-hover text-xs font-sans text-center max-w-lg mx-auto mb-8">
            {fetchErr}
          </div>
        )}

        {!loading && !fetchErr && displayedReviews.length === 0 && (
          <div className="bg-white border border-brand-border p-10 text-center max-w-xl mx-auto shadow-sm">
            <p className="font-serif text-xl text-brand-black mb-2">
              {activeTab === 'website'
                ? (isBn ? 'এখনো কোনো ওয়েবসাইট রিভিউ নেই' : 'No customer reviews yet')
                : (isBn ? 'এখনো কোনো সোশ্যাল মিডিয়া রিভিউ যোগ করা হয়নি' : 'No social media screenshots posted yet')}
            </p>
            <p className="text-xs text-brand-stone font-sans">
              {activeTab === 'website'
                ? (isBn ? 'নিচের ফর্ম থেকে প্রথম মতামতটি লিখুন।' : 'Be the first to share your experience using the form below.')
                : (isBn ? 'শীঘ্রই এখানে আমাদের সোশ্যাল মিডিয়া রিভিউ যুক্ত হবে।' : 'Verified social media screenshots will appear here soon.')}
            </p>
          </div>
        )}

        {/* TAB 1: ALL REVIEWS (Website Customer Reviews) */}
        {!loading && activeTab === 'website' && websiteReviews.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {websiteReviews.map((item) => (
              <div
                key={item.id}
                className={`bg-white p-6 shadow-gallery flex flex-col justify-between relative transition-all ${
                  item.is_highlighted
                    ? 'border border-brand-gold ring-1 ring-brand-gold/40'
                    : 'border border-brand-border hover:border-brand-border-gold'
                }`}
              >
                <div className="absolute inset-1.5 border border-brand-gold/20 pointer-events-none" />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <StarRow rating={item.rating} sizeClass="text-sm" />
                    {item.is_highlighted ? (
                      <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider font-sans font-semibold bg-brand-red-light text-brand-crimson border border-brand-gold/50">
                        ✦ {isBn ? 'বিশেষ মতামত' : 'Featured'}
                      </span>
                    ) : (
                      <span className="text-[10px] uppercase tracking-wider text-brand-stone font-sans bg-brand-canvas px-2 py-0.5 border border-brand-border">
                        {t('reviews_verified')}
                      </span>
                    )}
                  </div>

                  <blockquote className="font-serif text-base sm:text-lg text-brand-black font-light italic leading-relaxed mb-6">
                    &ldquo;{item.comment}&rdquo;
                  </blockquote>
                </div>

                <div className="pt-4 border-t border-brand-border/70 flex justify-between items-end gap-2">
                  <h4 className="font-sans text-xs font-semibold text-brand-black">{item.customer_name}</h4>
                  <span className="text-[10px] text-brand-stone font-sans">{formatDate(item.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: SOCIAL MEDIA REVIEWS (Admin-uploaded Screenshots) */}
        {!loading && activeTab === 'social' && socialReviews.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
            {socialReviews.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-brand-gold/50 p-4 shadow-gallery group hover:shadow-lg transition-all duration-300 flex flex-col"
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-brand-border text-xs font-sans">
                  <h4 className="font-semibold text-brand-black truncate">{item.customer_name}</h4>
                  <span
                    className={`px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold border rounded-full flex-shrink-0 ${
                      PLATFORM_STYLES[item.platform] || 'bg-brand-canvas text-brand-stone border-brand-border'
                    }`}
                  >
                    {item.platform}
                  </span>
                </div>

                <div
                  onClick={() => setLightboxItem(item)}
                  className="relative aspect-[3/4] overflow-hidden bg-brand-canvas border border-brand-border cursor-pointer group-hover:border-brand-gold transition-colors"
                >
                  <img
                    src={item.screenshot_url}
                    alt={`${item.customer_name} ${item.platform} review`}
                    className="w-full h-full object-contain bg-white"
                    loading="lazy"
                  />
                  <div className="absolute bottom-2.5 right-2.5 bg-black/75 backdrop-blur-sm text-white px-2.5 py-1 text-[10px] uppercase tracking-wider font-sans opacity-0 group-hover:opacity-100 transition-opacity">
                    🔍 {t('reviews_click_zoom')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ===================================================================
            BOTTOM REVIEW SUBMISSION BOX
            =================================================================== */}
        <section
          id="write-review-box"
          ref={formBoxRef}
          className="mt-16 sm:mt-20 max-w-2xl mx-auto bg-white border border-brand-border p-6 sm:p-8 shadow-gallery relative scroll-mt-24"
        >
          <div className="absolute inset-1.5 border border-brand-gold/25 pointer-events-none" />

          <div className="relative space-y-5">
            <div className="text-center space-y-1.5">
              <p className="text-[10px] uppercase tracking-[0.25em] text-brand-crimson font-sans font-medium">
                {isBn ? 'আপনার অভিজ্ঞতা শেয়ার করুন' : 'Share Your Experience'}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl text-brand-black font-normal">
                {isBn ? 'আপনার মতামত লিখুন' : 'Write a Review'}
              </h2>
              <div className="w-10 h-[1px] bg-brand-gold mx-auto" />
            </div>

            {submitErr && (
              <div className="p-3 bg-brand-red-light border border-brand-red/25 text-brand-red-hover text-xs font-sans">
                {submitErr}
              </div>
            )}

            {submitMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-sans">
                {submitMsg}
              </div>
            )}

            <form onSubmit={handleSubmitReview} className="space-y-4 font-sans text-sm">
              {/* Name Input */}
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-brand-black font-semibold mb-1.5">
                  {isBn ? 'আপনার নাম *' : 'Your Name *'}
                </label>
                <input
                  ref={nameInputRef}
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={isBn ? 'যেমন: তাহমিনা আনজুম' : 'e.g. Tahmina Anjum'}
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black focus:outline-none focus:border-brand-crimson transition-colors"
                />
              </div>

              {/* Interactive Star Rating Picker */}
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-brand-black font-semibold mb-1.5">
                  {isBn ? 'রেটিং দিন *' : 'Your Rating *'}
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoverRating || rating);
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        aria-label={`${star} stars`}
                        className={`text-2xl leading-none transition-transform hover:scale-110 focus:outline-none ${
                          active ? 'text-brand-gold' : 'text-stone-300'
                        }`}
                      >
                        ★
                      </button>
                    );
                  })}
                  <span className="ml-2 text-xs text-brand-stone">
                    {isBn ? `${toBengaliNumerals(rating)} / ৫` : `${rating} / 5`}
                  </span>
                </div>
              </div>

              {/* Comment Textarea */}
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-brand-black font-semibold mb-1.5">
                  {isBn ? 'আপনার মন্তব্য *' : 'Your Comment *'}
                </label>
                <textarea
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={
                    isBn
                      ? 'তেরোপার্বণের শাড়ি বা সেবার অভিজ্ঞতা সম্পর্কে লিখুন...'
                      : 'Tell us about your experience with Tero Parbaan...'
                  }
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black focus:outline-none focus:border-brand-crimson transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-brand-crimson hover:bg-brand-crimson-hover disabled:opacity-60 text-white text-xs uppercase tracking-widest font-medium transition-colors"
              >
                {submitting
                  ? (isBn ? 'জমা হচ্ছে...' : 'Posting...')
                  : (isBn ? 'ওকে — মতামত পোস্ট করুন' : 'OK — Post Review')}
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* =====================================================================
          FULL-SCREEN LIGHTBOX MODAL FOR SOCIAL SCREENSHOTS
          ===================================================================== */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxItem(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-xl w-full bg-white border border-brand-gold shadow-2xl p-4 sm:p-6 max-h-[90vh] overflow-y-auto animate-fadeIn"
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="absolute top-3 right-3 text-brand-stone hover:text-brand-crimson p-1.5 text-lg font-mono focus:outline-none z-10 transition-colors"
              aria-label="Close modal"
            >
              ✕
            </button>

            <div className="flex items-center gap-2.5 pb-3 mb-3 border-b border-brand-border pr-8">
              <h3 className="font-serif text-xl text-brand-black font-medium">
                {lightboxItem.customer_name}
              </h3>
              <span
                className={`px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold border rounded-full ${
                  PLATFORM_STYLES[lightboxItem.platform] || 'bg-brand-canvas text-brand-stone border-brand-border'
                }`}
              >
                {lightboxItem.platform}
              </span>
            </div>

            <div className="bg-brand-canvas border border-brand-border flex items-center justify-center overflow-hidden">
              <img
                src={lightboxItem.screenshot_url}
                alt={`${lightboxItem.customer_name} ${lightboxItem.platform} review`}
                className="max-h-[72vh] w-full object-contain bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
