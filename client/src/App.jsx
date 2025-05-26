import { useState } from "react";
import { useEffect } from "react";
import Home from "./Pages/Home";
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
import Footer from "./components/Footer/Footer";
import ProductPage from "./Pages/Product/ProductPage";
import ProductDetailPage from "./Pages/ProductDetail/ProductDetailPage";
import PaymentOptions from "./Pages/PaymentOption/PaymentOptions";
import Navbar from "./components/Header/Navbar";
import Contact from "./Pages/Contact";
import Test from "./Pages/Test/Test";
import UserRequireAuth from "./Pages/User/Login/UserRequireAuth";
import LoggedInRedirect from "./Pages/User/Login/LoggedInRedirect";

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000); // 3 seconds loading time

    setIsLoading(true);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  const isAuthPage =
    ["/login", "/signup", "/forgot-password"].includes(location.pathname) ||
    location.pathname.startsWith("/user-forgot-password/") ||
    location.pathname.startsWith("/customer/reset/password");

  return (
    <>
      <div className="poppins">
        {isLoading && location.pathname === "/" ? (
          <DiamondLoader />
        ) : (
          <>
            {!isAuthPage && <Navbar />}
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
              <Route path="/test" element={<Test />} />
              <Route path="/about-us" element={<About />} />
              <Route path="/contact-us" element={<Contact />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route
                path="/terms-and-conditions"
                element={<TermsAndConditions />}
              />
              <Route path="/return-and-refund" element={<ReturnAndRefund />} />
              <Route path="/shipping-policy" element={<ShippingPolicy />} />
              <Route path="/faqs" element={<FAQPage />} />
              <Route path="/payment-options" element={<PaymentOptions />} />
              <Route path="/shop-all" element={<ProductPage />} />
              <Route path="/product-detail" element={<ProductDetailPage />} />
              <Route
                path="/lab-grown-diamond-grading-report"
                element={<LabGrownDiamondReport />}
              />
              <Route path="/ring-size-chart" element={<RingSizeGuide />} />
              <Route
                path="/lab-grown-vs-natural-diamonds"
                element={<LabGrownVsNaturalDiamond />}
              />
              <Route path="/diamonds-4cs" element={<FourCDiamonds />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/checkout" element={<Checkout />} />

              <Route element={<UserRequireAuth />}>
                <Route element={<UserDashboard />}>
                  <Route path="/user/profile" element={<Profile />} />
                  <Route path="/user/address-book" element={<Address />} />
                  <Route
                    path="/user/order-history"
                    element={<OrderHistory />}
                  />
                </Route>
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
            {!isAuthPage && <Footer />}
          </>
        )}
      </div>
    </>
  );
}

export default App;
