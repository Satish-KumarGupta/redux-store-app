import React from "react";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "@/store/index";
import { Navbar } from "@/components/layout/Navbar";
import { NotificationToast } from "@/components/layout/NotificationToast";
import { HomePage } from "@/pages/HomePage";
import { ProductsPage } from "@/pages/ProductsPage";
import { ProductDetailPage } from "@/pages/ProductDetailPage";
import { CartPage } from "@/pages/CartPage";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { WishlistPage } from "@/pages/WishlistPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { LoginPage } from "@/auth/LoginPage";
import { RegisterPage } from "@/auth/RegisterPage";
import { ProtectedRoute } from "@/auth/ProtectedRoute";
import MasterAdminGuard from "@/auth/MasterAdminGuard";
import MasterAdminDashboard from "@/components/admin/MasterAdminDashboard";

const AppLayout: React.FC = () => (
  <div
    className="min-h-screen font-body"
    style={{ backgroundColor: "var(--bg-base)", color: "var(--text-primary)" }}
  >
    <Navbar />
    <main>
      <Outlet />
    </main>
    <NotificationToast />
  </div>
);

const App: React.FC = () => (
  <Provider store={store}>
    <BrowserRouter>
      <Routes>
        <Route
          path="/master-admin"
          element={
            <MasterAdminGuard>
              <MasterAdminDashboard />
            </MasterAdminGuard>
          }
        />
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  </Provider>
);

export default App;
