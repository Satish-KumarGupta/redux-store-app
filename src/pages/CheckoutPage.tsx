import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/store'
import { clearCart, selectCartTotal } from '@/store/slices/cartSlice'
import { placeOrder } from '@/store/slices/ordersSlice'
import { addNotification } from '@/store/slices/uiSlice'
import { ShippingAddress, PaymentMethod, OrderItem } from '@/types'
import { formatPrice } from '@/utils/formatters'

// ─── Small helpers ────────────────────────────────────────────────────────────
const Field: React.FC<{
  label: string
  required?: boolean
  error?: string
  children: React.ReactNode
}> = ({ label, required, error, children }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-sm font-body font-medium text-[var(--text-secondary)]">
      {label} {required && <span className="text-red-400">*</span>}
    </label>
    {children}
    {error && <p className="text-xs text-red-400 font-body">{error}</p>}
  </div>
)

const inputCls = `w-full px-4 py-2.5 rounded-xl border text-sm font-body outline-none
  focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all
  bg-[var(--bg-surface)] border-[var(--border)] text-[var(--text-primary)]
  placeholder-[var(--text-muted)]`

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
  'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
  'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh',
  'Uttarakhand','West Bengal','Delhi','Jammu & Kashmir','Ladakh',
]

const STEPS = ['Cart Review', 'Shipping', 'Payment', 'Confirm']

type FormErrors = Partial<Record<keyof ShippingAddress, string>>

const validate = (addr: ShippingAddress): FormErrors => {
  const errors: FormErrors = {}
  if (!addr.fullName.trim())     errors.fullName     = 'Full name is required'
  if (!addr.phone.match(/^\d{10}$/)) errors.phone    = 'Enter a valid 10-digit phone number'
  if (!addr.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errors.email = 'Enter a valid email'
  if (!addr.addressLine1.trim()) errors.addressLine1 = 'Address is required'
  if (!addr.city.trim())         errors.city         = 'City is required'
  if (!addr.state)               errors.state        = 'State is required'
  if (!addr.pincode.match(/^\d{6}$/)) errors.pincode = 'Enter a valid 6-digit pincode'
  return errors
}

// ─── Step components ──────────────────────────────────────────────────────────

const StepCartReview: React.FC<{
  isDark: boolean
  onNext: () => void
}> = ({ isDark, onNext }) => {
  const items    = useAppSelector(s => s.cart.items)
  const total    = selectCartTotal(items)
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="font-display text-2xl text-[var(--text-primary)] mb-4">Your cart is empty</p>
        <button onClick={() => navigate('/products')}
          className="text-brand-400 underline font-body">Browse Products</button>
      </div>
    )
  }

  const cardBg = isDark ? 'bg-dark-800 border-dark-700' : 'bg-white border-slate-200'
  const muted  = isDark ? 'text-dark-400' : 'text-slate-500'
  const primary = isDark ? 'text-dark-100' : 'text-slate-900'

  return (
    <div className="space-y-4">
      <h2 className={`font-display font-bold text-xl ${primary}`}>Review Your Cart</h2>
      <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
        {items.map((item, i) => (
          <div key={item.id}
            className={`flex items-center gap-4 px-5 py-4
              ${i < items.length - 1 ? `border-b ${isDark ? 'border-dark-700' : 'border-slate-100'}` : ''}`}>
            <img src={item.image} alt={item.name}
              className={`w-14 h-14 rounded-xl object-cover flex-shrink-0
                ${isDark ? 'bg-dark-900' : 'bg-slate-100'}`} />
            <div className="flex-1 min-w-0">
              <p className={`font-display font-semibold text-sm truncate ${primary}`}>{item.name}</p>
              <p className={`text-xs font-body ${muted}`}>{item.category}</p>
              <p className="text-xs font-mono text-brand-400 mt-0.5">Qty: {item.quantity}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <p className={`font-display font-bold ${primary}`}>{formatPrice(item.price * item.quantity)}</p>
              <p className={`text-xs font-body ${muted}`}>{formatPrice(item.price)} each</p>
            </div>
          </div>
        ))}

        {/* Total row */}
        <div className={`flex items-center justify-between px-5 py-4 border-t
          ${isDark ? 'border-dark-700 bg-dark-900/50' : 'border-slate-100 bg-slate-50'}`}>
          <span className={`font-body font-semibold ${primary}`}>Order Total</span>
          <span className="font-display font-black text-xl text-brand-400">{formatPrice(total)}</span>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button onClick={onNext}
          className="flex items-center gap-2 px-7 py-3 bg-brand-500 hover:bg-brand-400
            text-dark-950 font-display font-bold rounded-xl transition-all active:scale-95">
          Continue to Shipping
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}

