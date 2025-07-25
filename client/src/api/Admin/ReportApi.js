import axios, { axiosPrivate } from "../axios";

export const fetchSalesReport = async (params = {}) => {
  return await axiosPrivate.get("/order/sales-report", { params });
};

export const fetchOrderReport = async (params={}) => {
  return await axios.get("/order/order-report",{ params });
};
