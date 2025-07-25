import { axiosPrivate } from "../axios";


export const fetchSalesReport = async () => {
  return await axiosPrivate.get("/order/sales-report" );
}   