const StepShipping: React.FC<{
  address: ShippingAddress
  onChange: (a: ShippingAddress) => void
  errors: FormErrors
  onNext: () => void
  onBack: () => void
}> = ({ address, onChange, errors, onNext, onBack }) => {
  const set = (key: keyof ShippingAddress) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      onChange({ ...address, [key]: e.target.value })

  return (
    <div className="space-y-6">
      <h2 className="font-display font-bold text-xl text-[var(--text-primary)]">Shipping Details</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Full Name" required error={errors.fullName}>
          <input className={inputCls} placeholder="Arjun Mehta" value={address.fullName} onChange={set('fullName')} />
        </Field>
        <Field label="Phone Number" required error={errors.phone}>
          <input className={inputCls} placeholder="9876543210" maxLength={10} value={address.phone} onChange={set('phone')} />
        </Field>
        <Field label="Email Address" required error={errors.email}>
          <input className={inputCls} type="email" placeholder="you@example.com" value={address.email} onChange={set('email')} />
        </Field>
        <Field label="Pincode" required error={errors.pincode}>
          <input className={inputCls} placeholder="110001" maxLength={6} value={address.pincode} onChange={set('pincode')} />
        </Field>
      </div>

      <Field label="Address Line 1" required error={errors.addressLine1}>
        <input className={inputCls} placeholder="House / Flat no., Street, Area" value={address.addressLine1} onChange={set('addressLine1')} />
      </Field>
      <Field label="Address Line 2 (optional)">
        <input className={inputCls} placeholder="Landmark, Nearby location" value={address.addressLine2 ?? ''} onChange={set('addressLine2')} />
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="City" required error={errors.city}>
          <input className={inputCls} placeholder="New Delhi" value={address.city} onChange={set('city')} />
        </Field>
        <Field label="State" required error={errors.state}>
          <select className={inputCls} value={address.state} onChange={set('state')}>
            <option value="">Select state</option>
            {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
      </div>

      <div className="flex justify-between pt-2">
        <button onClick={onBack}
          className="flex items-center gap-2 px-5 py-3 rounded-xl border font-body font-medium text-sm
            transition-all border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <button onClick={onNext}
          className="flex items-center gap-2 px-7 py-3 bg-brand-500 hover:bg-brand-400
            text-dark-950 font-display font-bold rounded-xl transition-all active:scale-95">
          Continue to Payment
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}

const StepPayment: React.FC<{
  method: PaymentMethod
  onChange: (m: PaymentMethod) => void
  isDark: boolean
  onNext: () => void
  onBack: () => void
}> = ({ method, onChange, isDark, onNext, onBack }) => {
  const options: { id: PaymentMethod; label: string; desc: string; icon: string }[] = [
    { id: 'cod',  label: 'Cash on Delivery', desc: 'Pay when your order arrives',          icon: '💵' },
    { id: 'upi',  label: 'UPI',              desc: 'GPay, PhonePe, Paytm, etc.',           icon: '📱' },
    { id: 'card', label: 'Credit / Debit Card', desc: 'Visa, Mastercard, RuPay',           icon: '💳' },
  ]

  const primary = isDark ? 'text-dark-100' : 'text-slate-900'
  const muted   = isDark ? 'text-dark-400' : 'text-slate-500'

  return (
    <div className="space-y-6">
      <h2 className={`font-display font-bold text-xl ${primary}`}>Payment Method</h2>

      <div className="space-y-3">
        {options.map(opt => (
          <button key={opt.id} onClick={() => onChange(opt.id)}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl border text-left
              transition-all duration-200
              ${method === opt.id
                ? 'border-brand-500 bg-brand-500/10 ring-2 ring-brand-500/20'
                : isDark
                  ? 'border-dark-700 bg-dark-800 hover:border-dark-600'
                  : 'border-slate-200 bg-white hover:border-slate-300'}`}
          >
            <span className="text-2xl flex-shrink-0">{opt.icon}</span>
            <div className="flex-1 min-w-0">
              <p className={`font-display font-semibold ${primary}`}>{opt.label}</p>
              <p className={`text-xs font-body ${muted}`}>{opt.desc}</p>
            </div>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0
              ${method === opt.id ? 'border-brand-500 bg-brand-500' : isDark ? 'border-dark-600' : 'border-slate-300'}`}>
              {method === opt.id && <div className="w-2 h-2 rounded-full bg-dark-950" />}
            </div>
          </button>
        ))}
      </div>

      {/* UPI input */}
      {method === 'upi' && (
        <div className="fade-slide-up">
          <Field label="UPI ID">
            <input className={inputCls} placeholder="yourname@upi" />
          </Field>
        </div>
      )}

      {/* Card inputs */}
      {method === 'card' && (
        <div className="fade-slide-up space-y-4">
          <Field label="Card Number">
            <input className={inputCls} placeholder="1234 5678 9012 3456" maxLength={19} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Expiry Date">
              <input className={inputCls} placeholder="MM / YY" maxLength={7} />
            </Field>
            <Field label="CVV">
              <input className={inputCls} placeholder="•••" maxLength={3} type="password" />
            </Field>
          </div>
          <Field label="Name on Card">
            <input className={inputCls} placeholder="ARJUN MEHTA" />
          </Field>
        </div>
      )}

      <div className="flex justify-between pt-2">
        <button onClick={onBack}
          className="flex items-center gap-2 px-5 py-3 rounded-xl border font-body font-medium text-sm
            transition-all border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <button onClick={onNext}
          className="flex items-center gap-2 px-7 py-3 bg-brand-500 hover:bg-brand-400
            text-dark-950 font-display font-bold rounded-xl transition-all active:scale-95">
          Review Order
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}

const StepConfirm: React.FC<{
  address: ShippingAddress
  method: PaymentMethod
  isDark: boolean
  onBack: () => void
  onPlace: () => void
  placing: boolean
}> = ({ address, method, isDark, onBack, onPlace, placing }) => {
  const items   = useAppSelector(s => s.cart.items)
  const total   = selectCartTotal(items)
  const primary = isDark ? 'text-dark-100' : 'text-slate-900'
  const muted   = isDark ? 'text-dark-400' : 'text-slate-500'
  const cardBg  = isDark ? 'bg-dark-800 border-dark-700' : 'bg-white border-slate-200'
  const rowBg   = isDark ? 'bg-dark-900 border-dark-700' : 'bg-slate-50 border-slate-200'

  const payLabel: Record<PaymentMethod, string> = {
    cod: '💵 Cash on Delivery', upi: '📱 UPI', card: '💳 Credit / Debit Card'
  }

  return (
    <div className="space-y-6">
      <h2 className={`font-display font-bold text-xl ${primary}`}>Confirm Your Order</h2>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Shipping summary */}
        <div className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">📦</span>
            <h3 className={`font-display font-bold ${primary}`}>Shipping To</h3>
          </div>
          {[
            { label: 'Name',    value: address.fullName },
            { label: 'Phone',   value: address.phone },
            { label: 'Email',   value: address.email },
            { label: 'Address', value: [address.addressLine1, address.addressLine2].filter(Boolean).join(', ') },
            { label: 'City',    value: `${address.city}, ${address.state} — ${address.pincode}` },
          ].map(row => (
            <div key={row.label} className={`flex gap-3 text-sm py-2 border-b last:border-0
              ${isDark ? 'border-dark-700' : 'border-slate-100'}`}>
              <span className={`w-16 flex-shrink-0 font-body ${muted}`}>{row.label}</span>
              <span className={`font-body font-medium ${primary}`}>{row.value}</span>
            </div>
          ))}
        </div>

        {/* Payment + items */}
        <div className="space-y-4">
          <div className={`rounded-2xl border p-5 ${cardBg}`}>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">💳</span>
              <h3 className={`font-display font-bold ${primary}`}>Payment</h3>
            </div>
            <p className={`font-body font-medium ${primary}`}>{payLabel[method]}</p>
          </div>

          <div className={`rounded-2xl border p-5 ${cardBg}`}>
            <h3 className={`font-display font-bold mb-3 ${primary}`}>
              Items ({items.reduce((s, i) => s + i.quantity, 0)})
            </h3>
            <div className="space-y-2">
              {items.map(item => (
                <div key={item.id} className={`flex items-center gap-3 p-2 rounded-xl ${rowBg} border`}>
                  <img src={item.image} alt={item.name}
                    className={`w-10 h-10 rounded-lg object-cover flex-shrink-0 ${isDark ? 'bg-dark-800' : 'bg-slate-200'}`} />
                  <span className={`flex-1 text-sm font-body truncate ${primary}`}>{item.name}</span>
                  <span className="text-xs font-mono text-brand-400 flex-shrink-0">×{item.quantity}</span>
                  <span className={`text-sm font-display font-bold flex-shrink-0 ${primary}`}>
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className={`flex justify-between items-center mt-4 pt-4 border-t
              ${isDark ? 'border-dark-700' : 'border-slate-100'}`}>
              <span className={`font-body font-semibold ${primary}`}>Total</span>
              <span className="font-display font-black text-xl text-brand-400">{formatPrice(total)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-2">
        <button onClick={onBack}
          className="flex items-center gap-2 px-5 py-3 rounded-xl border font-body font-medium text-sm
            transition-all border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <button onClick={onPlace} disabled={placing}
          className="flex items-center gap-2 px-8 py-3 bg-brand-500 hover:bg-brand-400
            text-dark-950 font-display font-bold rounded-xl transition-all active:scale-95
            disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-brand-900/30">
          {placing
            ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            : <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>}
          {placing ? 'Placing Order…' : 'Place Order'}
        </button>
      </div>
    </div>
  )
}

// ─── Main CheckoutPage ────────────────────────────────────────────────────────
export const CheckoutPage: React.FC = () => {
  const navigate  = useNavigate()
  const dispatch  = useAppDispatch()
  const isDark    = useAppSelector(s => s.ui.theme) === 'dark'
  const cartItems = useAppSelector(s => s.cart.items)
  const user      = useAppSelector(s => s.auth.user)
  const total     = selectCartTotal(cartItems)

  const [step, setStep]       = useState(0)
  const [placing, setPlacing] = useState(false)

  const [address, setAddress] = useState<ShippingAddress>({
    fullName:     user?.name  ?? '',
    phone:        '',
    email:        user?.email ?? '',
    addressLine1: '',
    addressLine2: '',
    city:         '',
    state:        '',
    pincode:      '',
  })
  const [errors, setErrors]     = useState<FormErrors>({})
  const [method, setMethod]     = useState<PaymentMethod>('cod')

  const bg      = isDark ? 'bg-dark-950' : 'bg-slate-50'
  const cardBg  = isDark ? 'bg-dark-900 border-dark-800' : 'bg-white border-slate-200'
  const primary = isDark ? 'text-dark-100' : 'text-slate-900'
  const muted   = isDark ? 'text-dark-500' : 'text-slate-400'

  const handleShippingNext = () => {
    const errs = validate(address)
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setErrors({})
    setStep(2)
  }

  const handlePlaceOrder = async () => {
    debugger
    if (!user) { navigate('/auth/login'); return }
    setPlacing(true)
    await new Promise(r => setTimeout(r, 1200))

    const orderItems: OrderItem[] = cartItems.map(item => ({
      productId: item.id,
      name:      item.name,
      image:     item.image,
      price:     item.price,
      quantity:  item.quantity,
      category:  item.category,
    }))

    dispatch(placeOrder({
      userId:        user.id,
      items:         orderItems,
      shipping:      address,
      paymentMethod: method,
      total,
    }))

    dispatch(clearCart())
    dispatch(addNotification({
      type:    'success',
      title:   'Order Placed! 🎉',
      message: 'Your order has been confirmed. Track it on your profile.',
    }))

    setPlacing(false)
    navigate('/profile')
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${bg}`}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Header */}
        <div className="mb-10">
          <p className="text-xs font-mono uppercase tracking-widest text-brand-500 mb-1">Checkout</p>
          <h1 className={`font-display font-black text-3xl ${primary}`}>Complete Your Order</h1>
        </div>

        {/* Step progress */}
        <div className={`rounded-2xl border p-5 mb-8 ${cardBg}`}>
          <div className="flex items-center justify-between">
            {STEPS.map((label, i) => (
              <React.Fragment key={label}>
                <div className="flex flex-col items-center gap-1.5">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm
                    font-mono font-bold transition-all duration-300 border-2
                    ${i < step
                      ? 'bg-brand-500 border-brand-500 text-dark-950'
                      : i === step
                        ? 'border-brand-500 text-brand-400 bg-brand-500/10'
                        : isDark
                          ? 'border-dark-600 text-dark-600'
                          : 'border-slate-300 text-slate-400'}`}>
                    {i < step ? '✓' : i + 1}
                  </div>
                  <span className={`text-[11px] font-mono hidden sm:block
                    ${i <= step ? 'text-brand-400' : muted}`}>
                    {label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-3 rounded-full transition-all duration-500
                    ${i < step ? 'bg-brand-500' : isDark ? 'bg-dark-700' : 'bg-slate-200'}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Order total pill */}
        <div className="flex justify-end mb-6">
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm
            ${isDark ? 'border-dark-700 bg-dark-800' : 'border-slate-200 bg-white'}`}>
            <span className={`font-body ${muted}`}>
              {cartItems.reduce((s, i) => s + i.quantity, 0)} items
            </span>
            <span className={isDark ? 'text-dark-600' : 'text-slate-300'}>·</span>
            <span className="font-display font-bold text-brand-400">{formatPrice(total)}</span>
          </div>
        </div>

        {/* Step content */}
        <div className={`rounded-2xl border p-6 sm:p-8 ${cardBg}`}>
          {step === 0 && (
            <StepCartReview isDark={isDark} onNext={() => setStep(1)} />
          )}
          {step === 1 && (
            <StepShipping
              address={address}
              onChange={setAddress}
              errors={errors}
              onNext={handleShippingNext}
              onBack={() => setStep(0)}
            />
          )}
          {step === 2 && (
            <StepPayment
              method={method}
              onChange={setMethod}
              isDark={isDark}
              onNext={() => setStep(3)}
              onBack={() => setStep(1)}
            />
          )}
          {step === 3 && (
            <StepConfirm
              address={address}
              method={method}
              isDark={isDark}
              onBack={() => setStep(2)}
              onPlace={handlePlaceOrder}
              placing={placing}
            />
          )}
        </div>

      </div>
    </div>
  )
}