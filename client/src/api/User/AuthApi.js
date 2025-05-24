import { axiosPrivate } from "../axios";

export const userRegister = (userData) => {
  return axiosPrivate.post('/auth/customer/register', userData);
};

export const userEmailVerification = async (token, role) => {
  return axiosPrivate.get('/auth/customer/verifyemail', {
    params: { token, role }
  });
};
