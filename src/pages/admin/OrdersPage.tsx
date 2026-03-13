import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/index";
import { selectOrder } from "@/store/slices/adminSlice";
import StatusStepper from "@/components/ui/StatusStepper";
import type { OrderStatus } from "@/types/Admin";

const ALL: Array<OrderStatus | "all"> = ["all", "pending", "processing", "shipped", "delivered", "cancelled"];
const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const OrdersPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { orders, selectedOrderId } = useAppSelector((s) => s.admin);
  const [filter, setFilter]   = useState<OrderStatus | "all">("all");
  const [search, setSearch]   = useState("");

  const filtered = orders.filter(
    (o) =>
      (filter === "all" || o.status === filter) &&
      (o.customer.toLowerCase().includes(search.toLowerCase()) ||
       o.id.toLowerCase().includes(search.toLowerCase()))
  );

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null;

  return (
    <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>

      {/* ── Left: table ──────────────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#111" }}>Order Management</h2>
          <span style={{ fontSize: 12, color: "#aaa" }}>{filtered.length} results</span>
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..."
            style={{ padding: "8px 13px", borderRadius: 9, border: "1px solid #e5e5e5", fontSize: 13, outline: "none", width: 200 }} />
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
            {ALL.map((s) => (
              <button key={s} onClick={() => setFilter(s)} style={{
                padding: "6px 12px", borderRadius: 7, border: "1px solid",
                borderColor: filter === s ? "#6366f1" : "#e5e5e5",
                background: filter === s ? "#6366f1" : "#fff",
                color: filter === s ? "#fff" : "#666",
                fontSize: 12, fontWeight: 600, cursor: "pointer", textTransform: "capitalize",
              }}>{s}</button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #f0f0f0", overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#fafafa" }}>
                {["Order", "Customer", "Product", "Amt", "Date", "Action"].map((h) => (
                  <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#aaa", textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((o, i) => {
                const isSelected = selectedOrderId === o.id;
                return (
                  <tr
                    key={o.id}
                    onClick={() => dispatch(selectOrder(isSelected ? null : o.id))}
                    style={{
                      borderTop: "1px solid #f5f5f5", cursor: "pointer",
                      background: isSelected ? "#eef2ff" : i % 2 === 0 ? "#fff" : "#fdfdfd",
                      transition: "background 0.15s",
                    }}
                  >
                    <td style={{ padding: "11px 16px", fontSize: 12, fontWeight: 700, color: "#6366f1" }}>{o.id}</td>
                    <td style={{ padding: "11px 16px", fontSize: 13, color: "#222", fontWeight: 500 }}>
                      <div>{o.customer}</div>
                      <div style={{ fontSize: 11, color: "#aaa" }}>{o.email}</div>
                    </td>
                    <td style={{ padding: "11px 16px", fontSize: 12, color: "#555" }}>
                      {o.productImage} {o.product.slice(0, 18)}{o.product.length > 18 ? "…" : ""}
                    </td>
                    <td style={{ padding: "11px 16px", fontSize: 13, fontWeight: 700, whiteSpace: "nowrap" }}>{fmt(o.amount)}</td>
                    <td style={{ padding: "11px 16px", fontSize: 11, color: "#bbb" }}>{o.date}</td>
                    <td style={{ padding: "11px 16px" }}>
                      <StatusStepper orderId={o.id} currentStatus={o.status} compact />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ padding: 40, textAlign: "center", color: "#ddd", fontSize: 14 }}>No orders found</div>
          )}
        </div>
      </div>

      {/* ── Right: Order detail panel with full stepper ───────────────────────── */}
      {selectedOrder && (
        <div style={{
          width: 340, flexShrink: 0, background: "#fff", borderRadius: 16,
          border: "1px solid #e0e0ff", padding: 24, display: "flex", flexDirection: "column", gap: 20,
          position: "sticky", top: 24,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#6366f1" }}>{selectedOrder.id}</div>
              <div style={{ fontSize: 13, color: "#333", fontWeight: 600, marginTop: 2 }}>{selectedOrder.customer}</div>
              <div style={{ fontSize: 12, color: "#aaa" }}>{selectedOrder.email}</div>
            </div>
            <button onClick={() => dispatch(selectOrder(null))} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "#ccc" }}>✕</button>
          </div>

          {/* Product info */}
          <div style={{ background: "#f8f8ff", borderRadius: 10, padding: "12px 14px", display: "flex", gap: 12, alignItems: "center" }}>
            <span style={{ fontSize: 32 }}>{selectedOrder.productImage}</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#111" }}>{selectedOrder.product}</div>
              <div style={{ fontSize: 12, color: "#888" }}>Qty: {selectedOrder.quantity} · {fmt(selectedOrder.amount)}</div>
              {selectedOrder.address && <div style={{ fontSize: 11, color: "#bbb", marginTop: 2 }}>📍 {selectedOrder.address}</div>}
            </div>
          </div>

          {/* Full step stepper */}
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#555", marginBottom: 14 }}>Order Status Flow</div>
            <StatusStepper orderId={selectedOrder.id} currentStatus={selectedOrder.status} />
          </div>

          <div style={{ fontSize: 11, color: "#ccc", textAlign: "center" }}>Ordered on {selectedOrder.date}</div>
        </div>
      )}
    </div>
  );
};

export default OrdersPage;