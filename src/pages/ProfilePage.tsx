// import React from 'react'
// import { Navigate } from 'react-router-dom'
// import { useAppSelector } from '@/store'
// import { Badge } from '@/components/ui/Badge'
// import { formatDate } from '@/utils/formatters'

// export const ProfilePage: React.FC = () => {
//   const { user, isAuthenticated } = useAppSelector(s => s.auth)
//   const cartCount = useAppSelector(s => s.cart.items.length)
//   const wishlistCount = useAppSelector(s => s.products.wishlist.length)

//   if (!isAuthenticated || !user) return <Navigate to="/auth/login" replace />

//   const stats = [
//     { label: 'Cart Items',    value: cartCount },
//     { label: 'Wishlist',      value: wishlistCount },
//     { label: 'Orders Placed', value: 7 },
//   ]

//   return (
//     <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
//       {/* Profile Card */}
//       <div className="bg-dark-800 border border-dark-700 rounded-3xl overflow-hidden mb-6">
//         {/* Banner */}
//         <div className="h-28 bg-gradient-to-r from-brand-900/60 via-dark-800 to-dark-900
//           relative border-b border-dark-700">
//           <div className="absolute inset-0"
//             style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #166534 1px, transparent 0)', backgroundSize: '24px 24px', opacity: 0.3 }}
//           />
//         </div>

//         <div className="px-8 pb-8">
//           <div className="-mt-10 mb-6 flex items-end justify-between">
//             <div className="w-20 h-20 rounded-2xl bg-brand-900 border-4 border-dark-800
//               flex items-center justify-center overflow-hidden">
//               <span className="font-display font-black text-3xl text-brand-400">
//                 {user.name[0]}
//               </span>
//             </div>
//             <Badge variant={user.role === 'admin' ? 'warning' : 'success'} size="md">
//               {user.role}
//             </Badge>
//           </div>

//           <h1 className="font-display font-black text-3xl text-dark-50 mb-1">{user.name}</h1>
//           <p className="font-body text-dark-400 text-sm mb-1">{user.email}</p>
//           <p className="font-mono text-xs text-dark-600">
//             Member since {formatDate(user.createdAt)}
//           </p>
//         </div>
//       </div>

//       {/* Stats */}
//       <div className="grid grid-cols-3 gap-4 mb-6">
//         {stats.map(s => (
//           <div
//             key={s.label}
//             className="bg-dark-800 border border-dark-700 rounded-2xl p-5 text-center
//               hover:border-dark-600 transition-colors"
//           >
//             <p className="font-display font-black text-3xl text-brand-400">{s.value}</p>
//             <p className="font-body text-xs text-dark-400 mt-1">{s.label}</p>
//           </div>
//         ))}
//       </div>

//       {/* Info Grid */}
//       <div className="bg-dark-800 border border-dark-700 rounded-2xl p-6">
//         <h2 className="font-display font-bold text-xl text-dark-100 mb-4">Account Details</h2>
//         <div className="space-y-4">
//           {[
//             { label: 'Full Name',  value: user.name },
//             { label: 'Email',      value: user.email },
//             { label: 'User ID',    value: user.id },
//             { label: 'Role',       value: user.role },
//             { label: 'Joined',     value: formatDate(user.createdAt) },
//           ].map(row => (
//             <div key={row.label} className="flex justify-between items-center
//               border-b border-dark-700/50 pb-4 last:border-0 last:pb-0">
//               <span className="text-sm font-body text-dark-400">{row.label}</span>
//               <span className="text-sm font-mono text-dark-200">{row.value}</span>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   )
// }

