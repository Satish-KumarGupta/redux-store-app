import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { AppDispatch, RootState } from '@/store/index'
import type { Product } from '@/types'
import type { AdminOrder, AdminUser, AdminView, OrderStatus } from '@/types/Admin'
import { ADMIN_MOCK_ORDERS, ADMIN_MOCK_USERS } from '@/constants/admin'
import { adminAddProduct, adminUpdateProduct, adminDeleteProduct } from './productsSlice'

// ─── State ────────────────────────────────────────────────────────────────────
// Products are NOT stored here — they live in productsSlice.items
// Admin reads products via selectAllProducts from productsSlice.

interface AdminState {
  orders: AdminOrder[]
  users: AdminUser[]
  currentView: AdminView
  selectedUserId: string | null
  selectedOrderId: string | null
  editingProduct: Product | null  // form state only, not the product list
}

const STATUS_FLOW: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered']

const initialState: AdminState = {
  orders: ADMIN_MOCK_ORDERS,
  users: ADMIN_MOCK_USERS,
  currentView: 'dashboard',
  selectedUserId: null,
  selectedOrderId: null,
  editingProduct: null,
}

// ─── Slice ────────────────────────────────────────────────────────────────────

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {

    setAdminView(state, action: PayloadAction<AdminView>) {
      state.currentView = action.payload
      state.selectedUserId = null
      state.selectedOrderId = null
    },

    // ── Orders ────────────────────────────────────────────────────────────────

    advanceOrderStatus(state, action: PayloadAction<string>) {
      const order = state.orders.find((o) => o.id === action.payload)
      if (!order) return
      const idx = STATUS_FLOW.indexOf(order.status)
      if (idx !== -1 && idx < STATUS_FLOW.length - 1) {
        order.status = STATUS_FLOW[idx + 1]
      }
    },

    setOrderStatus(state, action: PayloadAction<{ id: string; status: OrderStatus }>) {
      const order = state.orders.find((o) => o.id === action.payload.id)
      if (order) order.status = action.payload.status
    },

    selectOrder(state, action: PayloadAction<string | null>) {
      state.selectedOrderId = action.payload
    },

    // ── Product form state (the list itself lives in productsSlice) ───────────

    setEditingProduct(state, action: PayloadAction<Product | null>) {
      state.editingProduct = action.payload
    },

    clearEditingProduct(state) {
      state.editingProduct = null
    },

    // ── Users ─────────────────────────────────────────────────────────────────

    toggleUserStatus(state, action: PayloadAction<string>) {
      const user = state.users.find((u) => u.id === action.payload)
      if (user) user.status = user.status === 'active' ? 'blocked' : 'active'
    },

    updateUserRole(state, action: PayloadAction<{ id: string; role: AdminUser['role'] }>) {
      const user = state.users.find((u) => u.id === action.payload.id)
      if (user) user.role = action.payload.role
    },

    selectUser(state, action: PayloadAction<string | null>) {
      state.selectedUserId = action.payload
    },
  },
})

export const {
  setAdminView,
  advanceOrderStatus, setOrderStatus, selectOrder,
  setEditingProduct, clearEditingProduct,
  toggleUserStatus, updateUserRole, selectUser,
} = adminSlice.actions

// ─── Thunks — product writes go to productsSlice ─────────────────────────────
// This is the bridge: admin dispatches here → productsSlice.items updates →
// ProductsPage / HomePage / ProductDetailPage all re-render automatically.

export const adminAdd = (product: Product) => (dispatch: AppDispatch) => {
  dispatch(adminAddProduct(product))
}

export const adminUpdate = (product: Product) => (dispatch: AppDispatch) => {
  dispatch(adminUpdateProduct(product))
  dispatch(adminSlice.actions.clearEditingProduct())
}

export const adminDelete = (id: string) => (dispatch: AppDispatch) => {
  dispatch(adminDeleteProduct(id))
}

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectAdminOrders     = (s: RootState) => s.admin.orders
export const selectAdminUsers      = (s: RootState) => s.admin.users
export const selectAdminView       = (s: RootState) => s.admin.currentView
export const selectEditingProduct  = (s: RootState) => s.admin.editingProduct
export const selectSelectedOrderId = (s: RootState) => s.admin.selectedOrderId
export const selectSelectedUserId  = (s: RootState) => s.admin.selectedUserId

export default adminSlice.reducer