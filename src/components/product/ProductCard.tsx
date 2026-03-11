import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Product } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { useAppDispatch, useAppSelector } from '@/store'
import { addToCart, selectAvailableStock } from '@/store/slices/cartSlice'
import { toggleWishlist } from '@/store/slices/productsSlice'
import { addNotification } from '@/store/slices/uiSlice'
import { formatPrice, discountPercent } from '@/utils/formatters'

interface ProductCardProps { product: Product }

const StarIcon = () => (
  <svg className="w-3.5 h-3.5 fill-amber-400" viewBox="0 0 20 20">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
)

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const navigate     = useNavigate()
  const dispatch     = useAppDispatch()
  const wishlist     = useAppSelector(s => s.products.wishlist)
  const cartItems    = useAppSelector(s => s.cart.items)
  const isDark       = useAppSelector(s => s.ui.theme) === 'dark'

  const isWishlisted  = wishlist.includes(product.id)
  const cartQty       = cartItems.find(i => i.id === product.id)?.quantity ?? 0
  const availStock    = selectAvailableStock(product.id, product.stock, cartItems)
  const discount      = product.originalPrice ? discountPercent(product.originalPrice, product.price) : null

  const cardBg    = isDark ? 'bg-dark-800 border-dark-700 hover:border-dark-600' : 'bg-white border-slate-200 hover:border-slate-300'
  const imgBg     = isDark ? 'bg-dark-900'  : 'bg-slate-50'
  const catColor  = isDark ? 'text-dark-400' : 'text-slate-400'
  const nameColor = isDark ? 'text-dark-100' : 'text-slate-900'
  const descColor = isDark ? 'text-dark-400' : 'text-slate-500'
  const ratingTxt = isDark ? 'text-dark-400' : 'text-slate-400'
  const strikeClr = isDark ? 'text-dark-500' : 'text-slate-400'
  const stockTxt  = availStock === 0 ? 'text-red-400' : availStock <= 5 ? 'text-amber-400' : 'text-brand-400'

  return (
    <div className={`group relative border rounded-2xl overflow-hidden card-glow
      transition-all duration-300 hover:shadow-xl hover:-translate-y-1 fade-slide-up ${cardBg}`}>

      {/* Image — click goes to detail page */}
      <div
        className={`relative overflow-hidden aspect-square cursor-pointer ${imgBg}`}
        onClick={() => navigate(`/products/${product.id}`)}
      >
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent
          opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Badges top-left */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.featured && <Badge variant="success">Featured</Badge>}
          {discount && <Badge variant="warning">-{discount}%</Badge>}
          {availStock === 0 && <Badge variant="danger">Sold Out</Badge>}
          {availStock > 0 && availStock <= 5 && <Badge variant="danger">Only {availStock} left</Badge>}
        </div>

        {/* Cart qty bubble — top-right when something is in cart */}
        {cartQty > 0 && (
          <div className="absolute top-3 right-12 w-6 h-6 bg-brand-500 text-dark-950
            text-[11px] font-bold rounded-full flex items-center justify-center font-mono
            shadow-lg shadow-brand-900/40 border-2 border-dark-800">
            {cartQty}
          </div>
        )}

        {/* Wishlist btn */}
        <button
          onClick={e => { e.stopPropagation(); dispatch(toggleWishlist(product.id)) }}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center
            border transition-all duration-200 hover:scale-110 active:scale-90
            ${isWishlisted
              ? 'bg-red-500/20 border-red-400/60 text-red-400'
              : isDark
                ? 'bg-dark-900/80 border-dark-700 text-dark-400 hover:border-red-500 hover:text-red-400 backdrop-blur'
                : 'bg-white/80 border-slate-200 text-slate-400 hover:border-red-400 hover:text-red-400 backdrop-blur'}`}
        >
          <svg className={`w-4 h-4 ${isWishlisted ? 'fill-red-500' : 'fill-none'}`}
            stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <div
          className="cursor-pointer"
          onClick={() => navigate(`/products/${product.id}`)}
        >
          <p className={`text-xs font-mono uppercase tracking-widest mb-1 ${catColor}`}>{product.category}</p>
          <h3 className={`font-display font-semibold leading-tight line-clamp-1 hover:text-brand-400 transition-colors ${nameColor}`}>
            {product.name}
          </h3>
          <p className={`text-xs font-body mt-1 line-clamp-2 leading-relaxed ${descColor}`}>{product.description}</p>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} style={{ opacity: i < Math.round(product.rating) ? 1 : 0.25 }}>
                <StarIcon />
              </span>
            ))}
          </div>
          <span className={`text-xs font-body ${ratingTxt}`}>
            {product.rating} ({product.reviewCount.toLocaleString()})
          </span>
        </div>

        {/* Stock indicator */}
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${availStock === 0 ? 'bg-red-400' : availStock <= 5 ? 'bg-amber-400' : 'bg-brand-400'}`} />
          <span className={`text-xs font-mono ${stockTxt}`}>
            {availStock === 0
              ? 'Out of stock'
              : cartQty > 0
                ? `${availStock} available · ${cartQty} in cart`
                : `${availStock} available`}
          </span>
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between pt-1">
          <div>
            <span className={`font-display text-lg font-bold ${nameColor}`}>{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <span className={`ml-2 text-xs line-through font-body ${strikeClr}`}>
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          <Button
            size="sm"
            onClick={() => {
              dispatch(addToCart(product))
              dispatch(addNotification({ type: 'success', message: `${product.name} added to cart` }))
            }}
            disabled={availStock === 0}
          >
            {availStock === 0 ? 'Sold Out' : 'Add'}
          </Button>
        </div>
      </div>
    </div>
  )
}