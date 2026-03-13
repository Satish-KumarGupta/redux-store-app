// ─── Product ──────────────────────────────────────────────────────────────────
export interface Product {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  category: string
  image: string
  rating: number
  reviewCount: number
  stock: number
  tags: string[]
  featured?: boolean
}

// ─── Cart ─────────────────────────────────────────────────────────────────────
export interface CartItem extends Product {
  quantity: number
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  role: 'admin' | 'user' | 'master-admin'
  createdAt: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

// ─── Notification ─────────────────────────────────────────────────────────────
export type NotificationType = 'success' | 'error' | 'info' | 'warning'

export interface Notification {
  id: string
  type: NotificationType
  message: string
  title?: string
}

// ─── UI State ─────────────────────────────────────────────────────────────────
export interface UIState {
  sidebarOpen: boolean
  theme: 'light' | 'dark'
  notifications: Notification[]
}

// ─── Filter ───────────────────────────────────────────────────────────────────
export interface ProductFilter {
  category: string | null
  minPrice: number | null
  maxPrice: number | null
  search: string
  sortBy: 'price-asc' | 'price-desc' | 'rating' | 'newest'
}

// ─── Order ────────────────────────────────────────────────────────────────────
export interface ShippingAddress {
  fullName: string
  phone: string
  email: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  pincode: string
}

export interface OrderItem {
  productId: string
  name: string
  image: string
  price: number
  quantity: number
  category: string
}

export type OrderStatus = 'placed' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
export type PaymentMethod = 'cod' | 'upi' | 'card'

export interface Order {
  id: string
  userId: string
  items: OrderItem[]
  shipping: ShippingAddress
  paymentMethod: PaymentMethod
  total: number
  status: OrderStatus
  placedAt: string
  estimatedDelivery: string
}