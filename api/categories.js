import { getDb, ensureTables, verifyAdmin } from './_db.js';

function makeSlug(value) {
  const clean = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || `item-${Date.now()}`;
}

async function getCategoriesPayload(sql) {
  const catRows = await sql`
    SELECT id, name_en, name_bn, slug, sort_order, created_at
    FROM categories
    ORDER BY sort_order ASC, id ASC
  `;
  const subRows = await sql`
    SELECT id, category_id, name_en, name_bn, slug, sort_order, created_at
    FROM subcategories
    ORDER BY sort_order ASC, id ASC
  `;
  const prodRows = await sql`
    SELECT category, subcategory FROM products
  `;

  const catProductCounts = {};
  const subProductCounts = {};
  for (const p of prodRows) {
    const cKey = String(p.category || '').trim().toLowerCase();
    if (cKey) {
      catProductCounts[cKey] = (catProductCounts[cKey] || 0) + 1;
      const sKey = String(p.subcategory || '').trim().toLowerCase();
      if (sKey) {
        const pairKey = `${cKey}::${sKey}`;
        subProductCounts[pairKey] = (subProductCounts[pairKey] || 0) + 1;
      }
    }
  }

  const catById = {};
  const catSeenLower = new Set();
  const categoryTree = [];

  for (const c of catRows) {
    const cKey = String(c.name_en || '').trim().toLowerCase();
    if (!cKey || catSeenLower.has(cKey)) continue;
    catSeenLower.add(cKey);
    const item = {
      id: c.id,
      name_en: c.name_en,
      name_bn: c.name_bn,
      slug: c.slug,
      sort_order: Number(c.sort_order) || 0,
      product_count: catProductCounts[cKey] || 0,
      subcategories: [],
      _subSeen: new Set(),
    };
    catById[c.id] = item;
    categoryTree.push(item);
  }

  for (const s of subRows) {
    const parent = catById[s.category_id];
    if (!parent) continue;
    const cKey = String(parent.name_en || '').trim().toLowerCase();
    const sKey = String(s.name_en || '').trim().toLowerCase();
    if (!sKey || parent._subSeen.has(sKey)) continue;
    parent._subSeen.add(sKey);
    parent.subcategories.push({
      id: s.id,
      category_id: s.category_id,
      name_en: s.name_en,
      name_bn: s.name_bn,
      slug: s.slug,
      sort_order: Number(s.sort_order) || 0,
      product_count: subProductCounts[`${cKey}::${sKey}`] || 0,
    });
  }

  for (const cat of categoryTree) {
    delete cat._subSeen;
  }

  // Derived compatibility maps (strictly from DB rows — zero hardcoded defaults)
  const categories = categoryTree.map((c) => c.name_en);
  const subcategories = [];
  const subSeen = new Set();
  const subcategoriesByParent = {};
  const subcategoriesByCategory = {};

  for (const c of categoryTree) {
    const subNames = c.subcategories.map((s) => s.name_en);
    subcategoriesByParent[c.name_en] = subNames;
    subcategoriesByCategory[c.name_en.toLowerCase()] = subNames;
    for (const sName of subNames) {
      const lower = sName.toLowerCase();
      if (!subSeen.has(lower)) {
        subSeen.add(lower);
        subcategories.push(sName);
      }
    }
  }

  return {
    categoryTree,
    categories,
    subcategories,
    subcategoriesByParent,
    subcategoriesByCategory,
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    await ensureTables();
    const sql = getDb();

    // GET /api/categories — public (never cache)
    if (req.method === 'GET') {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      const payload = await getCategoriesPayload(sql);
      return res.status(200).json({ ok: true, ...payload });
    }

    // All write operations require admin auth
    if (!verifyAdmin(req)) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }

    // POST /api/categories — create category or subcategory
    if (req.method === 'POST') {
      const body = req.body || {};
      const type = body.type;
      const cleanEn = String(body.name_en ?? body.name ?? '').trim();
      const cleanBn = String(body.name_bn ?? cleanEn).trim();
      const sortOrder = Number(body.sort_order) || 0;

      if (type !== 'category' && type !== 'subcategory') {
        return res.status(400).json({ ok: false, error: "type must be 'category' or 'subcategory'" });
      }
      if (!cleanEn) {
        return res.status(400).json({ ok: false, error: 'English name (name_en) is required' });
      }

      if (type === 'category') {
        const [dupCat] = await sql`
          SELECT id FROM categories
          WHERE LOWER(TRIM(name_en)) = LOWER(${cleanEn})
             OR (${cleanBn} <> '' AND TRIM(name_bn) = ${cleanBn})
          LIMIT 1
        `;
        if (dupCat) {
          return res.status(409).json({
            ok: false,
            error: 'Already exists / এটি ইতিমধ্যে রয়েছে',
          });
        }

        const baseSlug = makeSlug(cleanEn);
        let slug = baseSlug;
        const [existingSlug] = await sql`
          SELECT id FROM categories WHERE slug = ${slug} LIMIT 1
        `;
        if (existingSlug) {
          slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
        }

        const [created] = await sql`
          INSERT INTO categories (name_en, name_bn, slug, sort_order)
          VALUES (${cleanEn}, ${cleanBn}, ${slug}, ${sortOrder})
          RETURNING *
        `;
        const payload = await getCategoriesPayload(sql);
        return res.status(201).json({ ok: true, created, ...payload });
      }

      // Subcategory creation
      let categoryId = body.category_id ? Number(body.category_id) : null;
      if (!categoryId && body.parent_category) {
        const parentClean = String(body.parent_category).trim();
        const [parentRow] = await sql`
          SELECT id FROM categories
          WHERE LOWER(TRIM(name_en)) = LOWER(${parentClean}) OR LOWER(slug) = LOWER(${parentClean})
          LIMIT 1
        `;
        categoryId = parentRow?.id || null;
      }

      if (!categoryId) {
        return res.status(400).json({ ok: false, error: 'Valid category_id is required for subcategory' });
      }

      const [dupSub] = await sql`
        SELECT id FROM subcategories
        WHERE category_id = ${categoryId}
          AND (
            LOWER(TRIM(name_en)) = LOWER(${cleanEn})
            OR (${cleanBn} <> '' AND TRIM(name_bn) = ${cleanBn})
          )
        LIMIT 1
      `;
      if (dupSub) {
        return res.status(409).json({
          ok: false,
          error: 'Already exists / এটি ইতিমধ্যে রয়েছে',
        });
      }

      const subSlug = makeSlug(cleanEn);
      const [created] = await sql`
        INSERT INTO subcategories (category_id, name_en, name_bn, slug, sort_order)
        VALUES (${categoryId}, ${cleanEn}, ${cleanBn}, ${subSlug}, ${sortOrder})
        RETURNING *
      `;
      const payload = await getCategoriesPayload(sql);
      return res.status(201).json({ ok: true, created, ...payload });
    }

    // PUT /api/categories — modify/rename category or subcategory + cascade product rename
    if (req.method === 'PUT') {
      const body = req.body || {};
      const { type, id } = body;
      if (!id) {
        return res.status(400).json({ ok: false, error: 'id is required' });
      }
      if (type !== 'category' && type !== 'subcategory') {
        return res.status(400).json({ ok: false, error: "type must be 'category' or 'subcategory'" });
      }

      if (type === 'category') {
        const [existing] = await sql`SELECT * FROM categories WHERE id = ${Number(id)}`;
        if (!existing) {
          return res.status(404).json({ ok: false, error: 'Category not found' });
        }

        const nextEn = String(body.name_en ?? existing.name_en).trim();
        const nextBn = String(body.name_bn ?? existing.name_bn).trim() || nextEn;
        const nextSort = body.sort_order !== undefined ? (Number(body.sort_order) || 0) : existing.sort_order;
        if (!nextEn) {
          return res.status(400).json({ ok: false, error: 'English name cannot be empty' });
        }

        const [dupCat] = await sql`
          SELECT id FROM categories
          WHERE id != ${Number(id)}
            AND (
              LOWER(TRIM(name_en)) = LOWER(${nextEn})
              OR (${nextBn} <> '' AND TRIM(name_bn) = ${nextBn})
            )
          LIMIT 1
        `;
        if (dupCat) {
          return res.status(409).json({
            ok: false,
            error: 'Already exists / এটি ইতিমধ্যে রয়েছে',
          });
        }

        let nextSlug = existing.slug;
        if (nextEn.toLowerCase() !== existing.name_en.toLowerCase()) {
          const candidate = makeSlug(nextEn);
          const [conflict] = await sql`
            SELECT id FROM categories WHERE slug = ${candidate} AND id != ${Number(id)} LIMIT 1
          `;
          nextSlug = conflict ? `${candidate}-${id}` : candidate;
        }

        const [updated] = await sql`
          UPDATE categories
          SET name_en = ${nextEn}, name_bn = ${nextBn}, slug = ${nextSlug}, sort_order = ${nextSort}
          WHERE id = ${Number(id)}
          RETURNING *
        `;

        if (existing.name_en !== nextEn) {
          await sql`
            UPDATE products
            SET category = ${nextEn}
            WHERE LOWER(category) = LOWER(${existing.name_en})
          `;
        }

        const payload = await getCategoriesPayload(sql);
        return res.status(200).json({ ok: true, updated, ...payload });
      }

      // Subcategory update
      const [existingSub] = await sql`SELECT * FROM subcategories WHERE id = ${Number(id)}`;
      if (!existingSub) {
        return res.status(404).json({ ok: false, error: 'Subcategory not found' });
      }

      const nextCatId = body.category_id ? Number(body.category_id) : existingSub.category_id;
      const nextEn = String(body.name_en ?? existingSub.name_en).trim();
      const nextBn = String(body.name_bn ?? existingSub.name_bn).trim() || nextEn;
      const nextSort = body.sort_order !== undefined ? (Number(body.sort_order) || 0) : existingSub.sort_order;
      if (!nextEn) {
        return res.status(400).json({ ok: false, error: 'English name cannot be empty' });
      }

      const [dupSub] = await sql`
        SELECT id FROM subcategories
        WHERE id != ${Number(id)}
          AND category_id = ${nextCatId}
          AND (
            LOWER(TRIM(name_en)) = LOWER(${nextEn})
            OR (${nextBn} <> '' AND TRIM(name_bn) = ${nextBn})
          )
        LIMIT 1
      `;
      if (dupSub) {
        return res.status(409).json({
          ok: false,
          error: 'Already exists / এটি ইতিমধ্যে রয়েছে',
        });
      }

      const nextSlug = makeSlug(nextEn);
      const [parentCat] = await sql`
        SELECT name_en FROM categories WHERE id = ${existingSub.category_id} LIMIT 1
      `;

      const [updated] = await sql`
        UPDATE subcategories
        SET category_id = ${nextCatId}, name_en = ${nextEn}, name_bn = ${nextBn}, slug = ${nextSlug}, sort_order = ${nextSort}
        WHERE id = ${Number(id)}
        RETURNING *
      `;

      if (existingSub.name_en !== nextEn) {
        if (parentCat?.name_en) {
          await sql`
            UPDATE products
            SET subcategory = ${nextEn}
            WHERE LOWER(subcategory) = LOWER(${existingSub.name_en})
              AND LOWER(category) = LOWER(${parentCat.name_en})
          `;
        } else {
          await sql`
            UPDATE products
            SET subcategory = ${nextEn}
            WHERE LOWER(subcategory) = LOWER(${existingSub.name_en})
          `;
        }
      }

      const payload = await getCategoriesPayload(sql);
      return res.status(200).json({ ok: true, updated, ...payload });
    }

    // DELETE /api/categories — delete any category or subcategory
    if (req.method === 'DELETE') {
      const url = new URL(req.url || '/api/categories', 'http://localhost');
      const type = req.body?.type || url.searchParams.get('type');
      const id = req.body?.id || url.searchParams.get('id');

      if (!id) {
        return res.status(400).json({ ok: false, error: 'id is required' });
      }
      if (type !== 'category' && type !== 'subcategory') {
        return res.status(400).json({ ok: false, error: "type must be 'category' or 'subcategory'" });
      }

      if (type === 'category') {
        await sql`DELETE FROM categories WHERE id = ${Number(id)}`;
      } else {
        await sql`DELETE FROM subcategories WHERE id = ${Number(id)}`;
      }

      const payload = await getCategoriesPayload(sql);
      return res.status(200).json({ ok: true, deleted: { type, id: Number(id) }, ...payload });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    console.error('[categories]', err);
    return res.status(500).json({ ok: false, error: err.message || 'Server error' });
  }
}
