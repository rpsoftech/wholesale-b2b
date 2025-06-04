import { axiosPrivate } from "../axios";

export const adminLogin = (allData) => {
  return axiosPrivate.post('/admin/login', allData);
};

export const checkAdminSession = () => {
  return axiosPrivate.get('/admin/check/session');
};


