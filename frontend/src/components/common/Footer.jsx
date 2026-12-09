import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { FACEBOOK_URL, INSTAGRAM_URL, getWhatsAppUrl } from '../../config/social';

export default function Footer() {
  const { t, language } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const handleHomeClick = (e) => {
    if (location.pathname === '/') {
      e.preventDefault();
      if (location.hash) {
        navigate('/', { replace: true });
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  return (
    <footer id="footer-contact" className="bg-white border-t border-brand-border mt-20 pt-16 pb-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 sm:gap-12 pb-14 border-b border-brand-border">
          
          {/* Brand Philosophy & Tagline */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" onClick={handleHomeClick} className="inline-flex items-center space-x-3 group">
              <img
                src="/Tero-Parbaan_logo.png"
                alt="Tero Parbaan"
                className="h-11 w-11 rounded-full object-cover shrink-0 group-hover:scale-105 transition-transform"
              />
              <h3 className="font-serif text-2xl tracking-widest uppercase text-brand-crimson font-medium group-hover:text-brand-crimson-hover transition-colors">
                {t('brand_name')}
              </h3>
            </Link>

            {/* Poetic Bengali Tagline */}
            <p className="font-bengali text-sm text-brand-black leading-relaxed font-normal">
              &ldquo;{t('tagline_bengali')}&rdquo;
            </p>

            <p className="text-xs text-brand-stone font-sans max-w-md leading-relaxed font-light">
              {t('footer_philosophy')}
            </p>

            <div className="pt-2 text-[11px] tracking-[0.2em] uppercase text-brand-black font-sans flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-crimson"></span>
                <strong>Dhaka, Bangladesh</strong>
              </span>
            </div>

            {/* Social Media Brand Buttons */}
            <div className="pt-2">
              <p className="text-[11px] uppercase tracking-[0.18em] text-brand-stone font-sans font-medium">
                {language === 'bn' ? 'আমাদের সাথে যুক্ত থাকুন' : 'Connect With Us'}
              </p>
              <div className="flex items-center gap-3.5 mt-4">
                {/* Facebook */}
                <a
                  href={FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  title="Facebook"
                  className="w-11 h-11 rounded-full flex items-center justify-center bg-[#1877F2]/10 text-[#1877F2] border border-[#1877F2]/25 hover:bg-[#1877F2] hover:text-white transition-all duration-200 shadow-xs"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
                  </svg>
                </a>

                {/* Instagram */}
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  title="Instagram"
                  className="w-11 h-11 rounded-full flex items-center justify-center bg-[#E4405F]/10 text-[#E4405F] border border-[#E4405F]/25 hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:text-white hover:border-transparent transition-all duration-200 shadow-xs"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>

                {/* WhatsApp */}
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  title="WhatsApp"
                  className="w-11 h-11 rounded-full flex items-center justify-center bg-[#25D366]/12 text-[#1EBE5D] border border-[#25D366]/30 hover:bg-[#25D366] hover:text-white transition-all duration-200 shadow-xs"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.275.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824zm-3.423-14.416c-6.627 0-12 5.373-12 12 0 2.158.572 4.184 1.574 5.938l-1.668 6.095 6.257-1.642c1.7 1.054 3.708 1.609 5.837 1.609 6.627 0 12-5.373 12-12 0-6.627-5.373-12-12-12z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Boutique Collections Navigation */}
          <div className="space-y-4">
            <h4 className="font-sans text-xs uppercase tracking-widest text-brand-black font-semibold">
              {t('footer_col_title')}
            </h4>
            <ul className="space-y-2.5 text-xs text-brand-stone font-sans">
              <li>
                <Link to="/shop?category=sarees" className="hover:text-brand-crimson transition-colors">
                  {t('cat_sarees')}
                </Link>
              </li>
              <li>
                <Link to="/shop?category=blouses" className="hover:text-brand-crimson transition-colors">
                  {t('cat_blouses')}
                </Link>
              </li>
              <li>
                <Link to="/shop?category=kurtis" className="hover:text-brand-crimson transition-colors">
                  {t('cat_kurtis')}
                </Link>
              </li>
              <li>
                <Link to="/shop?category=stoles" className="hover:text-brand-crimson transition-colors">
                  {t('cat_stoles')}
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-brand-crimson transition-colors">
                  {t('cat_all')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care & Stories */}
          <div className="space-y-4">
            <h4 className="font-sans text-xs uppercase tracking-widest text-brand-black font-semibold">
              {t('footer_service_title')}
            </h4>
            <ul className="space-y-2.5 text-xs text-brand-stone font-sans">
              <li>
                <Link to="/about" className="hover:text-brand-crimson transition-colors font-medium text-brand-black">
                  {t('nav_about')}
                </Link>
              </li>
              <li>
                <Link to="/founder" className="hover:text-brand-crimson transition-colors font-medium text-brand-black">
                  {t('nav_founder')}
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="hover:text-brand-crimson transition-colors font-medium text-brand-black">
                  {t('nav_reviews')}
                </Link>
              </li>
              <li>
                <span className="hover:text-brand-crimson transition-colors cursor-pointer">
                  {t('footer_guide_size')}
                </span>
              </li>
              <li>
                <span className="hover:text-brand-crimson transition-colors cursor-pointer">
                  {t('footer_guide_cod')}
                </span>
              </li>
              <li>
                <span className="hover:text-brand-crimson transition-colors cursor-pointer">
                  {t('footer_guide_care')}
                </span>
              </li>
              <li>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brand-crimson transition-colors inline-block"
                >
                  {t('footer_follow_insta')}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-brand-stone font-sans gap-4">
          <p>&copy; {new Date().getFullYear()} {t('brand_name')}. {t('footer_copyright')}</p>
          <p className="tracking-wide text-center sm:text-right">
            {t('footer_motto')} &bull; Dhaka, Bangladesh
          </p>
        </div>
      </div>
    </footer>
  );
}
