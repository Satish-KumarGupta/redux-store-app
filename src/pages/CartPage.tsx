import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/store'
import { removeFromCart, updateQuantity, clearCart, selectCartTotal } from '@/store/slices/cartSlice'
import { Button } from '@/components/ui/Button'
import { formatPrice } from '@/utils/formatters'

export const CartPage: React.FC = () => {
  const dispatch  = useAppDispatch()
  const navigate  = useNavigate()
  const items     = useAppSelector(s => s.cart.items)
  const total     = selectCartTotal(items)
  const isDark    = useAppSelector(s => s.ui.theme) === 'dark'
  const isAuth    = useAppSelector(s => s.auth.isAuthenticated)

  const cardBg  = isDark ? 'bg-dark-800 border-dark-700 hover:border-dark-600' : 'bg-white border-slate-200 hover:border-slate-300'
  const summBg  = isDark ? 'bg-dark-800 border-dark-700' : 'bg-white border-slate-200'
  const primary = isDark ? 'text-dark-100' : 'text-slate-900'
  const muted   = isDark ? 'text-dark-400' : 'text-slate-500'
  const subtle  = isDark ? 'text-dark-500' : 'text-slate-400'
  const divider = isDark ? 'border-dark-700' : 'border-slate-100'
  const ctrlBg  = isDark ? 'bg-dark-900 border-dark-700 text-dark-200' : 'bg-slate-100 border-slate-200 text-slate-700'
  const imgBg   = isDark ? 'bg-dark-900' : 'bg-slate-100'

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border
          ${isDark ? 'bg-dark-800 border-dark-700' : 'bg-white border-slate-200'}`}>
          <span className="text-3xl">🛒</span>
        </div>
        <h2 className={`font-display font-black text-3xl mb-3 ${primary}`}>Your cart is empty</h2>
        <p className={`font-body mb-8 ${muted}`}>Looks like you haven't added anything yet.</p>
        <Link to="/products"><Button size="lg">Browse Products</Button></Link>
      </div>
    )
  }

  const handleCheckout = () => {
    if (!isAuth) { navigate('/auth/login'); return }
    navigate('/checkout')
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="font-mono text-xs text-brand-500 uppercase tracking-widest mb-1">Your</p>
          <h1 className={`font-display font-black text-4xl ${primary}`}>
            Cart <span className={`text-2xl ${subtle}`}>({items.length})</span>
          </h1>
        </div>
        <Button variant="ghost" size="sm" onClick={() => dispatch(clearCart())}>Clear all</Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map(item => (
            <div key={item.id}
              className={`border rounded-2xl p-4 flex gap-4 transition-colors ${cardBg}`}>
              <img src={item.image} alt={item.name}
                className={`w-20 h-20 rounded-xl object-cover flex-shrink-0 ${imgBg}`} />
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-mono uppercase tracking-widest ${subtle}`}>{item.category}</p>
                <h3 className={`font-display font-semibold truncate ${primary}`}>{item.name}</h3>
                <p className="font-display font-bold text-brand-400 mt-1">{formatPrice(item.price)}</p>
              </div>
              <div className="flex flex-col items-end justify-between gap-2 flex-shrink-0">
                <button onClick={() => dispatch(removeFromCart(item.id))}
                  className={`text-sm transition-colors ${subtle} hover:text-red-400`}>✕</button>
                <div className={`flex items-center gap-2 border rounded-lg px-2 py-1 ${ctrlBg}`}>
                  <button
                    onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))}
                    className="w-5 text-center font-mono text-sm hover:text-brand-400 transition-colors">−</button>
                  <span className="w-5 text-center font-mono text-sm">{item.quantity}</span>
                  <button
                    onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}
                    className="w-5 text-center font-mono text-sm hover:text-brand-400 transition-colors">+</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className={`rounded-2xl border p-6 sticky top-24 ${summBg}`}>
            <h2 className={`font-display font-bold text-xl mb-5 ${primary}`}>Order Summary</h2>

            <div className="space-y-3 mb-5">
              {items.map(item => (
                <div key={item.id} className="flex justify-between text-sm font-body">
                  <span className={`truncate mr-2 ${muted}`}>{item.name} × {item.quantity}</span>
                  <span className={`flex-shrink-0 ${primary}`}>{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className={`border-t pt-4 mb-4 ${divider}`}>
              <div className="flex justify-between text-sm mb-1.5">
                <span className={muted}>Subtotal</span>
                <span className={primary}>{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className={muted}>Shipping</span>
                <span className="text-brand-400 font-body">
                  {total >= 5000 ? 'Free' : formatPrice(99)}
                </span>
              </div>
              {total < 5000 && (
                <p className={`text-xs font-body mt-2 ${subtle}`}>
                  Add {formatPrice(5000 - total)} more for free shipping
                </p>
              )}
            </div>

            <div className={`flex justify-between font-display font-bold border-t pt-4 mb-6 ${divider}`}>
              <span className={`text-lg ${primary}`}>Total</span>
              <span className="text-xl text-brand-400">
                {formatPrice(total >= 5000 ? total : total + 99)}
              </span>
            </div>

            <Button fullWidth size="lg" onClick={handleCheckout}>
              {isAuth ? 'Proceed to Checkout' : 'Sign In to Checkout'}
            </Button>

            <Link to="/products"
              className={`block text-center text-sm font-body mt-4 underline underline-offset-2
                transition-colors ${subtle} hover:text-brand-400`}>
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}