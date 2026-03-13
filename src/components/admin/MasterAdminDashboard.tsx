import React, { useEffect, useState } from "react";
import { useAppSelector } from "@/store/index";
import AdminSidebar from "@/components/layout/AdminSidebar";
import DashboardPage  from "@/pages/admin/DashboardPage";
import OrdersPage     from "@/pages/admin/OrdersPage";
import ProductsPage   from "@/pages/admin/ProductsPage";
import UsersPage      from "@/pages/admin/UsersPage";
import AnalyticsPage  from "@/pages/admin/AnalyticsPage";

const MasterAdminDashboard: React.FC = () => {
  const currentView = useAppSelector((s) => s.admin.currentView);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { const t = setTimeout(() => setMounted(true), 40); return () => clearTimeout(t); }, []);

  const PAGE: Record<typeof currentView, React.ReactNode> = {
    dashboard:  <DashboardPage />,
    orders:     <OrdersPage />,
    products:   <ProductsPage />,
    users:      <UsersPage />,
    analytics:  <AnalyticsPage />,
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f7f7fb", fontFamily: "'DM Sans','Segoe UI',sans-serif" }}>
      <AdminSidebar />
      <main style={{
        marginLeft: 220, flex: 1, padding: "32px 36px",
        opacity: mounted ? 1 : 0,
        transform: mounted ? "none" : "translateY(14px)",
        transition: "all 0.35s ease 0.05s",
      }}>
        {PAGE[currentView]}
      </main>
    </div>
  );
};

export default MasterAdminDashboard;