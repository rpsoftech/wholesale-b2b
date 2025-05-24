import { createContext, useEffect, useState } from "react";
import { axiosPrivate } from "../api/axios";
export const AuthContext = createContext();

export const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [navbar, setNavbar] = useState(false);
  const [notification, setNotification] = useState(false);
  const [sendNotification, setSendNotification] = useState(false);
  const [name, setName] = useState("Anomonymous");

  const checkSessionAuth = async () => {
    setLoading(true);
    try {
      const response = await axiosPrivate.get("/auth/customer/check/session");
      if (response.status === 200 && response.data.data?.user) {
        const user = response.data.data.user;
        setUser(user);
        sessionStorage.setItem("user", JSON.stringify(user));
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

  useEffect(() => {
    checkSessionAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        name,
        navbar,
        loading,
        notification,
        isAuthenticated,
        sendNotification,
        setUser,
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
