import React from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/store'
import { toggleWishlist } from '@/store/slices/productsSlice'
import { addToCart } from '@/store/slices/cartSlice'
import { addNotification } from '@/store/slices/uiSlice'
import { Button } from '@/components/ui/Button'
import { formatPrice } from '@/utils/formatters'

export const WishlistPage: React.FC = () => {
  const dispatch = useAppDispatch()
  const { items, wishlist } = useAppSelector(s => s.products)
  const wishlisted = items.filter(p => wishlist.includes(p.id))

  if (wishlisted.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <div className="w-20 h-20 bg-dark-800 rounded-full flex items-center justify-center
          mx-auto mb-6 border border-dark-700">
          <span className="text-3xl">♡</span>
        </div>
        <h2 className="font-display font-black text-3xl text-dark-100 mb-3">No saved items</h2>
        <p className="text-dark-400 font-body mb-8">Tap the heart on any product to save it here.</p>
        <Link to="/products">
          <Button size="lg">Explore Products</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <p className="font-mono text-xs text-brand-500 uppercase tracking-widest mb-1">Saved</p>
        <h1 className="font-display font-black text-4xl text-dark-50">Wishlist</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {wishlisted.map(product => (
          <div
            key={product.id}
            className="bg-dark-800 border border-dark-700 rounded-2xl overflow-hidden
              hover:border-dark-600 transition-all duration-300 group"
          >
            <div className="relative aspect-square overflow-hidden bg-dark-900">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <button
                onClick={() => dispatch(toggleWishlist(product.id))}
                className="absolute top-3 right-3 w-8 h-8 bg-red-900/80 rounded-full
                  flex items-center justify-center text-red-400 hover:bg-red-800 transition-colors"
              >
                ♥
              </button>
            </div>
            <div className="p-4">
              <p className="text-xs text-dark-500 font-mono uppercase tracking-widest">{product.category}</p>
              <h3 className="font-display font-semibold text-dark-100 mt-0.5">{product.name}</h3>
              <p className="font-display font-bold text-lg text-brand-400 mt-2 mb-3">
                {formatPrice(product.price)}
              </p>
              <Button
                fullWidth
                size="sm"
                onClick={() => {
                  dispatch(addToCart(product))
                  dispatch(addNotification({ type: 'success', message: `${product.name} added to cart` }))
                }}
              >
                Add to Cart
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
