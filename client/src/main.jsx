import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import "./index.css";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { RetailerAuthProvider } from "./context/RetailerAuthContext.jsx";
import { BasketProvider } from "./context/BasketContext.jsx";
import { SiteSettingsProvider } from "./context/SiteSettingsContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <SiteSettingsProvider>
          <AuthProvider>
            <RetailerAuthProvider>
              <BasketProvider>
                <App />
                <Toaster
                  richColors
                  closeButton
                  position="top-right"
                  toastOptions={{ className: "font-sans" }}
                />
              </BasketProvider>
            </RetailerAuthProvider>
          </AuthProvider>
        </SiteSettingsProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
);
