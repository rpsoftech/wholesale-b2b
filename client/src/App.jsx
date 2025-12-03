import { lazy, useRef, useState } from "react";
import { useEffect } from "react";
// import Home from "./Pages/Home";
const Home = lazy(() => import("./Pages/Home"));
import { Route, Routes, useLocation } from "react-router-dom";
import About from "./Pages/About/Index";
import PrivacyPolicy from "./Pages/LegalDocuments/PrivacyPolicy/PrivacyPolicy";
import TermsAndConditions from "./Pages/LegalDocuments/TermsAndCondition/TermsAndCondition";
import ReturnAndRefund from "./Pages/LegalDocuments/ReturnAndRefund/ReturnAndRefund";
import ShippingPolicy from "./Pages/LegalDocuments/ShippingPolicy/ShippingPolicy";
import FAQPage from "./Pages/Faq/Faq";
import LabGrownDiamondReport from "./Pages/LabGrownDiamondReport/LabGrownDiamondReport";
import RingSizeGuide from "./Pages/RingSizeChart/RingSizeChart";
import LabGrownVsNaturalDiamond from "./Pages/LabGrown/LabGrown";
import FourCDiamonds from "./Pages/FourCDiamonds/FourCDiamonds";
import Wishlist from "./Pages/Wishlist/Wishlist";
import Checkout from "./Pages/Chechkout/Checkout";
import DiamondLoader from "./components/Loaders/LoadingPage";
import NotFound from "./components/NotFound/NotFound";
import Login from "./Pages/User/Login/Login";
import Signup from "./Pages/User/Signup/Signup";
import UserDashboard from "./Pages/User/Dashboard";
import Profile from "./Pages/User/Profile/Profile";
import Address from "./Pages/User/Address/Address";
import OrderHistory from "./Pages/User/OrderHistory/OrderHistory";
import ForgotPassword from "./Pages/User/ForgotPasssword/ForgotPasssword";
import NewPassword from "./Pages/User/NewPassword/NewPassword";
import EmailVerification from "./Pages/User/EmailVerification/EmailVerification";
import ProductPage from "./Pages/Product/ProductPage";
import ProductDetailPage from "./Pages/ProductDetail/ProductDetailPage";
import PaymentOptions from "./Pages/PaymentOption/PaymentOptions";
import Navbar from "./components/Header/Navbar";
import Contact from "./Pages/Contact";
import Test from "./Pages/Test/Test";
import UserRequireAuth from "./Pages/User/Login/UserRequireAuth";
import LoggedInRedirect from "./Pages/User/Login/LoggedInRedirect";
import AdminDashboard from "./Pages/Admin/Dashbaord/Index";
import MainContent from "./Pages/Admin/Dashbaord/MainContent";
import MetalMaster from "./Pages/Admin/MasterPanel/MetalMaster";
import MakingCharge from "./Pages/Admin/MasterPanel/MakingCharge";
import GemstoneMaster from "./Pages/Admin/MasterPanel/GemstoneMaster";
import Categories from "./Pages/Admin/MasterPanel/Categories";
import Collection from "./Pages/Admin/MasterPanel/Collection";
import AllProducts from "./Pages/Admin/Product/AllProducts";
import DraftProducts from "./Pages/Admin/Product/DraftProducts";
import OutOfStock from "./Pages/Admin/Product/OutOfStock";
import AdminLogin from "./Pages/Admin/AdminLogin/AdminLogin";
import Orders from "./Pages/Admin/Orders/Orders";
import CustomOrder from "./Pages/Admin/CustomOrder/CustomOrder";
import UserManagement from "./Pages/Admin/UserManagement/UserManagement";
import Coupon from "./Pages/Admin/Coupon/Coupon";
import Promotion from "./Pages/Admin/Promotion/Promotion";
import Reviews from "./Pages/Admin/Reviews/Reviews";
import AdminRequireAuth from "./Pages/Admin/AdminLogin/AdminRequireAuth.";
import AdminPersist from "./Pages/Admin/AdminLogin/AdminPersist";
import CreateProductForm from "./Pages/TestingProuductUpload/CreateProduct";
import JewelleryType from "./Pages/Admin/MasterPanel/JewelleryType";
import ProductStyle from "./Pages/Admin/MasterPanel/ProductStyle";
import ProductVariantSize from "./Pages/Admin/MasterPanel/ProductVariantSize";
import Occasion from "./Pages/Admin/MasterPanel/Occasion";
import Banners from "./Pages/Admin/CMS/Banners/Banners";
import AddProduct from "./Pages/Admin/Product/AddProduct";
import EditProduct from "./Pages/Admin/Product/EditProduct";
import GlobalDiscount from "./Pages/Admin/MasterPanel/GlobalDiscount";
import ProductDetailsPage from "./Pages/Admin/Product/ProductDetailsPage";
import Role from "./Pages/Admin/RBAC/Role/Role";
import Permission from "./Pages/Admin/RBAC/Permission/Permission";
import Staff from "./Pages/Admin/RBAC/Staff/Staff";
import MaterialColor from "./Pages/Admin/MasterPanel/MaterialColor";
import Support from "./Pages/Admin/Support/Support";
import AdminProfile from "./Pages/Admin/AdminProfile/AdminProfile";
import OrderDetail from "./Pages/Admin/Orders/OrderDetail";
import BangleSizeChart from "./Pages/BangalSizeChart/BangalSizeChart";
import BraceletSizeGuide from "./Pages/BraceletSizeGuide/BraceletSizeGuide";
import NecklacesSizeGuide from "./Pages/NecklacesSizeGuide/NecklacesSizeGuide";
import Success from "./components/common/Succes/Success";
import Failed from "./components/common/Failed/Failed";
import LegalDocs from "./Pages/Admin/CMS/LegalDocs/LegalDocs";
import FooterCmsPage from "./Pages/FooterCmsPage/FooterCmsPage";
import Currency from "./Pages/Admin/CMS/Currency/Currency";
import Shipping from "./Pages/Admin/CMS/Shipping/Shipping";
import BlogPage from "./Pages/Admin/CMS/BlogPage/BlogPage";
import BlogCategory from "./Pages/Admin/CMS/BlogCategory/BlogCategory";
import Blog from "./Pages/Blog/Blog";
import BlogDetail from "./Pages/BlogDetail/BlogDetail";
import MetalVariantHistory from "./Pages/Admin/MasterPanel/MetalVariantHistory";
import Gifts from "./Pages/Admin/Gifts/Gifts";
import OrderHistoryDetail from "./Pages/User/OrderHistory/OrderHistoryDetail";
import Tracking from "./Pages/Tracking/Tracking";
import MyGifts from "./Pages/User/MyGifts/MyGifts";
import CompareProducts from "./Pages/CompareProducts/CompareProducts";
import OrderReport from "./Pages/Admin/Analytics/OrderReport";
import SalesReport from "./Pages/Admin/Analytics/SalesReport";
import GemstoneMasterHistory from "./Pages/Admin/MasterPanel/GemstoneMasterHistory";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";
import DiamondSizeGuide from "./Pages/DiamondSizeGuide/DiamondSizeGuide";
import BannerManagement from "./Pages/Admin/CMS/Banners/BannerManagement";
import DesignYourOwn from "./Pages/DesignYourOwn/DesignYourOwn";
import CustomDesign from "./Pages/Admin/CustomDesign/CustomDesign";
import HeaderImage from "./Pages/Admin/HeaderImage/HeaderImage";
import GemstoneDiscount from "./Pages/Admin/MasterPanel/GemstoneDiscount";
import ReturnOrNote from "./Pages/Admin/MasterPanel/ReturnOrNote";
import ImageManagement from "./Pages/Admin/HeaderImage/ImageManagement";
import Footer from "./components/Footer/Footer";

