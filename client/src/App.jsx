import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import RequireAdmin from "./components/RequireAdmin.jsx";
import BrandLoader from "./components/brand/BrandLoader.jsx";
import AdminLayout from "./components/AdminLayout/AdminLayout.jsx";
import AdminLogin from "./pages/admin/AdminLogin.jsx";
import HomePage from "./pages/home/HomePage.jsx";
import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";
import ForgotPassword from "./pages/auth/ForgotPassword.jsx";
import ResetPassword from "./pages/auth/ResetPassword.jsx";
import VerifyEmail from "./pages/auth/VerifyEmail.jsx";
import KycUpload from "./pages/retailer/KycUpload.jsx";
import KycStatus from "./pages/retailer/KycStatus.jsx";
import CataloguePage from "./pages/catalogue/CataloguePage.jsx";
import ProductDetailPage from "./pages/catalogue/ProductDetailPage.jsx";
import CollectionsLandingPage from "./pages/collections/CollectionsPage.jsx";
import AboutPage from "./pages/about/AboutPage.jsx";
import ContactPage from "./pages/contact/ContactPage.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import RolesPage from "./pages/admin/RolesPage.jsx";
import PermissionsPage from "./pages/admin/PermissionsPage.jsx";
import RetailersPage from "./pages/admin/RetailersPage.jsx";
import CategoriesPage from "./pages/admin/CategoriesPage.jsx";
import CollectionsPage from "./pages/admin/CollectionsPage.jsx";
import MastersPage from "./pages/admin/MastersPage.jsx";
import ProductsPage from "./pages/admin/ProductsPage.jsx";
import EnquiriesPage from "./pages/admin/EnquiriesPage.jsx";
import MediaGalleryPage from "./pages/admin/MediaGalleryPage.jsx";
import LiveRatesPage from "./pages/admin/LiveRatesPage.jsx";
import ErpSyncPage from "./pages/admin/ErpSyncPage.jsx";
import QuotationsPage from "./pages/admin/QuotationsPage.jsx";
import AccountingPage from "./pages/admin/AccountingPage.jsx";
import AnalyticsPage from "./pages/admin/AnalyticsPage.jsx";

export default function App() {
  // Branded splash loader — shown once on every fresh page load.
  const [booting, setBooting] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 2200);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <AnimatePresence>
        {booting && <BrandLoader key="brand-loader" />}
      </AnimatePresence>
      <Routes>
        <Route path="/" element={<HomePage />} />
      <Route path="/catalogue" element={<CataloguePage />} />
      <Route path="/catalogue/:sku" element={<ProductDetailPage />} />
      <Route path="/collections" element={<CollectionsLandingPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />

      {/* Retailer auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

      {/* Retailer KYC flow */}
      <Route path="/kyc" element={<KycUpload />} />
      <Route path="/kyc-status" element={<KycStatus />} />

      <Route path="/admin/login" element={<AdminLogin />} />

      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />

        {/* Catalogue */}
        <Route path="products" element={<ProductsPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="collections" element={<CollectionsPage />} />
        <Route path="masters" element={<MastersPage />} />
        <Route path="media" element={<MediaGalleryPage />} />

        {/* Pricing & Inventory */}
        <Route path="rates" element={<LiveRatesPage />} />
        <Route path="erp-sync" element={<ErpSyncPage />} />

        {/* Sales Pipeline */}
        <Route path="enquiries" element={<EnquiriesPage />} />
        <Route path="quotations" element={<QuotationsPage />} />
        <Route path="retailers" element={<RetailersPage />} />

        {/* Access Control */}
        <Route path="roles" element={<RolesPage />} />
        <Route path="permissions" element={<PermissionsPage />} />

        {/* Finance & Insights */}
        <Route path="accounting" element={<AccountingPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
      </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
