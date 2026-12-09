import nodemailer from 'nodemailer';
import { getDb, ensureTables } from './_db.js';

const ADMIN_EMAIL = process.env.ADMIN_ORDER_EMAIL || 'zeishasaqura47@gmail.com';

function verifyAdmin(req) {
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

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTaka(amount) {
  return `৳${Number(amount || 0).toLocaleString('en-IN')}`;
}

function buildOrderEmailContent({
  orderRef,
  orderTime,
  customer_name,
  phone,
  address,
  paymentMethod,
  items,
  deliveryCharge,
  totalAmount,
}) {
  const safeItems = Array.isArray(items) ? items : [];
  const subject = `🛍️ নতুন অর্ডার এসেছে! (${orderRef}) — Tero Parbaan`;

  const itemRowsHtml = safeItems
    .map((item, idx) => {
      const itemName = item.name || item.title_en || item.title?.en || item.title || 'Item';
      const itemTitleBn = item.title_bn || item.title?.bn || '';
      const displayName =
        itemTitleBn && !String(itemName).includes(itemTitleBn)
          ? `${itemName} (${itemTitleBn})`
          : itemName;
      const category = item.category || '—';
      const subcategory = item.subcategory || '—';
      const qty = Number(item.quantity || 1);
      const unitPrice = Number(item.price || 0);
      const lineTotal = unitPrice * qty;

      return `
        <tr style="border-bottom: 1px solid #E5E0D8; background-color: ${idx % 2 === 0 ? '#FFFFFF' : '#FAF8F5'};">
          <td style="padding: 10px 12px; font-size: 13px; color: #1A1A1A;">
            <strong>${escapeHtml(displayName)}</strong>
            ${item.size ? `<div style="font-size: 11px; color: #6B6560;">Size: ${escapeHtml(item.size)}</div>` : ''}
          </td>
          <td style="padding: 10px 12px; font-size: 13px; color: #1A1A1A;">${escapeHtml(category)}</td>
          <td style="padding: 10px 12px; font-size: 13px; color: #6B6560;">${escapeHtml(subcategory)}</td>
          <td style="padding: 10px 12px; font-size: 13px; color: #1A1A1A; text-align: center;">${qty}</td>
          <td style="padding: 10px 12px; font-size: 13px; color: #1A1A1A; text-align: right;">${formatTaka(unitPrice)}</td>
          <td style="padding: 10px 12px; font-size: 13px; color: #C8102E; font-weight: 600; text-align: right;">${formatTaka(lineTotal)}</td>
        </tr>
      `;
    })
    .join('');

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background-color: #FAF8F5; padding: 24px; color: #1A1A1A;">
      <div style="max-width: 680px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #C5A059; border-top: 4px solid #C8102E;">
        <div style="padding: 20px 24px; border-bottom: 1px solid #E5E0D8; background-color: #FAF8F5;">
          <h1 style="margin: 0; font-size: 20px; color: #C8102E;">নতুন অর্ডার এসেছে / New Order Received</h1>
          <p style="margin: 6px 0 0; font-size: 13px; color: #6B6560;">
            Order Reference: <strong style="color: #1A1A1A;">${escapeHtml(orderRef)}</strong> &bull;
            Time: ${escapeHtml(orderTime)}
          </p>
        </div>

        <div style="padding: 20px 24px;">
          <h2 style="margin: 0 0 12px; font-size: 15px; color: #1A1A1A; border-bottom: 1px solid #E5E0D8; padding-bottom: 6px;">
            অর্ডারকৃত পণ্যের বিবরণ (Ordered Product Details)
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
            <thead>
              <tr style="background-color: #1A1A1A; color: #FFFFFF; font-size: 11px; text-transform: uppercase;">
                <th style="padding: 10px 12px; text-align: left;">পণ্যের নাম / Product</th>
                <th style="padding: 10px 12px; text-align: left;">ক্যাটাগরি / Category</th>
                <th style="padding: 10px 12px; text-align: left;">সাব-ক্যাটাগরি / Subcategory</th>
                <th style="padding: 10px 12px; text-align: center;">পরিমাণ / Qty</th>
                <th style="padding: 10px 12px; text-align: right;">মূল্য / Price</th>
                <th style="padding: 10px 12px; text-align: right;">মোট / Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemRowsHtml}
            </tbody>
          </table>

          <div style="background-color: #FAF8F5; border: 1px solid #E5E0D8; padding: 12px 16px; margin-bottom: 22px; font-size: 13px;">
            ${
              deliveryCharge !== null && deliveryCharge !== undefined
                ? `<div style="display: flex; justify-content: space-between; margin-bottom: 6px; color: #6B6560;">
                    <span>ডেলিভারি চার্জ (Delivery Charge):</span>
                    <strong style="color: #1A1A1A;">${formatTaka(deliveryCharge)}</strong>
                  </div>`
                : ''
            }
            <div style="display: flex; justify-content: space-between; font-size: 15px; color: #C8102E; font-weight: 700;">
              <span>সর্বমোট মূল্য (Total Payable):</span>
              <span>${formatTaka(totalAmount)}</span>
            </div>
          </div>

          <h2 style="margin: 0 0 12px; font-size: 15px; color: #1A1A1A; border-bottom: 1px solid #E5E0D8; padding-bottom: 6px;">
            ক্রেতার তথ্য (Customer &amp; Delivery Information)
          </h2>
          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr>
              <td style="padding: 6px 0; color: #6B6560; width: 180px;">ক্রেতার নাম (Customer Name):</td>
              <td style="padding: 6px 0; font-weight: 600; color: #1A1A1A;">${escapeHtml(customer_name)}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #6B6560;">মোবাইল নাম্বার (Mobile Number):</td>
              <td style="padding: 6px 0; font-weight: 600; color: #1A1A1A;">${escapeHtml(phone)}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #6B6560;">ঠিকানা (Delivery Address):</td>
              <td style="padding: 6px 0; color: #1A1A1A;">${escapeHtml(address)}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #6B6560;">পেমেন্ট মেথড (Payment Method):</td>
              <td style="padding: 6px 0; font-weight: 600; color: #1A1A1A;">${escapeHtml(paymentMethod)}</td>
            </tr>
          </table>
        </div>

        <div style="padding: 12px 24px; background-color: #1A1A1A; color: #FAF8F5; font-size: 11px; text-align: center;">
          Tero Parbaan • Dhaka Boutique Gallery • Automated Order Notification
        </div>
      </div>
    </div>
  `;

  const itemsText = safeItems
    .map((item, idx) => {
      const itemName = item.name || item.title_en || item.title?.en || item.title || 'Item';
      const qty = Number(item.quantity || 1);
      const unitPrice = Number(item.price || 0);
      return `${idx + 1}. ${itemName} | Category: ${item.category || '—'} | Subcategory: ${item.subcategory || '—'} | Qty: ${qty} | Price: ${formatTaka(unitPrice)} | Line Total: ${formatTaka(unitPrice * qty)}`;
    })
    .join('\n');

  const text = [
    `নতুন অর্ডার এসেছে / New Order Received (${orderRef})`,
    `Order Time: ${orderTime}`,
    '',
    'অর্ডারকৃত পণ্যের বিবরণ (Ordered Product Details):',
    itemsText,
    '',
    deliveryCharge !== null && deliveryCharge !== undefined
      ? `ডেলিভারি চার্জ (Delivery Charge): ${formatTaka(deliveryCharge)}`
      : '',
    `সর্বমোট মূল্য (Total Payable): ${formatTaka(totalAmount)}`,
    '',
    'ক্রেতার তথ্য (Customer & Delivery Information):',
    `ক্রেতার নাম (Customer Name): ${customer_name}`,
    `মোবাইল নাম্বার (Mobile Number): ${phone}`,
    `ঠিকানা (Delivery Address): ${address}`,
    `পেমেন্ট মেথড (Payment Method): ${paymentMethod}`,
  ]
    .filter(Boolean)
    .join('\n');

  return { subject, html, text };
}

async function sendAdminOrderEmail(orderDetails) {
  const { subject, html, text } = buildOrderEmailContent(orderDetails);

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Tero Parbaan Orders" <${process.env.SMTP_USER}>`,
      to: ADMIN_EMAIL,
      subject,
      text,
      html,
    });
    return;
  }

  if (process.env.RESEND_API_KEY) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || 'Tero Parbaan <onboarding@resend.dev>',
        to: [ADMIN_EMAIL],
        subject,
        html,
        text,
      }),
    });
    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Resend API error (${res.status}): ${errBody}`);
    }
    return;
  }

  console.warn(
    `[orders] Email notification skipped for ${orderDetails.orderRef} -> ${ADMIN_EMAIL}: configure SMTP_USER + SMTP_PASS (Gmail) or RESEND_API_KEY in Vercel environment variables.`
  );
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    await ensureTables();
    const sql = getDb();

    // POST /api/orders — public, submit new order from checkout
    if (req.method === 'POST') {
      const body = req.body || {};
      const customer_name = body.customer_name;
      const phone = body.phone || body.mobile;
      const address = body.address;
      const items = body.items;
      const total = body.total ?? body.total_amount;
      const paymentMethod = body.payment_method || 'Cash on Delivery';
      const deliveryCharge = body.delivery_charge;

      if (!customer_name || !phone || !address || !items || total === undefined || total === null) {
        return res.status(400).json({ ok: false, error: 'customer_name, phone, address, items, and total are required' });
      }

      const [order] = await sql`
        INSERT INTO orders (customer_name, phone, address, items, total)
        VALUES (${customer_name}, ${phone}, ${address}, ${JSON.stringify(items)}, ${Number(total)})
        RETURNING *
      `;

      const orderRef = `TP-${new Date().getFullYear()}-${String(order.id).padStart(4, '0')}`;
      const orderTime = new Date(order.created_at || Date.now()).toLocaleString('en-US', {
        timeZone: 'Asia/Dhaka',
        dateStyle: 'medium',
        timeStyle: 'short',
      });

      try {
        await sendAdminOrderEmail({
          orderRef,
          orderTime,
          customer_name,
          phone,
          address,
          paymentMethod,
          items,
          deliveryCharge,
          totalAmount: Number(total),
        });
      } catch (emailErr) {
        console.error('[orders] Failed to send admin notification email:', emailErr);
      }

      return res.status(201).json({ ok: true, order });
    }

    // Admin-only routes below
    if (!verifyAdmin(req)) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }

    // GET /api/orders — admin: list all orders
    if (req.method === 'GET') {
      const orders = await sql`SELECT * FROM orders ORDER BY created_at DESC`;
      return res.status(200).json({ ok: true, orders });
    }

    // PATCH /api/orders — admin: update order status
    if (req.method === 'PATCH') {
      const { id, status } = req.body || {};
      if (!id || !status) return res.status(400).json({ ok: false, error: 'id and status are required' });
      const VALID_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Rejected'];
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ ok: false, error: `status must be one of: ${VALID_STATUSES.join(', ')}` });
      }
      const [order] = await sql`
        UPDATE orders SET status = ${status} WHERE id = ${Number(id)} RETURNING *
      `;
      if (!order) return res.status(404).json({ ok: false, error: 'Order not found' });
      return res.status(200).json({ ok: true, order });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    console.error('[orders]', err);
    return res.status(500).json({ ok: false, error: err.message || 'Server error' });
  }
}
