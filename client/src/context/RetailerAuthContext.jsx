import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { retailerAuthApi } from "../api/retailerAuth";

const RetailerAuthContext = createContext(null);

/**
 * Central retailer session state. On app load it calls /auth/retailer/me once
 * to validate the session cookie — this is what makes auth survive a refresh.
 * Mirrors AuthContext (admin).
 */
export function RetailerAuthProvider({ children }) {
  const [retailer, setRetailer] = useState(null);
  const [loading, setLoading] = useState(true);

  // Re-validate the session against the server.
  const refresh = useCallback(async () => {
    try {
      const res = await retailerAuthApi.me();
      setRetailer(res.data);
    } catch {
      setRetailer(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    try {
      await retailerAuthApi.logout();
    } catch {
      // ignore — clear locally regardless
    }
    setRetailer(null);
  }, []);

  return (
    <RetailerAuthContext.Provider
      value={{ retailer, loading, refresh, logout, setRetailer }}
    >
      {children}
    </RetailerAuthContext.Provider>
  );
}

export function useRetailerAuth() {
  const ctx = useContext(RetailerAuthContext);
  if (!ctx)
    throw new Error("useRetailerAuth must be used inside <RetailerAuthProvider>");
  return ctx;
}
