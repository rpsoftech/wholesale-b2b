import { axiosPrivate } from "../axios";


export const fetchDashboardCount = async (params = {}) => {
  return await axiosPrivate.get("/admin/dashboard/fetch/count", { params });
};
