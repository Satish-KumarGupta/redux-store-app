// store/orderSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Order, ShippingAddress, PaymentMethod, OrderItem } from "@/types";
import { storage } from "@/utils/localStorage";
import { uid } from "@/utils/formatters";

interface OrdersState {
  orders: Order[];
}

const ORDERS_KEY = "nexus_orders";

const initialState: OrdersState = {
  orders: storage.get<Order[]>(ORDERS_KEY) ?? [],
};

const persist = (orders: Order[]) => storage.set(ORDERS_KEY, orders);
const ordersSlice = createSlice({
    name: 'orders',
    initialState,
    reducers: {
      placeOrder(
        state,
        action: PayloadAction<{
          userId: string
          items: OrderItem[]
          shipping: ShippingAddress
          paymentMethod: PaymentMethod
          total: number
        }>
      ) {
        const now = new Date()
        const delivery = new Date(now)
        delivery.setDate(delivery.getDate() + 5)
  
        const order: Order = {
          id: `ORD-${uid().toUpperCase()}`,
          userId: action.payload.userId,
          items: action.payload.items,
          shipping: action.payload.shipping,
          paymentMethod: action.payload.paymentMethod,
          total: action.payload.total,
          status: 'placed',
          placedAt: now.toISOString(),
          estimatedDelivery: delivery.toISOString(),
        }
  
        state.orders.unshift(order)
        persist(state.orders)
      },
  
      cancelOrder(state, action: PayloadAction<string>) {
        const order = state.orders.find(o => o.id === action.payload)
        if (order && order.status === 'placed') {
          order.status = 'cancelled'
          persist(state.orders)
        }
      },
    },
  })
  
  export const { placeOrder, cancelOrder } = ordersSlice.actions
  export default ordersSlice.reducer
  
  // Selector — orders for a specific user
  export const selectUserOrders = (orders: Order[], userId: string) =>
    orders?.filter(o => o.userId === userId)