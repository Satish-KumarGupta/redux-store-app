# 🛒 Nexus Store — React + TypeScript + Redux Toolkit

A production-structured e-commerce frontend with Redux Toolkit state management, TypeScript, and Tailwind CSS.

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173)

### Demo Login
```
Email:    arjun@example.com
Password: demo1234
```

---

## 📁 Project Structure

```
src/
├── auth/                   # Auth pages & guards
│   ├── LoginPage.tsx       # Login form with demo autofill
│   ├── RegisterPage.tsx    # Registration form
│   └── ProtectedRoute.tsx  # Route guard component
│
├── components/
│   ├── ui/                 # Reusable UI primitives
│   │   ├── Badge.tsx
│   │   ├── Button.tsx
│   │   └── Input.tsx
│   ├── layout/             # App-level layout components
│   │   ├── Navbar.tsx
│   │   └── NotificationToast.tsx
│   └── product/            # Product-specific components
│       └── ProductCard.tsx
│
├── constants/              # Dummy data and app constants
│   ├── products.ts         # 8 mock products + categories
│   ├── users.ts            # Dummy users + demo credentials
│   └── nav.ts              # Navigation config
│
├── pages/                  # Route-level page components
│   ├── HomePage.tsx
│   ├── ProductsPage.tsx    # Filter, search, sort
│   ├── CartPage.tsx        # Cart management + checkout
│   ├── WishlistPage.tsx
│   └── ProfilePage.tsx
│
├── store/                  # Redux Toolkit store
│   ├── index.ts            # configureStore + typed hooks
│   └── slices/
│       ├── authSlice.ts    # Login/logout + async thunks
│       ├── cartSlice.ts    # Add/remove/quantity + localStorage
│       ├── productsSlice.ts# Filter, sort, wishlist
│       └── uiSlice.ts      # Sidebar, theme, notifications
│
├── types/                  # All TypeScript interfaces
│   └── index.ts
│
└── utils/                  # Pure helper functions
    ├── formatters.ts       # Price, dates, truncate, uid
    └── localStorage.ts     # Type-safe storage wrapper
```

---

## 🏪 Redux Store Slices

| Slice | State | Key Actions |
|-------|-------|-------------|
| `auth` | user, token, isLoading | `loginUser`, `logoutUser`, `updateUser` |
| `cart` | items (CartItem[]) | `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart` |
| `products` | items, filter, wishlist | `setFilter`, `resetFilter`, `toggleWishlist` |
| `ui` | sidebarOpen, theme, notifications | `addNotification`, `toggleTheme` |

### Typed Hooks
```ts
import { useAppDispatch, useAppSelector } from '@/store'

const dispatch = useAppDispatch()
const user = useAppSelector(s => s.auth.user)
```

---

## 🎨 Tech Stack

- **React 18** + **TypeScript** — UI & type safety
- **Redux Toolkit** — State management with slices
- **React Router v6** — Client-side routing
- **Tailwind CSS v3** — Utility-first styling
- **Vite** — Build tool

---

## ✨ Features

- ✅ Auth with async thunks and token persistence
- ✅ Protected routes
- ✅ Cart with localStorage persistence
- ✅ Product filtering, search, and sort
- ✅ Wishlist toggle
- ✅ Notification toasts via Redux
- ✅ Typed selectors (selectCartTotal, selectFilteredProducts)
- ✅ Dark-mode-first design system with Syne + DM Sans fonts
