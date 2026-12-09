function parseMediaArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed === 'string') {
        const parsedTwice = JSON.parse(parsed);
        return Array.isArray(parsedTwice) ? parsedTwice : [];
      }
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function normalizeSingleMediaEntry(item, fallbackType = 'image') {
  if (!item) return null;
  if (typeof item === 'string') {
    const cleanUrl = item.trim();
    if (!cleanUrl || cleanUrl.startsWith('blob:')) return null;
    const type = fallbackType === 'video' ? 'video' : 'image';
    return { url: cleanUrl, media_type: type, mediaType: type };
  }

  const rawUrl = item.url ?? item.src ?? item.image ?? item.image_url ?? '';
  const cleanUrl = String(rawUrl || '').trim();
  if (!cleanUrl || cleanUrl.startsWith('blob:')) return null;
  const type = (item.mediaType ?? item.media_type ?? fallbackType) === 'video' ? 'video' : 'image';
  return { url: cleanUrl, media_type: type, mediaType: type };
}

/**
 * Extract normalized [{ url, media_type, mediaType }] array from a DB product row.
 */
export function extractProductMediaItems(p) {
  const rawList = parseMediaArray(p?.media_urls ?? p?.mediaItems ?? p?.media_items);
  if (rawList.length > 0) {
    const valid = rawList
      .map((item) => normalizeSingleMediaEntry(item, 'image'))
      .filter(Boolean);
    if (valid.length > 0) return valid;
  }

  const fallback = normalizeSingleMediaEntry(
    { url: p?.image_url || p?.image || '', media_type: p?.media_type || p?.mediaType },
    p?.media_type || p?.mediaType || 'image'
  );
  return fallback ? [fallback] : [];
}

/**
 * Normalize a Neon DB product row into the shape expected by storefront components.
 */
export function normalizeApiProduct(p) {
  const discountPrice =
    p.discount_price !== undefined && p.discount_price !== null && Number(p.discount_price) > 0
      ? Number(p.discount_price)
      : null;

  const mediaItems = extractProductMediaItems(p);
  const primaryMedia = mediaItems[0] || {
    url: String(p.image_url || '').trim(),
    media_type: p.media_type === 'video' ? 'video' : 'image',
    mediaType: p.media_type === 'video' ? 'video' : 'image',
  };

  return {
    id: `db-${p.id}`,
    _dbId: p.id,
    title: { en: p.title_en, bn: p.title_bn || p.title_en },
    category: p.category,
    subcategory: p.subcategory || '',
    price: Number(p.price) || 0,
    discount_price: discountPrice,
    discountPrice,
    fabric: { en: p.fabric || '', bn: p.fabric || '' },
    description: { en: p.description || '', bn: p.description || '' },
    image: primaryMedia.url || '',
    images: mediaItems.map((m) => m.url),
    media_type: primaryMedia.media_type,
    mediaType: primaryMedia.mediaType,
    mediaItems,
    in_stock: p.in_stock !== false,
    inStock: p.in_stock !== false,
    is_featured: p.is_featured !== false,
    isFeatured: p.is_featured !== false,
    display_order: Number(p.display_order) || 0,
    isFromDb: true,
  };
}

/**
 * Determine whether a product/cart item represents a video asset.
 */
export function isVideoMedia(item) {
  return (item?.mediaType || item?.media_type) === 'video';
}

/**
 * Check whether a product has an active discount/offer price lower than its regular price.
 */
export function hasDiscount(product) {
  const regular = Number(product?.price || 0);
  const offer = Number(product?.discountPrice ?? product?.discount_price ?? 0);
  return offer > 0 && offer < regular;
}

/**
 * Effective unit price (uses offer price when discounted).
 */
export function getEffectivePrice(product) {
  return hasDiscount(product)
    ? Number(product.discountPrice ?? product.discount_price)
    : Number(product?.price || 0);
}

/**
 * Check whether a product is out of stock.
 */
export function isOutOfStock(product) {
  return product?.inStock === false || product?.in_stock === false;
}

/**
 * Translate built-in categories while preserving custom category names verbatim.
 */
export function translateCategoryLabel(t, category) {
  if (!category) return '';
  const key = `cat_${String(category).trim().toLowerCase()}`;
  const translated = t(key);
  return translated === key ? category : translated;
}

/**
 * Translate built-in subcategories while preserving custom subcategory names verbatim.
 */
export function translateSubcategoryLabel(t, subcategory) {
  if (!subcategory) return '';
  const key = `sub_${String(subcategory).trim().toLowerCase()}`;
  const translated = t(key);
  return translated === key ? subcategory : translated;
}

