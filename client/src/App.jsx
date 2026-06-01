import { useState, useEffect, lazy, Suspense } from "react";
import { Routes, Route, Navigate, useParams, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import RequireAdmin from "./components/RequireAdmin.jsx";
import RequireRetailer from "./components/RequireRetailer.jsx";
import BrandLoader from "./components/brand/BrandLoader.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import HomePage from "./pages/home/HomePage.jsx";
import { CATEGORIES } from "./components/catalogue/_data";

// Code-split every route below the landing page. The public visitor no
// longer downloads the admin bundle (charts, tables, ERP screens) just to
// see the home page — this is the main fix for the sluggish first load.
const AdminLayout = lazy(() => import("./components/AdminLayout/AdminLayout.jsx"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin.jsx"));
const Login = lazy(() => import("./pages/auth/Login.jsx"));
const Register = lazy(() => import("./pages/auth/Register.jsx"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword.jsx"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword.jsx"));
const VerifyEmail = lazy(() => import("./pages/auth/VerifyEmail.jsx"));
const KycUpload = lazy(() => import("./pages/retailer/KycUpload.jsx"));
const KycStatus = lazy(() => import("./pages/retailer/KycStatus.jsx"));
const RetailerPortalLayout = lazy(() => import("./pages/retailer/RetailerPortalLayout.jsx"));
const RetailerDashboard = lazy(() => import("./pages/retailer/RetailerDashboard.jsx"));
const RetailerEnquiries = lazy(() => import("./pages/retailer/RetailerEnquiries.jsx"));
const RetailerProfile = lazy(() => import("./pages/retailer/RetailerProfile.jsx"));
const RetailerBasket = lazy(() => import("./pages/retailer/RetailerBasket.jsx"));
const CataloguePage = lazy(() => import("./pages/catalogue/CataloguePage.jsx"));
const ProductDetailPage = lazy(() => import("./pages/catalogue/ProductDetailPage.jsx"));
const CollectionsLandingPage = lazy(() => import("./pages/collections/CollectionsPage.jsx"));
const AboutPage = lazy(() => import("./pages/about/AboutPage.jsx"));
const ContactPage = lazy(() => import("./pages/contact/ContactPage.jsx"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard.jsx"));
const RolesPage = lazy(() => import("./pages/admin/RolesPage.jsx"));
const PermissionsPage = lazy(() => import("./pages/admin/PermissionsPage.jsx"));
const RetailersPage = lazy(() => import("./pages/admin/RetailersPage.jsx"));
const CategoriesPage = lazy(() => import("./pages/admin/CategoriesPage.jsx"));
const CollectionsPage = lazy(() => import("./pages/admin/CollectionsPage.jsx"));
const MastersPage = lazy(() => import("./pages/admin/MastersPage.jsx"));
const ProductsPage = lazy(() => import("./pages/admin/ProductsPage.jsx"));
const EnquiriesPage = lazy(() => import("./pages/admin/EnquiriesPage.jsx"));
const MediaGalleryPage = lazy(() => import("./pages/admin/MediaGalleryPage.jsx"));
const LiveRatesPage = lazy(() => import("./pages/admin/LiveRatesPage.jsx"));
const ErpSyncPage = lazy(() => import("./pages/admin/ErpSyncPage.jsx"));
const QuotationsPage = lazy(() => import("./pages/admin/QuotationsPage.jsx"));
const AccountingPage = lazy(() => import("./pages/admin/AccountingPage.jsx"));
const AnalyticsPage = lazy(() => import("./pages/admin/AnalyticsPage.jsx"));
const SettingsPage = lazy(() => import("./pages/admin/SettingsPage.jsx"));

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-amber-200 border-t-amber-600" />
    </div>
  );
}

/**
 * Resolves /catalogue/:slug — a slug matching a category id (e.g. "pendants")
 * renders the filtered catalogue, anything else is treated as a product SKU.
 * Both /catalogue and /catalogue/:slug render this component, so switching
 * between the full catalogue and a category view never remounts the page.
 */
function CatalogueRoute() {
  const { slug } = useParams();
  const isCategory = !slug || CATEGORIES.some((c) => c.id === slug);
  return isCategory ? <CataloguePage /> : <ProductDetailPage />;
}

export default function App() {
  const location = useLocation();
  // Branded splash loader — shown once on every fresh page load.
  const [booting, setBooting] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 2200);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <ScrollToTop />
      <AnimatePresence>
        {booting && <BrandLoader key="brand-loader" />}
      </AnimatePresence>
      {/* Keyed to the pathname: if a page throws while rendering, only that
          view shows the fallback, and navigating elsewhere remounts the
          boundary so the rest of the site keeps working. */}
      <ErrorBoundary key={location.pathname}>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalogue" element={<CatalogueRoute />} />
          <Route path="/catalogue/:slug" element={<CatalogueRoute />} />
          <Route path="/collections" element={<CollectionsLandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Retailer auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />

          {/* Retailer KYC flow — gated by the retailer session */}
          <Route
            path="/kyc"
            element={
              <RequireRetailer>
                <KycUpload />
              </RequireRetailer>
            }
          />
          <Route
            path="/kyc-status"
            element={
              <RequireRetailer>
                <KycStatus />
              </RequireRetailer>
            }
          />

          {/* Retailer self-service portal */}
          <Route
            path="/portal"
            element={
              <RequireRetailer>
                <RetailerPortalLayout />
              </RequireRetailer>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<RetailerDashboard />} />
            <Route path="basket" element={<RetailerBasket />} />
            <Route path="enquiries" element={<RetailerEnquiries />} />
            <Route path="profile" element={<RetailerProfile />} />
            {/* Legacy redirect — browse is now the public catalogue */}
            <Route path="browse" element={<Navigate to="/catalogue" replace />} />
          </Route>

          {/* Branded admin login */}
          <Route path="/rpgold/admin/login" element={<AdminLogin />} />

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

            {/* Settings */}
            <Route path="settings" element={<SettingsPage />} />
          </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </>
  );
}
