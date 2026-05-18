import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { adminAuthApi } from "../api/adminAuth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await adminAuthApi.me();
      setAdmin(res.data);
    } catch {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    try {
      await adminAuthApi.logout();
    } catch {
      // ignore — clear locally regardless
    }
    setAdmin(null);
  }, []);

  const hasPermission = useCallback(
    (perm) => {
      if (!admin) return false;
      if (admin.role?.name === "SUPER_ADMIN") return true;
      return (admin.permissions || []).includes(perm);
    },
    [admin]
  );

  return (
    <AuthContext.Provider
      value={{ admin, loading, refresh, logout, setAdmin, hasPermission }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