export const POPULAR_SEARCHES = [
  { key: 'Saree', en: 'Saree', bn: 'শাড়ি', type: 'category', slug: 'sarees' },
  { key: 'Muslin', en: 'Muslin', bn: 'মসলিন', type: 'query', query: 'Muslin' },
  { key: 'Jamdani', en: 'Jamdani', bn: 'জামদানি', type: 'query', query: 'Jamdani' },
  { key: 'Blouse', en: 'Blouse', bn: 'ব্লাউজ', type: 'category', slug: 'blouses' },
  { key: 'Kurti', en: 'Kurti', bn: 'কুর্তি', type: 'category', slug: 'kurtis' },
  { key: 'Three Pieces', en: 'Three Pieces', bn: 'থ্রি পিস', type: 'query', query: 'Three Pieces' },
  { key: 'Shwal', en: 'Shwal', bn: 'শাল', type: 'query', query: 'Shwal' },
];

export const PRICE_PRESETS = [
  { id: 'under-3000', min: '', max: '3000', en: 'Under ৳3,000', bn: '৳৩,০০০-এর নিচে' },
  { id: '3000-8000', min: '3000', max: '8000', en: '৳3,000 – ৳8,000', bn: '৳৩,০০০ – ৳৮,০০০' },
  { id: '8000-15000', min: '8000', max: '15000', en: '৳8,000 – ৳15,000', bn: '৳৮,০০০ – ৳১৫,০০০' },
  { id: '15000-plus', min: '15000', max: '', en: '৳15,000+', bn: '৳১৫,০০০+' },
];

/**
 * Build a /shop URL preserving only active search/filter query params.
 */
export function buildShopSearchUrl({ q = '', category = 'all', sub = 'all', minPrice = '', maxPrice = '' } = {}) {
  const params = new URLSearchParams();
  const cleanQ = String(q || '').trim();
  const cleanCat = String(category || '').trim();
  const cleanSub = String(sub || '').trim();
  const cleanMin = String(minPrice ?? '').trim();
  const cleanMax = String(maxPrice ?? '').trim();

  if (cleanQ) params.set('q', cleanQ);
  if (cleanCat && cleanCat.toLowerCase() !== 'all') params.set('category', cleanCat);
  if (cleanSub && cleanSub.toLowerCase() !== 'all') params.set('sub', cleanSub);
  if (cleanMin !== '' && !Number.isNaN(Number(cleanMin))) params.set('minPrice', cleanMin);
  if (cleanMax !== '' && !Number.isNaN(Number(cleanMax))) params.set('maxPrice', cleanMax);

  const qs = params.toString();
  return qs ? `/shop?${qs}` : '/shop';
}

function fieldMatchScore(text, query, prefixWeight, partialWeight) {
  const clean = String(text || '').trim().toLowerCase();
  if (!clean) return 0;
  if (clean.startsWith(query)) return prefixWeight;
  const words = clean.split(/[\s\-_,/()]+/);
  if (words.some((w) => w.startsWith(query))) return prefixWeight - 1;
  if (clean.includes(query)) return partialWeight;
  return 0;
}

/**
 * Score a product against a bilingual (Bangla/English) search query.
 * Returns 0 when not matched, or >0 with prefix matches weighted highest.
 */
export function scoreAndMatchProduct(product, rawQuery, t) {
  const query = String(rawQuery || '').trim().toLowerCase();
  if (!query) return 1;

  const catTranslated = t ? translateCategoryLabel(t, product.category) : '';
  const subTranslated = t ? translateSubcategoryLabel(t, product.subcategory) : '';

  const scores = [
    fieldMatchScore(product.title?.en, query, 100, 40),
    fieldMatchScore(product.title?.bn, query, 100, 40),
    fieldMatchScore(product.category, query, 70, 30),
    fieldMatchScore(catTranslated, query, 70, 30),
    fieldMatchScore(product.subcategory, query, 65, 25),
    fieldMatchScore(subTranslated, query, 65, 25),
    fieldMatchScore(product.fabric?.en, query, 35, 15),
    fieldMatchScore(product.fabric?.bn, query, 35, 15),
    fieldMatchScore(product.weave?.en, query, 35, 15),
    fieldMatchScore(product.weave?.bn, query, 35, 15),
    fieldMatchScore(product.description?.en, query, 20, 10),
    fieldMatchScore(product.description?.bn, query, 20, 10),
  ];

  return Math.max(...scores);
}

/**
 * Check if a product's effective selling price falls within [minPrice, maxPrice].
 */
export function matchesPriceRange(product, minPrice, maxPrice) {
  const effective = getEffectivePrice(product);
  const hasMin = minPrice !== '' && minPrice !== null && minPrice !== undefined && !Number.isNaN(Number(minPrice));
  const hasMax = maxPrice !== '' && maxPrice !== null && maxPrice !== undefined && !Number.isNaN(Number(maxPrice));
  if (hasMin && effective < Number(minPrice)) return false;
  if (hasMax && effective > Number(maxPrice)) return false;
  return true;
}
