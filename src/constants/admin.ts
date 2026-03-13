import type { AdminOrder, AdminProduct, AdminUser } from "../types/Admin";

export const ADMIN_MOCK_ORDERS: AdminOrder[] = [
  { id: "ORD-001", userId: "USR-001", customer: "Arjun Mehta",  email: "arjun@mail.com",  productId: "PRD-001", product: "Mechanical Keyboard Pro", productImage: "⌨️", amount: 4999, quantity: 1, status: "delivered",  date: "2026-03-10", address: "12 MG Road, Delhi" },
  { id: "ORD-002", userId: "USR-002", customer: "Priya Singh",  email: "priya@mail.com",  productId: "PRD-002", product: "Wireless Earbuds X",      productImage: "🎧", amount: 1299, quantity: 2, status: "shipped",    date: "2026-03-11", address: "45 Park St, Mumbai" },
  { id: "ORD-003", userId: "USR-003", customer: "Rahul Verma",  email: "rahul@mail.com",  productId: "PRD-003", product: "4K Webcam Ultra",         productImage: "📷", amount: 3499, quantity: 1, status: "processing", date: "2026-03-12", address: "7 Anna Nagar, Chennai" },
  { id: "ORD-004", userId: "USR-004", customer: "Sneha Patel",  email: "sneha@mail.com",  productId: "PRD-004", product: "USB-C Hub 10-in-1",       productImage: "🔌", amount: 2199, quantity: 1, status: "pending",    date: "2026-03-12", address: "90 Ring Road, Ahmedabad" },
  { id: "ORD-005", userId: "USR-005", customer: "Vikram Nair",  email: "vikram@mail.com", productId: "PRD-005", product: "Ergonomic Mouse",         productImage: "🖱️", amount: 1799, quantity: 1, status: "cancelled",  date: "2026-03-09", address: "3 MG Road, Kochi" },
  { id: "ORD-006", userId: "USR-001", customer: "Arjun Mehta",  email: "arjun@mail.com",  productId: "PRD-006", product: "Monitor Arm Pro",         productImage: "🖥️", amount: 2899, quantity: 1, status: "delivered",  date: "2026-03-08", address: "12 MG Road, Delhi" },
  { id: "ORD-007", userId: "USR-006", customer: "Karan Shah",   email: "karan@mail.com",  productId: "PRD-001", product: "Mechanical Keyboard Pro", productImage: "⌨️", amount: 4999, quantity: 1, status: "pending",    date: "2026-03-13", address: "22 FC Road, Pune" },
  { id: "ORD-008", userId: "USR-007", customer: "Divya Menon",  email: "divya@mail.com",  productId: "PRD-002", product: "Wireless Earbuds X",      productImage: "🎧", amount: 1299, quantity: 3, status: "processing", date: "2026-03-13", address: "8 Residency Rd, Bangalore" },
];

export const ADMIN_MOCK_PRODUCTS: AdminProduct[] = [
  { id: "PRD-001", name: "Mechanical Keyboard Pro", category: "Peripherals", price: 4999, stock: 42,  sku: "KB-PRO-BLK", image: "⌨️", description: "Tactile mechanical switches with RGB backlight." },
  { id: "PRD-002", name: "Wireless Earbuds X",      category: "Audio",       price: 1299, stock: 128, sku: "EB-WL-WHT",  image: "🎧", description: "ANC earbuds with 30hr battery life." },
  { id: "PRD-003", name: "4K Webcam Ultra",          category: "Video",       price: 3499, stock: 17,  sku: "WC-4K-BLK",  image: "📷", description: "4K 60fps webcam with autofocus." },
  { id: "PRD-004", name: "USB-C Hub 10-in-1",        category: "Accessories", price: 2199, stock: 65,  sku: "HUB-10C-SLV",image: "🔌", description: "10-port hub with 4K HDMI and 100W PD." },
  { id: "PRD-005", name: "Ergonomic Mouse",          category: "Peripherals", price: 1799, stock: 8,   sku: "MS-ERG-BLK", image: "🖱️", description: "Vertical ergonomic mouse for all-day use." },
  { id: "PRD-006", name: "Monitor Arm Pro",          category: "Accessories", price: 2899, stock: 33,  sku: "MA-PRO-SLV", image: "🖥️", description: "Fully adjustable dual-monitor arm." },
];

export const ADMIN_MOCK_USERS: AdminUser[] = [
  { id: "USR-001", name: "Arjun Mehta",  email: "arjun@mail.com",  role: "customer",  totalOrders: 2, totalSpent: 7898, joined: "2025-11-01", status: "active"  },
  { id: "USR-002", name: "Priya Singh",  email: "priya@mail.com",  role: "customer",  totalOrders: 1, totalSpent: 1299, joined: "2025-12-15", status: "active"  },
  { id: "USR-003", name: "Rahul Verma",  email: "rahul@mail.com",  role: "customer",  totalOrders: 1, totalSpent: 3499, joined: "2026-01-03", status: "active"  },
  { id: "USR-004", name: "Sneha Patel",  email: "sneha@mail.com",  role: "customer",  totalOrders: 1, totalSpent: 2199, joined: "2026-01-20", status: "active"  },
  { id: "USR-005", name: "Vikram Nair",  email: "vikram@mail.com", role: "customer",  totalOrders: 1, totalSpent: 0,    joined: "2026-02-08", status: "blocked" },
  { id: "USR-006", name: "Karan Shah",   email: "karan@mail.com",  role: "customer",  totalOrders: 1, totalSpent: 4999, joined: "2026-03-01", status: "active"  },
  { id: "USR-007", name: "Divya Menon",  email: "divya@mail.com",  role: "customer",  totalOrders: 1, totalSpent: 3897, joined: "2026-03-10", status: "active"  },
  { id: "ADM-001", name: "Store Admin",  email: "admin@store.com", role: "admin",     totalOrders: 0, totalSpent: 0,    joined: "2025-06-01", status: "active"  },
];

export const PRODUCT_CATEGORIES = [
  "Peripherals", "Audio", "Video", "Accessories", "Displays", "Storage", "Networking",
];