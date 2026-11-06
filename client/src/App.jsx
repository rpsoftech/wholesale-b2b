import { useState, useEffect, Suspense } from "react";
import { Routes, Route, Navigate, useParams, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import lazyWithReload, { prefetchRoutes } from "./utils/lazyWithReload.js";
import RequireAdmin from "./components/RequireAdmin.jsx";
import RequireRetailer from "./components/RequireRetailer.jsx";
import BrandLoader from "./components/brand/BrandLoader.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import HomePage from "./pages/home/HomePage.jsx";
import { useCatalogueFacets } from "./lib/useCatalogueFacets";

// Code-split every route below the landing page. The public visitor no
// longer downloads the admin bundle (charts, tables, ERP screens) just to
// see the home page — this is the main fix for the sluggish first load.
const AdminLayout = lazyWithReload(() => import("./components/AdminLayout/AdminLayout.jsx"));
const AdminLogin = lazyWithReload(() => import("./pages/admin/AdminLogin.jsx"));
const Login = lazyWithReload(() => import("./pages/auth/Login.jsx"));
const Register = lazyWithReload(() => import("./pages/auth/Register.jsx"));
const ForgotPassword = lazyWithReload(() => import("./pages/auth/ForgotPassword.jsx"));
const ResetPassword = lazyWithReload(() => import("./pages/auth/ResetPassword.jsx"));
const VerifyEmail = lazyWithReload(() => import("./pages/auth/VerifyEmail.jsx"));
const KycUpload = lazyWithReload(() => import("./pages/retailer/KycUpload.jsx"));
const KycStatus = lazyWithReload(() => import("./pages/retailer/KycStatus.jsx"));
const RetailerPortalLayout = lazyWithReload(() => import("./pages/retailer/RetailerPortalLayout.jsx"));
const RetailerDashboard = lazyWithReload(() => import("./pages/retailer/RetailerDashboard.jsx"));
const RetailerEnquiries = lazyWithReload(() => import("./pages/retailer/RetailerEnquiries.jsx"));
const RetailerProfile = lazyWithReload(() => import("./pages/retailer/RetailerProfile.jsx"));
const RetailerBasket = lazyWithReload(() => import("./pages/retailer/RetailerBasket.jsx"));
const CataloguePage = lazyWithReload(() => import("./pages/catalogue/CataloguePage.jsx"));
const ProductDetailPage = lazyWithReload(() => import("./pages/catalogue/ProductDetailPage.jsx"));
const CollectionsLandingPage = lazyWithReload(() => import("./pages/collections/CollectionsPage.jsx"));
const AboutPage = lazyWithReload(() => import("./pages/about/AboutPage.jsx"));
const ContactPage = lazyWithReload(() => import("./pages/contact/ContactPage.jsx"));
const AdminDashboard = lazyWithReload(() => import("./pages/admin/AdminDashboard.jsx"));
const RolesPage = lazyWithReload(() => import("./pages/admin/RolesPage.jsx"));
const PermissionsPage = lazyWithReload(() => import("./pages/admin/PermissionsPage.jsx"));
const RetailersPage = lazyWithReload(() => import("./pages/admin/RetailersPage.jsx"));
const CategoriesPage = lazyWithReload(() => import("./pages/admin/CategoriesPage.jsx"));
const CollectionsPage = lazyWithReload(() => import("./pages/admin/CollectionsPage.jsx"));
const MastersPage = lazyWithReload(() => import("./pages/admin/MastersPage.jsx"));
const ProductsPage = lazyWithReload(() => import("./pages/admin/ProductsPage.jsx"));
const EnquiriesPage = lazyWithReload(() => import("./pages/admin/EnquiriesPage.jsx"));
const ReviewsPage = lazyWithReload(() => import("./pages/admin/ReviewsPage.jsx"));
const MediaGalleryPage = lazyWithReload(() => import("./pages/admin/MediaGalleryPage.jsx"));
// Live Rates module is switched off until a rate feed exists.
// const LiveRatesPage = lazyWithReload(() => import("./pages/admin/LiveRatesPage.jsx"));
const ErpSyncPage = lazyWithReload(() => import("./pages/admin/ErpSyncPage.jsx"));
const QuotationsPage = lazyWithReload(() => import("./pages/admin/QuotationsPage.jsx"));
const AccountingPage = lazyWithReload(() => import("./pages/admin/AccountingPage.jsx"));
const AnalyticsPage = lazyWithReload(() => import("./pages/admin/AnalyticsPage.jsx"));
const SettingsPage = lazyWithReload(() => import("./pages/admin/SettingsPage.jsx"));
const HomeCmsPage = lazyWithReload(() => import("./pages/admin/HomeCmsPage.jsx"));
const AboutCmsPage = lazyWithReload(() => import("./pages/admin/AboutCmsPage.jsx"));
const ContactCmsPage = lazyWithReload(() => import("./pages/admin/ContactCmsPage.jsx"));
const PolicyCmsPage = lazyWithReload(() => import("./pages/admin/PolicyCmsPage.jsx"));
const PolicyPage = lazyWithReload(() => import("./pages/legal/PolicyPage.jsx"));

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-line border-t-gold" />
    </div>
  );
}

