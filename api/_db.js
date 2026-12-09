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
    CREATE TABLE IF NOT EXISTS categories (
      id              SERIAL PRIMARY KEY,
      type            TEXT NOT NULL,
      name            TEXT NOT NULL,
      parent_category TEXT DEFAULT '',
      UNIQUE(type, name, parent_category)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS store_settings (
      id                     INTEGER PRIMARY KEY DEFAULT 1,
      dhaka_delivery         INTEGER DEFAULT 80,
      outside_dhaka_delivery INTEGER DEFAULT 150,
      notice_text            TEXT DEFAULT '',
      notice_active          BOOLEAN DEFAULT FALSE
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
