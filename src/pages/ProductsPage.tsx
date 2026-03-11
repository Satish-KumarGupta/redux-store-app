import React from 'react'
import { useAppDispatch, useAppSelector } from '@/store'
import { setFilter, resetFilter, selectFilteredProducts } from '@/store/slices/productsSlice'
import { ProductCard } from '@/components/product/ProductCard'
import { Button } from '@/components/ui/Button'
import { CATEGORIES } from '@/constants/products'

export const ProductsPage: React.FC = () => {
  const dispatch = useAppDispatch()
  const filter = useAppSelector(s => s.products.filter)
  const productsState = useAppSelector(s => s.products)
  const filtered = selectFilteredProducts(productsState)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <p className="font-mono text-xs text-brand-500 uppercase tracking-widest mb-1">Catalogue</p>
        <h1 className="font-display font-black text-4xl text-dark-50">All Products</h1>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-8 items-center">
        {/* Categories */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(cat => {
            const active = (cat === 'All' && !filter.category) || filter.category === cat
            return (
              <button
                key={cat}
                onClick={() => dispatch(setFilter({ category: cat === 'All' ? null : cat }))}
                className={`px-4 py-2 text-sm rounded-full font-body font-medium transition-all duration-200
                  ${active
                    ? 'bg-brand-500 text-dark-950'
                    : 'bg-dark-800 text-dark-400 hover:text-dark-200 border border-dark-700 hover:border-dark-600'
                  }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        <div className="flex-1 min-w-[200px]">
          <input
            type="search"
            placeholder="Search products…"
            value={filter.search}
            onChange={e => dispatch(setFilter({ search: e.target.value }))}
            className="w-full bg-dark-800 border border-dark-700 rounded-xl px-4 py-2 text-sm
              font-body text-dark-100 placeholder-dark-500 focus:outline-none focus:border-brand-500
              focus:ring-2 focus:ring-brand-500/20 transition-all"
          />
        </div>

        <select
          value={filter.sortBy}
          onChange={e => dispatch(setFilter({ sortBy: e.target.value as never }))}
          className="bg-dark-800 border border-dark-700 rounded-xl px-4 py-2 text-sm font-body
            text-dark-300 focus:outline-none focus:border-brand-500 cursor-pointer"
        >
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low → High</option>
          <option value="price-desc">Price: High → Low</option>
          <option value="rating">Top Rated</option>
        </select>

        <Button variant="ghost" size="sm" onClick={() => dispatch(resetFilter())}>
          Reset
        </Button>
      </div>

      {/* Results count */}
      <p className="text-sm text-dark-500 font-body mb-6">
        {filtered.length} product{filtered.length !== 1 ? 's' : ''} found
      </p>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 text-dark-500">
          <p className="font-display text-2xl mb-2">No products found</p>
          <p className="font-body text-sm mb-6">Try adjusting your filters</p>
          <Button variant="secondary" onClick={() => dispatch(resetFilter())}>
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  )
}
