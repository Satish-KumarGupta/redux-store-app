import React from "react";
import { useAppDispatch, useAppSelector } from "../../store/index";
import { setAdminView } from "../../store/slices/adminSlice";
import type { AdminView } from "../../types/Admin";

const NAV: { view: AdminView; icon: string; label: string }[] = [
  { view: "dashboard",  icon: "◈",  label: "Dashboard"  },
  { view: "orders",     icon: "📋", label: "Orders"      },
  { view: "products",   icon: "🛍️", label: "Products"    },
  { view: "users",      icon: "👥", label: "Users"       },
  { view: "analytics",  icon: "📊", label: "Analytics"   },
];

const AdminSidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const currentView   = useAppSelector((s) => s.admin.currentView);
  const pendingCount  = useAppSelector((s) => s.admin.orders.filter((o) => o.status === "pending").length);
  const lowStockCount = useAppSelector(
    (s) => s.products.items.filter((p) => p.stock < 20).length
  );
 

  const getBadge = (view: AdminView): number | null => {
    if (view === "orders"   && pendingCount  > 0) return pendingCount;
    if (view === "products" && lowStockCount > 0) return lowStockCount;
    return null;
  };

  return (
    <aside style={{
      width: 220, background: "#0f0f1a", display: "flex", flexDirection: "column",
      padding: "28px 0", position: "fixed", top: 0, left: 0, bottom: 0, zIndex: 100,
    }}>
      <div style={{ padding: "0 24px 24px", borderBottom: "1px solid #1e1e30" }}>
        <div style={{ fontSize: 17, fontWeight: 900, color: "#fff", letterSpacing: "-0.03em" }}>
          ⬡ <span style={{ color: "#818cf8" }}>Master</span>Admin
        </div>
        <div style={{ fontSize: 11, color: "#3a3a5c", marginTop: 3 }}>redux-store-app</div>
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 3, padding: "16px 10px", flex: 1 }}>
        {NAV.map((n) => {
          const badge  = getBadge(n.view);
          const active = currentView === n.view;
          return (
            <button key={n.view} onClick={() => dispatch(setAdminView(n.view))} style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "10px 14px", borderRadius: 10, border: "none", cursor: "pointer",
              background: active ? "#6366f1" : "transparent",
              color: active ? "#fff" : "#5a5a8a",
              fontSize: 13, fontWeight: 600, textAlign: "left", transition: "all 0.15s",
            }}>
              <span style={{ fontSize: 15 }}>{n.icon}</span>
              <span style={{ flex: 1 }}>{n.label}</span>
              {badge !== null && (
                <span style={{
                  fontSize: 10, fontWeight: 800, borderRadius: 10, padding: "1px 6px",
                  background: active ? "#fff" : "#ef4444",
                  color: active ? "#6366f1" : "#fff",
                }}>{badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div style={{ padding: "18px 20px", borderTop: "1px solid #1e1e30" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: "50%", background: "#6366f1",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14, fontWeight: 800, color: "#fff",
          }}>M</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#ddd" }}>Master Admin</div>
            <div style={{ fontSize: 10, color: "#3a3a5c" }}>master@store.com</div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;