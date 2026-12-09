import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import ProductGrid from '../components/product/ProductGrid';
import { useLanguage, toBengaliNumerals } from '../context/LanguageContext';
import {
  normalizeApiProduct,
  translateCategoryLabel,
  translateSubcategoryLabel,
  scoreAndMatchProduct,
  matchesPriceRange,
  buildShopSearchUrl,
} from '../utils/products';

const DEFAULT_CATEGORIES = ['Saree', 'Blouse', 'Kurti', 'Stole'];
const DEFAULT_SAREE_SUBS = ['Shuti', 'Handloom', 'Muslin', 'Silk'];

export default function Shop() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t, language, formatPrice } = useLanguage();

  // Live API products & categories state (no dummy fallback)
  const [apiProducts, setApiProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [categoryTree, setCategoryTree] = useState([]);
  const [dynamicCategories, setDynamicCategories] = useState([]);
  const [subcategoriesByParent, setSubcategoriesByParent] = useState({});

  useEffect(() => {
    setProductsLoading(true);
    fetch('/api/products', { cache: 'no-store' })
      .then(r => r.json())
      .then(data => {
        if (data.ok && Array.isArray(data.products)) {
          setApiProducts(data.products.map(normalizeApiProduct));
        } else {
          setApiProducts([]);
        }
      })
      .catch(() => setApiProducts([]))
      .finally(() => setProductsLoading(false));

    fetch('/api/categories', { cache: 'no-store' })
      .then(r => r.json())
      .then(data => {
        if (!data.ok) return;
        if (Array.isArray(data.categoryTree)) {
          setCategoryTree(data.categoryTree);
          setDynamicCategories(data.categoryTree.map((c) => c.name_en));
          const map = {};
          for (const cat of data.categoryTree) {
            map[cat.name_en] = (cat.subcategories || []).map((s) => s.name_en);
          }
          setSubcategoriesByParent(map);
          return;
        }
        if (Array.isArray(data.categories)) {
          setDynamicCategories(data.categories);
        }
        if (data.subcategoriesByParent && typeof data.subcategoriesByParent === 'object') {
          setSubcategoriesByParent(data.subcategoriesByParent);
        }
      })
      .catch(() => {}); // fall back gracefully
  }, []);

  // Live database catalog only
  const SOURCE_PRODUCTS = apiProducts;
  
  const rawCategory = searchParams.get('category') || 'all';
  const rawSub = searchParams.get('sub') || 'all';
  const searchQuery = searchParams.get('q') || searchParams.get('search') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  // Merge API categories with any distinct categories present on active products
  const allCategories = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const c of [...dynamicCategories, ...SOURCE_PRODUCTS.map(p => p.category)]) {
      const clean = String(c || '').trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(clean);
      }
    }
    return list;
  }, [dynamicCategories, SOURCE_PRODUCTS]);

  // Normalize category parameter for matching (supports built-in plurals + custom categories)
  const getNormalizedCategory = (cat) => {
    const c = String(cat || '').trim().toLowerCase();
    if (!c || c === 'all') return 'all';
    if (c === 'saree' || c === 'sarees') return 'Saree';
    if (c === 'blouse' || c === 'blouses') return 'Blouse';
    if (c === 'kurti' || c === 'kurtis') return 'Kurti';
    if (c === 'stole' || c === 'stoles') return 'Stole';
    const matched = allCategories.find((item) => item.toLowerCase() === c);
    return matched || cat;
  };

  const selectedCategory = getNormalizedCategory(rawCategory);
  const selectedSub = rawSub.toLowerCase();

  // Primary category configuration
  const MAIN_CATEGORIES = [
    { label: t('cat_all'), value: 'all' },
    ...allCategories.map((cat) => {
      const treeMatch = categoryTree.find(
        (c) => c.name_en.toLowerCase() === cat.toLowerCase()
      );
      const label =
        language === 'bn' && treeMatch?.name_bn
          ? treeMatch.name_bn
          : treeMatch?.name_en || translateCategoryLabel(t, cat);
      return {
        label,
        value: cat,
      };
    }),
  ];

  // Subcategories for the currently selected category
  const activeSubcategories = useMemo(() => {
    if (selectedCategory === 'all') return [];
    const matchedParentKey = Object.keys(subcategoriesByParent).find(
      (k) => k.toLowerCase() === selectedCategory.toLowerCase()
    );
    const fromApi = matchedParentKey ? subcategoriesByParent[matchedParentKey] : [];
    const fromProducts = SOURCE_PRODUCTS
      .filter((p) => p.category?.toLowerCase() === selectedCategory.toLowerCase() && p.subcategory)
      .map((p) => p.subcategory);

    const seen = new Set();
    const combined = [];
    for (const sub of [...fromApi, ...fromProducts]) {
      const clean = String(sub || '').trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(clean);
      }
    }
    return combined;
  }, [selectedCategory, subcategoriesByParent, SOURCE_PRODUCTS]);

  // Filter and score products based on category, subcategory, bilingual query, and price range
  const filteredProducts = useMemo(() => {
    const trimmedQ = searchQuery.trim();
    const matched = [];

    for (const product of SOURCE_PRODUCTS) {
      // 1. Category & Subcategory Filter
      if (selectedCategory !== 'all') {
        const matchesCategory = product.category?.toLowerCase() === selectedCategory.toLowerCase();
        if (!matchesCategory) continue;

        if (selectedSub !== 'all') {
          if (product.subcategory?.toLowerCase() !== selectedSub) continue;
        }
      }

      // 2. Price Range Filter
      if (!matchesPriceRange(product, minPrice, maxPrice)) continue;

      // 3. Bilingual Keyword Filter
      if (trimmedQ) {
        const score = scoreAndMatchProduct(product, trimmedQ, t);
        if (score <= 0) continue;
        matched.push({ product, score });
      } else {
        matched.push({ product, score: 1 });
      }
    }

    if (trimmedQ) {
      matched.sort((a, b) => b.score - a.score);
    }

    return matched.map((item) => item.product);
  }, [SOURCE_PRODUCTS, selectedCategory, selectedSub, minPrice, maxPrice, searchQuery, t]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== 'all' ||
    selectedSub !== 'all' ||
    minPrice !== '' ||
    maxPrice !== '';

  const formatPriceBadge = () => {
    const hasMin = minPrice !== '' && !Number.isNaN(Number(minPrice));
    const hasMax = maxPrice !== '' && !Number.isNaN(Number(maxPrice));
    if (hasMin && hasMax) {
      return `${formatPrice(Number(minPrice))} – ${formatPrice(Number(maxPrice))}`;
    }
    if (hasMin) {
      return language === 'bn' ? `${formatPrice(Number(minPrice))}+` : `${formatPrice(Number(minPrice))}+`;
    }
    if (hasMax) {
      return language === 'bn'
        ? `${formatPrice(Number(maxPrice))}-এর নিচে`
        : `Under ${formatPrice(Number(maxPrice))}`;
    }
    return '';
  };

  // Calculate dynamic header title
  const getHeaderTitle = () => {
    if (searchQuery) {
      return language === 'bn' ? `অনুসন্ধান: "${searchQuery}"` : `Search: "${searchQuery}"`;
    }
    if (selectedCategory === 'all') return t('cat_all');
    if (selectedSub !== 'all') {
      const subLabel = translateSubcategoryLabel(t, rawSub);
      const catLabel = translateCategoryLabel(t, selectedCategory);
      return selectedCategory === 'Saree' && language === 'bn'
        ? `${subLabel} শাড়ি`
        : `${subLabel} ${catLabel}`;
    }
    return translateCategoryLabel(t, selectedCategory);
  };

  const countDisplay = language === 'bn' ? toBengaliNumerals(filteredProducts.length) : filteredProducts.length;

  return (
    <div className="bg-brand-canvas min-h-screen py-8 sm:py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
        
        {/* Header Title & Counter */}
        <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.25em] text-brand-crimson font-sans font-medium mb-1.5">
            {t('atelier_collection')}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-brand-black capitalize font-normal">
            {getHeaderTitle()}
          </h1>
          <div className="w-10 h-[1px] bg-brand-gold mx-auto my-3 sm:my-4"></div>
          <p className="text-xs sm:text-sm text-brand-stone font-sans font-light">
            {t('showing_items')} {countDisplay} {t('handcrafted_designs')}
          </p>
        </div>

        {/* 1. Sleek, Minimalist Primary Category Filter Tabs */}
        <div className="flex justify-start sm:justify-center items-center space-x-6 sm:space-x-10 mb-6 border-b border-brand-border pb-3 overflow-x-auto no-scrollbar">
          {MAIN_CATEGORIES.map((cat) => {
            const isActive = selectedCategory.toLowerCase() === cat.value.toLowerCase();
            const targetUrl = cat.value === 'all' ? '/shop' : `/shop?category=${encodeURIComponent(cat.value.toLowerCase())}`;
            return (
              <Link
                key={cat.value}
                to={targetUrl}
                className={`text-[11px] sm:text-xs uppercase tracking-boutique transition-all pb-2 border-b-2 whitespace-nowrap flex-shrink-0 ${
                  isActive
                    ? 'text-brand-crimson border-brand-crimson font-semibold'
                    : 'text-brand-stone hover:text-brand-black hover:border-brand-gold border-transparent'
                }`}
              >
                {cat.label}
              </Link>
            );
          })}
        </div>

        {/* 2. Nested Subcategory Pills (Visible whenever active category has subcategories) */}
        {activeSubcategories.length > 0 && (
          <div className="flex justify-start sm:justify-center items-center space-x-2 sm:space-x-3 mb-10 overflow-x-auto pb-2 no-scrollbar">
            <span className="text-[10px] uppercase tracking-wider text-brand-stone font-sans mr-1 hidden sm:inline-block">
              {t('sub_weave_type')}
            </span>
            <Link
              to={`/shop?category=${encodeURIComponent(selectedCategory.toLowerCase())}`}
              className={`text-[10px] sm:text-[11px] uppercase tracking-wider px-3.5 py-1.5 rounded-sm transition-all whitespace-nowrap border ${
                selectedSub === 'all'
                  ? 'bg-brand-crimson text-white border-brand-crimson font-medium shadow-sm'
                  : 'bg-white text-brand-stone hover:text-brand-black border-brand-border hover:border-brand-gold'
              }`}
            >
              {selectedCategory === 'Saree' ? t('sub_all') : t('cat_all')}
            </Link>
            {activeSubcategories.map((sub) => {
              const isActive = selectedSub === sub.toLowerCase();
              const subTargetUrl = `/shop?category=${encodeURIComponent(selectedCategory.toLowerCase())}&sub=${encodeURIComponent(sub.toLowerCase())}`;
              return (
                <Link
                  key={sub}
                  to={subTargetUrl}
                  className={`text-[10px] sm:text-[11px] uppercase tracking-wider px-3.5 py-1.5 rounded-sm transition-all whitespace-nowrap border ${
                    isActive
                      ? 'bg-brand-crimson text-white border-brand-crimson font-medium shadow-sm'
                      : 'bg-white text-brand-stone hover:text-brand-black border-brand-border hover:border-brand-gold'
                  }`}
                >
                  {translateSubcategoryLabel(t, sub)}
                </Link>
              );
            })}
          </div>
        )}

        {/* Active Search & Filter Badges */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() =>
                  navigate(
                    buildShopSearchUrl({
                      category: selectedCategory,
                      sub: selectedSub,
                      minPrice,
                      maxPrice,
                    })
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#C5A059]/40 text-xs text-brand-black hover:border-brand-crimson transition-colors shadow-2xs"
              >
                <span>
                  {language === 'bn' ? `সার্চ: "${searchQuery}"` : `Search: "${searchQuery}"`}
                </span>
                <span className="text-brand-crimson font-bold">&times;</span>
              </button>
            )}

            {selectedCategory !== 'all' && (
              <button
                type="button"
                onClick={() =>
                  navigate(
                    buildShopSearchUrl({
                      q: searchQuery,
                      minPrice,
                      maxPrice,
                    })
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#C5A059]/40 text-xs text-brand-black hover:border-brand-crimson transition-colors shadow-2xs"
              >
                <span>
                  {language === 'bn' ? 'ক্যাটাগরি:' : 'Category:'}{' '}
                  {translateCategoryLabel(t, selectedCategory)}
                </span>
                <span className="text-brand-crimson font-bold">&times;</span>
              </button>
            )}

            {(minPrice !== '' || maxPrice !== '') && (
              <button
                type="button"
                onClick={() =>
                  navigate(
                    buildShopSearchUrl({
                      q: searchQuery,
                      category: selectedCategory,
                      sub: selectedSub,
                    })
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#C5A059]/40 text-xs text-brand-black hover:border-brand-crimson transition-colors shadow-2xs"
              >
                <span>
                  {language === 'bn' ? 'মূল্য:' : 'Price:'} {formatPriceBadge()}
                </span>
                <span className="text-brand-crimson font-bold">&times;</span>
              </button>
            )}

            <Link
              to="/shop"
              className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium text-brand-crimson hover:bg-brand-crimson/10 transition-colors"
            >
              {language === 'bn' ? 'সব মুছুন' : 'Clear All'}
            </Link>
          </div>
        )}

        {/* 3. Airy Boutique Product Grid or Clean Empty State */}
        {productsLoading ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3 lg:gap-12 xl:gap-14">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="animate-pulse space-y-3">
                <div className="aspect-[3/4] bg-brand-border/50 rounded-sm" />
                <div className="h-3 bg-brand-border/50 w-2/3 mx-auto rounded" />
                <div className="h-3 bg-brand-border/40 w-1/3 mx-auto rounded" />
              </div>
            ))}
          </div>
        ) : SOURCE_PRODUCTS.length === 0 ? (
          <div className="max-w-lg mx-auto my-12 bg-white border border-[#C5A059]/35 rounded-2xl p-8 sm:p-10 text-center shadow-xs">
            <span className="text-xs uppercase tracking-[0.25em] text-brand-gold font-sans font-medium">
              ✦ {t('brand_name')} ✦
            </span>
            <p className="font-serif text-2xl sm:text-3xl text-brand-black mt-3 mb-2">
              {language === 'bn' ? 'নতুন কালেকশন শীঘ্রই আসছে' : 'New Boutique Collection Coming Soon'}
            </p>
            <p className="text-xs sm:text-sm text-brand-stone font-sans font-light">
              {language === 'bn'
                ? 'আমাদের আসন্ন নিজস্ব কারুকার্যের শাড়ি ও পোশাকের কালেকশন খুব শীঘ্রই এখানে যুক্ত করা হবে।'
                : 'Our curated handloom sarees and boutique pieces are being prepared and will appear here shortly.'}
            </p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <ProductGrid products={filteredProducts} />
        ) : (
          <div className="max-w-lg mx-auto my-12 bg-white border border-[#C5A059]/35 rounded-2xl p-8 text-center shadow-xs">
            <p className="font-serif text-2xl text-brand-black mb-2">
              {language === 'bn' ? 'কোনো পোশাক পাওয়া যায়নি' : 'No matching products found'}
            </p>
            <p className="text-xs sm:text-sm text-brand-stone font-sans mb-6">
              {language === 'bn'
                ? 'অনুগ্রহ করে অন্য শব্দ বা মূল্য সীমা দিয়ে চেষ্টা করুন অথবা সব কালেকশন দেখুন।'
                : 'Try adjusting your search keyword or price filter, or explore our complete collection.'}
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-brand-crimson hover:bg-brand-crimson-hover text-white text-xs uppercase tracking-wider font-medium transition-colors"
            >
              {language === 'bn' ? 'সব কালেকশন দেখুন' : 'View All Collections'}
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
