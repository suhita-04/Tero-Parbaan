import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import ProductMedia from '../../components/product/ProductMedia';
import { extractProductMediaItems } from '../../utils/products';
import { AdminLanguageToggle, useAdminTranslation } from './adminTranslations';

const DEFAULT_CATEGORIES = ['Saree', 'Blouse', 'Kurti', 'Stole'];
const DEFAULT_SAREE_SUBS = ['Shuti', 'Handloom', 'Muslin', 'Silk'];

const ORDER_STAGES = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];
const ALL_ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Rejected'];
const REVENUE_STATUSES = new Set(['Confirmed', 'Shipped', 'Delivered']);

function normalizeBdPhone(rawPhone) {
  const trimmed = String(rawPhone || '').trim();
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return { tel: '', wa: '' };

  let wa = digits;
  if (digits.startsWith('880')) {
    wa = digits;
  } else if (digits.startsWith('0')) {
    wa = `88${digits}`;
  } else if (digits.startsWith('1') && digits.length === 10) {
    wa = `880${digits}`;
  } else if (!digits.startsWith('88')) {
    wa = `88${digits}`;
  }

  const tel = trimmed.startsWith('+') ? `+${digits}` : digits;
  return { tel, wa };
}

function buildWhatsAppUrl(order) {
  const { wa } = normalizeBdPhone(order.phone);
  if (!wa) return '#';
  const totalFormatted = Number(order.total || 0).toLocaleString('en-IN');
  const message = `Hello ${order.customer_name}, thank you for shopping with Tero Parbaan! Your order #${order.id} (Total: ৳${totalFormatted}, COD) has been received and we are confirming your delivery details.`;
  return `https://wa.me/${wa}?text=${encodeURIComponent(message)}`;
}

// ─── Status Badge ────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const { at } = useAdminTranslation();
  const map = {
    Pending:   'bg-amber-50 text-amber-700 border-amber-200',
    Confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
    Shipped:   'bg-violet-50 text-violet-700 border-violet-200',
    Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Accepted:  'bg-emerald-50 text-emerald-700 border-emerald-200',
    Rejected:  'bg-brand-red-light text-brand-red-hover border-brand-red/25',
  };
  return (
    <span className={`inline-block px-2 py-0.5 text-[10px] font-sans font-semibold uppercase tracking-wider border rounded-full ${map[status] || 'bg-gray-100 text-gray-700 border-gray-200'}`}>
      {at(`status_${status}`) !== `status_${status}` ? at(`status_${status}`) : status}
    </span>
  );
}