import React, { useState } from "react";
import { Navigate, Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/store";
import { cancelOrder, selectUserOrders } from "@/store/slices/ordersSlice";
import { addNotification } from "@/store/slices/uiSlice";
import { formatDate, formatPrice } from "@/utils/formatters";
import { Order, PaymentMethod } from "@/types";

// ─── Constants ────────────────────────────────────────────────────────────────
const STATUS_STYLES: Record<string, string> = {
  placed: "bg-blue-900/40 text-blue-400 border border-blue-700/40",
  confirmed: "bg-brand-900/40 text-brand-400 border border-brand-700/40",
  shipped: "bg-purple-900/40 text-purple-400 border border-purple-700/40",
  delivered: "bg-green-900/40 text-green-400 border border-green-700/40",
  cancelled: "bg-red-900/40 text-red-400 border border-red-700/40",
};

const STATUS_STEPS = ["placed", "confirmed", "shipped", "delivered"];

const PAY_LABEL: Record<PaymentMethod, string> = {
  cod: "💵 Cash on Delivery",
  upi: "📱 UPI",
  card: "💳 Credit / Debit Card",
};

// ─── Order Card ───────────────────────────────────────────────────────────────
const OrderCard: React.FC<{ order: Order; isDark: boolean }> = ({
  order,
  isDark,
}) => {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);

  const cardBg = isDark
    ? "bg-dark-800 border-dark-700"
    : "bg-white border-slate-200";
  const innerBg = isDark
    ? "bg-dark-900 border-dark-800"
    : "bg-slate-50 border-slate-100";
  const rowBg = isDark
    ? "bg-dark-800 border-dark-700"
    : "bg-white border-slate-200";
  const primary = isDark ? "text-dark-100" : "text-slate-900";
  const muted = isDark ? "text-dark-400" : "text-slate-500";
  const subtle = isDark ? "text-dark-500" : "text-slate-400";
  const divider = isDark ? "border-dark-700" : "border-slate-100";

  const stepIdx = STATUS_STEPS.indexOf(order.status);
  const isCancelled = order.status === "cancelled";
  const totalQty = order.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div
      className={`rounded-2xl border overflow-hidden transition-all duration-300 ${cardBg}`}
    >
      {/* ── Collapsed header — always visible ── */}
      <button onClick={() => setOpen((o) => !o)} className="w-full text-left">
        <div
          className={`flex flex-wrap items-center justify-between gap-3 px-5 py-4
          transition-colors hover:bg-white/5`}
        >
          {/* Left: order id + date */}
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0
              text-lg ${isDark ? "bg-dark-900" : "bg-slate-100"}`}
            >
              📦
            </div>
            <div className="min-w-0">
              <p className={`font-mono font-bold text-sm ${primary}`}>
                {order.id}
              </p>
              <p className={`text-xs font-body ${subtle}`}>
                {formatDate(order.placedAt)}
              </p>
            </div>
          </div>

          {/* Right: status + total + chevron */}
          <div className="flex items-center gap-3 flex-wrap flex-shrink-0">
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold capitalize
              ${STATUS_STYLES[order.status]}`}
            >
              {order.status}
            </span>
            <div className="text-right">
              <p className="font-display font-bold text-brand-400">
                {formatPrice(order.total)}
              </p>
              <p className={`text-xs font-body ${subtle}`}>
                {totalQty} item{totalQty > 1 ? "s" : ""}
              </p>
            </div>
            <svg
              className={`w-4 h-4 flex-shrink-0 transition-transform duration-300 ${subtle}
                ${open ? "rotate-180" : "rotate-0"}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>

        {/* Item image strip — visible when collapsed */}
        {!open && (
          <div className={`flex gap-2 px-5 pb-4`}>
            {order.items.slice(0, 5).map((item) => (
              <img
                key={item.productId}
                src={item.image}
                alt={item.name}
                className={`w-10 h-10 rounded-lg object-cover border flex-shrink-0
                  ${
                    isDark
                      ? "border-dark-700 bg-dark-900"
                      : "border-slate-200 bg-slate-100"
                  }`}
              />
            ))}
            {order.items.length > 5 && (
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs
                font-mono flex-shrink-0 ${
                  isDark
                    ? "bg-dark-900 text-dark-400"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                +{order.items.length - 5}
              </div>
            )}
          </div>
        )}
      </button>

      {/* ── Expanded details ── */}
      {open && (
        <div className={`border-t fade-slide-up ${divider}`}>
          {/* Progress tracker */}
          {!isCancelled && (
            <div className={`px-5 py-5 border-b ${innerBg} ${divider}`}>
              <p
                className={`text-[10px] font-mono uppercase tracking-widest mb-4 ${subtle}`}
              >
                Order Progress
              </p>
              <div className="flex items-start">
                {STATUS_STEPS.map((s, i) => (
                  <React.Fragment key={s}>
                    <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center
                        text-xs font-bold border-2 transition-all duration-300
                        ${
                          i < stepIdx
                            ? "bg-brand-500 border-brand-500 text-dark-950"
                            : i === stepIdx
                            ? "border-brand-500 text-brand-400 bg-brand-500/15"
                            : isDark
                            ? "border-dark-600 text-dark-600 bg-dark-800"
                            : "border-slate-300 text-slate-400 bg-white"
                        }`}
                      >
                        {i < stepIdx ? "✓" : i + 1}
                      </div>
                      <span
                        className={`text-[10px] font-mono capitalize text-center
                        ${i <= stepIdx ? "text-brand-400" : subtle}`}
                      >
                        {s}
                      </span>
                    </div>
                    {i < STATUS_STEPS.length - 1 && (
                      <div
                        className={`flex-1 h-0.5 mt-4 mx-1 rounded-full transition-all duration-500
                        ${
                          i < stepIdx
                            ? "bg-brand-500"
                            : isDark
                            ? "bg-dark-700"
                            : "bg-slate-200"
                        }`}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
              <p className={`text-xs font-body mt-4 ${muted}`}>
                Estimated delivery:{" "}
                <span className={`font-medium ${primary}`}>
                  {formatDate(order.estimatedDelivery)}
                </span>
              </p>
            </div>
          )}

          {isCancelled && (
            <div
              className={`px-5 py-4 border-b flex items-center gap-3
              bg-red-950/30 ${divider}`}
            >
              <span className="text-red-400 text-lg">✕</span>
              <p className="text-sm font-body text-red-400">
                This order was cancelled and will not be delivered.
              </p>
            </div>
          )}

          {/* Items list */}
          <div className="px-5 py-5 space-y-3">
            <p
              className={`text-[10px] font-mono uppercase tracking-widest mb-3 ${subtle}`}
            >
              Items Ordered
            </p>
            {order.items.map((item) => (
              <div
                key={item.productId}
                className={`flex items-center gap-3 p-3 rounded-xl border ${rowBg}`}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className={`w-14 h-14 rounded-xl object-cover flex-shrink-0
                    ${isDark ? "bg-dark-900" : "bg-slate-100"}`}
                />
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-display font-semibold text-sm truncate ${primary}`}
                  >
                    {item.name}
                  </p>
                  <p className={`text-xs font-body ${subtle}`}>
                    {item.category}
                  </p>
                  <p className={`text-xs font-mono mt-0.5 text-brand-400`}>
                    {formatPrice(item.price)} × {item.quantity}
                  </p>
                </div>
                <p
                  className={`font-display font-bold flex-shrink-0 ${primary}`}
                >
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}

            {/* Total row */}
            <div
              className={`flex justify-between items-center pt-3 border-t ${divider}`}
            >
              <span className={`font-body font-semibold ${primary}`}>
                Order Total
              </span>
              <span className="font-display font-black text-xl text-brand-400">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>

          {/* Shipping + Payment */}
          <div className={`grid sm:grid-cols-2 gap-0 border-t ${divider}`}>
            <div
              className={`px-5 py-5 border-b sm:border-b-0 sm:border-r ${divider}`}
            >
              <p
                className={`text-[10px] font-mono uppercase tracking-widest mb-3 ${subtle}`}
              >
                Shipped To
              </p>
              <p className={`text-sm font-display font-bold ${primary}`}>
                {order.shipping.fullName}
              </p>
              <p className={`text-xs font-body leading-relaxed mt-1 ${muted}`}>
                {order.shipping.addressLine1}
                {order.shipping.addressLine2
                  ? `, ${order.shipping.addressLine2}`
                  : ""}
                <br />
                {order.shipping.city}, {order.shipping.state} —{" "}
                {order.shipping.pincode}
                <br />
                <span className="font-mono">{order.shipping.phone}</span>
                {" · "}
                {order.shipping.email}
              </p>
            </div>

            <div className="px-5 py-5">
              <p
                className={`text-[10px] font-mono uppercase tracking-widest mb-3 ${subtle}`}
              >
                Payment
              </p>
              <p className={`text-sm font-body font-medium ${primary}`}>
                {PAY_LABEL[order.paymentMethod]}
              </p>
              <div
                className={`flex justify-between items-center mt-4 pt-4 border-t text-sm ${divider}`}
              >
                <span className={muted}>Amount Paid</span>
                <span className="font-display font-bold text-brand-400">
                  {formatPrice(order.total)}
                </span>
              </div>
            </div>
          </div>

          {/* Cancel action */}
          {order.status === "placed" && (
            <div className={`px-5 py-4 border-t ${divider}`}>
              <button
                onClick={() => {
                  dispatch(cancelOrder(order.id));
                  dispatch(
                    addNotification({
                      type: "info",
                      message: `Order ${order.id} has been cancelled.`,
                    })
                  );
                }}
                className="text-xs font-body text-red-400 hover:text-red-300
                  underline underline-offset-2 transition-colors"
              >
                Cancel this order
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Main ProfilePage ─────────────────────────────────────────────────────────
export const ProfilePage: React.FC = () => {
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);
  const allOrders = useAppSelector((s) => s.orders?.orders);
  const cartCount = useAppSelector((s) => s.cart.items.length);
  const wishlistCount = useAppSelector((s) => s.products.wishlist.length);
  const isDark = useAppSelector((s) => s.ui.theme) === "dark";
  console.log(allOrders, cartCount);

  const [tab, setTab] = useState<"overview" | "orders">("overview");

  if (!isAuthenticated || !user) return <Navigate to="/auth/login" replace />;

  const userOrders = selectUserOrders(allOrders, user.id);

  // ── Theme aliases ──
  const bg = isDark ? "bg-dark-950" : "bg-slate-50";
  const cardBg = isDark
    ? "bg-dark-800 border-dark-700"
    : "bg-white border-slate-200";
  const primary = isDark ? "text-dark-50" : "text-slate-900";
  const muted = isDark ? "text-dark-400" : "text-slate-500";
  const subtle = isDark ? "text-dark-500" : "text-slate-400";
  const divider = isDark ? "border-dark-700" : "border-slate-200";
  const tabActive = isDark
    ? "text-brand-400 border-brand-400"
    : "text-brand-600 border-brand-500";
  const tabIdle = isDark
    ? "text-dark-500 border-transparent hover:text-dark-200"
    : "text-slate-400 border-transparent hover:text-slate-700";

  const stats = [
    { label: "Orders", value: userOrders?.length },
    { label: "Cart Items", value: cartCount },
    { label: "Wishlist", value: wishlistCount },
  ];
  const navigate = useNavigate();
  return (
    <div className={`min-h-screen transition-colors duration-300 ${bg}`}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        {/* ── Profile card ── */}
        <div className={`rounded-3xl border overflow-hidden mb-6 ${cardBg}`}>
          {/* Banner */}
          <div
            className="h-24 relative border-b"
            style={{
              borderColor: "var(--border)",
              background: isDark
                ? "linear-gradient(135deg, #14532d 0%, #1e293b 100%)"
                : "linear-gradient(135deg, #dcfce7 0%, #f1f5f9 100%)",
            }}
          >
            <div
              className="absolute inset-0 opacity-[1]"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
                backgroundSize: "24px 24px",
              }}
            />
          </div>

          <div className="px-6 pb-6">
            <div className="-mt-8 mb-4 flex items-end justify-between">
              <div
                className="w-16 h-16 rounded-2xl bg-brand-900 border-4
                flex items-center justify-center flex-shrink-0"
                style={{ borderColor: isDark ? "#1e293b" : "#fff" }}
              >
                <span className="font-display font-black text-2xl text-brand-400 mt-5">
                  {user.name[0]}
                </span>
              </div>
              {user?.role === "master-admin" && (
                <button
                  className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold capitalize
                  ${
                    user.role === "master-admin" || user.role === "admin"
                      ? STATUS_STYLES.shipped
                      : STATUS_STYLES.delivered
                  }
                  `}
                  onClick={() => navigate("/master-admin")}
                >
                  Admin
                </button>
              )}
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold capitalize
                ${
                  user.role === "master-admin" || user.role === "admin"
                    ? STATUS_STYLES.shipped
                    : STATUS_STYLES.delivered
                }`}
              >
                {user.role}
              </span>
            </div>
            <h1 className={`font-display font-black text-2xl ${primary}`}>
              {user.name}
            </h1>
            <p className={`font-body text-sm ${muted}`}>{user.email}</p>
            <p className={`font-mono text-xs mt-1 ${subtle}`}>
              Member since {formatDate(user.createdAt)}
            </p>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {stats.map((s) => (
            <button
              key={s.label}
              onClick={() => s.label === "Orders" && setTab("orders")}
              className={`rounded-2xl border p-5 text-center transition-all duration-200
                hover:border-brand-500/50 hover:-translate-y-0.5
                ${s.label === "Orders" ? "cursor-pointer" : "cursor-default"}
                ${cardBg}`}
            >
              <p className="font-display font-black text-3xl text-brand-400">
                {s.value}
              </p>
              <p className={`font-body text-xs mt-1 ${muted}`}>{s.label}</p>
            </button>
          ))}
        </div>

        {/* ── Tabs ── */}
        <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
          {/* Tab bar */}
          <div className={`flex border-b ${divider}`}>
            {(["overview", "orders"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-6 py-4 text-sm font-body font-semibold capitalize
                  border-b-2 transition-all duration-200 flex items-center gap-2
                  ${tab === t ? tabActive : tabIdle}`}
              >
                {t}
                {t === "orders" && userOrders.length > 0 && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full
                    ${
                      tab === "orders"
                        ? "bg-brand-500/20 text-brand-400"
                        : isDark
                        ? "bg-dark-700 text-dark-400"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {userOrders.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* ── Overview tab ── */}
          {tab === "overview" && (
            <div className="p-6 fade-slide-up">
              <h2 className={`font-display font-bold text-lg mb-4 ${primary}`}>
                Account Details
              </h2>
              <div className="space-y-3">
                {[
                  { label: "Full Name", value: user.name },
                  { label: "Email", value: user.email },
                  { label: "User ID", value: user.id },
                  { label: "Role", value: user.role },
                  { label: "Joined", value: formatDate(user.createdAt) },
                ].map((row) => (
                  <div
                    key={row.label}
                    className={`flex justify-between items-center pb-3 border-b
                      last:border-0 last:pb-0 ${divider}`}
                  >
                    <span className={`text-sm font-body ${muted}`}>
                      {row.label}
                    </span>
                    <span className={`text-sm font-mono ${primary}`}>
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className={`flex gap-3 mt-6 pt-5 border-t ${divider}`}>
                <Link
                  to="/products"
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl
                    bg-brand-500 hover:bg-brand-400 text-dark-950 font-semibold text-sm
                    font-body transition-all active:scale-95"
                >
                  Continue Shopping
                </Link>
                {userOrders.length > 0 && (
                  <button
                    onClick={() => setTab("orders")}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl
                      border text-sm font-body font-medium transition-all
                      ${
                        isDark
                          ? "border-dark-600 text-dark-300 hover:border-brand-500 hover:text-brand-400"
                          : "border-slate-300 text-slate-600 hover:border-brand-500 hover:text-brand-600"
                      }`}
                  >
                    View Orders ({userOrders.length})
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ── Orders tab ── */}
          {tab === "orders" && (
            <div className="p-6 fade-slide-up space-y-4">
              {userOrders.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-4xl mb-4">📦</p>
                  <p
                    className={`font-display font-bold text-xl mb-2 ${primary}`}
                  >
                    No orders yet
                  </p>
                  <p className={`text-sm font-body mb-6 ${muted}`}>
                    Your placed orders will appear here.
                  </p>
                  <Link
                    to="/products"
                    className="px-6 py-2.5 bg-brand-500 hover:bg-brand-400 text-dark-950
                      font-semibold text-sm rounded-xl transition-all font-body"
                  >
                    Shop Now
                  </Link>
                </div>
              ) : (
                <>
                  <p
                    className={`text-xs font-mono uppercase tracking-widest ${subtle}`}
                  >
                    {userOrders.length} order{userOrders.length > 1 ? "s" : ""}{" "}
                    placed
                  </p>
                  {userOrders.map((order) => (
                    <OrderCard key={order.id} order={order} isDark={isDark} />
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
