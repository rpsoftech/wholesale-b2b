import { axiosPrivate } from "../axios";


export const getGemstoneDiscounts = (params = {}) => {
  return axiosPrivate.get(`/gemstone-discount/fetch/all`, { params });
};

export const getGemstoneDiscountById = (id) => {
    return axiosPrivate.get(`/gemstone-discount/fetch/${id}`);
};
export const createGemstoneDiscount = (data) => {
    return axiosPrivate.post(`/gemstone-discount/create`, data);
};
export const updateGemstoneDiscount = (id, data) => {
    return axiosPrivate.patch(`/gemstone-discount/update/${id}`, data);
};
export const deleteGemstoneDiscount = (id) => {
    return axiosPrivate.delete(`/gemstone-discount/delete/${id}`);
};

export const applyGemstoneDiscount = (discountId, data) => {
    return axiosPrivate.post(`/gemstone-discount/apply-discount/${discountId}`, data);
}
export const removeGemstoneDiscount = (data) => {
    return axiosPrivate.post(`/gemstone-discount/remove-discount`, data);
}