// ─── 4-Stage Order Progress Bar ──────────────────────────────────────────────
function OrderProgressBar({ status }) {
  const { at } = useAdminTranslation();
  if (status === 'Rejected') {
    return (
      <div className="mb-4 px-3 py-2 bg-brand-red-light/70 border border-brand-red/25 text-brand-red-hover text-[11px] font-sans">
        <strong>{at('status_Rejected')}</strong>
      </div>
    );
  }

  const currentIdx = ORDER_STAGES.indexOf(status);

  return (
    <div className="mb-4 py-2.5 px-3 bg-[#FAF8F5] border border-brand-border/80">
      <div className="grid grid-cols-4 gap-2">
        {ORDER_STAGES.map((stage, idx) => {
          const isCompleted = currentIdx >= idx;
          const isCurrent = currentIdx === idx;
          return (
            <div key={stage} className="space-y-1.5">
              <div
                className={`h-1 w-full rounded-full transition-colors ${
                  isCompleted ? 'bg-brand-crimson' : 'bg-brand-border'
                }`}
              />
              <div className={`text-[10px] uppercase tracking-wider font-sans text-center ${
                isCurrent
                  ? 'text-brand-crimson font-semibold'
                  : isCompleted
                    ? 'text-brand-black font-medium'
                    : 'text-brand-stone'
              }`}>
                {at(`status_${stage}`) !== `status_${stage}` ? at(`status_${stage}`) : stage}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Print-Ready Courier Slip / Invoice ──────────────────────────────────────
function PrintOrderMemo({ order }) {
  if (!order) return null;

  const items = Array.isArray(order.items) ? order.items : [];

  return (
    <div id="print-memo-slip" className="hidden print:block bg-white text-black p-6 max-w-2xl mx-auto font-sans">
      {/* Slip Header */}
      <div className="border-b-2 border-black pb-4 mb-5 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/Tero-Parbaan_logo.png"
            alt="Tero Parbaan"
            className="h-11 w-11 rounded-full object-cover shrink-0 border border-stone-300"
          />
          <div>
            <h1 className="font-serif text-3xl font-semibold tracking-wide text-black">
              Tero Parbaan <span className="font-bengali text-xl font-normal ml-1">তেরোপার্বণ</span>
            </h1>
            <p className="text-[11px] uppercase tracking-[0.2em] text-stone-600 mt-1">
              Dhaka Boutique Showroom &bull; Courier Dispatch &amp; Invoice Memo
            </p>
          </div>
        </div>
        <div className="text-right text-xs">
          <div className="font-bold text-base">Order #{order.id}</div>
          <div className="text-stone-600 mt-0.5">
            {new Date(order.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
          </div>
          <div className="uppercase tracking-wider text-[10px] font-semibold mt-1">
            Status: {order.status}
          </div>
        </div>
      </div>

      {/* Recipient / Shipping Info */}
      <div className="border border-stone-300 p-4 mb-5 grid grid-cols-2 gap-4 text-xs">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold mb-1">Recipient</p>
          <p className="font-semibold text-sm text-black">{order.customer_name}</p>
          <p className="mt-1 font-medium">Phone: {order.phone}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold mb-1">Delivery Address</p>
          <p className="text-black leading-relaxed">{order.address}</p>
        </div>
      </div>

      {/* Items Table */}
      <table className="w-full text-xs border-collapse mb-5">
        <thead>
          <tr className="border-y border-black bg-stone-100">
            <th className="py-2 px-2 text-left uppercase tracking-wider text-[10px] font-semibold">Item</th>
            <th className="py-2 px-2 text-center uppercase tracking-wider text-[10px] font-semibold">Qty</th>
            <th className="py-2 px-2 text-right uppercase tracking-wider text-[10px] font-semibold">Amount (৳)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200">
          {items.map((item, idx) => (
            <tr key={idx}>
              <td className="py-2 px-2">
                {item.title_en || item.title?.en || item.title || 'Item'}
                {item.size ? ` (${item.size})` : ''}
              </td>
              <td className="py-2 px-2 text-center">{item.quantity || 1}</td>
              <td className="py-2 px-2 text-right font-medium">
                ৳{((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals & Payment */}
      <div className="border-t-2 border-black pt-3 flex items-center justify-between text-sm">
        <div>
          <span className="text-xs uppercase tracking-wider text-stone-600">Payment Mode: </span>
          <strong className="text-xs">Cash on Delivery (COD)</strong>
        </div>
        <div className="text-right">
          <span className="text-xs uppercase tracking-wider text-stone-600 mr-3">Total Payable:</span>
          <strong className="text-lg">৳{Number(order.total || 0).toLocaleString('en-IN')}</strong>
        </div>
      </div>

      <p className="mt-8 pt-3 border-t border-dashed border-stone-300 text-center text-[10px] text-stone-500 uppercase tracking-widest">
        Thank you for choosing Tero Parbaan &bull; Printed {new Date().toLocaleDateString('en-US', { dateStyle: 'medium' })}
      </p>
    </div>
  );
}

// ─── Cloudinary Direct Upload Helper ──────────────────────────────────────────
function uploadToCloudinary(file, onProgress) {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    return Promise.reject(
      new Error('Cloudinary is not configured. Check VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.')
    );
  }

  return new Promise((resolve, reject) => {
    const url = `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && res.secure_url) {
          resolve({
            secure_url: res.secure_url,
            media_type: res.resource_type === 'video' ? 'video' : 'image',
          });
        } else {
          reject(new Error(res.error?.message || `Upload failed (${xhr.status})`));
        }
      } catch {
        reject(new Error('Invalid response from Cloudinary'));
      }
    };

    xhr.onerror = () => reject(new Error('Network error while uploading media'));
    xhr.send(formData);
  });
}

// ─── Product Form ─────────────────────────────────────────────────────────────
function ProductForm({
  initial,
  categories = DEFAULT_CATEGORIES,
  subcategoriesByParent = { Saree: DEFAULT_SAREE_SUBS },
  categoryTree = [],
  onAddCategory,
  onSave,
  onCancel,
}) {
  const { at, language } = useAdminTranslation();
  const fileInputRef = useRef(null);

  const empty = {
    id: null, title_en: '', title_bn: '', category: categories[0] || 'Saree',
    subcategory: '', price: '', discount_price: '', fabric: '', description: '',
    image_url: '', media_type: 'image', in_stock: true, is_featured: true,
  };

  const [form, setForm] = useState(
    initial
      ? {
          ...empty,
          ...initial,
          discount_price: initial.discount_price ?? '',
          media_type: initial.media_type === 'video' ? 'video' : 'image',
          is_featured: initial.is_featured !== false,
        }
      : empty
  );
  const [mediaItems, setMediaItems] = useState(() => extractProductMediaItems(initial));
  const [activeUploads, setActiveUploads] = useState([]);
  const [saving, setSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [err, setErr] = useState('');

  // Dynamic inline category / subcategory creation states
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);

  const [addingSubcategory, setAddingSubcategory] = useState(false);
  const [newSubcategoryName, setNewSubcategoryName] = useState('');
  const [savingSubcategory, setSavingSubcategory] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // Build available category options (including initial product's category if not yet listed)
  const categoryOptions = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const c of [...categories, form.category]) {
      const clean = String(c || '').trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(clean);
      }
    }
    return list;
  }, [categories, form.category]);

  // Build available subcategory options for the selected category
  const subcategoryOptions = useMemo(() => {
    const parentKey = Object.keys(subcategoriesByParent).find(
      k => k.toLowerCase() === String(form.category || '').toLowerCase()
    );
    const parentList = parentKey ? subcategoriesByParent[parentKey] : [];
    const base = String(form.category || '').toLowerCase() === 'saree' ? DEFAULT_SAREE_SUBS : [];
    const seen = new Set();
    const list = [];
    for (const s of [...base, ...parentList, form.subcategory]) {
      const clean = String(s || '').trim();
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(clean);
      }
    }
    return list;
  }, [subcategoriesByParent, form.category, form.subcategory]);

  const uploading = activeUploads.length > 0;

  const handleFilesUpload = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    const validFiles = files.filter(
      f => f.type.startsWith('image/') || f.type.startsWith('video/')
    );
    if (validFiles.length !== files.length) {
      setErr('Only image and video files are supported.');
    } else {
      setErr('');
    }
    if (validFiles.length === 0) return;

    await Promise.all(
      validFiles.map(async (file, idx) => {
        const uploadId = `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`;
        setActiveUploads(prev => [...prev, { id: uploadId, name: file.name, progress: 0 }]);

        try {
          const { secure_url, media_type } = await uploadToCloudinary(file, (pct) => {
            setActiveUploads(prev =>
              prev.map(u => (u.id === uploadId ? { ...u, progress: pct } : u))
            );
          });
          setMediaItems(prev => [...prev, { url: secure_url, media_type }]);
        } catch (uploadErr) {
          setErr(uploadErr.message || `Failed to upload ${file.name}`);
        } finally {
          setActiveUploads(prev => prev.filter(u => u.id !== uploadId));
        }
      })
    );
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer?.files?.length) {
      handleFilesUpload(e.dataTransfer.files);
    }
  };

  const removeMediaItem = (indexToRemove) => {
    setMediaItems(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleCreateCategory = async () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setErr('Please enter a category name.');
      return;
    }
    setErr('');
    setSavingCategory(true);
    try {
      const createdName = await onAddCategory({ type: 'category', name: trimmed });
      setForm(f => ({ ...f, category: createdName || trimmed, subcategory: '' }));
      setNewCategoryName('');
      setAddingCategory(false);
    } catch (e) {
      setErr(e.message || 'Failed to add category');
    } finally {
      setSavingCategory(false);
    }
  };

  const handleCreateSubcategory = async () => {
    const trimmed = newSubcategoryName.trim();
    if (!trimmed) {
      setErr('Please enter a subcategory name.');
      return;
    }
    setErr('');
    setSavingSubcategory(true);
    try {
      const createdName = await onAddCategory({
        type: 'subcategory',
        name: trimmed,
        parent_category: form.category,
      });
      set('subcategory', createdName || trimmed);
      setNewSubcategoryName('');
      setAddingSubcategory(false);
    } catch (e) {
      setErr(e.message || 'Failed to add subcategory');
    } finally {
      setSavingSubcategory(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (uploading) return;
    setErr('');
    setSaving(true);
    try {
      const sanitizedMedia = mediaItems
        .map((m) => ({
          url: String(m?.url || '').trim(),
          media_type: m?.media_type === 'video' ? 'video' : 'image',
        }))
        .filter((m) => m.url && !m.url.startsWith('blob:'));

      await onSave({
        ...form,
        media_items: sanitizedMedia,
        image_url: sanitizedMedia[0]?.url || '',
        media_type: sanitizedMedia[0]?.media_type || 'image',
      });
    } catch (error) {
      setErr(error.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-sm font-sans">
      {err && <div className="p-2.5 bg-brand-red-light border border-brand-red/25 text-brand-red-hover text-xs rounded-sm">{err}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">{at('pf_title_en')}</label>
          <input required value={form.title_en} onChange={e => set('title_en', e.target.value)}
            placeholder={at('pf_title_en_ph')} className="inp" />
        </div>
        <div>
          <label className="label">{at('pf_title_bn')}</label>
          <input value={form.title_bn} onChange={e => set('title_bn', e.target.value)}
            placeholder={at('pf_title_bn_ph')} className="inp font-bengali" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
        {/* Category Dropdown + Inline Add */}
        <div>
          <label className="label">{at('pf_category')}</label>
          <select
            required
            value={addingCategory ? '__add_new__' : form.category}
            onChange={(e) => {
              const val = e.target.value;
              if (val === '__add_new__') {
                setAddingCategory(true);
                setNewCategoryName('');
              } else {
                setAddingCategory(false);
                setForm(f => ({ ...f, category: val, subcategory: '' }));
              }
            }}
            className="inp"
          >
            {categoryOptions.map(c => {
              const treeMatch = categoryTree.find(item => item.name_en.toLowerCase() === c.toLowerCase());
              const label = language === 'bn' && treeMatch?.name_bn ? treeMatch.name_bn : c;
              return <option key={c} value={c}>{label}</option>;
            })}
            <option value="__add_new__">{at('pf_add_new_cat')}</option>
          </select>

          {addingCategory && (
            <div className="mt-2 p-2 bg-[#FAF8F5] border border-brand-border space-y-2">
              <input
                type="text"
                autoFocus
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCreateCategory();
                  }
                }}
                placeholder="Enter new category name..."
                className="inp bg-white"
              />
              <div className="flex gap-1.5">
                <button
                  type="button"
                  disabled={savingCategory}
                  onClick={handleCreateCategory}
                  className="flex-1 py-1 bg-brand-crimson hover:bg-brand-crimson-hover disabled:opacity-60 text-white text-[10px] uppercase tracking-wider font-medium transition-colors"
                >
                  {savingCategory ? 'Adding...' : 'Add'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddingCategory(false);
                    setNewCategoryName('');
                  }}
                  className="px-2.5 py-1 border border-brand-border bg-white text-brand-stone hover:text-brand-black text-[10px] uppercase tracking-wider transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Subcategory Dropdown + Inline Add */}
        <div>
          <label className="label">{at('pf_subcategory')}</label>
          <select
            value={addingSubcategory ? '__add_new__' : form.subcategory}
            onChange={(e) => {
              const val = e.target.value;
              if (val === '__add_new__') {
                setAddingSubcategory(true);
                setNewSubcategoryName('');
              } else {
                setAddingSubcategory(false);
                set('subcategory', val);
              }
            }}
            className="inp"
          >
            <option value="">{at('pf_no_sub')}</option>
            {subcategoryOptions.map(s => {
              const parentMatch = categoryTree.find(item => item.name_en.toLowerCase() === (form.category || '').toLowerCase());
              const subMatch = parentMatch?.subcategories?.find(sub => sub.name_en.toLowerCase() === s.toLowerCase());
              const label = language === 'bn' && subMatch?.name_bn ? subMatch.name_bn : s;
              return <option key={s} value={s}>{label}</option>;
            })}
            <option value="__add_new__">{at('pf_add_new_sub')}</option>
          </select>

          {addingSubcategory && (
            <div className="mt-2 p-2 bg-[#FAF8F5] border border-brand-border space-y-2">
              <input
                type="text"
                autoFocus
                value={newSubcategoryName}
                onChange={(e) => setNewSubcategoryName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCreateSubcategory();
                  }
                }}
                placeholder={at('pf_new_sub_ph')}
                className="inp bg-white"
              />
              <div className="flex gap-1.5">
                <button
                  type="button"
                  disabled={savingSubcategory}
                  onClick={handleCreateSubcategory}
                  className="flex-1 py-1 bg-brand-crimson hover:bg-brand-crimson-hover disabled:opacity-60 text-white text-[10px] uppercase tracking-wider font-medium transition-colors"
                >
                  {savingSubcategory ? at('adding') : at('add')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddingSubcategory(false);
                    setNewSubcategoryName('');
                  }}
                  className="px-2.5 py-1 border border-brand-border bg-white text-brand-stone hover:text-brand-black text-[10px] uppercase tracking-wider transition-colors"
                >
                  {at('cancel')}
                </button>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="label">{at('pf_price')}</label>
          <input required type="number" min="0" value={form.price} onChange={e => set('price', e.target.value)}
            placeholder="e.g. 24500" className="inp" />
        </div>
        <div>
          <label className="label">{at('pf_discount_price')}</label>
          <input type="number" min="0" value={form.discount_price} onChange={e => set('discount_price', e.target.value)}
            placeholder={at('pf_discount_ph')} className="inp" />
        </div>
      </div>

      <div>
        <label className="label">{at('pf_fabric')}</label>
        <input value={form.fabric} onChange={e => set('fabric', e.target.value)}
          placeholder={at('pf_fabric_ph')} className="inp" />
      </div>

      {/* Unlimited Multi-Photo / Video Upload via Cloudinary */}
      <div>
        <label className="label">
          {at('pf_media_label')} ({mediaItems.length})
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          onChange={e => {
            if (e.target.files?.length) handleFilesUpload(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />

        {mediaItems.length === 0 && activeUploads.length === 0 ? (
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-sm p-6 text-center transition-colors cursor-pointer ${
              isDragging
                ? 'border-brand-crimson bg-brand-red-light/60'
                : 'border-brand-border bg-[#FAF8F5] hover:border-brand-crimson/60'
            }`}
          >
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-brand-black">
                Click to choose photos/videos from gallery or drag &amp; drop here
              </p>
              <p className="text-[11px] text-brand-stone">
                Select multiple JPG, PNG, WebP, MP4, MOV files &bull; Uploads directly to Cloudinary
              </p>
            </div>
          </div>
        ) : (
          <div
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`p-3 border rounded-sm transition-colors ${
              isDragging
                ? 'border-brand-crimson bg-brand-red-light/40'
                : 'border-brand-border bg-[#FAF8F5]'
            }`}
          >
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {/* Uploaded Media Cards */}
              {mediaItems.map((item, idx) => (
                <div
                  key={`${item.url}-${idx}`}
                  className="relative aspect-square bg-white border border-brand-border overflow-hidden group"
                >
                  {item.media_type === 'video' ? (
                    <video
                      src={item.url}
                      muted
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={item.url}
                      alt={`Media ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  )}

                  {idx === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 bg-brand-black/85 text-white text-[9px] uppercase tracking-wider px-1.5 py-0.5 font-semibold">
                      Cover
                    </span>
                  )}

                  {item.media_type === 'video' && (
                    <span className="absolute top-1.5 left-1.5 bg-brand-black/75 text-white text-[9px] px-1.5 py-0.5">
                      ▶
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => removeMediaItem(idx)}
                    aria-label="Remove media"
                    title="Remove"
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-brand-black/80 hover:bg-brand-crimson text-white text-xs leading-none flex items-center justify-center transition-colors"
                  >
                    &times;
                  </button>
                </div>
              ))}

              {/* Active Upload Progress Tiles */}
              {activeUploads.map(up => (
                <div
                  key={up.id}
                  className="aspect-square bg-white border border-brand-border flex flex-col items-center justify-center p-2 text-center gap-1.5"
                >
                  <span className="w-4 h-4 border-2 border-brand-crimson border-t-transparent rounded-full animate-spin" />
                  <span className="text-[10px] font-semibold text-brand-crimson">
                    {up.progress}%
                  </span>
                  <div className="w-full h-1 bg-brand-border rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-crimson transition-all duration-150"
                      style={{ width: `${up.progress}%` }}
                    />
                  </div>
                </div>
              ))}

              {/* + Add Photo/Video Tile */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square border-2 border-dashed border-brand-border hover:border-brand-crimson bg-white hover:bg-brand-red-light/30 flex flex-col items-center justify-center gap-1 text-brand-stone hover:text-brand-crimson transition-colors cursor-pointer"
                title="Add another photo or video"
              >
                <span className="text-2xl leading-none font-light">+</span>
                <span className="text-[9px] uppercase tracking-wider font-medium px-1">
                  Add Photo/Video
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      <div>
        <label className="label">{at('pf_description')}</label>
        <textarea rows={3} value={form.description} onChange={e => set('description', e.target.value)}
          placeholder={at('pf_description_ph')} className="inp resize-none" />
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-2">
          <input type="checkbox" id="in_stock" checked={form.in_stock} onChange={e => set('in_stock', e.target.checked)}
            className="w-4 h-4 text-brand-crimson border-brand-border rounded focus:ring-brand-crimson" />
          <label htmlFor="in_stock" className="text-xs text-brand-black font-medium cursor-pointer">{at('pf_in_stock')}</label>
        </div>

        <div className="flex items-center gap-2">
          <input type="checkbox" id="is_featured" checked={form.is_featured !== false} onChange={e => set('is_featured', e.target.checked)}
            className="w-4 h-4 text-brand-crimson border-brand-border rounded focus:ring-brand-crimson" />
          <label htmlFor="is_featured" className="text-xs text-brand-black font-medium cursor-pointer">
            {at('pf_show_landing')}
          </label>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving || uploading}
          className="flex-1 py-2.5 bg-brand-crimson hover:bg-brand-crimson-hover disabled:opacity-60 text-white text-xs uppercase tracking-wider font-medium transition-colors">
          {uploading ? at('pf_btn_uploading') : saving ? at('saving') : form.id ? at('pf_btn_update') : at('pf_btn_add')}
        </button>
        <button type="button" onClick={onCancel}
          className="px-5 py-2.5 border border-brand-border text-brand-stone hover:text-brand-black hover:border-brand-black text-xs uppercase tracking-wider transition-colors">
          {at('cancel')}
        </button>
      </div>
    </form>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function ParbondeskDashboard() {
  const navigate = useNavigate();
  const { at, language, formatPrice } = useAdminTranslation();
  const [activeTab, setActiveTab] = useState('products');

  // Products state
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsErr, setProductsErr] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [togglingStockId, setTogglingStockId] = useState(null);
  const [togglingFeaturedId, setTogglingFeaturedId] = useState(null);
  const [clearingProducts, setClearingProducts] = useState(false);

  // Categories state
  const [categoryTree, setCategoryTree] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [subcategoriesByParent, setSubcategoriesByParent] = useState({});
  const [catManagerErr, setCatManagerErr] = useState('');
  const [catManagerMsg, setCatManagerMsg] = useState('');
  const [newCatEn, setNewCatEn] = useState('');
  const [newCatBn, setNewCatBn] = useState('');
  const [newCatOrder, setNewCatOrder] = useState('0');
  const [addingCatSubmitting, setAddingCatSubmitting] = useState(false);
  const [editingCatId, setEditingCatId] = useState(null);
  const [editCatEn, setEditCatEn] = useState('');
  const [editCatBn, setEditCatBn] = useState('');
  const [editCatOrder, setEditCatOrder] = useState('0');
  const [savingCatId, setSavingCatId] = useState(null);
  const [subDrafts, setSubDrafts] = useState({});
  const [addingSubForCatId, setAddingSubForCatId] = useState(null);
  const [editingSubId, setEditingSubId] = useState(null);
  const [editSubEn, setEditSubEn] = useState('');
  const [editSubBn, setEditSubBn] = useState('');
  const [savingSubId, setSavingSubId] = useState(null);

  // Orders state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersErr, setOrdersErr] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [printOrder, setPrintOrder] = useState(null);

  // Store Settings state
  const { setStoreSettings } = useStoreSettings();
  const [settingsForm, setSettingsForm] = useState({
    dhaka_delivery: 80,
    outside_dhaka_delivery: 150,
  });
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState('');
  const [settingsErr, setSettingsErr] = useState('');

  // Product-Wise Discount Offer state
  const [discountProductId, setDiscountProductId] = useState('');
  const [discountType, setDiscountType] = useState('fixed'); // 'fixed' | 'percent'
  const [discountValue, setDiscountValue] = useState('');
  const [discountSaving, setDiscountSaving] = useState(false);
  const [discountRemovingId, setDiscountRemovingId] = useState(null);
  const [discountMsg, setDiscountMsg] = useState('');
  const [discountErr, setDiscountErr] = useState('');

  // Customer Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsErr, setReviewsErr] = useState('');
  const [reviewActionId, setReviewActionId] = useState(null);

  // Social Media Review Upload state
  const [socialCustomerName, setSocialCustomerName] = useState('');
  const [socialPlatform, setSocialPlatform] = useState('WhatsApp');
  const [socialScreenshotUrl, setSocialScreenshotUrl] = useState('');
  const [socialUploading, setSocialUploading] = useState(false);
  const [socialUploadProgress, setSocialUploadProgress] = useState(0);
  const [socialPosting, setSocialPosting] = useState(false);
  const [socialMsg, setSocialMsg] = useState('');
  const [socialErr, setSocialErr] = useState('');
  const socialFileInputRef = useRef(null);

  const { adminToken, clearAdminToken } = useAdminAuth();
  const token = adminToken;
  const authHeader = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };

  const handleLogout = () => {
    clearAdminToken();
    navigate('/parbondesk/login', { replace: true });
  };

  // ── Products API ──
  const fetchProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsErr('');
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (data.ok) setProducts(data.products);
      else setProductsErr(data.error || 'Failed to load products');
    } catch {
      setProductsErr('Network error loading products');
    } finally {
      setProductsLoading(false);
    }
  }, []);

  const applyCategoriesPayload = useCallback((data) => {
    if (!data) return;
    if (Array.isArray(data.categoryTree)) {
      const seenCatIds = new Set();
      const seenCatNames = new Set();
      const dedupedTree = [];

      for (const cat of data.categoryTree) {
        const key = String(cat.name_en || '').trim().toLowerCase();
        if (!key || seenCatIds.has(cat.id) || seenCatNames.has(key)) continue;
        seenCatIds.add(cat.id);
        seenCatNames.add(key);

        const seenSubIds = new Set();
        const seenSubNames = new Set();
        const dedupedSubs = [];
        for (const sub of cat.subcategories || []) {
          const sKey = String(sub.name_en || '').trim().toLowerCase();
          if (!sKey || seenSubIds.has(sub.id) || seenSubNames.has(sKey)) continue;
          seenSubIds.add(sub.id);
          seenSubNames.add(sKey);
          dedupedSubs.push(sub);
        }
        dedupedTree.push({ ...cat, subcategories: dedupedSubs });
      }

      setCategoryTree(dedupedTree);
      setCategoryOptions(dedupedTree.map((c) => c.name_en));
      const nextMap = {};
      for (const c of dedupedTree) {
        nextMap[c.name_en] = c.subcategories.map((s) => s.name_en);
      }
      setSubcategoriesByParent(nextMap);
      return;
    }
    if (Array.isArray(data.categories)) {
      setCategoryOptions(data.categories);
    }
    if (data.subcategoriesByParent && typeof data.subcategoriesByParent === 'object') {
      setSubcategoriesByParent(data.subcategoriesByParent);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch('/api/categories', { cache: 'no-store' });
      const data = await res.json();
      if (data.ok) {
        applyCategoriesPayload(data);
      }
    } catch {
      // ignore network error
    }
  }, [applyCategoriesPayload]);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  const handleAddCategory = async ({ type, name, name_bn, parent_category = '' }) => {
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: authHeader,
      body: JSON.stringify({
        type,
        name_en: name,
        name_bn: name_bn || name,
        parent_category,
      }),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Failed to add category');
    applyCategoriesPayload(data);
    return data.created?.name_en || data.created?.name || name;
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatEn.trim()) return;
    setAddingCatSubmitting(true);
    setCatManagerErr('');
    setCatManagerMsg('');
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: authHeader,
        body: JSON.stringify({
          type: 'category',
          name_en: newCatEn.trim(),
          name_bn: newCatBn.trim() || newCatEn.trim(),
          sort_order: Number(newCatOrder) || 0,
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Failed to create category');
      applyCategoriesPayload(data);
      setNewCatEn('');
      setNewCatBn('');
      setNewCatOrder('0');
      setCatManagerMsg('Category added successfully.');
    } catch (err) {
      setCatManagerErr(err.message || 'Failed to create category');
    } finally {
      setAddingCatSubmitting(false);
    }
  };

  const handleUpdateCategory = async (catId) => {
    if (!editCatEn.trim()) return;
    setSavingCatId(catId);
    setCatManagerErr('');
    setCatManagerMsg('');
    try {
      const res = await fetch('/api/categories', {
        method: 'PUT',
        headers: authHeader,
        body: JSON.stringify({
          type: 'category',
          id: catId,
          name_en: editCatEn.trim(),
          name_bn: editCatBn.trim() || editCatEn.trim(),
          sort_order: Number(editCatOrder) || 0,
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Failed to update category');
      applyCategoriesPayload(data);
      setEditingCatId(null);
      setCatManagerMsg('Category updated and synced with products.');
      fetchProducts();
    } catch (err) {
      setCatManagerErr(err.message || 'Failed to update category');
    } finally {
      setSavingCatId(null);
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm('এই ক্যাটাগরি এবং এর ভেতরের সব সাব-ক্যাটাগরি মুছে ফেলতে চান?')) return;
    setSavingCatId(cat.id);
    setCatManagerErr('');
    setCatManagerMsg('');
    try {
      const res = await fetch('/api/categories', {
        method: 'DELETE',
        headers: authHeader,
        body: JSON.stringify({ type: 'category', id: cat.id }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Failed to delete category');
      applyCategoriesPayload(data);
      setCatManagerMsg(`Deleted "${cat.name_en}".`);
    } catch (err) {
      setCatManagerErr(err.message || 'Failed to delete category');
    } finally {
      setSavingCatId(null);
    }
  };

  const handleCreateSubcategory = async (catId) => {
    const draft = subDrafts[catId] || { en: '', bn: '' };
    if (!draft.en?.trim()) return;
    setAddingSubForCatId(catId);
    setCatManagerErr('');
    setCatManagerMsg('');
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: authHeader,
        body: JSON.stringify({
          type: 'subcategory',
          category_id: catId,
          name_en: draft.en.trim(),
          name_bn: draft.bn?.trim() || draft.en.trim(),
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Failed to add subcategory');
      applyCategoriesPayload(data);
      setSubDrafts((prev) => ({ ...prev, [catId]: { en: '', bn: '' } }));
      setCatManagerMsg('Subcategory added.');
    } catch (err) {
      setCatManagerErr(err.message || 'Failed to add subcategory');
    } finally {
      setAddingSubForCatId(null);
    }
  };

  const handleUpdateSubcategory = async (subId) => {
    if (!editSubEn.trim()) return;
    setSavingSubId(subId);
    setCatManagerErr('');
    setCatManagerMsg('');
    try {
      const res = await fetch('/api/categories', {
        method: 'PUT',
        headers: authHeader,
        body: JSON.stringify({
          type: 'subcategory',
          id: subId,
          name_en: editSubEn.trim(),
          name_bn: editSubBn.trim() || editSubEn.trim(),
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Failed to update subcategory');
      applyCategoriesPayload(data);
      setEditingSubId(null);
      setCatManagerMsg('Subcategory updated and synced with products.');
      fetchProducts();
    } catch (err) {
      setCatManagerErr(err.message || 'Failed to update subcategory');
    } finally {
      setSavingSubId(null);
    }
  };

  const handleDeleteSubcategory = async (sub) => {
    if (!window.confirm(`Delete subcategory "${sub.name_en}"?`)) return;
    setSavingSubId(sub.id);
    setCatManagerErr('');
    setCatManagerMsg('');
    try {
      const res = await fetch('/api/categories', {
        method: 'DELETE',
        headers: authHeader,
        body: JSON.stringify({ type: 'subcategory', id: sub.id }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Failed to delete subcategory');
      applyCategoriesPayload(data);
      setCatManagerMsg(`Deleted subcategory "${sub.name_en}".`);
    } catch (err) {
      setCatManagerErr(err.message || 'Failed to delete subcategory');
    } finally {
      setSavingSubId(null);
    }
  };

  const handleSaveProduct = async (form) => {
    const isEdit = !!form.id;
    const discountNum =
      form.discount_price !== '' && form.discount_price !== null && form.discount_price !== undefined
        ? Number(form.discount_price)
        : null;
    const res = await fetch('/api/products', {
      method: isEdit ? 'PUT' : 'POST',
      headers: authHeader,
      body: JSON.stringify({
        ...form,
        price: Number(form.price),
        discount_price: discountNum && discountNum > 0 ? discountNum : null,
      }),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Save failed');
    setShowForm(false);
    setEditProduct(null);
    fetchProducts();
    fetchCategories();
  };

  const handleToggleStock = async (product) => {
    setTogglingStockId(product.id);
    const nextStock = !product.in_stock;
    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: authHeader,
        body: JSON.stringify({
          ...product,
          in_stock: nextStock,
        }),
      });
      const data = await res.json();
      if (data.ok && data.product) {
        setProducts(prev => prev.map(p => (p.id === product.id ? data.product : p)));
      } else {
        alert(data.error || 'Failed to update stock status');
      }
    } catch {
      alert('Network error updating stock status');
    } finally {
      setTogglingStockId(null);
    }
  };

  const handleDeleteProduct = async (id, titleEn) => {
    if (!window.confirm(`Delete "${titleEn}"? This cannot be undone.`)) return;
    const res = await fetch('/api/products', {
      method: 'DELETE',
      headers: authHeader,
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (data.ok) fetchProducts();
    else alert(data.error || 'Delete failed');
  };

  const handleToggleFeatured = async (product) => {
    setTogglingFeaturedId(product.id);
    const nextFeatured = !(product.is_featured !== false);
    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: authHeader,
        body: JSON.stringify({
          id: product.id,
          is_featured: nextFeatured,
        }),
      });
      const data = await res.json();
      if (data.ok && data.product) {
        setProducts(prev => prev.map(p => (p.id === product.id ? data.product : p)));
      } else {
        alert(data.error || 'Failed to update landing page visibility');
      }
    } catch {
      alert('Network error updating landing page visibility');
    } finally {
      setTogglingFeaturedId(null);
    }
  };

  const handleClearAllProducts = async () => {
    if (
      !window.confirm(
        'সব ডামি/টেস্ট প্রোডাক্ট কি স্থায়ীভাবে মুছে ফেলতে চান? (Are you sure you want to delete ALL products from the database? This cannot be undone.)'
      )
    ) {
      return;
    }
    setClearingProducts(true);
    try {
      const res = await fetch('/api/products?all=true', {
        method: 'DELETE',
        headers: authHeader,
      });
      const data = await res.json();
      if (data.ok) {
        setProducts([]);
        setShowForm(false);
        setEditProduct(null);
      } else {
        alert(data.error || 'Failed to clear products');
      }
    } catch {
      alert('Network error clearing products');
    } finally {
      setClearingProducts(false);
    }
  };

  // ── Settings API ──
  const fetchSettings = useCallback(async () => {
    setSettingsLoading(true);
    setSettingsErr('');
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.ok && data.settings) {
        const next = {
          dhaka_delivery: Number(data.settings.dhaka_delivery ?? 80),
          outside_dhaka_delivery: Number(data.settings.outside_dhaka_delivery ?? 150),
          notice_text: '',
          notice_active: false,
        };
        setSettingsForm({
          dhaka_delivery: next.dhaka_delivery,
          outside_dhaka_delivery: next.outside_dhaka_delivery,
        });
        setStoreSettings(next);
      } else {
        setSettingsErr(data.error || 'Failed to load settings');
      }
    } catch {
      setSettingsErr('Network error loading settings');
    } finally {
      setSettingsLoading(false);
    }
  }, [setStoreSettings]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSettingsSaving(true);
    setSettingsMsg('');
    setSettingsErr('');
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: authHeader,
        body: JSON.stringify({
          dhaka_delivery: Number(settingsForm.dhaka_delivery || 0),
          outside_dhaka_delivery: Number(settingsForm.outside_dhaka_delivery || 0),
        }),
      });
      const data = await res.json();
      if (data.ok && data.settings) {
        const next = {
          dhaka_delivery: Number(data.settings.dhaka_delivery),
          outside_dhaka_delivery: Number(data.settings.outside_dhaka_delivery),
          notice_text: '',
          notice_active: false,
        };
        setSettingsForm({
          dhaka_delivery: next.dhaka_delivery,
          outside_dhaka_delivery: next.outside_dhaka_delivery,
        });
        setStoreSettings(next);
        setSettingsMsg('Delivery charges saved and published live.');
      } else {
        setSettingsErr(data.error || 'Failed to save settings');
      }
    } catch {
      setSettingsErr('Network error saving settings');
    } finally {
      setSettingsSaving(false);
    }
  };

  // ── Product-Wise Discount Offer Helpers ──
  const discountPreview = useMemo(() => {
    const selectedProduct = products.find(p => String(p.id) === String(discountProductId));
    if (!selectedProduct) return null;

    const regularPrice = Number(selectedProduct.price || 0);
    const val = Number(discountValue);
    const hasValue = discountValue !== '' && !Number.isNaN(val);

    if (!hasValue) {
      return { selectedProduct, regularPrice, offerPrice: null, savings: 0, valid: false, error: '' };
    }

    if (val <= 0) {
      return {
        selectedProduct,
        regularPrice,
        offerPrice: null,
        savings: 0,
        valid: false,
        error: 'Discount value must be greater than 0.',
      };
    }

    if (discountType === 'percent' && val >= 100) {
      return {
        selectedProduct,
        regularPrice,
        offerPrice: null,
        savings: 0,
        valid: false,
        error: 'Percentage discount must be less than 100%.',
      };
    }

    const offerPrice =
      discountType === 'fixed'
        ? Math.round(regularPrice - val)
        : Math.round(regularPrice * (1 - val / 100));
    const savings = regularPrice - offerPrice;

    if (offerPrice <= 0 || offerPrice >= regularPrice) {
      return {
        selectedProduct,
        regularPrice,
        offerPrice,
        savings,
        valid: false,
        error: 'Offer price must be greater than ৳0 and lower than the regular price.',
      };
    }

    return {
      selectedProduct,
      regularPrice,
      offerPrice,
      savings,
      valid: true,
      error: '',
    };
  }, [products, discountProductId, discountType, discountValue]);

  const activeDiscountProducts = useMemo(
    () =>
      products.filter(
        p =>
          p.discount_price !== null &&
          p.discount_price !== undefined &&
          Number(p.discount_price) > 0 &&
          Number(p.discount_price) < Number(p.price)
      ),
    [products]
  );

  const handleApplyDiscount = async (e) => {
    e.preventDefault();
    if (!discountPreview || !discountPreview.valid) return;

    setDiscountSaving(true);
    setDiscountMsg('');
    setDiscountErr('');
    try {
      const target = discountPreview.selectedProduct;
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: authHeader,
        body: JSON.stringify({
          id: target.id,
          discount_price: discountPreview.offerPrice,
        }),
      });
      const data = await res.json();
      if (!data.ok || !data.product) {
        throw new Error(data.error || 'Failed to apply discount offer');
      }
      setProducts(prev => prev.map(p => (p.id === target.id ? data.product : p)));
      setDiscountMsg(
        `Offer applied to "${target.title_en}": ৳${discountPreview.offerPrice.toLocaleString('en-IN')} (Save ৳${discountPreview.savings.toLocaleString('en-IN')}).`
      );
      setDiscountProductId('');
      setDiscountValue('');
      fetchProducts();
    } catch (err) {
      setDiscountErr(err.message || 'Network error applying discount');
    } finally {
      setDiscountSaving(false);
    }
  };

  const handleRemoveDiscount = async (product) => {
    setDiscountRemovingId(product.id);
    setDiscountMsg('');
    setDiscountErr('');
    try {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: authHeader,
        body: JSON.stringify({
          id: product.id,
          discount_price: null,
        }),
      });
      const data = await res.json();
      if (!data.ok || !data.product) {
        throw new Error(data.error || 'Failed to remove discount');
      }
      setProducts(prev => prev.map(p => (p.id === product.id ? data.product : p)));
      setDiscountMsg(`Removed discount offer from "${product.title_en}".`);
      fetchProducts();
    } catch (err) {
      setDiscountErr(err.message || 'Network error removing discount');
    } finally {
      setDiscountRemovingId(null);
    }
  };

  // ── Orders API ──
  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersErr('');
    try {
      const res = await fetch('/api/orders', { headers: authHeader });
      const data = await res.json();
      if (data.ok) setOrders(data.orders);
      else setOrdersErr(data.error || 'Failed to load orders');
    } catch {
      setOrdersErr('Network error loading orders');
    } finally {
      setOrdersLoading(false);
    }
  }, [token]);

  // Load orders on mount so KPI summary cards are always populated
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // ── Reviews API ──
  const fetchReviews = useCallback(async () => {
    setReviewsLoading(true);
    setReviewsErr('');
    try {
      const res = await fetch('/api/reviews?admin=true', { headers: authHeader });
      const data = await res.json();
      if (data.ok && Array.isArray(data.reviews)) {
        setReviews(data.reviews);
      } else {
        setReviewsErr(data.error || 'Failed to load reviews');
      }
    } catch {
      setReviewsErr('Network error loading reviews');
    } finally {
      setReviewsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleToggleReviewFlag = async (review, field) => {
    setReviewActionId(review.id);
    try {
      const res = await fetch('/api/reviews', {
        method: 'PUT',
        headers: authHeader,
        body: JSON.stringify({
          id: review.id,
          [field]: !review[field],
        }),
      });
      const data = await res.json();
      if (data.ok && data.review) {
        setReviews(prev =>
          prev.map(r => (r.id === review.id ? data.review : r))
        );
      } else {
        alert(data.error || 'Failed to update review');
      }
    } catch {
      alert('Network error updating review');
    } finally {
      setReviewActionId(null);
    }
  };

  const handleDeleteReview = async (review) => {
    if (!window.confirm(`Delete review by "${review.customer_name}"? This cannot be undone.`)) return;
    setReviewActionId(review.id);
    try {
      const res = await fetch(`/api/reviews?id=${review.id}`, {
        method: 'DELETE',
        headers: authHeader,
      });
      const data = await res.json();
      if (data.ok) {
        setReviews(prev => prev.filter(r => r.id !== review.id));
      } else {
        alert(data.error || 'Failed to delete review');
      }
    } catch {
      alert('Network error deleting review');
    } finally {
      setReviewActionId(null);
    }
  };

  const handleSocialScreenshotUpload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setSocialErr('Please select an image screenshot file.');
      return;
    }
    setSocialErr('');
    setSocialMsg('');
    setSocialUploading(true);
    setSocialUploadProgress(0);
    try {
      const { secure_url } = await uploadToCloudinary(file, setSocialUploadProgress);
      setSocialScreenshotUrl(secure_url);
    } catch (err) {
      setSocialErr(err.message || 'Screenshot upload failed');
    } finally {
      setSocialUploading(false);
    }
  };

  const handlePostSocialReview = async (e) => {
    e.preventDefault();
    const cleanName = socialCustomerName.trim();
    if (!cleanName || !socialScreenshotUrl) {
      setSocialErr('Customer name and uploaded screenshot are required.');
      return;
    }
    setSocialPosting(true);
    setSocialErr('');
    setSocialMsg('');
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: authHeader,
        body: JSON.stringify({
          review_type: 'social',
          customer_name: cleanName,
          platform: socialPlatform,
          screenshot_url: socialScreenshotUrl,
        }),
      });
      const data = await res.json();
      if (!data.ok || !data.review) {
        throw new Error(data.error || 'Failed to post social review');
      }
      setReviews(prev => [data.review, ...prev]);
      setSocialCustomerName('');
      setSocialPlatform('WhatsApp');
      setSocialScreenshotUrl('');
      setSocialMsg(`Published ${data.review.platform} review for "${data.review.customer_name}".`);
    } catch (err) {
      setSocialErr(err.message || 'Network error posting review');
    } finally {
      setSocialPosting(false);
    }
  };

  const websiteReviewsList = useMemo(
    () =>
      reviews
        .filter(r => r.review_type === 'website')
        .sort((a, b) => {
          if (Boolean(a.is_highlighted) !== Boolean(b.is_highlighted)) {
            return a.is_highlighted ? -1 : 1;
          }
          return new Date(b.created_at) - new Date(a.created_at);
        }),
    [reviews]
  );

  const socialReviewsList = useMemo(
    () =>
      reviews
        .filter(r => r.review_type === 'social')
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    [reviews]
  );

  // Trigger window.print() after PrintOrderMemo mounts in the DOM
  useEffect(() => {
    if (!printOrder) return;
    const handleAfterPrint = () => setPrintOrder(null);
    window.addEventListener('afterprint', handleAfterPrint);
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
      });
    });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [printOrder]);

  const handleOrderStatus = async (id, status) => {
    setUpdatingOrderId(id);
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: authHeader,
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (data.ok) {
        setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
      } else {
        alert(data.error || 'Status update failed');
      }
    } catch {
      alert('Network error updating order status');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const getLocalizedCat = useCallback(
    (catName) => {
      if (!catName) return '';
      const found = categoryTree.find(
        (c) => c.name_en.toLowerCase() === String(catName).trim().toLowerCase()
      );
      if (!found) return catName;
      return language === 'bn' ? found.name_bn || found.name_en : found.name_en;
    },
    [categoryTree, language]
  );

  const getLocalizedSub = useCallback(
    (catName, subName) => {
      if (!subName) return '';
      const parent = categoryTree.find(
        (c) => c.name_en.toLowerCase() === String(catName || '').trim().toLowerCase()
      );
      const sub = parent?.subcategories?.find(
        (s) => s.name_en.toLowerCase() === String(subName).trim().toLowerCase()
      );
      if (!sub) return subName;
      return language === 'bn' ? sub.name_bn || sub.name_en : sub.name_en;
    },
    [categoryTree, language]
  );

  // ── Overview KPI Calculations ──
  const kpis = useMemo(() => {
    const todayKey = new Date().toDateString();
    let todaysOrders = 0;
    let pendingOrders = 0;
    let totalRevenue = 0;

    for (const order of orders) {
      if (order.created_at && new Date(order.created_at).toDateString() === todayKey) {
        todaysOrders += 1;
      }
      if (order.status === 'Pending') {
        pendingOrders += 1;
      }
      if (REVENUE_STATUSES.has(order.status)) {
        totalRevenue += Number(order.total) || 0;
      }
    }

    const outOfStockProducts = products.filter(p => p.in_stock === false).length;

    return [
      {
        label: at('kpi_today_label'),
        value: todaysOrders.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-IN'),
        sub: at('kpi_today_sub'),
        accent: 'border-t-brand-black',
      },
      {
        label: at('kpi_pending_label'),
        value: pendingOrders.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-IN'),
        sub: at('kpi_pending_sub'),
        accent: 'border-t-amber-500',
        valueClass: pendingOrders > 0 ? 'text-amber-700' : 'text-brand-black',
      },
      {
        label: at('kpi_revenue_label'),
        value: formatPrice(totalRevenue),
        sub: at('kpi_revenue_sub'),
        accent: 'border-t-brand-crimson',
        valueClass: 'text-brand-crimson',
      },
      {
        label: at('kpi_oos_label'),
        value: outOfStockProducts.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-IN'),
        sub: at('kpi_oos_sub'),
        accent: 'border-t-[#C5A059]',
        valueClass: outOfStockProducts > 0 ? 'text-brand-crimson' : 'text-brand-black',
      },
    ];
  }, [orders, products, at, language, formatPrice]);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      <div className="min-h-screen bg-[#FAF8F5] print:hidden">
        {/* Top Bar */}
        <header className="bg-[#1A1A1A] text-white border-b border-[#C5A059]/30 sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-2.5 font-serif text-lg tracking-widest uppercase text-[#FAF8F5] hover:text-[#C5A059] transition-colors">
                <img
                  src="/Tero-Parbaan_logo.png"
                  alt="Tero Parbaan"
                  className="h-8 w-8 rounded-full object-cover shrink-0 border border-[#C5A059]/40"
                />
                <span>{at('brand_name')}</span>
              </Link>
              <span className="hidden sm:inline-block text-[9px] uppercase tracking-widest text-[#C5A059]/80 bg-white/5 border border-[#C5A059]/20 px-2 py-0.5 font-sans">
                {at('operations_desk')}
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-4 text-xs font-sans">
              <AdminLanguageToggle />
              <div className="hidden md:flex items-center gap-2 text-stone-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{at('live_session')}</span>
              </div>
              <Link to="/" className="text-stone-300 hover:text-white border border-stone-600 hover:border-stone-400 px-2.5 py-1 transition-colors whitespace-nowrap">
                &larr; <span className="hidden sm:inline">{at('view_storefront')}</span>
              </Link>
              <button onClick={handleLogout}
                className="text-stone-300 hover:text-white border border-stone-600 hover:border-brand-red hover:bg-brand-red/20 px-2.5 py-1 transition-colors whitespace-nowrap">
                {at('logout')}
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {/* Page Title */}
          <div className="mb-6">
            <h1 className="font-serif text-2xl sm:text-3xl text-brand-black font-medium">{at('dashboard_title')}</h1>
            <p className="text-xs text-brand-stone font-sans mt-1">{at('dashboard_subtitle')}</p>
          </div>

          {/* Overview KPI Cards */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-7">
            {kpis.map((kpi) => (
              <div
                key={kpi.label}
                className={`bg-white border border-brand-border border-t-2 ${kpi.accent} p-4 shadow-sm`}
              >
                <p className="text-[10px] uppercase tracking-widest text-brand-stone font-sans font-semibold">
                  {kpi.label}
                </p>
                <p className={`font-serif text-2xl sm:text-3xl font-semibold mt-1.5 ${kpi.valueClass || 'text-brand-black'}`}>
                  {kpi.value}
                </p>
                <p className="text-[11px] text-brand-stone font-sans mt-1">
                  {kpi.sub}
                </p>
              </div>
            ))}
          </section>

          {/* Tab Switcher */}
          <div className="flex border-b border-brand-border mb-6 gap-1 overflow-x-auto no-scrollbar">
            {[
              { id: 'products', label: at('tab_products') },
              { id: 'categories', label: `${at('tab_categories')} (${categoryTree.length})` },
              { id: 'orders', label: `${at('tab_orders')} (${orders.length})` },
              { id: 'reviews', label: `${at('tab_reviews')} (${reviews.length})` },
              { id: 'settings', label: at('tab_settings') },
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-2.5 text-xs uppercase tracking-wider font-sans border-b-2 whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'border-brand-crimson text-brand-crimson font-semibold'
                    : 'border-transparent text-brand-stone hover:text-brand-black'
                }`}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* ─── CATEGORIES & SUBCATEGORIES TAB ─── */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-xl text-brand-black">{at('cat_mgr_title')}</h2>
                <p className="text-xs text-brand-stone font-sans mt-0.5">
                  {at('cat_mgr_subtitle')}
                </p>
              </div>

              {catManagerErr && (
                <div className="p-3 bg-brand-red-light border border-brand-red/25 text-brand-red-hover text-xs font-sans">
                  {catManagerErr}
                </div>
              )}
              {catManagerMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-sans">
                  {catManagerMsg}
                </div>
              )}

              {/* Top Card: Add New Category */}
              <form onSubmit={handleCreateCategory} className="bg-white border border-brand-border p-5 sm:p-6 shadow-sm space-y-4">
                <h3 className="font-serif text-lg text-brand-black">{at('cat_add_heading')}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-brand-black font-semibold mb-1">
                      {at('cat_en_label')}
                    </label>
                    <input
                      type="text"
                      required
                      value={newCatEn}
                      onChange={(e) => setNewCatEn(e.target.value)}
                      placeholder={at('cat_en_ph')}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black focus:border-brand-crimson focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-brand-black font-semibold mb-1">
                      {at('cat_bn_label')}
                    </label>
                    <input
                      type="text"
                      value={newCatBn}
                      onChange={(e) => setNewCatBn(e.target.value)}
                      placeholder={at('cat_bn_ph')}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black font-bengali focus:border-brand-crimson focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-brand-black font-semibold mb-1">
                      {at('cat_sort_label')}
                    </label>
                    <input
                      type="number"
                      value={newCatOrder}
                      onChange={(e) => setNewCatOrder(e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black focus:border-brand-crimson focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={addingCatSubmitting || !newCatEn.trim()}
                    className="px-4 py-2 bg-brand-crimson hover:bg-brand-crimson-hover disabled:opacity-60 text-white text-xs uppercase tracking-wider font-sans font-medium transition-colors"
                  >
                    {addingCatSubmitting ? at('adding') : at('cat_add_submit')}
                  </button>
                </div>
              </form>

              {/* All Categories & Subcategories List */}
              {categoryTree.length === 0 ? (
                <div className="bg-white border border-brand-border p-8 text-center text-xs text-brand-stone">
                  {at('cat_empty')}
                </div>
              ) : (
                <div className="space-y-4">
                  {categoryTree.map((cat) => {
                    const isEditingThisCat = editingCatId === cat.id;
                    const draft = subDrafts[cat.id] || { en: '', bn: '' };
                    const catBusy = savingCatId === cat.id;

                    return (
                      <div key={cat.id} className="bg-white border border-brand-border p-5 shadow-sm space-y-4">
                        {/* Category Header / Inline Edit */}
                        {isEditingThisCat ? (
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end pb-3 border-b border-brand-border">
                            <div>
                              <label className="block text-[10px] uppercase tracking-wider text-brand-stone font-semibold mb-1">{at('cat_en_label')}</label>
                              <input
                                type="text"
                                value={editCatEn}
                                onChange={(e) => setEditCatEn(e.target.value)}
                                className="w-full px-3 py-1.5 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black focus:border-brand-crimson focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] uppercase tracking-wider text-brand-stone font-semibold mb-1">{at('cat_bn_label')}</label>
                              <input
                                type="text"
                                value={editCatBn}
                                onChange={(e) => setEditCatBn(e.target.value)}
                                className="w-full px-3 py-1.5 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black font-bengali focus:border-brand-crimson focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] uppercase tracking-wider text-brand-stone font-semibold mb-1">{at('cat_sort_label')}</label>
                              <input
                                type="number"
                                value={editCatOrder}
                                onChange={(e) => setEditCatOrder(e.target.value)}
                                className="w-full px-3 py-1.5 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black focus:border-brand-crimson focus:outline-none"
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={catBusy}
                                onClick={() => handleUpdateCategory(cat.id)}
                                className="px-3.5 py-1.5 bg-brand-crimson hover:bg-brand-crimson-hover text-white text-xs font-medium disabled:opacity-60"
                              >
                                {catBusy ? at('saving') : at('save')}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingCatId(null)}
                                className="px-3 py-1.5 border border-brand-border text-xs text-brand-stone hover:text-brand-black"
                              >
                                {at('cancel')}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-brand-border">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-serif text-lg text-brand-black font-medium">{cat.name_en}</h4>
                                <span className="text-brand-stone">&bull;</span>
                                <span className="font-bengali text-base text-brand-crimson font-medium">{cat.name_bn}</span>
                                <span className="text-[10px] px-2 py-0.5 bg-[#FAF8F5] border border-brand-border text-brand-stone">
                                  {at('cat_order_badge')} {cat.sort_order}
                                </span>
                              </div>
                              <p className="text-[11px] text-brand-stone font-sans mt-0.5">
                                {cat.subcategories?.length || 0} {at('cat_sub_count')} &bull; {cat.product_count || 0} {at('cat_prod_count')}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCatId(cat.id);
                                  setEditCatEn(cat.name_en);
                                  setEditCatBn(cat.name_bn);
                                  setEditCatOrder(String(cat.sort_order ?? 0));
                                }}
                                className="px-3 py-1.5 border border-brand-border text-brand-black hover:border-brand-crimson hover:text-brand-crimson text-xs transition-colors"
                              >
                                {at('edit')}
                              </button>
                              <button
                                type="button"
                                disabled={catBusy}
                                onClick={() => handleDeleteCategory(cat)}
                                className="px-3 py-1.5 border border-brand-red/30 text-brand-red-hover hover:bg-brand-red-light text-xs transition-colors disabled:opacity-60"
                              >
                                {at('delete')}
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Subcategories Panel Inside Category Card */}
                        <div className="space-y-3">
                          <p className="text-[10px] uppercase tracking-wider text-brand-stone font-semibold">
                            {at('cat_sub_heading')} ({cat.subcategories?.length || 0})
                          </p>

                          {/* Existing Subcategories List */}
                          {cat.subcategories && cat.subcategories.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {cat.subcategories.map((sub) => {
                                const isEditingSub = editingSubId === sub.id;
                                const subBusy = savingSubId === sub.id;

                                if (isEditingSub) {
                                  return (
                                    <div key={sub.id} className="flex flex-wrap items-center gap-1.5 p-2 bg-[#FAF8F5] border border-brand-crimson/50 rounded-sm">
                                      <input
                                        type="text"
                                        value={editSubEn}
                                        onChange={(e) => setEditSubEn(e.target.value)}
                                        placeholder="English"
                                        className="w-28 px-2 py-1 bg-white border border-brand-border text-xs"
                                      />
                                      <input
                                        type="text"
                                        value={editSubBn}
                                        onChange={(e) => setEditSubBn(e.target.value)}
                                        placeholder="বাংলা"
                                        className="w-28 px-2 py-1 bg-white border border-brand-border text-xs font-bengali"
                                      />
                                      <button
                                        type="button"
                                        disabled={subBusy}
                                        onClick={() => handleUpdateSubcategory(sub.id)}
                                        className="px-2.5 py-1 bg-brand-crimson text-white text-[11px] font-medium"
                                      >
                                        {subBusy ? '...' : at('save')}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingSubId(null)}
                                        className="px-2 py-1 border border-brand-border text-[11px] text-brand-stone"
                                      >
                                        {at('cancel')}
                                      </button>
                                    </div>
                                  );
                                }

                                return (
                                  <div
                                    key={sub.id}
                                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FAF8F5] border border-brand-border rounded-full text-xs"
                                  >
                                    <span className="font-medium text-brand-black">{sub.name_en}</span>
                                    <span className="text-brand-stone">&bull;</span>
                                    <span className="font-bengali text-brand-crimson">{sub.name_bn}</span>
                                    <button
                                      type="button"
                                      title={at('edit')}
                                      onClick={() => {
                                        setEditingSubId(sub.id);
                                        setEditSubEn(sub.name_en);
                                        setEditSubBn(sub.name_bn);
                                      }}
                                      className="text-brand-stone hover:text-brand-black ml-1"
                                    >
                                      ✏️
                                    </button>
                                    <button
                                      type="button"
                                      disabled={subBusy}
                                      title={at('delete')}
                                      onClick={() => handleDeleteSubcategory(sub)}
                                      className="text-brand-stone hover:text-brand-crimson disabled:opacity-50"
                                    >
                                      🗑️
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="text-xs text-brand-stone italic">{at('cat_sub_empty')}</p>
                          )}

                          {/* Inline Add Subcategory Bar */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={draft.en}
                              onChange={(e) =>
                                setSubDrafts((prev) => ({
                                  ...prev,
                                  [cat.id]: { ...draft, en: e.target.value },
                                }))
                              }
                              placeholder={at('cat_sub_en_ph')}
                              className="w-48 px-2.5 py-1.5 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black focus:border-brand-crimson focus:outline-none"
                            />
                            <input
                              type="text"
                              value={draft.bn}
                              onChange={(e) =>
                                setSubDrafts((prev) => ({
                                  ...prev,
                                  [cat.id]: { ...draft, bn: e.target.value },
                                }))
                              }
                              placeholder={at('cat_sub_bn_ph')}
                              className="w-44 px-2.5 py-1.5 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black font-bengali focus:border-brand-crimson focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={addingSubForCatId === cat.id || !draft.en?.trim()}
                              onClick={() => handleCreateSubcategory(cat.id)}
                              className="px-3.5 py-1.5 bg-brand-black hover:bg-brand-crimson disabled:opacity-50 text-white text-xs font-medium transition-colors"
                            >
                              {addingSubForCatId === cat.id ? at('adding') : at('cat_sub_add_btn')}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ─── PRODUCTS TAB ─── */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-xl text-brand-black">{at('products_heading')}</h2>
                <div className="flex flex-wrap items-center gap-2.5">
                  {products.length > 0 && (
                    <button
                      type="button"
                      disabled={clearingProducts}
                      onClick={handleClearAllProducts}
                      className="px-3.5 py-2 border border-brand-crimson text-brand-crimson hover:bg-brand-crimson hover:text-white disabled:opacity-50 text-xs font-sans font-medium transition-colors rounded-sm"
                    >
                      {clearingProducts
                        ? at('products_clearing')
                        : at('products_clear_all')}
                    </button>
                  )}
                  {!showForm && (
                    <button onClick={() => { setShowForm(true); setEditProduct(null); }}
                      className="px-4 py-2 bg-brand-crimson hover:bg-brand-crimson-hover text-white text-xs uppercase tracking-wider font-sans transition-colors">
                      {at('products_add_btn')}
                    </button>
                  )}
                </div>
              </div>

              {/* Add / Edit Form */}
              {showForm && (
                <div className="bg-white border border-brand-border p-5 sm:p-6 shadow-sm">
                  <h3 className="font-serif text-lg text-brand-black mb-4">
                    {editProduct
                      ? `${at('products_edit_title')}: ${language === 'bn' ? (editProduct.title_bn || editProduct.title_en) : editProduct.title_en}`
                      : at('products_new_title')}
                  </h3>
                  <style>{`.inp { width:100%; padding:0.5rem 0.75rem; background:#FAF8F5; border:1px solid #E5E0D8; font-size:0.75rem; color:#1A1A1A; outline:none; }
                    .inp:focus { border-color: var(--brand-red); }
                    .label { display:block; font-size:0.65rem; text-transform:uppercase; letter-spacing:0.1em; color:#1A1A1A; font-weight:600; margin-bottom:0.375rem; }`}
                  </style>
                  <ProductForm
                    key={editProduct?.id || 'new'}
                    initial={editProduct}
                    categories={categoryOptions}
                    subcategoriesByParent={subcategoriesByParent}
                    categoryTree={categoryTree}
                    onAddCategory={handleAddCategory}
                    onSave={handleSaveProduct}
                    onCancel={() => { setShowForm(false); setEditProduct(null); }}
                  />
                </div>
              )}

              {/* Error */}
              {productsErr && (
                <div className="p-3 bg-brand-red-light border border-brand-red/25 text-brand-red-hover text-xs font-sans">{productsErr}</div>
              )}

              {/* Loading */}
              {productsLoading && (
                <div className="text-center py-16 text-brand-stone font-sans text-sm">{at('products_loading')}</div>
              )}

              {/* Products Table */}
              {!productsLoading && products.length === 0 && (
                <div className="text-center py-16 text-brand-stone font-sans text-sm">
                  {at('products_empty')}
                </div>
              )}

              {!productsLoading && products.length > 0 && (
                <div className="bg-white border border-brand-border overflow-x-auto shadow-sm">
                  <table className="w-full text-xs font-sans">
                    <thead>
                      <tr className="bg-[#FAF8F5] border-b border-brand-border">
                        {[
                          at('pt_col_media'),
                          at('pt_col_title'),
                          at('pt_col_category'),
                          at('pt_col_price'),
                          at('pt_col_stock'),
                          at('pt_col_landing'),
                          at('pt_col_actions'),
                        ].map(h => (
                          <th key={h} className="px-4 py-3 text-left text-[10px] uppercase tracking-wider text-brand-stone font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border">
                      {products.map(p => (
                        <tr key={p.id} className="hover:bg-[#FAF8F5]/60 transition-colors">
                          <td className="px-4 py-3">
                            {p.image_url ? (
                              <div className="relative inline-block">
                                <ProductMedia item={p} alt={p.title_en} className="w-10 h-12 object-cover border border-brand-border" />
                                {Array.isArray(p.media_urls) && p.media_urls.length > 1 && (
                                  <span className="absolute -bottom-1 -right-1 bg-brand-black text-white text-[9px] px-1 rounded-sm">
                                    +{p.media_urls.length - 1}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <div className="w-10 h-12 bg-brand-canvas border border-brand-border flex items-center justify-center text-[10px] text-brand-stone">{at('no_media')}</div>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-brand-black">
                              {language === 'bn' ? (p.title_bn || p.title_en) : p.title_en}
                            </div>
                            {language === 'bn' && p.title_en && p.title_bn && (
                              <div className="text-brand-stone text-[11px]">{p.title_en}</div>
                            )}
                            {language === 'en' && p.title_bn && (
                              <div className="text-brand-stone font-bengali text-[11px]">{p.title_bn}</div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-brand-stone">
                            {getLocalizedCat(p.category)}
                            {p.subcategory ? ` › ${getLocalizedSub(p.category, p.subcategory)}` : ''}
                          </td>
                          <td className="px-4 py-3 font-semibold text-brand-black">
                            {p.discount_price && Number(p.discount_price) > 0 && Number(p.discount_price) < Number(p.price) ? (
                              <div className="flex items-center gap-1.5">
                                <span className="text-brand-crimson">{formatPrice(Number(p.discount_price))}</span>
                                <span className="text-[11px] text-brand-stone line-through font-normal">
                                  {formatPrice(Number(p.price))}
                                </span>
                              </div>
                            ) : (
                              <span>{formatPrice(p.price)}</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={Boolean(p.in_stock)}
                              disabled={togglingStockId === p.id}
                              onClick={() => handleToggleStock(p)}
                              title={at('pt_col_stock')}
                              className="inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer group"
                            >
                              <span
                                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                                  p.in_stock ? 'bg-emerald-600' : 'bg-stone-300'
                                }`}
                              >
                                <span
                                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                    p.in_stock ? 'translate-x-4' : 'translate-x-1'
                                  }`}
                                />
                              </span>
                              <span className={`text-[10px] uppercase tracking-wider font-medium ${
                                p.in_stock ? 'text-emerald-700' : 'text-brand-red'
                              }`}>
                                {togglingStockId === p.id ? at('saving') : p.in_stock ? at('pt_in_stock') : at('pt_out_of_stock')}
                              </span>
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              disabled={togglingFeaturedId === p.id}
                              onClick={() => handleToggleFeatured(p)}
                              title={p.is_featured !== false ? at('pt_hide_landing_action') : at('pt_show_landing_action')}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium border transition-colors disabled:opacity-60 ${
                                p.is_featured !== false
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200'
                              }`}
                            >
                              <span>
                                {togglingFeaturedId === p.id
                                  ? at('saving')
                                  : p.is_featured !== false
                                    ? `🏠 ${at('pt_on_landing')}`
                                    : at('pt_hidden_landing')}
                              </span>
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button onClick={() => { setEditProduct(p); setShowForm(true); }}
                                className="px-2.5 py-1 border border-brand-border text-brand-stone hover:text-brand-black hover:border-brand-black transition-colors text-[10px] uppercase tracking-wider">
                                {at('edit')}
                              </button>
                              <button onClick={() => handleDeleteProduct(p.id, p.title_en)}
                                className="px-2.5 py-1 border border-brand-red/30 text-brand-red-hover hover:bg-brand-red-light hover:border-brand-red transition-colors text-[10px] uppercase tracking-wider">
                                {at('delete')}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="px-4 py-2.5 border-t border-brand-border text-[11px] text-brand-stone font-sans">
                    {products.length} {products.length === 1 ? at('products_count_single') : at('products_count_plural')}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ─── ORDERS TAB ─── */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl text-brand-black">{at('orders_heading')}</h2>
                <button onClick={fetchOrders}
                  className="px-4 py-2 border border-brand-border text-brand-stone hover:text-brand-black hover:border-brand-black text-xs uppercase tracking-wider font-sans transition-colors">
                  {at('refresh')}
                </button>
              </div>

              {ordersErr && (
                <div className="p-3 bg-brand-red-light border border-brand-red/25 text-brand-red-hover text-xs font-sans">{ordersErr}</div>
              )}

              {ordersLoading && (
                <div className="text-center py-16 text-brand-stone font-sans text-sm">{at('orders_loading')}</div>
              )}

              {!ordersLoading && orders.length === 0 && (
                <div className="text-center py-16 text-brand-stone font-sans text-sm">{at('orders_empty')}</div>
              )}

              {!ordersLoading && orders.length > 0 && (
                <div className="space-y-4">
                  {orders.map(order => {
                    const { tel } = normalizeBdPhone(order.phone);
                    const waUrl = buildWhatsAppUrl(order);
                    const isUpdating = updatingOrderId === order.id;

                    const nextStageMap = {
                      Pending: { status: 'Confirmed', label: at('order_confirm_btn'), cls: 'bg-blue-600 hover:bg-blue-700 text-white' },
                      Confirmed: { status: 'Shipped', label: at('order_ship_btn'), cls: 'bg-violet-600 hover:bg-violet-700 text-white' },
                      Shipped: { status: 'Delivered', label: at('order_deliver_btn'), cls: 'bg-emerald-600 hover:bg-emerald-700 text-white' },
                    };
                    const nextAction = nextStageMap[order.status];

                    return (
                      <div key={order.id} className="bg-white border border-brand-border p-5 shadow-sm">
                        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className="font-serif text-base text-brand-black font-medium">#{order.id} — {order.customer_name}</span>
                              <StatusBadge status={order.status} />
                            </div>
                            <div className="text-xs text-brand-stone font-sans space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span>📞 {order.phone}</span>
                                {tel && (
                                  <a
                                    href={`tel:${tel}`}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] uppercase tracking-wider font-medium bg-[#FAF8F5] border border-brand-border text-brand-black hover:border-brand-crimson hover:text-brand-crimson transition-colors"
                                  >
                                    {at('order_call')}
                                  </a>
                                )}
                                {waUrl !== '#' && (
                                  <a
                                    href={waUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] uppercase tracking-wider font-medium bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 transition-colors"
                                  >
                                    {at('order_whatsapp')}
                                  </a>
                                )}
                              </div>
                              <div>📍 {order.address}</div>
                              <div>🕐 {new Date(order.created_at).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-serif text-xl text-brand-crimson font-bold">{formatPrice(Number(order.total || 0))}</div>
                            <div className="text-[10px] text-brand-stone font-sans">{at('order_total_cod')}</div>
                          </div>
                        </div>

                        {/* 4-Stage Progress Bar */}
                        <OrderProgressBar status={order.status} />

                        {/* Items */}
                        <div className="border-t border-brand-border pt-3 mb-4">
                          <p className="text-[10px] uppercase tracking-wider text-brand-stone font-sans mb-2">{at('order_items_label')}</p>
                          <div className="space-y-1.5">
                            {(Array.isArray(order.items) ? order.items : []).map((item, idx) => (
                              <div key={idx} className="flex justify-between items-center text-xs font-sans">
                                <span className="text-brand-black">
                                  {(language === 'bn' ? (item.title_bn || item.title?.bn) : null) || item.title_en || item.title?.en || item.title || 'Item'}
                                  {item.size ? ` (${item.size})` : ''}
                                  {' '}&times; {item.quantity || 1}
                                </span>
                                <span className="font-semibold text-brand-black">{formatPrice((item.price || 0) * (item.quantity || 1))}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Order Controls: Status Dropdown, Quick Next Action, Print Memo */}
                        <div className="border-t border-brand-border pt-3 flex flex-wrap items-center justify-between gap-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="text-[10px] uppercase tracking-wider text-brand-stone font-sans font-semibold">
                              {at('order_status_label')}
                            </label>
                            <select
                              value={order.status}
                              disabled={isUpdating}
                              onChange={(e) => handleOrderStatus(order.id, e.target.value)}
                              className="px-2.5 py-1.5 bg-[#FAF8F5] border border-brand-border text-xs font-sans text-brand-black focus:outline-none focus:border-brand-crimson disabled:opacity-60"
                            >
                              {ALL_ORDER_STATUSES.map(st => (
                                <option key={st} value={st}>
                                  {at(`status_${st}`) !== `status_${st}` ? at(`status_${st}`) : st}
                                </option>
                              ))}
                            </select>

                            {nextAction && (
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleOrderStatus(order.id, nextAction.status)}
                                className={`px-3 py-1.5 text-[11px] uppercase tracking-wider font-sans font-medium transition-colors disabled:opacity-60 ${nextAction.cls}`}
                              >
                                {nextAction.label}
                              </button>
                            )}

                            {order.status === 'Pending' && (
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleOrderStatus(order.id, 'Rejected')}
                                className="px-3 py-1.5 bg-brand-red-light hover:bg-brand-red hover:text-white border border-brand-red/30 text-brand-red-hover text-[11px] uppercase tracking-wider font-sans font-medium transition-colors disabled:opacity-60"
                              >
                                {at('order_reject_btn')}
                              </button>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => setPrintOrder(order)}
                            className="px-3.5 py-1.5 border border-brand-border bg-[#FAF8F5] hover:border-brand-black text-brand-black text-[11px] uppercase tracking-wider font-sans font-medium transition-colors"
                          >
                            {at('order_print_memo')}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ─── SETTINGS TAB ─── */}
          {activeTab === 'settings' && (
            <div className="max-w-3xl space-y-6">
              <div>
                <h2 className="font-serif text-xl text-brand-black">{at('set_title')}</h2>
                <p className="text-xs text-brand-stone font-sans mt-0.5">
                  {at('set_subtitle')}
                </p>
              </div>

              {/* Card 1: Delivery Charges */}
              <div className="bg-white border border-brand-border p-5 sm:p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="font-serif text-lg text-brand-black">{at('set_delivery_title')}</h3>
                  <p className="text-[11px] text-brand-stone font-sans mt-0.5">
                    {at('set_delivery_sub')}
                  </p>
                </div>

                {settingsErr && (
                  <div className="p-3 bg-brand-red-light border border-brand-red/25 text-brand-red-hover text-xs font-sans">{settingsErr}</div>
                )}
                {settingsMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-sans">{settingsMsg}</div>
                )}

                {settingsLoading ? (
                  <div className="text-center py-8 text-brand-stone font-sans text-sm">{at('loading')}</div>
                ) : (
                  <form onSubmit={handleSaveSettings} className="space-y-4 text-sm font-sans">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-brand-black font-semibold mb-1.5">
                          {at('set_dhaka_charge')}
                        </label>
                        <input
                          type="number"
                          min="0"
                          required
                          value={settingsForm.dhaka_delivery}
                          onChange={(e) => setSettingsForm(s => ({ ...s, dhaka_delivery: e.target.value }))}
                          className="w-full px-3 py-2 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black focus:outline-none focus:border-brand-crimson"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-brand-black font-semibold mb-1.5">
                          {at('set_outside_charge')}
                        </label>
                        <input
                          type="number"
                          min="0"
                          required
                          value={settingsForm.outside_dhaka_delivery}
                          onChange={(e) => setSettingsForm(s => ({ ...s, outside_dhaka_delivery: e.target.value }))}
                          className="w-full px-3 py-2 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black focus:outline-none focus:border-brand-crimson"
                        />
                      </div>
                    </div>

                    <div>
                      <button
                        type="submit"
                        disabled={settingsSaving}
                        className="px-6 py-2.5 bg-brand-crimson hover:bg-brand-crimson-hover disabled:opacity-60 text-white text-xs uppercase tracking-wider font-medium transition-colors"
                      >
                        {settingsSaving ? at('saving') : at('set_delivery_save')}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Card 2: Product-Wise Discount Offer */}
              <div className="bg-white border border-brand-border p-5 sm:p-6 shadow-sm space-y-5 text-sm font-sans">
                <div>
                  <h3 className="font-serif text-lg text-brand-black">{at('set_discount_title')}</h3>
                  <p className="text-[11px] text-brand-stone mt-0.5">
                    {at('set_discount_sub')}
                  </p>
                </div>

                {discountErr && (
                  <div className="p-3 bg-brand-red-light border border-brand-red/25 text-brand-red-hover text-xs">{discountErr}</div>
                )}
                {discountMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">{discountMsg}</div>
                )}

                <form onSubmit={handleApplyDiscount} className="space-y-4">
                  {/* 1. Select Product */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-brand-black font-semibold mb-1.5">
                      {at('set_select_prod')}
                    </label>
                    <select
                      required
                      value={discountProductId}
                      onChange={(e) => {
                        setDiscountProductId(e.target.value);
                        setDiscountErr('');
                        setDiscountMsg('');
                      }}
                      className="w-full px-3 py-2 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black focus:outline-none focus:border-brand-crimson"
                    >
                      <option value="">{at('set_choose_prod')}</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {language === 'bn' ? (p.title_bn || p.title_en) : p.title_en} ({getLocalizedCat(p.category)}) — {formatPrice(Number(p.price || 0))}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 2. Discount Type & Value */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-brand-black font-semibold mb-1.5">
                        {at('set_disc_type')}
                      </label>
                      <div className="grid grid-cols-2 border border-brand-border bg-[#FAF8F5] p-0.5">
                        <button
                          type="button"
                          onClick={() => setDiscountType('fixed')}
                          className={`py-1.5 text-xs font-medium transition-colors ${
                            discountType === 'fixed'
                              ? 'bg-brand-crimson text-white'
                              : 'text-brand-stone hover:text-brand-black'
                          }`}
                        >
                          {at('set_disc_fixed')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDiscountType('percent')}
                          className={`py-1.5 text-xs font-medium transition-colors ${
                            discountType === 'percent'
                              ? 'bg-brand-crimson text-white'
                              : 'text-brand-stone hover:text-brand-black'
                          }`}
                        >
                          {at('set_disc_percent')}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-brand-black font-semibold mb-1.5">
                        {at('set_disc_val')} ({discountType === 'fixed' ? '৳' : '%'}) *
                      </label>
                      <input
                        type="number"
                        min="1"
                        max={discountType === 'percent' ? '99' : undefined}
                        required
                        value={discountValue}
                        onChange={(e) => setDiscountValue(e.target.value)}
                        placeholder={discountType === 'fixed' ? 'e.g. 500' : 'e.g. 10'}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black focus:outline-none focus:border-brand-crimson"
                      />
                    </div>
                  </div>

                  {/* Live Calculation Preview */}
                  {discountPreview && (
                    <div className={`p-3 border text-xs ${
                      discountPreview.error
                        ? 'bg-brand-red-light border-brand-red/25 text-brand-red-hover'
                        : discountPreview.valid
                          ? 'bg-[#FAF8F5] border-brand-border text-brand-black'
                          : 'bg-[#FAF8F5] border-brand-border text-brand-stone'
                    }`}>
                      {discountPreview.error ? (
                        <span>{discountPreview.error}</span>
                      ) : discountPreview.valid ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <span>Regular: <strong>৳{discountPreview.regularPrice.toLocaleString('en-IN')}</strong></span>
                          <span>&rarr;</span>
                          <span className="text-brand-crimson font-semibold">
                            Offer Price: ৳{discountPreview.offerPrice.toLocaleString('en-IN')}
                          </span>
                          <span className="px-2 py-0.5 bg-brand-crimson text-white text-[10px] uppercase tracking-wider font-semibold">
                            Save ৳{discountPreview.savings.toLocaleString('en-IN')}
                          </span>
                        </div>
                      ) : (
                        <span>
                          Regular Price: <strong>৳{discountPreview.regularPrice.toLocaleString('en-IN')}</strong> — enter a discount value above.
                        </span>
                      )}
                    </div>
                  )}

                  {/* 3. Apply Offer (OK) Button */}
                  <div>
                    <button
                      type="submit"
                      disabled={discountSaving || !discountPreview?.valid}
                      className="px-6 py-2.5 bg-brand-crimson hover:bg-brand-crimson-hover disabled:opacity-50 text-white text-xs uppercase tracking-wider font-medium transition-colors"
                    >
                      {discountSaving ? at('saving') : at('set_disc_apply')}
                    </button>
                  </div>
                </form>

                {/* Active Product Discounts List */}
                <div className="border-t border-brand-border pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs uppercase tracking-wider font-semibold text-brand-black">
                      {at('set_active_discounts')} ({activeDiscountProducts.length})
                    </h4>
                  </div>

                  {activeDiscountProducts.length === 0 ? (
                    <p className="text-xs text-brand-stone italic">
                      {at('set_no_discounts')}
                    </p>
                  ) : (
                    <div className="divide-y divide-brand-border border border-brand-border">
                      {activeDiscountProducts.map((p) => {
                        const reg = Number(p.price || 0);
                        const offer = Number(p.discount_price || 0);
                        const saveAmt = reg - offer;
                        return (
                          <div
                            key={p.id}
                            className="p-3 bg-[#FAF8F5]/60 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {p.image_url ? (
                                <ProductMedia
                                  item={p}
                                  alt={p.title_en}
                                  className="w-10 h-12 object-cover border border-brand-border flex-shrink-0"
                                />
                              ) : (
                                <div className="w-10 h-12 bg-white border border-brand-border flex items-center justify-center text-[9px] text-brand-stone flex-shrink-0">
                                  No media
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-brand-black truncate">
                                  {p.title_en}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs">
                                  <span className="text-brand-stone line-through text-[11px]">
                                    ৳{reg.toLocaleString('en-IN')}
                                  </span>
                                  <span className="font-semibold text-brand-crimson">
                                    ৳{offer.toLocaleString('en-IN')}
                                  </span>
                                  <span className="px-1.5 py-0.5 bg-brand-crimson text-white text-[9px] uppercase tracking-wider font-semibold">
                                    Save ৳{saveAmt.toLocaleString('en-IN')}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={discountRemovingId === p.id}
                              onClick={() => handleRemoveDiscount(p)}
                              className="px-3 py-1.5 border border-brand-red/30 bg-white text-brand-red-hover hover:bg-brand-red-light hover:border-brand-red text-[10px] uppercase tracking-wider font-medium transition-colors disabled:opacity-60 flex-shrink-0"
                            >
                              {discountRemovingId === p.id ? 'Removing...' : 'Remove'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ─── REVIEWS TAB ─── */}
          {activeTab === 'reviews' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl text-brand-black">{at('rev_title')}</h2>
                  <p className="text-xs text-brand-stone font-sans mt-0.5">
                    {at('rev_subtitle')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchReviews}
                  className="px-4 py-2 border border-brand-border text-brand-stone hover:text-brand-black hover:border-brand-black text-xs uppercase tracking-wider font-sans transition-colors"
                >
                  {at('refresh')}
                </button>
              </div>

              {reviewsErr && (
                <div className="p-3 bg-brand-red-light border border-brand-red/25 text-brand-red-hover text-xs font-sans">
                  {reviewsErr}
                </div>
              )}

              {/* Section A — Website Customer Reviews Control */}
              <section className="bg-white border border-brand-border p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-brand-border pb-3">
                  <div>
                    <h3 className="font-serif text-lg text-brand-black">
                      {at('rev_web_title')} ({websiteReviewsList.length})
                    </h3>
                    <p className="text-[11px] text-brand-stone font-sans">
                      {at('rev_web_sub')}
                    </p>
                  </div>
                </div>

                {reviewsLoading ? (
                  <div className="text-center py-10 text-brand-stone font-sans text-sm">{at('rev_loading')}</div>
                ) : websiteReviewsList.length === 0 ? (
                  <div className="text-center py-10 text-brand-stone font-sans text-xs italic">
                    {at('rev_web_empty')}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {websiteReviewsList.map(rev => {
                      const busy = reviewActionId === rev.id;
                      const safeRating = Math.min(5, Math.max(1, Number(rev.rating) || 5));
                      return (
                        <div
                          key={rev.id}
                          className={`p-4 border transition-colors ${
                            rev.is_hidden
                              ? 'bg-stone-50 border-stone-200 opacity-75'
                              : rev.is_highlighted
                                ? 'bg-[#FAF8F5] border-brand-gold'
                                : 'bg-white border-brand-border'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1.5 flex-1 min-w-[220px]">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-serif text-base font-medium text-brand-black">
                                  {rev.customer_name}
                                </span>
                                <span className="text-brand-gold text-xs">
                                  {'★'.repeat(safeRating)}{'☆'.repeat(5 - safeRating)}
                                </span>
                                {rev.is_highlighted && (
                                  <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider bg-brand-red-light text-brand-crimson border border-brand-gold/50 font-sans font-semibold">
                                    {at('rev_highlighted')}
                                  </span>
                                )}
                                {rev.is_hidden && (
                                  <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider bg-stone-200 text-stone-700 font-sans font-semibold">
                                    {at('rev_hidden')}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-brand-black font-sans leading-relaxed">
                                &ldquo;{rev.comment}&rdquo;
                              </p>
                              <p className="text-[10px] text-brand-stone font-sans">
                                {new Date(rev.created_at).toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleToggleReviewFlag(rev, 'is_highlighted')}
                                className={`px-3 py-1.5 text-[10px] uppercase tracking-wider font-sans font-medium border transition-colors disabled:opacity-60 ${
                                  rev.is_highlighted
                                    ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                                    : 'bg-white border-brand-border text-brand-black hover:border-brand-gold'
                                }`}
                              >
                                {rev.is_highlighted ? at('rev_btn_unhighlight') : at('rev_btn_highlight')}
                              </button>

                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleToggleReviewFlag(rev, 'is_hidden')}
                                className={`px-3 py-1.5 text-[10px] uppercase tracking-wider font-sans font-medium border transition-colors disabled:opacity-60 ${
                                  rev.is_hidden
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                                    : 'bg-white border-brand-border text-brand-stone hover:text-brand-black hover:border-brand-black'
                                }`}
                              >
                                {rev.is_hidden ? at('rev_btn_show') : at('rev_btn_hide')}
                              </button>

                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDeleteReview(rev)}
                                className="px-3 py-1.5 text-[10px] uppercase tracking-wider font-sans font-medium border border-brand-red/30 text-brand-red-hover hover:bg-brand-red-light hover:border-brand-red transition-colors disabled:opacity-60"
                              >
                                {at('delete')}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Section B — Post Social Media Review */}
              <section className="bg-white border border-brand-border p-5 sm:p-6 shadow-sm space-y-5">
                <div className="border-b border-brand-border pb-3">
                  <h3 className="font-serif text-lg text-brand-black">
                    {at('rev_social_title')}
                  </h3>
                  <p className="text-[11px] text-brand-stone font-sans">
                    {at('rev_social_sub')}
                  </p>
                </div>

                {socialErr && (
                  <div className="p-3 bg-brand-red-light border border-brand-red/25 text-brand-red-hover text-xs font-sans">
                    {socialErr}
                  </div>
                )}
                {socialMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-sans">
                    {socialMsg}
                  </div>
                )}

                <form onSubmit={handlePostSocialReview} className="space-y-4 font-sans text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-brand-black font-semibold mb-1.5">
                        {at('rev_cust_name')}
                      </label>
                      <input
                        type="text"
                        required
                        value={socialCustomerName}
                        onChange={(e) => setSocialCustomerName(e.target.value)}
                        placeholder={at('rev_cust_name_ph')}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black focus:outline-none focus:border-brand-crimson"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-brand-black font-semibold mb-1.5">
                        {at('rev_platform')}
                      </label>
                      <select
                        value={socialPlatform}
                        onChange={(e) => setSocialPlatform(e.target.value)}
                        className="w-full px-3 py-2 bg-[#FAF8F5] border border-brand-border text-xs text-brand-black focus:outline-none focus:border-brand-crimson"
                      >
                        <option value="WhatsApp">WhatsApp</option>
                        <option value="Facebook">Facebook</option>
                        <option value="Instagram">Instagram</option>
                      </select>
                    </div>
                  </div>

                  {/* Screenshot Upload via Cloudinary */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-brand-black font-semibold mb-1.5">
                      {at('rev_screenshot')}
                    </label>
                    <input
                      ref={socialFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleSocialScreenshotUpload(file);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />

                    {!socialScreenshotUrl || socialUploading ? (
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => !socialUploading && socialFileInputRef.current?.click()}
                        onKeyDown={(e) => {
                          if ((e.key === 'Enter' || e.key === ' ') && !socialUploading) {
                            e.preventDefault();
                            socialFileInputRef.current?.click();
                          }
                        }}
                        className="border-2 border-dashed border-brand-border bg-[#FAF8F5] hover:border-brand-crimson/60 rounded-sm p-5 text-center cursor-pointer transition-colors"
                      >
                        {socialUploading ? (
                          <div className="space-y-2 max-w-xs mx-auto">
                            <div className="flex items-center justify-center gap-2 text-xs font-medium text-brand-crimson">
                              <span className="w-3.5 h-3.5 border-2 border-brand-crimson border-t-transparent rounded-full animate-spin" />
                              <span>Uploading screenshot... {socialUploadProgress}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-brand-border rounded-full overflow-hidden">
                              <div
                                className="h-full bg-brand-crimson transition-all duration-150"
                                style={{ width: `${socialUploadProgress}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-brand-black font-medium">
                            {at('rev_screenshot_btn')}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="bg-[#FAF8F5] border border-brand-border p-3 flex items-center gap-4">
                        <img
                          src={socialScreenshotUrl}
                          alt="Screenshot preview"
                          className="w-20 h-24 object-contain bg-white border border-brand-border flex-shrink-0"
                        />
                        <div className="space-y-2">
                          <span className="inline-block px-2 py-0.5 text-[10px] uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-semibold">
                            Screenshot Ready
                          </span>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => socialFileInputRef.current?.click()}
                              className="px-3 py-1 border border-brand-border bg-white text-brand-black hover:border-brand-crimson text-[10px] uppercase tracking-wider"
                            >
                              Replace
                            </button>
                            <button
                              type="button"
                              onClick={() => setSocialScreenshotUrl('')}
                              className="px-3 py-1 border border-brand-red/30 bg-white text-brand-red-hover hover:bg-brand-red-light text-[10px] uppercase tracking-wider"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <button
                      type="submit"
                      disabled={socialPosting || socialUploading || !socialScreenshotUrl}
                      className="px-6 py-2.5 bg-brand-crimson hover:bg-brand-crimson-hover disabled:opacity-50 text-white text-xs uppercase tracking-wider font-medium transition-colors"
                    >
                      {socialPosting ? at('saving') : at('rev_post_btn')}
                    </button>
                  </div>
                </form>

                {/* Existing Social Media Reviews List */}
                <div className="border-t border-brand-border pt-5 space-y-3">
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-brand-black">
                    {at('rev_posted_list')} ({socialReviewsList.length})
                  </h4>

                  {socialReviewsList.length === 0 ? (
                    <p className="text-xs text-brand-stone italic">
                      {at('rev_social_empty')}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {socialReviewsList.map((rev) => {
                        const busy = reviewActionId === rev.id;
                        return (
                          <div
                            key={rev.id}
                            className={`p-3 border flex items-center justify-between gap-3 ${
                              rev.is_hidden
                                ? 'bg-stone-50 border-stone-200 opacity-75'
                                : 'bg-[#FAF8F5]/60 border-brand-border'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={rev.screenshot_url}
                                alt={rev.customer_name}
                                className="w-12 h-14 object-cover border border-brand-border bg-white flex-shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-brand-black truncate">
                                  {rev.customer_name}
                                </p>
                                <div className="flex items-center gap-1.5 mt-1">
                                  <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider bg-white border border-brand-border text-brand-black font-semibold">
                                    {rev.platform}
                                  </span>
                                  {rev.is_hidden && (
                                    <span className="px-1.5 py-0.5 text-[9px] uppercase bg-stone-200 text-stone-700 font-semibold">
                                      Hidden
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleToggleReviewFlag(rev, 'is_hidden')}
                                className="px-2.5 py-1 border border-brand-border bg-white text-brand-stone hover:text-brand-black hover:border-brand-black text-[10px] uppercase tracking-wider transition-colors disabled:opacity-60"
                              >
                                {rev.is_hidden ? 'Show' : 'Hide'}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDeleteReview(rev)}
                                className="px-2.5 py-1 border border-brand-red/30 bg-white text-brand-red-hover hover:bg-brand-red-light text-[10px] uppercase tracking-wider transition-colors disabled:opacity-60"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Print-Only Courier Slip / Invoice */}
      <PrintOrderMemo order={printOrder} />
    </>
  );
}
