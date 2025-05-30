import { axiosPrivate } from "../axios";

export const getJewelleryType = () => {
  return axiosPrivate.get(`/jewelry-type/fetch`);
};
export const getJewelleryTypeById = (id) => {
  return axiosPrivate.get(`/jewelry-type/fetch/${id}`);
};
export const createJewelleryType = (data) => {
  return axiosPrivate.post(`/jewelry-type/create`, data);
};
export const updateJewelleryType = (id, data) => {
  return axiosPrivate.patch(`/jewelry-type/update/${id}`, data);
};
export const deleteJewelleryType = (id) => {
  return axiosPrivate.delete(`/jewelry-type/delete/${id}`);
}