import { axiosPrivate } from "../axios";


export const getAllCustomDesigns = (params={}) => {
  return axiosPrivate.get(`/customization-requests/fetch`,{params});
}
export const getCustomDesignById = (id) => {
  return axiosPrivate.get(`/customization-requests/fetch/${id}`);
}
export const deleteCustomDesign = (id) => {
  return axiosPrivate.delete(`/customization-requests/delete/${id}`);
}
export const updateCustomDesignStatus = (id, data) => {
    return axiosPrivate.patch(`/customization-requests/update-status/${id}`, data);
}