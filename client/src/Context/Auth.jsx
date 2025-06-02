import { createContext, useEffect, useState } from "react";
import { axiosPrivate } from "../api/axios";
import { checkAdminSession } from "../api/Admin/AuthApi";
export const AuthContext = createContext();

export const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [navbar, setNavbar] = useState(false);
  const [notification, setNotification] = useState(false);
  const [sendNotification, setSendNotification] = useState(false);
  const [name, setName] = useState("Anonymous");
  const [isAdmin, setIsAdmin] = useState(false);

  const checkSessionAuth = async () => {
    setLoading(true);
    try {
      const response = await axiosPrivate.get("/auth/customer/check/session");
      console.log("session = ", response);
      if (response.status === 200 && response.data.data?.user) {
        const user = response.data.data.user;
        setUser(user);
        // sessionStorage.setItem('user', JSON.stringify(response.data.user));
        setIsAuthenticated(true);
        setName(user.firstName);
      }
    } catch (error) {
      console.error("Session Validation failed.", error);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const checkAdminSessionAuth = async () => {
    setLoading(true);
    try {
      const adminResponse = await checkAdminSession();
      if (adminResponse.status === 200 && adminResponse.data.data?.admin) {
        const admin = adminResponse.data.data.admin;
        setIsAdmin(admin);
        setIsAuthenticated(true);
        setLoading(false);
      }
    } catch (error) {
      console.error("Session Validation failed.", error);
      setIsAdmin(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSessionAuth();
    checkAdminSessionAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        name,
        navbar,
        loading,
        notification,
        isAuthenticated,
        sendNotification,
        setUser,
        setIsAdmin,
        setNavbar,
        setNotification,
        setIsAuthenticated,
        setSendNotification,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
