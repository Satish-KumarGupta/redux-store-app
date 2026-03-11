/**
 * Type-safe localStorage helpers
 */
export const storage = {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : null
    } catch {
      return null
    }
  },

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // quota exceeded or private browsing
    }
  },

  remove(key: string): void {
    localStorage.removeItem(key)
  },

  clear(): void {
    localStorage.clear()
  },
}

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  CART:       'cart_items',
  WISHLIST:   'wishlist_ids',
  THEME:      'ui_theme',
} as const
