import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/store'
import { logoutUser } from '@/store/slices/authSlice'
import { toggleTheme } from '@/store/slices/uiSlice'
import { selectCartCount } from '@/store/slices/cartSlice'

// ─── Icons ────────────────────────────────────────────────────────────────────
const MenuIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
  </svg>
)
const CloseIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
)
const SunIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round"
      d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 7a5 5 0 100 10A5 5 0 0012 7z" />
  </svg>
)
const MoonIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round"
      d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
  </svg>
)

const navIcons: Record<string, React.ReactNode> = {
  Home: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  ),
  Products: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  ),
  Cart: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  Wishlist: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  ),
  Profile: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
}

// ─── Component ────────────────────────────────────────────────────────────────
export const Navbar: React.FC = () => {
  const dispatch      = useAppDispatch()
  const navigate      = useNavigate()
  const location      = useLocation()
  const { isAuthenticated, user } = useAppSelector(s => s.auth)
  const cartItems     = useAppSelector(s => s.cart.items)
  const cartCount     = selectCartCount(cartItems)
  const wishlistCount = useAppSelector(s => s.products.wishlist.length)
  const theme         = useAppSelector(s => s.ui.theme)

  const [mobileOpen, setMobileOpen] = useState(false)

  // Sync theme class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
  }, [theme])

  // Close on route change
  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const handleLogout = async () => {
    await dispatch(logoutUser())
    navigate('/auth/login')
  }

  const isDark = theme === 'dark'

  const navLinks = [
    { to: '/',         label: 'Home' },
    { to: '/products', label: 'Products' },
    { to: '/cart',     label: 'Cart',     badge: cartCount },
    { to: '/wishlist', label: 'Wishlist', badge: wishlistCount },
    ...(isAuthenticated ? [{ to: '/profile', label: 'Profile', badge: 0 }] : []),
  ]

  /* shared classes */
  const navbarBg = isDark
    ? 'bg-dark-950/80 border-dark-800'
    : 'bg-white/80 border-slate-200'

  const linkActive = isDark
    ? 'text-brand-400 bg-brand-950/30'
    : 'text-brand-600 bg-brand-50'

  const linkIdle = isDark
    ? 'text-dark-400 hover:text-dark-100 hover:bg-dark-800'
    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'

  const drawerBg = isDark
    ? 'bg-dark-900 border-dark-700'
    : 'bg-white border-slate-200'

  const iconBtn = isDark
    ? 'text-dark-400 hover:text-dark-100 hover:bg-dark-800'
    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'

  return (
    <>
      {/* ── Top Navbar ────────────────────────────────────────────────── */}
      <nav className={`sticky top-0 z-50 backdrop-blur-xl border-b transition-colors duration-300 ${navbarBg}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group flex-shrink-0">
              <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center
                group-hover:bg-brand-400 transition-colors">
                <span className="font-display font-black text-dark-950 text-sm">N</span>
              </div>
              <span className={`font-display font-bold text-lg tracking-tight transition-colors
                ${isDark ? 'text-dark-100' : 'text-slate-900'}`}>
                Nexus<span className="text-brand-500">.</span>
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ to, label, badge }) => (
                <Link key={to} to={to}
                  className={`relative px-4 py-2 text-sm font-body font-medium rounded-lg transition-all duration-200
                    ${location.pathname === to ? linkActive : linkIdle}`}
                >
                  {label}
                  {badge !== undefined && badge > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-500 text-dark-950
                      text-[10px] font-bold rounded-full flex items-center justify-center font-mono">
                      {badge > 9 ? '9+' : badge}
                    </span>
                  )}
                </Link>
              ))}
            </div>

            {/* Right */}
            <div className="flex items-center gap-2">

              {/* Theme Toggle — always visible */}
              <button
                onClick={() => dispatch(toggleTheme())}
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className={`p-2 rounded-lg transition-all duration-200 active:scale-90 ${iconBtn}`}
              >
                <span className={`transition-all duration-300 block
                  ${isDark ? 'rotate-0 opacity-100' : 'rotate-180 opacity-0 absolute'}`}>
                  <SunIcon />
                </span>
                <span className={`transition-all duration-300 block
                  ${!isDark ? 'rotate-0 opacity-100' : 'rotate-180 opacity-0 absolute'}`}>
                  <MoonIcon />
                </span>
              </button>

              {/* Desktop auth */}
              <div className="hidden md:flex items-center gap-3">
                {isAuthenticated ? (
                  <>
                    <Link to="/profile" className="flex items-center gap-2 group">
                      <div className="w-8 h-8 rounded-full bg-brand-900 border border-brand-700
                        flex items-center justify-center">
                        <span className="text-sm font-display font-bold text-brand-400">
                          {user?.name[0]}
                        </span>
                      </div>
                      <span className={`text-sm font-body transition-colors
                        ${isDark ? 'text-dark-300 group-hover:text-dark-100' : 'text-slate-600 group-hover:text-slate-900'}`}>
                        {user?.name.split(' ')[0]}
                      </span>
                    </Link>
                    <button onClick={handleLogout}
                      className="text-sm text-dark-500 hover:text-red-400 font-body transition-colors px-2 py-1">
                      Logout
                    </button>
                  </>
                ) : (
                  <Link to="/auth/login"
                    className="bg-brand-500 hover:bg-brand-400 text-dark-950 font-semibold
                      text-sm px-4 py-2 rounded-lg transition-colors font-body">
                    Sign In
                  </Link>
                )}
              </div>

              {/* Mobile cart shortcut */}
              <Link to="/cart" className={`relative md:hidden p-2 rounded-lg transition-all ${iconBtn}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-brand-500 text-dark-950
                    text-[10px] font-bold rounded-full flex items-center justify-center font-mono">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>

              {/* Hamburger */}
              <button
                onClick={() => setMobileOpen(o => !o)}
                className={`md:hidden p-2 rounded-lg transition-all duration-200 active:scale-95 ${iconBtn}`}
                aria-label="Toggle menu"
              >
                {mobileOpen ? <CloseIcon /> : <MenuIcon />}
              </button>
            </div>

          </div>
        </div>
      </nav>

      {/* ── Mobile Overlay ─────────────────────────────────────────────── */}
      <div
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-40 backdrop-blur-sm transition-opacity duration-300 md:hidden
          ${isDark ? 'bg-dark-950/70' : 'bg-slate-900/40'}
          ${mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
      />

      {/* ── Drawer ─────────────────────────────────────────────────────── */}
      <aside className={`fixed top-0 right-0 h-full w-72 z-50 md:hidden
        border-l shadow-2xl flex flex-col
        transition-transform duration-300 ease-in-out
        ${drawerBg}
        ${mobileOpen ? 'translate-x-0' : 'translate-x-full'}`}>

        {/* Drawer header */}
        <div className={`flex items-center justify-between px-5 py-4 border-b
          ${isDark ? 'border-dark-800' : 'border-slate-100'}`}>
          <Link to="/" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
            <div className="w-7 h-7 bg-brand-500 rounded-lg flex items-center justify-center">
              <span className="font-display font-black text-dark-950 text-xs">N</span>
            </div>
            <span className={`font-display font-bold text-base tracking-tight
              ${isDark ? 'text-dark-100' : 'text-slate-900'}`}>
              Nexus<span className="text-brand-500">.</span>
            </span>
          </Link>
          <button onClick={() => setMobileOpen(false)}
            className={`p-1.5 rounded-lg transition-all ${iconBtn}`}>
            <CloseIcon />
          </button>
        </div>

        {/* User card */}
        {isAuthenticated && user && (
          <div className={`mx-4 mt-4 p-4 rounded-2xl flex items-center gap-3 border
            ${isDark ? 'bg-dark-800 border-dark-700' : 'bg-slate-50 border-slate-200'}`}>
            <div className="w-10 h-10 rounded-full bg-brand-900 border-2 border-brand-700
              flex items-center justify-center flex-shrink-0">
              <span className="font-display font-bold text-brand-400">{user.name[0]}</span>
            </div>
            <div className="min-w-0">
              <p className={`font-display font-semibold text-sm truncate
                ${isDark ? 'text-dark-100' : 'text-slate-900'}`}>{user.name}</p>
              <p className={`font-body text-xs truncate
                ${isDark ? 'text-dark-500' : 'text-slate-400'}`}>{user.email}</p>
            </div>
          </div>
        )}

        {/* Nav links */}
        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          <p className={`text-[10px] font-mono uppercase tracking-widest px-3 pb-2
            ${isDark ? 'text-dark-600' : 'text-slate-400'}`}>Navigation</p>
          {navLinks.map(({ to, label, badge }) => {
            const isActive = location.pathname === to
            return (
              <Link key={to} to={to}
                className={`flex items-center justify-between px-3 py-3 rounded-xl
                  font-body font-medium text-sm transition-all duration-200 group
                  ${isActive
                    ? isDark
                      ? 'bg-brand-500/15 text-brand-400 border border-brand-700/40'
                      : 'bg-brand-50 text-brand-600 border border-brand-200'
                    : isDark
                      ? 'text-dark-400 hover:text-dark-100 hover:bg-dark-800'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                  }`}
              >
                <span className="flex items-center gap-3">
                  <span className={isActive
                    ? 'text-brand-400'
                    : isDark ? 'text-dark-600 group-hover:text-dark-400' : 'text-slate-400 group-hover:text-slate-600'
                  }>{navIcons[label]}</span>
                  {label}
                </span>
                {badge !== undefined && badge > 0 && (
                  <span className="w-5 h-5 bg-brand-500 text-dark-950 text-[10px] font-bold
                    rounded-full flex items-center justify-center font-mono flex-shrink-0">
                    {badge > 9 ? '9+' : badge}
                  </span>
                )}
              </Link>
            )
          })}

          {/* Theme toggle inside drawer */}
          <div className={`mt-4 pt-4 border-t ${isDark ? 'border-dark-800' : 'border-slate-100'}`}>
            <p className={`text-[10px] font-mono uppercase tracking-widest px-3 pb-2
              ${isDark ? 'text-dark-600' : 'text-slate-400'}`}>Preferences</p>
            <button
              onClick={() => dispatch(toggleTheme())}
              className={`w-full flex items-center justify-between px-3 py-3 rounded-xl
                font-body font-medium text-sm transition-all
                ${isDark
                  ? 'text-dark-400 hover:text-dark-100 hover:bg-dark-800'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}
            >
              <span className="flex items-center gap-3">
                {isDark ? <SunIcon /> : <MoonIcon />}
                {isDark ? 'Light Mode' : 'Dark Mode'}
              </span>
              {/* pill toggle */}
              <div className={`w-10 h-5 rounded-full relative transition-colors duration-300
                ${isDark ? 'bg-dark-700' : 'bg-brand-400'}`}>
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-300
                  ${isDark ? 'left-0.5' : 'left-5'}`} />
              </div>
            </button>
          </div>
        </nav>

        {/* Footer */}
        <div className={`px-4 py-4 border-t space-y-2
          ${isDark ? 'border-dark-800' : 'border-slate-100'}`}>
          {isAuthenticated ? (
            <button onClick={handleLogout}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl
                text-sm font-body font-medium transition-all duration-200
                ${isDark
                  ? 'text-dark-400 hover:text-red-400 hover:bg-red-950/30'
                  : 'text-slate-500 hover:text-red-500 hover:bg-red-50'}`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Sign Out
            </button>
          ) : (
            <Link to="/auth/login"
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl
                bg-brand-500 hover:bg-brand-400 text-dark-950 font-semibold text-sm font-body transition-colors">
              Sign In
            </Link>
          )}
          <p className={`text-center text-[10px] font-mono
            ${isDark ? 'text-dark-700' : 'text-slate-300'}`}>Nexus Store v1.0.0</p>
        </div>
      </aside>
    </>
  )
}