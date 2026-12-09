import { neon } from '@neondatabase/serverless';

let _sql = null;
let _tablesReady = false;

export function getDb() {
  if (!_sql) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL environment variable is not set');
    }
    _sql = neon(process.env.DATABASE_URL);
  }
  return _sql;
}

export function verifyAdmin(req) {
  const auth = req.headers['authorization'] || '';
  const token = auth.replace('Bearer ', '').trim();
  if (!token) return false;
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'parbon2026';
    return decoded.startsWith('parbondesk:') && decoded.endsWith(`:${ADMIN_PASSWORD}`);
  } catch {
    return false;
  }
}

export async function ensureTables() {
  if (_tablesReady) return;

  const sql = getDb();

  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id             SERIAL PRIMARY KEY,
      title_en       TEXT NOT NULL,
      title_bn       TEXT,
      category       TEXT NOT NULL,
      subcategory    TEXT,
      price          INTEGER NOT NULL,
      discount_price INTEGER,
      fabric         TEXT,
      description    TEXT,
      image_url      TEXT,
      media_type     TEXT DEFAULT 'image',
      media_urls     JSONB DEFAULT '[]'::jsonb,
      in_stock       BOOLEAN DEFAULT TRUE,
      is_featured    BOOLEAN DEFAULT TRUE,
      display_order  INTEGER DEFAULT 0,
      created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  await sql`
    ALTER TABLE products
    ADD COLUMN IF NOT EXISTS media_type TEXT DEFAULT 'image'
  `;

  await sql`
    ALTER TABLE products
    ADD COLUMN IF NOT EXISTS discount_price INTEGER
  `;

  await sql`
    ALTER TABLE products
    ADD COLUMN IF NOT EXISTS media_urls JSONB DEFAULT '[]'::jsonb
  `;

  await sql`
    ALTER TABLE products
    ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT TRUE
  `;

  await sql`
    ALTER TABLE products
    ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0
  `;

  await sql`
    ALTER TABLE store_settings
    ADD COLUMN IF NOT EXISTS categories_initialized BOOLEAN DEFAULT FALSE
  `;

  // Check whether `categories` table is on legacy schema (missing `name_en` column)
  const existingCatCols = await sql`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'categories'
  `;
  let legacyCategoryRows = [];
  if (existingCatCols.length > 0 && !existingCatCols.some((c) => c.column_name === 'name_en')) {
    legacyCategoryRows = await sql`
      SELECT type, name, parent_category FROM categories ORDER BY id ASC
    `;
    await sql`DROP TABLE IF EXISTS categories`;
  }

  await sql`
    CREATE TABLE IF NOT EXISTS categories (
      id         SERIAL PRIMARY KEY,
      name_en    VARCHAR(120) NOT NULL,
      name_bn    VARCHAR(120) NOT NULL,
      slug       VARCHAR(140) UNIQUE NOT NULL,
      sort_order INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS subcategories (
      id          SERIAL PRIMARY KEY,
      category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
      name_en     VARCHAR(120) NOT NULL,
      name_bn     VARCHAR(120) NOT NULL,
      slug        VARCHAR(140) NOT NULL,
      sort_order  INTEGER DEFAULT 0,
      created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS store_settings (
      id                     INTEGER PRIMARY KEY DEFAULT 1,
      dhaka_delivery         INTEGER DEFAULT 80,
      outside_dhaka_delivery INTEGER DEFAULT 150,
      notice_text            TEXT DEFAULT '',
      notice_active          BOOLEAN DEFAULT FALSE,
      categories_initialized BOOLEAN DEFAULT FALSE
    )
  `;

  await sql`
    INSERT INTO store_settings (id) VALUES (1)
    ON CONFLICT (id) DO NOTHING
  `;

  await sql`
    UPDATE store_settings
    SET notice_active = false, notice_text = ''
    WHERE notice_active = true
  `;

  // One-time default + legacy category/subcategory migration (only when categories table is empty)
  const [settingsRow] = await sql`
    SELECT categories_initialized FROM store_settings WHERE id = 1
  `;
  const [catCountRow] = await sql`
    SELECT COUNT(*)::int AS cnt FROM categories
  `;

  if (!settingsRow?.categories_initialized) {
    if ((catCountRow?.cnt || 0) === 0) {
      const toSlug = (val) => {
        const s = String(val || '')
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
        return s || `cat-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      };

      const ensureCatRow = async (nameEn, nameBn, sortOrder = 0) => {
        const cleanEn = String(nameEn || '').trim();
        const cleanBn = String(nameBn || cleanEn).trim();
        if (!cleanEn) return null;
        const slug = toSlug(cleanEn);
        const [existing] = await sql`
          SELECT id FROM categories WHERE LOWER(TRIM(name_en)) = LOWER(${cleanEn}) OR slug = ${slug} LIMIT 1
        `;
        if (existing) return existing.id;
        const [inserted] = await sql`
          INSERT INTO categories (name_en, name_bn, slug, sort_order)
          VALUES (${cleanEn}, ${cleanBn}, ${slug}, ${sortOrder})
          ON CONFLICT (slug) DO NOTHING
          RETURNING id
        `;
        if (inserted?.id) return inserted.id;
        const [fallback] = await sql`
          SELECT id FROM categories WHERE LOWER(TRIM(name_en)) = LOWER(${cleanEn}) OR slug = ${slug} LIMIT 1
        `;
        return fallback?.id || null;
      };

      const ensureSubRow = async (catId, nameEn, nameBn, sortOrder = 0) => {
        if (!catId) return;
        const cleanEn = String(nameEn || '').trim();
        const cleanBn = String(nameBn || cleanEn).trim();
        if (!cleanEn) return;
        const slug = toSlug(cleanEn);
        const [existing] = await sql`
          SELECT id FROM subcategories
          WHERE category_id = ${catId} AND LOWER(TRIM(name_en)) = LOWER(${cleanEn})
          LIMIT 1
        `;
        if (existing) return;
        await sql`
          INSERT INTO subcategories (category_id, name_en, name_bn, slug, sort_order)
          VALUES (${catId}, ${cleanEn}, ${cleanBn}, ${slug}, ${sortOrder})
        `;
      };

      // Seed initial defaults once
      const sareeId = await ensureCatRow('Saree', 'শাড়ি', 1);
      await ensureSubRow(sareeId, 'Shuti', 'সুতি', 1);
      await ensureSubRow(sareeId, 'Handloom', 'হ্যান্ডলুম', 2);
      await ensureSubRow(sareeId, 'Muslin', 'মসলিন', 3);
      await ensureSubRow(sareeId, 'Silk', 'সিল্ক', 4);

      await ensureCatRow('Blouse', 'ব্লাউজ', 2);
      await ensureCatRow('Kurti', 'কুর্তি', 3);
      await ensureCatRow('Stole', 'স্টোল ও ওড়না', 4);

      // Migrate any custom rows from legacy categories table
      let extraOrder = 10;
      for (const row of legacyCategoryRows) {
        if (row.type === 'category') {
          await ensureCatRow(row.name, row.name, extraOrder++);
        } else if (row.type === 'subcategory') {
          const parentId = await ensureCatRow(row.parent_category || 'Saree', row.parent_category || 'Saree', extraOrder++);
          await ensureSubRow(parentId, row.name, row.name, extraOrder++);
        }
      }

      // Migrate any distinct categories/subcategories from existing products
      const prodCats = await sql`
        SELECT DISTINCT category, subcategory FROM products
      `;
      for (const row of prodCats) {
        if (row.category) {
          const cId = await ensureCatRow(row.category, row.category, extraOrder++);
          if (row.subcategory && cId) {
            await ensureSubRow(cId, row.subcategory, row.subcategory, extraOrder++);
          }
        }
      }
    }

    await sql`
      UPDATE store_settings SET categories_initialized = TRUE WHERE id = 1
    `;
  }

  // Deduplicate categories (keep smallest id per normalized name_en, re-point subcategories)
  const allCats = await sql`
    SELECT id, name_en FROM categories ORDER BY id ASC
  `;
  const primaryCatByLower = new Map();
  for (const cat of allCats) {
    const key = String(cat.name_en || '').trim().toLowerCase();
    if (!key) continue;
    if (!primaryCatByLower.has(key)) {
      primaryCatByLower.set(key, cat.id);
    } else {
      const keepId = primaryCatByLower.get(key);
      await sql`
        UPDATE subcategories SET category_id = ${keepId} WHERE category_id = ${cat.id}
      `;
      await sql`
        DELETE FROM categories WHERE id = ${cat.id}
      `;
    }
  }

  // Deduplicate subcategories (keep smallest id per (category_id, normalized name_en))
  await sql`
    DELETE FROM subcategories a
    USING subcategories b
    WHERE a.id > b.id
      AND a.category_id = b.category_id
      AND LOWER(TRIM(a.name_en)) = LOWER(TRIM(b.name_en))
  `;

  // Enforce strict case-insensitive uniqueness at the database level
  try {
    await sql`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_categories_unique_name
      ON categories (LOWER(TRIM(name_en)))
    `;
    await sql`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_subcategories_unique_cat_name
      ON subcategories (category_id, LOWER(TRIM(name_en)))
    `;
  } catch (idxErr) {
    console.error('[ensureTables] unique index creation warning:', idxErr.message);
  }

  await sql`
    CREATE TABLE IF NOT EXISTS orders (
      id            SERIAL PRIMARY KEY,
      customer_name TEXT NOT NULL,
      phone         TEXT NOT NULL,
      address       TEXT NOT NULL,
      items         JSONB NOT NULL,
      total         INTEGER NOT NULL,
      status        TEXT DEFAULT 'Pending',
      created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS customer_reviews (
      id             SERIAL PRIMARY KEY,
      review_type    VARCHAR(20) NOT NULL DEFAULT 'website',
      customer_name  VARCHAR(150) NOT NULL,
      comment        TEXT DEFAULT '',
      rating         INTEGER DEFAULT 5,
      platform       VARCHAR(50) DEFAULT '',
      screenshot_url TEXT DEFAULT '',
      is_highlighted BOOLEAN DEFAULT FALSE,
      is_hidden      BOOLEAN DEFAULT FALSE,
      created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  _tablesReady = true;
}
