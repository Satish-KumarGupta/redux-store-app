import React, { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/store'
import { addToCart, selectAvailableStock } from '@/store/slices/cartSlice'
import { toggleWishlist } from '@/store/slices/productsSlice'
import { addNotification } from '@/store/slices/uiSlice'
import { formatPrice, discountPercent, formatDate } from '@/utils/formatters'
import { DUMMY_USERS } from '@/constants/users'

// ─── Dummy reviews per product ────────────────────────────────────────────────
const REVIEWS: Record<string, {
  id: string; userId: string; rating: number; title: string; body: string; date: string; helpful: number
}[]> = {
  'p-001': [
    { id: 'r1', userId: 'u-001', rating: 5, title: 'Absolute game changer', body: 'Best headphones I have ever owned. The ANC is incredible and the 40h battery is no joke. Highly recommend for anyone working from home.', date: '2024-11-10T10:00:00Z', helpful: 42 },
    { id: 'r2', userId: 'u-002', rating: 4, title: 'Great sound, minor comfort issue', body: 'The audio quality is audiophile-grade for the price. Slight clamping force after 3+ hours but nothing deal-breaking.', date: '2024-10-22T14:30:00Z', helpful: 18 },
    { id: 'r3', userId: 'u-003', rating: 5, title: 'Worth every rupee', body: 'Noise cancellation is top-tier. I use these daily on calls and the mic clarity is excellent.', date: '2024-09-05T09:00:00Z', helpful: 31 },
  ],
  'p-002': [
    { id: 'r4', userId: 'u-002', rating: 5, title: 'Sleek and super accurate', body: 'The AMOLED display is gorgeous. GPS locks in seconds. Health tracking has been spot-on versus my gym equipment.', date: '2024-12-01T08:00:00Z', helpful: 27 },
    { id: 'r5', userId: 'u-003', rating: 4, title: 'Battery life is impressive', body: '7 days easily with always-on display off. Build quality feels premium. Only wish the strap was easier to swap.', date: '2024-11-15T16:00:00Z', helpful: 14 },
  ],
  'p-003': [
    { id: 'r6', userId: 'u-001', rating: 5, title: 'The best keyboard I have typed on', body: 'Cherry MX Browns feel perfect. The aluminum case adds serious weight and rigidity. RGB is vibrant without being overdone.', date: '2024-10-01T11:00:00Z', helpful: 55 },
    { id: 'r7', userId: 'u-002', rating: 5, title: 'A developer\'s dream', body: 'The compact 75% layout is perfect for leaving room for the mouse. Zero flex, incredible build quality.', date: '2024-09-20T10:00:00Z', helpful: 39 },
    { id: 'r8', userId: 'u-003', rating: 4, title: 'Loud but satisfying', body: 'The clickiness might bother open-office coworkers but working from home it is perfection. Fast delivery too.', date: '2024-08-14T13:00:00Z', helpful: 22 },
  ],
}

const FALLBACK_REVIEWS = [
  { id: 'rf1', userId: 'u-001', rating: 5, title: 'Excellent product', body: 'Really impressed with the build quality and performance. Does exactly what it promises and more.', date: '2024-11-20T10:00:00Z', helpful: 12 },
  { id: 'rf2', userId: 'u-002', rating: 4, title: 'Good value for money', body: 'Solid product at this price range. Setup was straightforward and it works perfectly with my existing setup.', date: '2024-10-10T09:00:00Z', helpful: 8 },
]

// ─── Star renderer ────────────────────────────────────────────────────────────
const Stars: React.FC<{ rating: number; size?: 'sm' | 'md' | 'lg' }> = ({ rating, size = 'sm' }) => {
  const cls = size === 'lg' ? 'w-5 h-5' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} className={`${cls} ${i < Math.round(rating) ? 'fill-amber-400' : 'fill-slate-600'}`} viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

// ─── Image zoom modal ─────────────────────────────────────────────────────────
const ImageModal: React.FC<{ src: string; alt: string; onClose: () => void }> = ({ src, alt, onClose }) => {
  const [zoom, setZoom]     = useState(false)
  const [origin, setOrigin] = useState({ x: 50, y: 50 })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setOrigin({ x, y })
  }

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-md"
      onClick={() => { if (!zoom) onClose() }}
    >
      {/* Close */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20
          text-white flex items-center justify-center transition-all backdrop-blur border border-white/20"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Hint */}
      <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/50 text-xs font-mono tracking-widest">
        {zoom ? 'CLICK TO ZOOM OUT · MOVE TO PAN' : 'CLICK TO ZOOM IN · ESC TO CLOSE'}
      </p>

      {/* Image container */}
      <div
        className={`relative overflow-hidden rounded-2xl shadow-2xl transition-all duration-300
          ${zoom ? 'w-[95vw] h-[90vh] cursor-zoom-out' : 'w-[90vw] h-[85vh] max-w-4xl cursor-zoom-in'}`}
        onClick={e => { e.stopPropagation(); setZoom(z => !z) }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => zoom && setOrigin({ x: 50, y: 50 })}
      >
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-contain transition-transform duration-200 select-none"
          style={zoom
            ? { transformOrigin: `${origin.x}% ${origin.y}%`, transform: 'scale(2.5)' }
            : { transform: 'scale(1)' }
          }
          draggable={false}
        />
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export const ProductDetailPage: React.FC = () => {
  const { id }    = useParams<{ id: string }>()
  const navigate  = useNavigate()
  const dispatch  = useAppDispatch()
  const isDark    = useAppSelector(s => s.ui.theme) === 'dark'
  const products  = useAppSelector(s => s.products.items)
  const cartItems = useAppSelector(s => s.cart.items)
  const wishlist  = useAppSelector(s => s.products.wishlist)

  const product = products.find(p => p.id === id)
  const related = products.filter(p => p.id !== id && p.category === product?.category).slice(0, 4)

  // Tabs
  const [activeTab, setActiveTab]   = useState<'overview' | 'specs' | 'reviews'>('overview')
  // Image hover zoom
  const [imgHovered, setImgHovered] = useState(false)
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 })
  // Modal
  const [modalOpen, setModalOpen]   = useState(false)
  // Helpful votes
  const [voted, setVoted]           = useState<Set<string>>(new Set())

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="font-display text-2xl" style={{ color: 'var(--text-primary)' }}>Product not found</p>
        <button onClick={() => navigate('/products')} className="text-brand-400 underline font-body">
          Back to products
        </button>
      </div>
    )
  }

  const isWishlisted   = wishlist.includes(product.id)
  const cartQty        = cartItems.find(i => i.id === product.id)?.quantity ?? 0
  const availableStock = selectAvailableStock(product.id, product.stock, cartItems)
  const discount       = product.originalPrice ? discountPercent(product.originalPrice, product.price) : null
  const reviews        = REVIEWS[product.id] ?? FALLBACK_REVIEWS
  const avgRating      = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length

  // rating distribution
  const ratingDist = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
    pct: Math.round((reviews.filter(r => r.rating === star).length / reviews.length) * 100),
  }))

  // theme aliases
  const bg        = isDark ? 'bg-dark-950'  : 'bg-slate-50'
  const cardBg    = isDark ? 'bg-dark-800 border-dark-700' : 'bg-white border-slate-200'
  const imgBg     = isDark ? 'bg-dark-900'  : 'bg-slate-100'
  const primary   = isDark ? 'text-dark-50' : 'text-slate-900'
  const muted     = isDark ? 'text-dark-400': 'text-slate-500'
  const subtle    = isDark ? 'text-dark-500': 'text-slate-400'
  const divider   = isDark ? 'border-dark-700' : 'border-slate-200'
  const tagBg     = isDark ? 'bg-dark-900 border-dark-700 text-dark-400' : 'bg-slate-50 border-slate-200 text-slate-500'
  const relCardBg = isDark ? 'bg-dark-800 border-dark-700 hover:border-dark-600' : 'bg-white border-slate-200 hover:border-slate-300'
  const tabActive = isDark ? 'text-brand-400 border-brand-400' : 'text-brand-600 border-brand-500'
  const tabIdle   = isDark ? 'text-dark-500 border-transparent hover:text-dark-200' : 'text-slate-400 border-transparent hover:text-slate-700'
  const inputBg   = isDark ? 'bg-dark-900 border-dark-700 text-dark-100 placeholder-dark-600' : 'bg-slate-50 border-slate-300 text-slate-800 placeholder-slate-400'

  const stockStatus = availableStock === 0
    ? { label: 'Out of Stock',           color: 'text-red-400',    dot: 'bg-red-400',    bar: 'bg-red-500' }
    : availableStock <= 5
    ? { label: `Only ${availableStock} left`, color: 'text-amber-400', dot: 'bg-amber-400', bar: 'bg-amber-500' }
    : { label: `${availableStock} in stock`,  color: 'text-brand-400', dot: 'bg-brand-400', bar: 'bg-brand-500' }

  // mock specs
  const specs: { label: string; value: string }[] = [
    { label: 'Category',      value: product.category },
    { label: 'SKU',           value: product.id.toUpperCase() },
    { label: 'In Stock',      value: `${product.stock} units` },
    { label: 'Rating',        value: `${product.rating} / 5.0` },
    { label: 'Reviews',       value: `${product.reviewCount.toLocaleString()}` },
    { label: 'Tags',          value: product.tags.join(', ') },
    ...(product.originalPrice ? [{ label: 'Original Price', value: formatPrice(product.originalPrice) }] : []),
    { label: 'Current Price', value: formatPrice(product.price) },
  ]

  const handleImgMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setZoomOrigin({ x, y })
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${bg}`}>
      {/* Zoom Modal */}
      {modalOpen && (
        <ImageModal src={product.image} alt={product.name} onClose={() => setModalOpen(false)} />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm font-body mb-8">
          {[
            { label: 'Home',            to: '/' },
            { label: 'Products',        to: '/products' },
            { label: product.category,  to: '/products' },
          ].map((crumb, i) => (
            <React.Fragment key={crumb.label}>
              {i > 0 && <span className={subtle}>/</span>}
              <Link to={crumb.to} className={`transition-colors hover:text-brand-400 ${subtle}`}>
                {crumb.label}
              </Link>
            </React.Fragment>
          ))}
          <span className={subtle}>/</span>
          <span className={`${muted} font-medium truncate max-w-[180px]`}>{product.name}</span>
        </nav>

        {/* ── Main Grid ── */}
        <div className="grid lg:grid-cols-2 gap-12 mb-16">

          {/* ── Image Panel ── */}
          <div className="space-y-4">
            {/* Main image with hover zoom */}
            <div
              className={`relative rounded-3xl overflow-hidden aspect-square cursor-zoom-in
                border ${divider} ${imgBg}`}
              onMouseEnter={() => setImgHovered(true)}
              onMouseLeave={() => { setImgHovered(false); setZoomOrigin({ x: 50, y: 50 }) }}
              onMouseMove={handleImgMouseMove}
              onClick={() => setModalOpen(true)}
              title="Click to open full-screen zoom"
            >
              <img
                src={product.image}
                alt={product.name}
                draggable={false}
                className="w-full h-full object-cover select-none transition-transform duration-300"
                style={imgHovered
                  ? { transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`, transform: 'scale(1.55)' }
                  : { transform: 'scale(1)' }
                }
              />

              {/* Overlay hint */}
              <div className={`absolute inset-0 flex items-end justify-center pb-5
                transition-opacity duration-300 pointer-events-none
                ${imgHovered ? 'opacity-100' : 'opacity-0'}`}>
                <span className="bg-black/60 text-white text-xs font-mono px-3 py-1.5 rounded-full
                  backdrop-blur tracking-widest">
                  CLICK FOR FULL VIEW
                </span>
              </div>

              {/* Zoom icon */}
              <div className={`absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center
                bg-black/40 text-white backdrop-blur border border-white/20 pointer-events-none
                transition-opacity duration-200 ${imgHovered ? 'opacity-100' : 'opacity-0'}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                </svg>
              </div>

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2 pointer-events-none">
                {product.featured && (
                  <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase
                    tracking-widest bg-brand-500/90 text-dark-950 backdrop-blur">★ Featured</span>
                )}
                {discount && (
                  <span className="px-3 py-1 rounded-full text-xs font-mono font-bold
                    bg-amber-500/90 text-dark-950 backdrop-blur">-{discount}% OFF</span>
                )}
              </div>

              {/* Wishlist */}
              <button
                onClick={e => { e.stopPropagation(); dispatch(toggleWishlist(product.id)) }}
                className={`absolute bottom-4 right-4 w-10 h-10 rounded-full flex items-center
                  justify-center border backdrop-blur transition-all hover:scale-110 active:scale-90
                  ${isWishlisted
                    ? 'bg-red-500/20 border-red-500/60 text-red-400'
                    : 'bg-black/30 border-white/20 text-white hover:border-red-400 hover:text-red-400'}`}
              >
                <svg className={`w-5 h-5 ${isWishlisted ? 'fill-red-500' : 'fill-none'}`}
                  stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>

            {/* Thumbnails */}
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  onClick={() => setModalOpen(true)}
                  className={`rounded-xl overflow-hidden aspect-square border cursor-pointer
                    ring-2 transition-all duration-200
                    ${i === 0 ? 'ring-brand-500' : 'ring-transparent hover:ring-brand-400/50'}
                    ${imgBg} ${divider}`}
                >
                  <img src={product.image} alt=""
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-300 opacity-80 hover:opacity-100" />
                </div>
              ))}
            </div>
          </div>

          {/* ── Info Panel ── */}
          <div className="flex flex-col gap-5">
            <div className="fade-slide-up">
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-brand-500">
                {product.category}
              </span>
              <h1 className={`font-display font-black text-3xl md:text-4xl mt-2 leading-tight ${primary}`}>
                {product.name}
              </h1>
            </div>

            {/* Rating summary */}
            <div className="fade-slide-up flex items-center gap-3">
              <Stars rating={product.rating} size="md" />
              <span className={`text-sm font-body ${muted}`}>
                {product.rating} · {product.reviewCount.toLocaleString()} reviews
              </span>
              <button
                onClick={() => setActiveTab('reviews')}
                className="text-xs text-brand-400 hover:text-brand-300 font-mono underline underline-offset-2 transition-colors"
              >
                Read reviews →
              </button>
            </div>

            {/* Price */}
            <div className={`fade-slide-up flex items-end gap-3 pb-5 border-b ${divider}`}>
              <span className={`font-display font-black text-4xl ${primary}`}>
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className={`text-lg line-through font-body mb-1 ${subtle}`}>
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              {discount && (
                <span className="mb-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold
                  bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Save {discount}%
                </span>
              )}
            </div>

            {/* Description */}
            <p className={`fade-slide-up font-body text-base leading-relaxed ${muted}`}>
              {product.description}
            </p>

            {/* Stock */}
            <div className="fade-slide-up space-y-2">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full animate-pulse ${stockStatus.dot}`} />
                <span className={`text-sm font-mono font-medium ${stockStatus.color}`}>
                  {stockStatus.label}
                </span>
                {cartQty > 0 && (
                  <span className={`ml-1 text-sm font-body ${muted}`}>({cartQty} in your cart)</span>
                )}
              </div>
              <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-dark-700' : 'bg-slate-200'}`}>
                <div
                  className={`h-full rounded-full transition-all duration-700 ${stockStatus.bar}`}
                  style={{ width: `${(availableStock / product.stock) * 100}%` }}
                />
              </div>
            </div>

            {/* Tags */}
            <div className="fade-slide-up flex flex-wrap gap-2">
              {product.tags.map(tag => (
                <span key={tag} className={`px-3 py-1 rounded-full text-xs font-mono border ${tagBg}`}>
                  #{tag}
                </span>
              ))}
            </div>

            {/* CTA */}
            <div className="fade-slide-up flex gap-3 pt-1">
              <button
                onClick={() => {
                  if (availableStock === 0) return
                  dispatch(addToCart(product))
                  dispatch(addNotification({ type: 'success', message: `${product.name} added to cart` }))
                }}
                disabled={availableStock === 0}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl
                  bg-brand-500 hover:bg-brand-400 text-dark-950 font-display font-bold text-base
                  transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed
                  shadow-lg shadow-brand-900/30"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {availableStock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button
                onClick={() => dispatch(toggleWishlist(product.id))}
                className={`px-4 py-3.5 rounded-xl border transition-all hover:scale-105 active:scale-95
                  ${isWishlisted
                    ? 'bg-red-500/15 border-red-500/40 text-red-400'
                    : isDark
                      ? 'border-dark-600 text-dark-400 hover:border-red-500 hover:text-red-400'
                      : 'border-slate-300 text-slate-400 hover:border-red-400 hover:text-red-400'}`}
              >
                <svg className={`w-5 h-5 ${isWishlisted ? 'fill-red-500' : 'fill-none'}`}
                  stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>

            {/* Meta */}
            <div className={`fade-slide-up rounded-2xl border p-4 grid grid-cols-3 gap-4 text-center ${cardBg}`}>
              {[
                { label: 'Free Shipping',   icon: '🚚' },
                { label: '30-day Returns',  icon: '↩️' },
                { label: '1 Year Warranty', icon: '🛡️' },
              ].map(item => (
                <div key={item.label}>
                  <p className="text-xl mb-1">{item.icon}</p>
                  <p className={`text-xs font-body leading-tight ${muted}`}>{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className={`mb-12 border rounded-3xl overflow-hidden ${cardBg}`}>
          {/* Tab bar */}
          <div className={`flex border-b ${divider}`}>
            {(['overview', 'specs', 'reviews'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative px-6 py-4 text-sm font-body font-semibold capitalize
                  border-b-2 transition-all duration-200 flex items-center gap-2
                  ${activeTab === tab ? tabActive : tabIdle}`}
              >
                {tab}
                {tab === 'reviews' && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full
                    ${activeTab === 'reviews'
                      ? 'bg-brand-500/20 text-brand-400'
                      : isDark ? 'bg-dark-700 text-dark-400' : 'bg-slate-100 text-slate-400'}`}>
                    {reviews.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* ── Overview tab ── */}
          {activeTab === 'overview' && (
            <div className="p-8 fade-slide-up">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className={`font-display font-bold text-xl mb-4 ${primary}`}>About this product</h3>
                  <p className={`font-body text-base leading-relaxed ${muted}`}>{product.description}</p>
                  <p className={`font-body text-base leading-relaxed mt-4 ${muted}`}>
                    Engineered for professionals who demand reliability and performance. This product has been
                    rigorously tested to meet the highest standards before reaching your hands.
                  </p>
                </div>
                <div className="space-y-3">
                  <h3 className={`font-display font-bold text-xl mb-4 ${primary}`}>Key Highlights</h3>
                  {[
                    'Premium build quality with industry-leading materials',
                    'Designed for professionals and power users',
                    'Backed by 1 year manufacturer warranty',
                    'Compatible with all major platforms and setups',
                    'Energy efficient with minimal environmental impact',
                  ].map((point, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-brand-500/20 text-brand-400 flex items-center
                        justify-center flex-shrink-0 mt-0.5 text-xs font-bold">✓</span>
                      <p className={`text-sm font-body leading-relaxed ${muted}`}>{point}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Specs tab ── */}
          {activeTab === 'specs' && (
            <div className="p-8 fade-slide-up">
              <h3 className={`font-display font-bold text-xl mb-6 ${primary}`}>Technical Specifications</h3>
              <div className="grid md:grid-cols-2 gap-3">
                {specs.map((spec, i) => (
                  <div key={i}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl border
                      ${isDark ? 'bg-dark-900 border-dark-700' : 'bg-slate-50 border-slate-200'}`}>
                    <span className={`text-sm font-body ${muted}`}>{spec.label}</span>
                    <span className={`text-sm font-mono font-medium ${primary}`}>{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Reviews tab ── */}
          {activeTab === 'reviews' && (
            <div className="p-8 fade-slide-up">
              <div className="grid md:grid-cols-3 gap-8 mb-10">
                {/* Left — aggregate */}
                <div className={`flex flex-col items-center justify-center p-6 rounded-2xl border text-center
                  ${isDark ? 'bg-dark-900 border-dark-700' : 'bg-slate-50 border-slate-200'}`}>
                  <span className={`font-display font-black text-6xl ${primary}`}>
                    {avgRating.toFixed(1)}
                  </span>
                  <Stars rating={avgRating} size="md" />
                  <p className={`text-sm font-body mt-2 ${muted}`}>{reviews.length} reviews</p>
                </div>

                {/* Right — distribution bars */}
                <div className="md:col-span-2 space-y-2.5 self-center">
                  {ratingDist.map(({ star, count, pct }) => (
                    <div key={star} className="flex items-center gap-3">
                      <span className={`text-sm font-mono w-4 text-right flex-shrink-0 ${subtle}`}>{star}</span>
                      <svg className="w-3.5 h-3.5 fill-amber-400 flex-shrink-0" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <div className={`flex-1 h-2 rounded-full overflow-hidden ${isDark ? 'bg-dark-700' : 'bg-slate-200'}`}>
                        <div
                          className="h-full bg-amber-400 rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className={`text-xs font-mono w-8 flex-shrink-0 ${subtle}`}>{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Review cards */}
              <div className="space-y-4 mb-10">
                {reviews.map(review => {
                  const author = DUMMY_USERS.find(u => u.id === review.userId)
                  const hasVoted = voted.has(review.id)
                  return (
                    <div key={review.id}
                      className={`p-6 rounded-2xl border transition-all duration-200
                        ${isDark ? 'bg-dark-900 border-dark-700 hover:border-dark-600' : 'bg-slate-50 border-slate-200 hover:border-slate-300'}`}>
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-brand-900 border border-brand-700
                            flex items-center justify-center flex-shrink-0">
                            <span className="font-display font-bold text-brand-400 text-sm">
                              {author?.name[0] ?? '?'}
                            </span>
                          </div>
                          <div>
                            <p className={`font-body font-semibold text-sm ${primary}`}>
                              {author?.name ?? 'Anonymous'}
                            </p>
                            <p className={`text-xs font-body ${subtle}`}>{formatDate(review.date)}</p>
                          </div>
                        </div>
                        <Stars rating={review.rating} size="sm" />
                      </div>
                      <h4 className={`font-display font-semibold text-base mb-1.5 ${primary}`}>{review.title}</h4>
                      <p className={`font-body text-sm leading-relaxed ${muted}`}>{review.body}</p>
                      <div className="flex items-center gap-3 mt-4">
                        <span className={`text-xs font-body ${subtle}`}>Helpful?</span>
                        <button
                          onClick={() => setVoted(prev => {
                            const next = new Set(prev)
                            next.has(review.id) ? next.delete(review.id) : next.add(review.id)
                            return next
                          })}
                          className={`flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-full
                            border transition-all
                            ${hasVoted
                              ? 'bg-brand-500/15 border-brand-500/40 text-brand-400'
                              : isDark
                                ? 'border-dark-700 text-dark-500 hover:border-dark-500 hover:text-dark-300'
                                : 'border-slate-300 text-slate-400 hover:border-slate-400 hover:text-slate-600'}`}
                        >
                          <svg className="w-3 h-3" fill={hasVoted ? 'currentColor' : 'none'}
                            stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round"
                              d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                          </svg>
                          {review.helpful + (hasVoted ? 1 : 0)} Yes
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Write a review */}
              <div className={`rounded-2xl border p-6 ${isDark ? 'bg-dark-900 border-dark-700' : 'bg-slate-50 border-slate-200'}`}>
                <h3 className={`font-display font-bold text-lg mb-5 ${primary}`}>Write a Review</h3>
                <div className="space-y-4">
                  {/* Star picker */}
                  <div>
                    <label className={`text-sm font-body font-medium block mb-2 ${muted}`}>Your Rating</label>
                    <StarPicker isDark={isDark} />
                  </div>
                  <div>
                    <label className={`text-sm font-body font-medium block mb-1.5 ${muted}`}>Review Title</label>
                    <input
                      type="text"
                      placeholder="Summarise your experience"
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm font-body outline-none
                        focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all ${inputBg}`}
                    />
                  </div>
                  <div>
                    <label className={`text-sm font-body font-medium block mb-1.5 ${muted}`}>Your Review</label>
                    <textarea
                      rows={4}
                      placeholder="Share what you liked, disliked, and who this product is best suited for..."
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm font-body outline-none
                        focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all
                        resize-none ${inputBg}`}
                    />
                  </div>
                  <button
                    onClick={() => dispatch(addNotification({ type: 'success', title: 'Review submitted!', message: 'Thanks for your feedback.' }))}
                    className="px-6 py-2.5 bg-brand-500 hover:bg-brand-400 text-dark-950 font-semibold
                      text-sm rounded-xl transition-all active:scale-95 font-body"
                  >
                    Submit Review
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Related Products ── */}
        {related.length > 0 && (
          <section>
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-brand-500 mb-1">More like this</p>
                <h2 className={`font-display font-black text-2xl md:text-3xl ${primary}`}>Related Products</h2>
              </div>
              <Link to="/products" className={`text-sm font-body underline underline-offset-4 transition-colors ${subtle} hover:text-brand-400`}>
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map(p => {
                const avail  = selectAvailableStock(p.id, p.stock, cartItems)
                const inCart = cartItems.find(i => i.id === p.id)?.quantity ?? 0
                return (
                  <div key={p.id}
                    className={`group rounded-2xl border overflow-hidden card-glow transition-all duration-300
                      hover:-translate-y-1 hover:shadow-xl cursor-pointer ${relCardBg}`}
                    onClick={() => navigate(`/products/${p.id}`)}
                  >
                    <div className={`relative aspect-square overflow-hidden ${isDark ? 'bg-dark-900' : 'bg-slate-100'}`}>
                      <img src={p.image} alt={p.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      {inCart > 0 && (
                        <div className="absolute top-2 right-2 w-6 h-6 bg-brand-500 text-dark-950
                          text-xs font-bold rounded-full flex items-center justify-center font-mono">
                          {inCart}
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <p className={`text-[11px] font-mono uppercase tracking-widest ${subtle}`}>{p.category}</p>
                      <h3 className={`font-display font-semibold text-sm mt-0.5 line-clamp-1 ${primary}`}>{p.name}</h3>
                      <div className="flex items-center justify-between mt-2">
                        <span className={`font-display font-bold ${primary}`}>{formatPrice(p.price)}</span>
                        <span className={`text-xs font-mono ${avail === 0 ? 'text-red-400' : avail <= 5 ? 'text-amber-400' : 'text-brand-400'}`}>
                          {avail === 0 ? 'Sold out' : `${avail} left`}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

// ─── Star Picker (interactive) ────────────────────────────────────────────────
const StarPicker: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [hovered, setHovered] = useState(0)
  const [selected, setSelected] = useState(0)
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => setSelected(star)}
          className="transition-transform hover:scale-125 active:scale-110"
        >
          <svg
            className={`w-7 h-7 transition-all duration-150
              ${star <= (hovered || selected) ? 'fill-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]' : isDark ? 'fill-dark-700' : 'fill-slate-200'}`}
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      ))}
      {selected > 0 && (
        <span className={`ml-2 self-center text-sm font-mono ${isDark ? 'text-dark-400' : 'text-slate-500'}`}>
          {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][selected]}
        </span>
      )}
    </div>
  )
}