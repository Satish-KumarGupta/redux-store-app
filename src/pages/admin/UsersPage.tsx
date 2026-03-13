import React from "react";
import { useAppDispatch, useAppSelector } from "@/store/index";
import { toggleUserStatus, updateUserRole, selectUser } from "@/store/slices/adminSlice";
import StatusStepper from "@/components/ui/StatusStepper";
import type { AdminUser } from "@/types/Admin";

const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const ROLE_STYLE: Record<AdminUser["role"], { color: string; bg: string }> = {
  "master-admin": { color: "#7c3aed", bg: "#ede9fe" },
  admin:          { color: "#2563eb", bg: "#dbeafe" },
  customer:       { color: "#059669", bg: "#d1fae5" },
};

const UsersPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { users, orders, selectedUserId } = useAppSelector((s) => s.admin);

  const selectedUser   = users.find((u) => u.id === selectedUserId) ?? null;
  const userOrders     = selectedUser
    ? orders.filter((o) => o.userId === selectedUser.id)
    : [];

  return (
    <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>

      {/* ── Left: users table ────────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: "#111" }}>Users & Customers</h2>

        <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #f0f0f0", overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#fafafa" }}>
                {["User", "Role", "Orders", "Spent", "Status", "Actions"].map((h) => (
                  <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#aaa", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => {
                const rs = ROLE_STYLE[u.role];
                const isSelected = selectedUserId === u.id;
                return (
                  <tr
                    key={u.id}
                    onClick={() => dispatch(selectUser(isSelected ? null : u.id))}
                    style={{
                      borderTop: "1px solid #f5f5f5", cursor: "pointer",
                      background: isSelected ? "#eef2ff" : i % 2 === 0 ? "#fff" : "#fdfdfd",
                    }}
                  >
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontWeight: 600, fontSize: 13, color: "#222" }}>{u.name}</div>
                      <div style={{ fontSize: 11, color: "#aaa" }}>{u.email}</div>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <select
                        value={u.role}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => dispatch(updateUserRole({ id: u.id, role: e.target.value as AdminUser["role"] }))}
                        style={{ padding: "4px 8px", borderRadius: 7, border: "1px solid #e5e5e5", fontSize: 12, color: rs.color, fontWeight: 700, background: rs.bg, outline: "none", cursor: "pointer" }}
                      >
                        <option value="customer">Customer</option>
                        <option value="admin">Admin</option>
                        <option value="master-admin">Master Admin</option>
                      </select>
                    </td>
                    <td style={{ padding: "12px 16px", fontSize: 13, color: "#555", textAlign: "center" }}>{u.totalOrders}</td>
                    <td style={{ padding: "12px 16px", fontSize: 13, fontWeight: 600, color: "#111" }}>{fmt(u.totalSpent)}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{
                        padding: "3px 9px", borderRadius: 20, fontSize: 11, fontWeight: 700,
                        color: u.status === "active" ? "#10b981" : "#ef4444",
                        background: u.status === "active" ? "#d1fae5" : "#fee2e2",
                      }}>{u.status}</span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <button
                        onClick={(e) => { e.stopPropagation(); dispatch(toggleUserStatus(u.id)); }}
                        style={{
                          padding: "5px 10px", borderRadius: 7, fontSize: 11, fontWeight: 700, border: "none", cursor: "pointer",
                          background: u.status === "active" ? "#fee2e2" : "#d1fae5",
                          color: u.status === "active" ? "#dc2626" : "#059669",
                        }}
                      >
                        {u.status === "active" ? "Block" : "Unblock"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Right: User order drill-down with stepper ──────────────────────────── */}
      {selectedUser && (
        <div style={{
          width: 360, flexShrink: 0, background: "#fff", borderRadius: 16,
          border: "1px solid #e0e0ff", padding: 22, display: "flex", flexDirection: "column", gap: 18,
          position: "sticky", top: 24,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#111" }}>{selectedUser.name}</div>
              <div style={{ fontSize: 12, color: "#aaa" }}>{selectedUser.email}</div>
              <div style={{ fontSize: 11, color: "#bbb", marginTop: 2 }}>Joined {selectedUser.joined}</div>
            </div>
            <button onClick={() => dispatch(selectUser(null))} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "#ccc" }}>✕</button>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1, textAlign: "center", background: "#f8f8ff", borderRadius: 10, padding: "10px 8px" }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#6366f1" }}>{selectedUser.totalOrders}</div>
              <div style={{ fontSize: 11, color: "#aaa" }}>Orders</div>
            </div>
            <div style={{ flex: 1, textAlign: "center", background: "#f8f8ff", borderRadius: 10, padding: "10px 8px" }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#10b981" }}>{fmt(selectedUser.totalSpent)}</div>
              <div style={{ fontSize: 11, color: "#aaa" }}>Total Spent</div>
            </div>
          </div>

          {/* User's orders with stepper */}
          <div style={{ fontSize: 13, fontWeight: 700, color: "#555" }}>Order History & Status</div>
          {userOrders.length === 0 ? (
            <div style={{ color: "#ddd", fontSize: 13, textAlign: "center", padding: 20 }}>No orders yet</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16, maxHeight: 480, overflowY: "auto" }}>
              {userOrders.map((o) => (
                <div key={o.id} style={{ background: "#fafafa", borderRadius: 12, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#6366f1" }}>{o.id}</span>
                      <span style={{ fontSize: 12, color: "#aaa", marginLeft: 6 }}>· {o.date}</span>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#111" }}>{fmt(o.amount)}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "#555" }}>{o.productImage} {o.product}</div>
                  {/* Full step stepper per order */}
                  <StatusStepper orderId={o.id} currentStatus={o.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UsersPage;