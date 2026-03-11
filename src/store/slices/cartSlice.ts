import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { CartItem, Product } from "@/types";
import { storage, STORAGE_KEYS } from "@/utils/localStorage";
import { clamp } from "@/utils/formatters";

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: storage.get<CartItem[]>(STORAGE_KEYS.CART) ?? [],
};

const persist = (items: CartItem[]) => storage.set(STORAGE_KEYS.CART, items);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<Product>) {
      const existing = state.items.find((i) => i.id === action.payload.id);
      if (existing) {
        existing.quantity = clamp(
          existing.quantity + 1,
          1,
          action.payload.stock
        );
      } else {
        state.items.push({ ...action.payload, quantity: 1 });
      }
      persist(state.items);
    },

    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.id !== action.payload);
      persist(state.items);
    },

    updateQuantity(
      state,
      action: PayloadAction<{ id: string; quantity: number }>
    ) {
      const item = state.items.find((i) => i.id === action.payload.id);
      if (item) {
        if (action.payload.quantity <= 0) {
          state.items = state.items.filter((i) => i.id !== item.id);
        } else {
          item.quantity = clamp(action.payload.quantity, 1, item.stock);
        }
      }
      persist(state.items);
    },

    clearCart(state) {
      state.items = [];
      persist(state.items);
    },
  },
});

// ─── Selectors ────────────────────────────────────────────────────────────────
export const selectCartTotal = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const selectCartCount = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + item.quantity, 0);

export const selectAvailableStock = (
  productId: string,
  originalStock: number,
  cartItems: CartItem[]
): number => {
  const inCart = cartItems.find((i) => i.id === productId)?.quantity ?? 0;
  return Math.max(0, originalStock - inCart);
};

export const { addToCart, removeFromCart, updateQuantity, clearCart } =
  cartSlice.actions;
export default cartSlice.reducer;
