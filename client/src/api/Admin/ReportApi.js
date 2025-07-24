import { axiosPrivate } from "../axios";


export const fetchSalesReport = async (reportData) => {
  return await axiosPrivate.post("/order/sales-report", reportData);
}   