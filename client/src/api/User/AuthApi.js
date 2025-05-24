import { axiosPrivate } from "../axios";

export const userRegister = (userData) => {
  return axiosPrivate.post("/auth/customer/register", userData);
};

export const userEmailVerification = async (token, role) => {
  return axiosPrivate.get("/auth/customer/verifyemail", {
    params: { token, role },
  });
};

export const userLogin = (loginData) => {
  return axiosPrivate.post("/auth/customer/login", loginData, {
    headers: {
      "Content-Type": "application/json",
    },
  });
};

export const updateUser = (allData) => {
  return axiosPrivate.patch("/auth/customer/update", allData);
};

export const userLogout = () => {
  return axiosPrivate.get("/auth/password/user/logout");
};

export const userForgetPassword = (allData) => {
  return axiosPrivate.post(`/auth/password/forget/password`, allData);
};

export const userCreateNewPassword = (allData) => {
  const { password, token } = allData;
  return axiosPrivate.patch(`/auth/password/reset/password/${token}`, {
    password,
  });
};
