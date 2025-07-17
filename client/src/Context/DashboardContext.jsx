import React, { createContext, useState, useContext, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { format } from "date-fns";

const DashboardContext = createContext();

export const DashboardProvider = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);

  const initialDate = searchParams.get("date") || null;

  const [selectedDate, setSelectedDate] = useState(
    initialDate ? new Date(initialDate) : null
  );
  const [dateRange, setDateRange] = useState("July - December");

  const updateSelectedDate = (date) => {
    setSelectedDate(date);
    const params = new URLSearchParams(searchParams);
    if (date) {
      params.set("date", format(date, "yyyy-MM-dd"));
    } else {
      params.delete("date");
    }
    navigate({ search: params.toString() }, { replace: true });
  };

  return (
    <DashboardContext.Provider
      value={{
        selectedDate,
        setSelectedDate: updateSelectedDate, // Use the wrapper function
        dateRange,
        setDateRange,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
};
