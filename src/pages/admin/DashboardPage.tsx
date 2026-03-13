import React from "react";
import { useAppDispatch, useAppSelector } from "@/store/index";
import { setAdminView } from "@/store/slices/adminSlice";
import StatusStepper from "@/components/ui/StatusStepper";

const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const DashboardPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { orders, users } = useAppSelector((s) => s.admin);
  // ✅ fixed: products live in productsSlice, not adminSlice
  const products = useAppSelector((s) => s.products.items);

  const revenue = orders
    .filter((o) => o.status === "delivered")
    .reduce((s, o) => s + o.amount, 0);
  const pending = orders.filter((o) => o.status === "pending");
  const processing = orders.filter((o) => o.status === "processing");
  const activeUsers = users.filter((u) => u.status === "active").length;
  const lowStock = products.filter((p) => p.stock < 20);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h2
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: "#111",
            marginBottom: 4,
          }}
        >
          Master Admin Dashboard
        </h2>
        <p style={{ color: "#aaa", fontSize: 13 }}>
          Full control · orders, products, users
        </p>
      </div>

      {/* Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 14,
        }}
      >
        {[
          {
            icon: "💰",
            label: "Revenue",
            value: fmt(revenue),
            sub: "delivered",
            color: "#10b981",
          },
          {
            icon: "📦",
            label: "Total Orders",
            value: String(orders.length),
            sub: "all time",
            color: "#3b82f6",
          },
          {
            icon: "⏳",
            label: "Needs Action",
            value: String(pending.length + processing.length),
            sub: "pending+processing",
            color: "#f59e0b",
          },
          {
            icon: "👥",
            label: "Active Users",
            value: String(activeUsers),
            sub: `${users.length} total`,
            color: "#8b5cf6",
          },
        ].map((c) => (
          <div
            key={c.label}
            style={{
              background: "#fff",
              borderRadius: 14,
              padding: "18px 20px",
              border: "1px solid #f0f0f0",
              boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <span style={{ fontSize: 26 }}>{c.icon}</span>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: c.color,
                  background: c.color + "15",
                  borderRadius: 6,
                  padding: "2px 7px",
                }}
              >
                {c.sub}
              </span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#111" }}>
              {c.value}
            </div>
            <div style={{ fontSize: 12, color: "#aaa", marginTop: 2 }}>
              {c.label}
            </div>
          </div>
        ))}
      </div>

      {/* Alerts */}
      <div style={{ display: "flex", gap: 12 }}>
        {pending.length > 0 && (
          <div
            style={{
              flex: 1,
              background: "#fef3c7",
              border: "1px solid #fde68a",
              borderRadius: 12,
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span style={{ fontSize: 18 }}>⏳</span>
            <span style={{ fontSize: 13, color: "#92400e", fontWeight: 600 }}>
              {pending.length} orders waiting to be processed
            </span>
            <button
              onClick={() => dispatch(setAdminView("orders"))}
              style={{
                marginLeft: "auto",
                fontSize: 12,
                color: "#b45309",
                fontWeight: 700,
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              Go →
            </button>
          </div>
        )}
        {lowStock.length > 0 && (
          <div
            style={{
              flex: 1,
              background: "#fee2e2",
              border: "1px solid #fecaca",
              borderRadius: 12,
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span style={{ fontSize: 18 }}>⚠️</span>
            <span style={{ fontSize: 13, color: "#991b1b", fontWeight: 600 }}>
              {lowStock.length} products low on stock
            </span>
            <button
              onClick={() => dispatch(setAdminView("products"))}
              style={{
                marginLeft: "auto",
                fontSize: 12,
                color: "#b91c1c",
                fontWeight: 700,
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              Fix →
            </button>
          </div>
        )}
      </div>

      {/* Active Orders Needing Action — with inline stepper */}
      <div
        style={{
          background: "#fff",
          borderRadius: 14,
          border: "1px solid #f0f0f0",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid #f5f5f5",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontWeight: 700, fontSize: 15, color: "#111" }}>
            Orders Needing Action
          </span>
          <button
            onClick={() => dispatch(setAdminView("orders"))}
            style={{
              fontSize: 12,
              color: "#6366f1",
              fontWeight: 700,
              background: "none",
              border: "none",
              cursor: "pointer",
            }}
          >
            All orders →
          </button>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {[...pending, ...processing].slice(0, 4).map((o, i) => (
            <div
              key={o.id}
              style={{
                padding: "16px 20px",
                borderTop: i > 0 ? "1px solid #f5f5f5" : "none",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <span
                    style={{ fontSize: 13, fontWeight: 700, color: "#6366f1" }}
                  >
                    {o.id}
                  </span>
                  <span style={{ fontSize: 13, color: "#555", marginLeft: 10 }}>
                    {o.customer}
                  </span>
                  <span style={{ fontSize: 12, color: "#aaa", marginLeft: 8 }}>
                    · {o.product}
                  </span>
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#111" }}>
                  ₹{o.amount.toLocaleString("en-IN")}
                </span>
              </div>
              <StatusStepper orderId={o.id} currentStatus={o.status} compact />
            </div>
          ))}
          {pending.length === 0 && processing.length === 0 && (
            <div
              style={{
                padding: 32,
                textAlign: "center",
                color: "#ccc",
                fontSize: 14,
              }}
            >
              All caught up! 🎉
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
