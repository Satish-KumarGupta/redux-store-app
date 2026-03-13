import React, { useState } from 'react'
import { useAppDispatch, useAppSelector } from '@/store/index'
import { adminAdd, adminUpdate, adminDelete, setEditingProduct, selectEditingProduct } from '@/store/slices/adminSlice'
import { selectAllProducts } from '@/store/slices/productsSlice'
import { CATEGORIES } from '@/constants/products'
import type { Product } from '@/types/index'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: number) => `$${n.toLocaleString()}`

const ADMIN_CATEGORIES = [...new Set([
  ...CATEGORIES.filter((c) => c !== 'All'),
  'Peripherals', 'Cameras', 'Storage', 'Networking',
])]

const EMPTY = {
  name: '', category: '', price: '', originalPrice: '',
  stock: '', description: '', image: '', tags: '', featured: false,
}

// ─── Component ────────────────────────────────────────────────────────────────

const ProductsPage: React.FC = () => {
  const dispatch       = useAppDispatch()
  const products       = useAppSelector(selectAllProducts)      // reads productsSlice.items
  const editingProduct = useAppSelector(selectEditingProduct)   // form state from adminSlice

  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState(EMPTY)
  const [error, setError]       = useState('')
  const [flash, setFlash]       = useState('')
  const [search, setSearch]     = useState('')

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  )

  // ── Open add ──────────────────────────────────────────────────────────────
  const openAdd = () => {
    dispatch(setEditingProduct(null))
    setForm(EMPTY)
    setError('')
    setShowForm(true)
  }

  // ── Open edit ─────────────────────────────────────────────────────────────
  const openEdit = (p: Product) => {
    dispatch(setEditingProduct(p))
    setForm({
      name:          p.name,
      category:      p.category,
      price:         String(p.price),
      originalPrice: String(p.originalPrice ?? ''),
      stock:         String(p.stock),
      description:   p.description,
      image:         p.image,
      tags:          p.tags?.join(', ') ?? '',
      featured:      p.featured ?? false,
    })
    setError('')
    setShowForm(true)
  }

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = () => {
    if (!form.name || !form.category || !form.price || !form.stock || !form.description) {
      setError('Name, category, price, stock and description are required.')
      return
    }

    const payload: Product = {
      id:            editingProduct?.id ?? `p-${Date.now()}`,
      name:          form.name,
      category:      form.category,
      price:         Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
      stock:         Number(form.stock),
      description:   form.description,
      image:         form.image ||
                     'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
      rating:        editingProduct?.rating ?? 0,
      reviewCount:   editingProduct?.reviewCount ?? 0,
      tags:          form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      featured:      form.featured,
    }

    if (editingProduct) {
      dispatch(adminUpdate(payload))   // → adminUpdateProduct in productsSlice
      setFlash('✓ Updated — live on store now')
    } else {
      dispatch(adminAdd(payload))      // → adminAddProduct in productsSlice
      setFlash('✓ Added — live on store now')
    }

    setForm(EMPTY)
    setError('')
    setTimeout(() => { setFlash(''); setShowForm(false) }, 1400)
  }

  // ── Delete ────────────────────────────────────────────────────────────────
  const handleDelete = (id: string) => {
    if (window.confirm('Remove this product from the store?')) {
      dispatch(adminDelete(id))        // → adminDeleteProduct in productsSlice
    }
  }

  // ── Field helper ──────────────────────────────────────────────────────────
  const field = (
    label: string,
    key: keyof typeof form,
    type = 'text',
    ph = ''
  ) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontSize: 12, fontWeight: 700, color: '#6b7280' }}>{label}</label>
      <input
        type={type}
        value={form[key] as string}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        placeholder={ph}
        style={{
          padding: '8px 12px', borderRadius: 8,
          border: '1px solid #374151', background: '#1f2937',
          color: '#f3f4f6', fontSize: 13, outline: 'none',
        }}
      />
    </div>
  )

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: '#f3f4f6', marginBottom: 2 }}>
            Products
          </h2>
          <p style={{ fontSize: 12, color: '#6b7280' }}>
            {products.length} total · edits reflect on store instantly
          </p>
        </div>
        <button
          onClick={openAdd}
          style={{
            padding: '9px 18px', borderRadius: 9,
            background: '#6366f1', color: '#fff',
            fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(99,102,241,0.35)',
          }}
        >
          + Add Product
        </button>
      </div>

      {/* Search */}
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or category…"
        style={{
          padding: '8px 13px', borderRadius: 9,
          border: '1px solid #374151', background: '#1f2937',
          color: '#f3f4f6', fontSize: 13, outline: 'none', width: 280,
        }}
      />

      {/* ── Inline form ─────────────────────────────────────────────────────── */}
      {showForm && (
        <div style={{
          background: '#111827', borderRadius: 14, padding: 22,
          border: '1px solid #4f46e5', display: 'flex', flexDirection: 'column', gap: 14,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: '#818cf8', margin: 0 }}>
              {editingProduct ? '✏️ Edit Product' : '➕ New Product'}
            </h3>
            <span style={{ fontSize: 11, color: '#10b981', fontWeight: 600 }}>
              Saves to store in real-time
            </span>
          </div>

          {field('Product Name *', 'name', 'text', 'e.g. Arc Ultra Headphones')}

          {/* Category */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#6b7280' }}>Category *</label>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              style={{
                padding: '8px 12px', borderRadius: 8,
                border: '1px solid #374151', background: '#1f2937',
                color: '#f3f4f6', fontSize: 13, outline: 'none',
              }}
            >
              <option value="">Select…</option>
              {ADMIN_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            {field('Price ($) *', 'price', 'number', '299')}
            {field('Original / Sale Price ($)', 'originalPrice', 'number', '399')}
            {field('Stock *', 'stock', 'number', '50')}
          </div>

          {field('Description *', 'description', 'text', 'Short product description')}
          {field('Image URL', 'image', 'text', 'https://images.unsplash.com/…')}
          {field('Tags (comma separated)', 'tags', 'text', 'wireless, premium, gaming')}

          <label style={{
            display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
            fontSize: 13, color: '#9ca3af', fontWeight: 600,
          }}>
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
            />
            Featured — appears on HomePage hero
          </label>

          {error && (
            <div style={{ color: '#f87171', fontSize: 12 }}>⚠ {error}</div>
          )}
          {flash && (
            <div style={{
              color: '#10b981', fontSize: 13, fontWeight: 700,
              background: '#064e3b', padding: '8px 12px', borderRadius: 8,
            }}>
              {flash}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={handleSubmit}
              style={{
                flex: 1, padding: '10px', borderRadius: 8,
                background: '#6366f1', color: '#fff',
                fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer',
              }}
            >
              {editingProduct ? 'Update Product' : 'Add to Store'}
            </button>
            <button
              onClick={() => setShowForm(false)}
              style={{
                padding: '10px 16px', borderRadius: 8,
                background: '#374151', color: '#9ca3af',
                fontWeight: 600, fontSize: 13, border: 'none', cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Product grid (shows real images from your INITIAL_PRODUCTS) ──────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: 14,
      }}>
        {filtered.map((p) => (
          <div
            key={p.id}
            style={{
              background: '#111827', borderRadius: 14, overflow: 'hidden',
              border: '1px solid #1f2937', display: 'flex', flexDirection: 'column',
            }}
          >
            {/* Image */}
            <div style={{ position: 'relative', height: 140, background: '#1f2937', overflow: 'hidden' }}>
              <img
                src={p.image}
                alt={p.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              {p.featured && (
                <span style={{
                  position: 'absolute', top: 8, left: 8,
                  background: '#6366f1', color: '#fff',
                  fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 10,
                }}>★ Featured</span>
              )}
              {p.stock < 10 && (
                <span style={{
                  position: 'absolute', top: 8, right: 8,
                  background: '#7f1d1d', color: '#fca5a5',
                  fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 10,
                }}>Low Stock</span>
              )}
            </div>

            {/* Info */}
            <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
              <div style={{ fontSize: 11, color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {p.category}
              </div>
              <div style={{ fontWeight: 700, fontSize: 13, color: '#f3f4f6', lineHeight: 1.3 }}>
                {p.name}
              </div>
              <div style={{ fontSize: 11, color: '#6b7280', lineHeight: 1.4 }}>
                {p.description.slice(0, 65)}…
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  <span style={{ fontSize: 16, fontWeight: 800, color: '#818cf8' }}>
                    {fmt(p.price)}
                  </span>
                  {p.originalPrice && (
                    <span style={{ fontSize: 11, color: '#4b5563', textDecoration: 'line-through' }}>
                      {fmt(p.originalPrice)}
                    </span>
                  )}
                </div>
                <span style={{
                  fontSize: 11, fontWeight: 700, padding: '2px 7px', borderRadius: 6,
                  color:       p.stock < 10 ? '#fca5a5' : '#6ee7b7',
                  background:  p.stock < 10 ? '#7f1d1d' : '#064e3b',
                }}>
                  {p.stock} left
                </span>
              </div>

              {/* Rating */}
              {p.rating > 0 && (
                <div style={{ fontSize: 11, color: '#6b7280' }}>
                  ⭐ {p.rating} · {p.reviewCount.toLocaleString()} reviews
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                <button
                  onClick={() => openEdit(p)}
                  style={{
                    flex: 1, padding: '6px', borderRadius: 7,
                    background: '#312e81', color: '#a5b4fc',
                    fontWeight: 600, fontSize: 12, border: 'none', cursor: 'pointer',
                  }}
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  style={{
                    flex: 1, padding: '6px', borderRadius: 7,
                    background: '#7f1d1d', color: '#fca5a5',
                    fontWeight: 600, fontSize: 12, border: 'none', cursor: 'pointer',
                  }}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: 48, color: '#4b5563', fontSize: 14 }}>
          No products found
        </div>
      )}
    </div>
  )
}

export default ProductsPage