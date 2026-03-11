import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/store'
import { addToCart, selectAvailableStock } from '@/store/slices/cartSlice'
import { toggleWishlist } from '@/store/slices/productsSlice'
import { addNotification } from '@/store/slices/uiSlice'
import { formatPrice, discountPercent } from '@/utils/formatters'
import { Product } from '@/types'

const ArrowBtn: React.FC<{ onClick: () => void; dir: 'left' | 'right' }> = ({ onClick, dir }) => (
  <button onClick={onClick}
    className="w-10 h-10 rounded-full flex items-center justify-center border transition-all
      duration-200 active:scale-90 bg-[var(--bg-card)] border-[var(--border)]
      hover:border-brand-500 hover:text-brand-400 text-[var(--text-secondary)]">
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
      {dir === 'left'
        ? <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        : <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />}
    </svg>
  </button>
)

const SlideCard: React.FC<{
  product: Product
  animClass: string
  isWishlisted: boolean
  isDark: boolean
  cartQty: number
  availStock: number
  onWishlist: () => void
  onCart: () => void
  onNavigate: () => void
}> = ({ product, animClass, isWishlisted, isDark, cartQty, availStock, onWishlist, onCart, onNavigate }) => {
  const discount = product.originalPrice ? discountPercent(product.originalPrice, product.price) : null

  const stockLabel = availStock === 0
    ? { text: 'Out of Stock', cls: 'text-red-400', dot: 'bg-red-400' }
    : availStock <= 5
    ? { text: `${availStock} left`, cls: 'text-amber-400', dot: 'bg-amber-400' }
    : { text: `${availStock} available`, cls: 'text-brand-400', dot: 'bg-brand-400' }

  return (
    <div className={`${animClass} w-full`}>
      <div className={`relative overflow-hidden rounded-3xl border card-glow transition-all duration-300
        grid md:grid-cols-2 min-h-[420px] md:min-h-[380px]
        ${isDark ? 'bg-dark-800 border-dark-700' : 'bg-white border-slate-200'}`}>

        {/* Left — image */}
        <div
          className={`relative overflow-hidden min-h-[260px] md:min-h-0 cursor-pointer
            ${isDark ? 'bg-dark-900' : 'bg-slate-50'}`}
          onClick={onNavigate}
        >
          <img src={product.image} alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent
            md:bg-gradient-to-r md:from-transparent md:to-black/10" />

          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {product.featured && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold uppercase
                tracking-widest bg-brand-500/90 text-dark-950 backdrop-blur">★ Featured</span>
            )}
            {discount && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold
                bg-amber-500/90 text-dark-950 backdrop-blur">-{discount}%</span>
            )}
          </div>

          {/* Cart qty bubble */}
          {cartQty > 0 && (
            <div className="absolute top-4 right-14 w-7 h-7 bg-brand-500 text-dark-950
              text-xs font-bold rounded-full flex items-center justify-center font-mono
              shadow-lg border-2 border-dark-800">
              {cartQty}
            </div>
          )}

          <button onClick={e => { e.stopPropagation(); onWishlist() }}
            className={`absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center
              border backdrop-blur transition-all duration-200 hover:scale-110 active:scale-90
              ${isWishlisted
                ? 'bg-red-500/20 border-red-500/60 text-red-400'
                : 'bg-black/20 border-white/20 text-white hover:border-red-400 hover:text-red-400'}`}
          >
            <svg className={`w-4 h-4 ${isWishlisted ? 'fill-red-500' : 'fill-none'}`}
              stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>

        {/* Right — content */}
        <div className="flex flex-col justify-center p-7 md:p-10 gap-4 stagger">
          <div className="fade-slide-up">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-brand-500">
              {product.category}
            </span>
            <h2
              className={`font-display font-black text-2xl md:text-3xl mt-1 leading-tight cursor-pointer
                hover:text-brand-400 transition-colors
                ${isDark ? 'text-dark-50' : 'text-slate-900'}`}
              onClick={onNavigate}
            >
              {product.name}
            </h2>
          </div>

          <p className={`fade-slide-up text-sm font-body leading-relaxed line-clamp-2
            ${isDark ? 'text-dark-400' : 'text-slate-500'}`}>
            {product.description}
          </p>

          {/* Stars */}
          <div className="fade-slide-up flex items-center gap-2">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <svg key={i}
                  className={`w-3.5 h-3.5 ${i < Math.round(product.rating) ? 'fill-amber-400' : isDark ? 'fill-dark-700' : 'fill-slate-200'}`}
                  viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className={`text-xs font-body ${isDark ? 'text-dark-400' : 'text-slate-400'}`}>
              {product.rating} ({product.reviewCount.toLocaleString()} reviews)
            </span>
          </div>

          {/* Stock */}
          <div className="fade-slide-up flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full animate-pulse ${stockLabel.dot}`} />
            <span className={`text-xs font-mono ${stockLabel.cls}`}>{stockLabel.text}</span>
            {cartQty > 0 && (
              <span className={`text-xs font-body ${isDark ? 'text-dark-500' : 'text-slate-400'}`}>
                · {cartQty} in cart
              </span>
            )}
          </div>

          {/* Tags */}
          <div className="fade-slide-up flex flex-wrap gap-2">
            {product.tags.slice(0, 3).map(tag => (
              <span key={tag} className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono border
                ${isDark ? 'bg-dark-900 border-dark-700 text-dark-400' : 'bg-slate-50 border-slate-200 text-slate-500'}`}>
                #{tag}
              </span>
            ))}
          </div>

          {/* Price + CTA */}
          <div className="fade-slide-up flex items-center gap-4 pt-1">
            <div>
              <span className={`font-display font-black text-2xl ${isDark ? 'text-dark-50' : 'text-slate-900'}`}>
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <span className={`ml-2 text-sm line-through font-body ${isDark ? 'text-dark-500' : 'text-slate-400'}`}>
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>
            <div className="ml-auto flex gap-2">
              <button
                onClick={onNavigate}
                className={`px-4 py-2.5 rounded-xl text-sm font-body font-medium border transition-all active:scale-95
                  ${isDark ? 'border-dark-600 text-dark-300 hover:border-brand-500 hover:text-brand-400' : 'border-slate-300 text-slate-600 hover:border-brand-500 hover:text-brand-600'}`}
              >
                Details
              </button>
              <button
                onClick={onCart}
                disabled={availStock === 0}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-400
                  text-dark-950 font-semibold text-sm font-body transition-all duration-200 active:scale-95
                  disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand-900/30"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {availStock === 0 ? 'Sold Out' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export const ProductSlider: React.FC = () => {
  const navigate   = useNavigate()
  const dispatch   = useAppDispatch()
  const products   = useAppSelector(s => s.products.items).slice(0, 6)
  const wishlist   = useAppSelector(s => s.products.wishlist)
  const cartItems  = useAppSelector(s => s.cart.items)
  const isDark     = useAppSelector(s => s.ui.theme) === 'dark'

  const [current, setCurrent]     = useState(0)
  const [animClass, setAnimClass] = useState('slide-in-right')
  const [paused, setPaused]       = useState(false)
  const timerRef                  = useRef<ReturnType<typeof setInterval> | null>(null)

  const go = useCallback((next: number, dir: 'left' | 'right' = 'right') => {
    setAnimClass(dir === 'right' ? 'slide-in-right' : 'slide-in-left')
    setCurrent((next + products.length) % products.length)
  }, [products.length])

  const prev = () => go(current - 1, 'left')
  const next = useCallback(() => go(current + 1, 'right'), [current, go])

  useEffect(() => {
    if (paused) return
    timerRef.current = setInterval(next, 4500)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [next, paused])

  const product = products[current]
  if (!product) return null

  const cartQty    = cartItems.find(i => i.id === product.id)?.quantity ?? 0
  const availStock = selectAvailableStock(product.id, product.stock, cartItems)

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <SlideCard
        key={`${product.id}-${animClass}`}
        product={product}
        animClass={animClass}
        isWishlisted={wishlist.includes(product.id)}
        isDark={isDark}
        cartQty={cartQty}
        availStock={availStock}
        onWishlist={() => dispatch(toggleWishlist(product.id))}
        onCart={() => {
          dispatch(addToCart(product))
          dispatch(addNotification({ type: 'success', message: `${product.name} added to cart` }))
        }}
        onNavigate={() => navigate(`/products/${product.id}`)}
      />

      {/* Controls */}
      <div className="flex items-center justify-between mt-5 px-1">
        <div className="flex items-center gap-2">
          {products.map((_, i) => (
            <button key={i}
              onClick={() => go(i, i > current ? 'right' : 'left')}
              className={`rounded-full transition-all duration-300
                ${i === current
                  ? 'w-6 h-2 bg-brand-500'
                  : `w-2 h-2 hover:bg-brand-700 ${isDark ? 'bg-dark-700' : 'bg-slate-300'}`}`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <ArrowBtn dir="left"  onClick={prev} />
          <ArrowBtn dir="right" onClick={next} />
        </div>
      </div>
    </div>
  )
}