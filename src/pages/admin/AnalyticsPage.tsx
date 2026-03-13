import React from "react";
import { useAppSelector } from "@/store/index";
import type { OrderStatus } from "@/types/Admin";

const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending:    "#f59e0b",
  processing: "#3b82f6",
  shipped:    "#8b5cf6",
  delivered:  "#10b981",
  cancelled:  "#ef4444",
};

const MONTHLY = [
  { month: "Oct", revenue: 42000, orders: 18 },
  { month: "Nov", revenue: 58000, orders: 24 },
  { month: "Dec", revenue: 91000, orders: 39 },
  { month: "Jan", revenue: 63000, orders: 27 },
  { month: "Feb", revenue: 74000, orders: 31 },
  { month: "Mar", revenue: 52000, orders: 22 },
];

const AnalyticsPage: React.FC = () => {
  const { orders,  users } = useAppSelector((s) => s.admin);
  const products  = useAppSelector((s) => s.products?.items);

  const delivered     = orders.filter((o) => o.status === "delivered");
  const totalRevenue  = delivered.reduce((s, o) => s + o.amount, 0);
  const avgOrder      = totalRevenue / (delivered.length || 1);
  const maxRevenue    = Math.max(...MONTHLY.map((m) => m.revenue));

  const statusCounts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {} as Record<OrderStatus, number>);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: "#111", marginBottom: 4 }}>Analytics</h2>
        <p style={{ color: "#aaa", fontSize: 13 }}>Last 6 months · all stores</p>
      </div>

      {/* Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
        {[
          { label: "Revenue (delivered)", value: fmt(totalRevenue),           icon: "💰", color: "#10b981" },
          { label: "Total Orders",        value: String(orders.length),        icon: "📦", color: "#3b82f6" },
          { label: "Avg Order Value",     value: fmt(Math.round(avgOrder)),    icon: "📈", color: "#8b5cf6" },
          { label: "Total Products",      value: String(products.length),      icon: "🛍️", color: "#f59e0b" },
          { label: "Registered Users",    value: String(users.length),         icon: "👥", color: "#6366f1" },
          { label: "Blocked Users",       value: String(users.filter(u=>u.status==="blocked").length), icon: "🚫", color: "#ef4444" },
        ].map((c) => (
          <div key={c.label} style={{ background: "#fff", borderRadius: 14, padding: "18px 20px", border: "1px solid #f0f0f0", display: "flex", gap: 14, alignItems: "center" }}>
            <span style={{ fontSize: 30 }}>{c.icon}</span>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: c.color }}>{c.value}</div>
              <div style={{ fontSize: 12, color: "#aaa", marginTop: 2 }}>{c.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div style={{ background: "#fff", borderRadius: 14, padding: 22, border: "1px solid #f0f0f0" }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: "#111", marginBottom: 20 }}>Monthly Revenue</h3>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 160 }}>
          {MONTHLY.map((m) => {
            const h = Math.round((m.revenue / maxRevenue) * 140);
            return (
              <div key={m.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
                <span style={{ fontSize: 10, color: "#888" }}>{fmt(m.revenue)}</span>
                <div title={`${m.orders} orders`} style={{ width: "100%", height: h, borderRadius: "7px 7px 0 0", background: "linear-gradient(180deg,#818cf8,#6366f1)" }} />
                <span style={{ fontSize: 11, color: "#bbb", fontWeight: 600 }}>{m.month}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {/* Status breakdown */}
        <div style={{ background: "#fff", borderRadius: 14, padding: 22, border: "1px solid #f0f0f0" }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#111", marginBottom: 16 }}>Order Status Breakdown</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {(Object.entries(statusCounts) as [OrderStatus, number][]).map(([s, count]) => (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 9, height: 9, borderRadius: "50%", background: STATUS_COLORS[s], flexShrink: 0 }} />
                <span style={{ fontSize: 12, color: "#666", flex: 1, textTransform: "capitalize" }}>{s}</span>
                <div style={{ flex: 2, background: "#f5f5f5", borderRadius: 5, height: 7, overflow: "hidden" }}>
                  <div style={{ width: `${(count / orders.length) * 100}%`, height: "100%", background: STATUS_COLORS[s], borderRadius: 5 }} />
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#333", width: 18, textAlign: "right" }}>{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stock levels */}
        <div style={{ background: "#fff", borderRadius: 14, padding: 22, border: "1px solid #f0f0f0" }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#111", marginBottom: 16 }}>Stock Levels</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {products.map((p) => (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 16 }}>{p.image}</span>
                <span style={{ fontSize: 12, color: "#555", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</span>
                <div style={{ flex: 1, background: "#f5f5f5", borderRadius: 5, height: 7, overflow: "hidden" }}>
                  <div style={{ width: `${Math.min((p.stock / 130) * 100, 100)}%`, height: "100%", background: p.stock < 20 ? "#ef4444" : "#10b981", borderRadius: 5 }} />
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, width: 40, textAlign: "right", color: p.stock < 20 ? "#ef4444" : "#10b981" }}>{p.stock}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;