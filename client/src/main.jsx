import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { RetailerAuthProvider } from "./context/RetailerAuthContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <RetailerAuthProvider>
          <App />
          <Toaster
            richColors
            closeButton
            position="top-right"
            toastOptions={{ className: "font-sans" }}
          />
        </RetailerAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
