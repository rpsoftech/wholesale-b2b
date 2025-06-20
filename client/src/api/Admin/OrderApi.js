import { axiosPrivate } from "../axios";


export const getAllOrders = (params = {}) => {
  return axiosPrivate.get(`/order/admin/fetch`, { params });
}

export const getOrderById = (orderId) => {
  return axiosPrivate.get(`/order/fetch/${orderId}`);
};

export const updateOrderStatus = (orderId, data) => {
  return axiosPrivate.patch(`/order/update/${orderId}/status`, data);
}