function App() {
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();

  // const firstLoadRef = useRef(true);
  // const loaderTimerRef = useRef(null);

  // useEffect(() => {
  //   // Show loader only on first visit to home (or when you really need it)
  //   if (location.pathname === "/" && firstLoadRef.current) {
  //     firstLoadRef.current = false;
  //     setIsLoading(true);
  //     loaderTimerRef.current = setTimeout(() => setIsLoading(false), 2000); // shorter 2s
  //     return () => clearTimeout(loaderTimerRef.current);
  //   }
  //   // For route changes, don't show global loader — rely on route transition UI per page.
  //   setIsLoading(false);
  //   return () => clearTimeout(loaderTimerRef.current);
  // }, [location.pathname]);

  // useEffect(() => {
  //   // Disable Right Click
  //   document.addEventListener("contextmenu", (event) => event.preventDefault());

  //   // Disable F12, Ctrl+Shift+I/J, Ctrl+U, Ctrl+S, Ctrl+R, etc.
  //   document.onkeydown = function (e) {
  //     if (
  //       e.keyCode === 123 || // F12
  //       (e.ctrlKey && e.shiftKey && e.keyCode === 73) || // Ctrl+Shift+I
  //       (e.ctrlKey && e.shiftKey && e.keyCode === 74) || // Ctrl+Shift+J
  //       (e.ctrlKey && e.keyCode === 85) || // Ctrl+U
  //       (e.ctrlKey && e.keyCode === 83) || // Ctrl+S
  //       (e.ctrlKey && e.keyCode === 82) || // Ctrl+R
  //       e.keyCode === 116 // F5
  //     ) {
  //       e.preventDefault();
  //       e.stopPropagation();
  //       return false;
  //     }
  //   };

  //   return () => clearInterval(interval);
  // }, []);

  // useEffect(() => {
  //   // Only load on home page
  //   if (location.pathname !== "/") {
  //     // Remove script if exists when not on home page
  //     const existingScript = document.getElementById("tawk-script");
  //     if (existingScript) {
  //       existingScript.remove();
  //     }
  //     return;
  //   }

  //   // Check if script already exists
  //   if (document.getElementById("tawk-script")) return;

  //   window.Tawk_API = window.Tawk_API || {};
  //   window.Tawk_LoadStart = new Date();

  //   const script = document.createElement("script");
  //   script.id = "tawk-script";
  //   script.async = true;
  //   script.src = "https://embed.tawk.to/6923ef4e12586c1960a8d7ff/1jaq5tj2c";
  //   script.charset = "UTF-8";
  //   script.setAttribute("crossorigin", "*");

  //   document.body.appendChild(script);

  //   // Cleanup function
  //   return () => {
  //     const script = document.getElementById("tawk-script");
  //     if (script) {
  //       script.remove();
  //     }
  //   };
  // }, [location.pathname]);

  useEffect(() => {
     let timer;
    if (location.pathname === "/") {
      if (document.getElementById("tawk-script")) {
        if (window.Tawk_API && window.Tawk_API.showWidget) {
          window.Tawk_API.showWidget();
        }
        return;
      }

      timer = setTimeout(() => {
        window.Tawk_API = window.Tawk_API || {};
        window.Tawk_LoadStart = new Date();

        const script = document.createElement("script");
        script.id = "tawk-script";
        script.async = true;
        script.src = "https://embed.tawk.to/6923ef4e12586c1960a8d7ff/1jaq5tj2c";
        script.charset = "UTF-8";
        script.setAttribute("crossorigin", "*");

        script.onload = () => {
          if (window.Tawk_API && window.Tawk_API.showWidget) {
            window.Tawk_API.showWidget();
          }
        };

        document.body.appendChild(script);
      }, 10000);
      
    } else {
      if (window.Tawk_API && window.Tawk_API.hideWidget) {
        window.Tawk_API.hideWidget();
      }

      const existingScript = document.getElementById("tawk-script");
      if (existingScript) {
        existingScript.remove();
      }
    }
  }, [location.pathname]);

  const isAuthPage =
    ["/login", "/signup", "/forgot-password"].includes(location.pathname) ||
    location.pathname.startsWith("/user-forgot-password/") ||
    location.pathname.startsWith("/customer/reset/password");

  const isAdminDashboard = location.pathname.startsWith("/admin");

  return (
    <>
      <main className="poppins 2xl:container mx-auto">
        {isLoading && location.pathname === "/" ? (
          <DiamondLoader />
        ) : (
          <>
            {!isAuthPage && !isAdminDashboard && <Navbar />}
            <Routes>
              <Route element={<LoggedInRedirect />}>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route
                  path="/auth/verifyemail"
                  element={<EmailVerification />}
                />
                <Route
                  path="/customer/reset/password"
                  element={<NewPassword />}
                />
              </Route>

              <Route path="/" element={<Home />} />
              {/* <Route path="/test" element={<Test />} /> */}
              <Route path="/about-us" element={<About />} />
              <Route path="/contact-us" element={<Contact />} />
              <Route path="/create" element={<CreateProductForm />} />
              {/* <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route
                path="/terms-and-conditions"
                element={<TermsAndConditions />}
              /> */}
              {/* <Route path="/return-and-refund" element={<ReturnAndRefund />} /> */}
              {/* <Route path="/shipping-policy" element={<ShippingPolicy />} /> */}

              {/* abc */}
              <Route path="/faqs" element={<FAQPage />} />
              <Route path="/payment-options" element={<PaymentOptions />} />
              <Route path="/shop-all" element={<ProductPage />} />
              <Route
                path="/shop-all/details/:productVariantSlug"
                element={<ProductDetailPage />}
              />
              <Route
                path="/lab-grown-diamond-grading-report"
                element={<LabGrownDiamondReport />}
              />
              <Route path="/rings-size-chart" element={<RingSizeGuide />} />
              <Route path="/bangles-size-chart" element={<BangleSizeChart />} />
              <Route
                path="/diamond-size-guide"
                element={<DiamondSizeGuide />}
              />
              <Route
                path="/bracelets-size-chart"
                element={<BraceletSizeGuide />}
              />
              <Route
                path="/necklaces-size-chart"
                element={<NecklacesSizeGuide />}
              />
              <Route path="/:slug" element={<FooterCmsPage />} />
              <Route path="/blogs" element={<Blog />} />
              <Route path="/blogs/:slug" element={<BlogDetail />} />
              <Route
                path="/lab-grown-vs-natural-diamonds"
                element={<LabGrownVsNaturalDiamond />}
              />
              <Route path="/diamonds-4cs" element={<FourCDiamonds />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/payment/success" element={<Success />} />
              <Route path="/payment/failed" element={<Failed />} />
              <Route path="/track-order/:id" element={<Tracking />} />
              <Route path="/compare" element={<CompareProducts />} />
              <Route path="/design-your-own" element={<DesignYourOwn />} />

              <Route element={<UserRequireAuth />}>
                <Route element={<UserDashboard />}>
                  <Route path="/user/profile" element={<Profile />} />
                  <Route path="/user/address-book" element={<Address />} />
                  <Route path="/user/my-gifts" element={<MyGifts />} />
                  <Route
                    path="/user/order-history"
                    element={<OrderHistory />}
                  />
                </Route>
                <Route
                  path="/user/order-history/:id"
                  element={<OrderHistoryDetail />}
                />
              </Route>
              <Route element={<AdminPersist />}>
                <Route path="/admin/login" element={<AdminLogin />} />
              </Route>
              <Route element={<AdminRequireAuth />}>
                <Route path="/admin" element={<AdminDashboard />}>
                  <Route index element={<MainContent />} />{" "}
                  <Route path="dashboard" element={<MainContent />} />{" "}
                  <Route
                    path="master-panel/metal-master"
                    element={<MetalMaster />}
                  />
                  <Route
                    path="master-panel/metal-variant-history/:id"
                    element={<MetalVariantHistory />}
                  />
                  <Route
                    path="master-panel/material-color"
                    element={<MaterialColor />}
                  />
                  <Route
                    path="master-panel/gemstone-master"
                    element={<GemstoneMaster />}
                  />
                  <Route
                    path="master-panel/gemstone-master-history/:id"
                    element={<GemstoneMasterHistory />}
                  />
                  <Route
                    path="master-panel/making-charge-master"
                    element={<MakingCharge />}
                  />
                  <Route
                    path="master-panel/material-type"
                    element={<Categories />}
                  />
                  <Route
                    path="master-panel/collections"
                    element={<Collection />}
                  />
                  <Route
                    path="master-panel/jewellery-type"
                    element={<JewelleryType />}
                  />
                  <Route
                    path="master-panel/product-style"
                    element={<ProductStyle />}
                  />
                  <Route
                    path="master-panel/global-discount"
                    element={<GlobalDiscount />}
                  />
                  <Route
                    path="master-panel/gemstone-discount"
                    element={<GemstoneDiscount />}
                  />
                  <Route
                    path="master-panel/return-or-note"
                    element={<ReturnOrNote />}
                  />
                  <Route
                    path="master-panel/size-management"
                    element={<ProductVariantSize />}
                  />
                  <Route path="master-panel/occasion" element={<Occasion />} />
                  <Route path="cms/banners" element={<BannerManagement />} />
                  <Route path="cms/important-links" element={<LegalDocs />} />
                  <Route path="cms/currency" element={<Currency />} />
                  <Route path="cms/promotional-script" element={<Shipping />} />
                  <Route path="cms/blog-page" element={<BlogPage />} />
                  <Route path="cms/blog-category" element={<BlogCategory />} />
                  <Route
                    path="cms/image-management"
                    element={<ImageManagement />}
                  />
                  <Route
                    path="product/all-products"
                    element={<AllProducts />}
                  />
                  <Route path="product/add-product" element={<AddProduct />} />
                  <Route
                    path="product/edit-product/:id"
                    element={<EditProduct />}
                  />
                  <Route
                    path="product/product-details/:id"
                    element={<ProductDetailsPage />}
                  />
                  <Route
                    path="product/draft-products"
                    element={<DraftProducts />}
                  />
                  <Route
                    path="product/low-and-out-of-stock-products"
                    element={<OutOfStock />}
                  />
                  <Route path="rbac/roles" element={<Role />} />
                  <Route path="rbac/staff" element={<Staff />} />
                  <Route path="rbac/permissions" element={<Permission />} />
                  <Route path="orders" element={<Orders />} />
                  <Route path="gifts" element={<Gifts />} />
                  <Route
                    path="orders/order-details/:id"
                    element={<OrderDetail />}
                  />
                  <Route path="my-profile" element={<AdminProfile />} />
                  <Route path="support" element={<Support />} />
                  {/* <Route path="custom-orders" element={<CustomOrder />} /> */}
                  <Route path="manage-customer" element={<UserManagement />} />
                  <Route path="coupon" element={<Coupon />} />
                  <Route path="custom-design" element={<CustomDesign />} />
                  {/* <Route path="promotions" element={<Promotion />} /> */}
                  <Route
                    path="analytics/sales-reports"
                    element={<SalesReport />}
                  />
                  <Route
                    path="analytics/order-reports"
                    element={<OrderReport />}
                  />
                  <Route path="reviews-and-ratings" element={<Reviews />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
            {/* {!isAuthPage && !isAdminDashboard && <ScrollToTop />} */}
            {!isAuthPage && !isAdminDashboard && <Footer />}
          </>
        )}
      </main>
    </>
  );
}

export default App;
