// ─── Extends your existing types/index.ts ────────────────────────────────────
// Add these to your types/index.ts OR keep in types/Admin.ts

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type UserRole = "customer" | "admin" | "master-admin";

export type AdminView =
  | "dashboard"
  | "orders"
  | "products"
  | "users"
  | "analytics";

// ─── Status Step Flow ─────────────────────────────────────────────────────────
// pending → processing → shipped → delivered (or cancelled at any step)

export interface StatusStep {
  status: OrderStatus;
  label: string;
  icon: string;
  color: string;
  bg: string;
  step: number; // 0-based index in flow
}

export const ORDER_FLOW: StatusStep[] = [
  { status: "pending",    label: "Pending",    icon: "🕐", color: "#f59e0b", bg: "#fef3c7", step: 0 },
  { status: "processing", label: "Processing", icon: "⚙️",  color: "#3b82f6", bg: "#dbeafe", step: 1 },
  { status: "shipped",    label: "Shipped",    icon: "🚚", color: "#8b5cf6", bg: "#ede9fe", step: 2 },
  { status: "delivered",  label: "Delivered",  icon: "✅", color: "#10b981", bg: "#d1fae5", step: 3 },
];

export interface AdminOrder {
  id: string;
  userId: string;
  customer: string;
  email: string;
  productId: string;
  product: string;
  productImage: string;
  amount: number;
  quantity: number;
  status: OrderStatus;
  date: string;
  address?: string;
}

export interface AdminProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  sku: string;
  image: string;
  description?: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  totalOrders: number;
  totalSpent: number;
  joined: string;
  status: "active" | "blocked";
  avatar?: string;
}