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
      const response = await axiosPrivate.get("/check/session");
      console.log("session = ", response)
      if (response.status === 200) {
        setUser(response.data.user);
        sessionStorage.setItem('user', JSON.stringify(response.data.user));
        setIsAuthenticated(true);
        setName(response.data.user.fullName);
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
    <AuthContext.Provider value={{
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
      setSendNotification
    }}>
      {children}
    </AuthContext.Provider>
  );
};