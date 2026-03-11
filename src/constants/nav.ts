export interface NavItem {
  label: string
  path: string
  icon: string
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home',     path: '/',         icon: 'home' },
  { label: 'Products', path: '/products', icon: 'grid' },
  { label: 'Cart',     path: '/cart',     icon: 'shopping-cart' },
  { label: 'Wishlist', path: '/wishlist', icon: 'heart' },
  { label: 'Profile',  path: '/profile',  icon: 'user' },
]
