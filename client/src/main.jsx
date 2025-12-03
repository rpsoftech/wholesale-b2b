import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { AuthContextProvider } from "./Context/Auth.jsx";
import { Toaster } from "sonner";
import { CurrencyProvider } from "./Context/CurrencyContext.jsx";
import { CartProvider } from "./Context/CartContext.jsx";
import { DashboardProvider } from "./Context/DashboardContext.jsx";
import { WishlistProvider } from "./Context/WishlistContext.jsx";
import { CompareProvider } from "./Context/CompareContext.jsx";
import ErrorBoundary from "./components/common/ErrorBoundary/ErrorBoundary.jsx";
import { ToastContainer } from "react-toastify";
import { Slide } from "react-toastify";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <AuthContextProvider>
      <ErrorBoundary>
      <DashboardProvider>
        <CompareProvider>
          <WishlistProvider>
            <CurrencyProvider>
              <CartProvider>
                <ToastContainer
                  position="top-right"
                  autoClose={3000}
                  hideProgressBar={true}
                  newestOnTop={false}
                  closeOnClick={false}
                  rtl={false}
                  pauseOnFocusLoss
                  draggable
                  pauseOnHover
                  theme="light"
                  transition={Slide}
                />
                <Toaster
                  closeButton
                  toastOptions={{
                    style: {
                      fontFamily: "Poppins, sans-serif",
                    },
                    className: "my-toast",
                  }}
                  richColors
                  position="top-right"
                />
                <App />
              </CartProvider>
            </CurrencyProvider>
          </WishlistProvider>
        </CompareProvider>
      </DashboardProvider>
      </ErrorBoundary>
    </AuthContextProvider>
  </BrowserRouter>
);
