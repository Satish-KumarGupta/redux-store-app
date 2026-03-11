import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Product, ProductFilter } from '@/types'
import { PRODUCTS } from '@/constants/products'

interface ProductsState {
  items: Product[]
  filter: ProductFilter
  wishlist: string[]
}

const initialState: ProductsState = {
  items: PRODUCTS,
  filter: {
    category: null,
    minPrice: null,
    maxPrice: null,
    search: '',
    sortBy: 'newest',
  },
  wishlist: [],
}

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setFilter(state, action: PayloadAction<Partial<ProductFilter>>) {
      state.filter = { ...state.filter, ...action.payload }
    },

    resetFilter(state) {
      state.filter = initialState.filter
    },

    toggleWishlist(state, action: PayloadAction<string>) {
      const idx = state.wishlist.indexOf(action.payload)
      if (idx === -1) {
        state.wishlist.push(action.payload)
      } else {
        state.wishlist.splice(idx, 1)
      }
    },
  },
})

// ─── Selectors ────────────────────────────────────────────────────────────────
export const selectFilteredProducts = (state: ProductsState): Product[] => {
  let results = [...state.items]
  const { category, minPrice, maxPrice, search, sortBy } = state.filter

  if (category) results = results.filter(p => p.category === category)
  if (minPrice !== null) results = results.filter(p => p.price >= minPrice)
  if (maxPrice !== null) results = results.filter(p => p.price <= maxPrice)
  if (search) {
    const q = search.toLowerCase()
    results = results.filter(
      p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    )
  }

  switch (sortBy) {
    case 'price-asc':  results.sort((a, b) => a.price - b.price); break
    case 'price-desc': results.sort((a, b) => b.price - a.price); break
    case 'rating':     results.sort((a, b) => b.rating - a.rating); break
    default: break // newest = default order
  }

  return results
}

export const { setFilter, resetFilter, toggleWishlist } = productsSlice.actions
export default productsSlice.reducer