// Lazy pages grouped by area for idle-time prefetching.
const PUBLIC_ROUTES = [
  HomePage, CataloguePage, ProductDetailPage, CollectionsLandingPage, AboutPage, ContactPage,
  PolicyPage,
  Login, Register, ForgotPassword, KycUpload, KycStatus,
  RetailerPortalLayout, RetailerDashboard, RetailerEnquiries, RetailerProfile, RetailerBasket,
];
const ADMIN_ROUTES = [
  AdminLayout, AdminDashboard, ProductsPage, CategoriesPage, CollectionsPage, MastersPage,
  MediaGalleryPage, ErpSyncPage, HomeCmsPage, AboutCmsPage, ContactCmsPage, PolicyCmsPage, EnquiriesPage,
  ReviewsPage, RetailersPage, RolesPage, PermissionsPage, AnalyticsPage, SettingsPage,
];

/**
 * Resolves /catalogue/:slug — a slug matching a live category (from the
 * catalogue facets, so admin-added categories work too) renders the filtered
 * catalogue; anything else is a product slug or SKU (e.g. "mangal-sutra-ms0105"
 * or "MS0105"). Both /catalogue and /catalogue/:slug render this component, so
 * switching between the full catalogue and a category view never remounts.
 */
function CatalogueRoute() {
  const { slug } = useParams();
  const { facets, loading } = useCatalogueFacets();
  if (!slug) return <CataloguePage />;
  // Facets are cached for the session, so this only waits on a cold deep link.
  if (!facets && loading) return <RouteFallback />;
  const isCategory = facets
    ? facets.categories.some((c) => c.slug === slug)
    : // Facets unavailable — ERP product slugs / SKUs always carry digits.
      !/\d/.test(slug);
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

  // Once the first page is up, download the other pages' code in idle time
  // so the first click on any link opens instantly (no loading flash).
  const inAdmin = location.pathname.startsWith("/admin");
  useEffect(() => {
    if (booting) return;
    prefetchRoutes(inAdmin ? ADMIN_ROUTES : PUBLIC_ROUTES);
  }, [booting, inAdmin]);

  return (
    <>
      <ScrollToTop />
      <AnimatePresence>
        {booting && <BrandLoader key="brand-loader" />}
      </AnimatePresence>
      {/* If a page throws, only that view shows the fallback; navigating to
          another page clears it (resetKey) without remounting the app. */}
      <ErrorBoundary resetKey={location.pathname}>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalogue" element={<CatalogueRoute />} />
          <Route path="/catalogue/:slug" element={<CatalogueRoute />} />
          <Route path="/collections" element={<CollectionsLandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Footer legal pages — content managed from the admin CMS */}
          <Route path="/privacy" element={<PolicyPage pageKey="privacy" />} />
          <Route path="/terms" element={<PolicyPage pageKey="terms" />} />
          <Route path="/refund" element={<PolicyPage pageKey="refund" />} />
          <Route path="/shipping" element={<PolicyPage pageKey="shipping" />} />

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
            {/* <Route path="rates" element={<LiveRatesPage />} /> — Live Rates switched off */}
            <Route path="erp-sync" element={<ErpSyncPage />} />

            {/* Sales Pipeline */}
            <Route path="enquiries" element={<EnquiriesPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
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
            <Route path="home-cms" element={<HomeCmsPage />} />
            <Route path="about-cms" element={<AboutCmsPage />} />
            <Route path="contact-cms" element={<ContactCmsPage />} />
            <Route path="privacy-cms" element={<PolicyCmsPage pageKey="privacy" />} />
            <Route path="terms-cms" element={<PolicyCmsPage pageKey="terms" />} />
            <Route path="refund-cms" element={<PolicyCmsPage pageKey="refund" />} />
            <Route path="shipping-cms" element={<PolicyCmsPage pageKey="shipping" />} />
          </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </>
  );
}
