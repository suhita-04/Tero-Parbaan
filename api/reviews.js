import { getDb, ensureTables, verifyAdmin } from './_db.js';

const VALID_PLATFORMS = new Set(['WhatsApp', 'Facebook', 'Instagram']);

function parseQueryParams(req) {
  if (req.query && Object.keys(req.query).length > 0) {
    return req.query;
  }
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    return Object.fromEntries(url.searchParams.entries());
  } catch {
    return {};
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    await ensureTables();
    const sql = getDb();
    const query = parseQueryParams(req);

    // GET /api/reviews
    if (req.method === 'GET') {
      if (query.admin === 'true') {
        if (!verifyAdmin(req)) {
          return res.status(401).json({ ok: false, error: 'Unauthorized' });
        }
        const reviews = await sql`
          SELECT * FROM customer_reviews
          ORDER BY is_highlighted DESC, created_at DESC
        `;
        return res.status(200).json({ ok: true, reviews });
      }

      const reviews = await sql`
        SELECT * FROM customer_reviews
        WHERE is_hidden = false
        ORDER BY is_highlighted DESC, created_at DESC
      `;
      return res.status(200).json({ ok: true, reviews });
    }

    // POST /api/reviews
    if (req.method === 'POST') {
      const body = req.body || {};
      const reviewType = body.review_type === 'social' ? 'social' : 'website';

      if (reviewType === 'website') {
        const customerName = String(body.customer_name || '').trim();
        const comment = String(body.comment || '').trim();
        const rating = Math.round(Number(body.rating));

        if (!customerName || !comment) {
          return res.status(400).json({ ok: false, error: 'customer_name and comment are required' });
        }
        if (Number.isNaN(rating) || rating < 1 || rating > 5) {
          return res.status(400).json({ ok: false, error: 'rating must be between 1 and 5' });
        }

        const [review] = await sql`
          INSERT INTO customer_reviews (review_type, customer_name, comment, rating, is_highlighted, is_hidden)
          VALUES ('website', ${customerName}, ${comment}, ${rating}, false, false)
          RETURNING *
        `;
        return res.status(201).json({ ok: true, review });
      }

      // Social media review requires admin authentication
      if (!verifyAdmin(req)) {
        return res.status(401).json({ ok: false, error: 'Unauthorized' });
      }

      const customerName = String(body.customer_name || '').trim();
      const platform = String(body.platform || '').trim();
      const screenshotUrl = String(body.screenshot_url || '').trim();

      if (!customerName || !VALID_PLATFORMS.has(platform) || !screenshotUrl || screenshotUrl.startsWith('blob:')) {
        return res.status(400).json({
          ok: false,
          error: 'customer_name, valid platform (WhatsApp, Facebook, Instagram), and screenshot_url are required',
        });
      }

      const [review] = await sql`
        INSERT INTO customer_reviews (review_type, customer_name, platform, screenshot_url, is_highlighted, is_hidden)
        VALUES ('social', ${customerName}, ${platform}, ${screenshotUrl}, false, false)
        RETURNING *
      `;
      return res.status(201).json({ ok: true, review });
    }

    // Admin auth required for PUT & DELETE
    if (!verifyAdmin(req)) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }

    // PUT /api/reviews — update is_highlighted / is_hidden
    if (req.method === 'PUT') {
      const body = req.body || {};
      const id = Number(body.id);
      if (!id) {
        return res.status(400).json({ ok: false, error: 'id is required' });
      }

      const [existing] = await sql`SELECT * FROM customer_reviews WHERE id = ${id}`;
      if (!existing) {
        return res.status(404).json({ ok: false, error: 'Review not found' });
      }

      const nextHighlighted =
        typeof body.is_highlighted === 'boolean' ? body.is_highlighted : existing.is_highlighted;
      const nextHidden =
        typeof body.is_hidden === 'boolean' ? body.is_hidden : existing.is_hidden;

      const [review] = await sql`
        UPDATE customer_reviews
        SET is_highlighted = ${nextHighlighted},
            is_hidden = ${nextHidden}
        WHERE id = ${id}
        RETURNING *
      `;
      return res.status(200).json({ ok: true, review });
    }

    // DELETE /api/reviews — remove review
    if (req.method === 'DELETE') {
      const rawId = query.id ?? req.body?.id;
      const id = Number(rawId);
      if (!id) {
        return res.status(400).json({ ok: false, error: 'id is required' });
      }
      await sql`DELETE FROM customer_reviews WHERE id = ${id}`;
      return res.status(200).json({ ok: true, deleted: id });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    console.error('[reviews]', err);
    return res.status(500).json({ ok: false, error: err.message || 'Server error' });
  }
}
