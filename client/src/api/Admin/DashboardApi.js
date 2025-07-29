import { axiosPrivate } from "../axios";


export const fetchDashboardCount = async (params = {}) => {
  // Filter out null values
  const filteredParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v != null)
  );
  return await axiosPrivate.get("/admin/dashboard/fetch/count", { 
    params: filteredParams 
  });
};