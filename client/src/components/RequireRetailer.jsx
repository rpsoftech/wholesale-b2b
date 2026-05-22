import { Navigate, useLocation } from "react-router-dom";
import { useRetailerAuth } from "../context/RetailerAuthContext";

/**
 * Gate retailer-only routes (/kyc, /kyc-status, /portal/*).
 * Waits for the one-time session check, then renders the page or bounces
 * an unauthenticated visitor to /login.
 */
export default function RequireRetailer({ children }) {
  const { retailer, loading } = useRetailerAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fdfaf3]">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-amber-200 border-t-amber-600" />
      </div>
    );
  }

  if (!retailer) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
