import { axiosPrivate } from "../axios";

export const getProduct = () => {
  return axiosPrivate.get(`/product/fetch`);
};

export const getProductById = (id) => {
  return axiosPrivate.get(`/product/fetch/${id}`);
};

export const createProduct = (data) => {
  return axiosPrivate.post(`/product/create`, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const updateProduct = (id, data) => {
  return axiosPrivate.patch(`/product/update/${id}`, data);
};

export const deleteProduct = (id) => {
  return axiosPrivate.delete(`/product/delete/${id}`);
};

export const bulkUploadProductsFromExcel = (file) => {
  const formData = new FormData();
  formData.append("file", file);

  return axiosPrivate.post(`/product/bulk-create/excel`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const addProductVariant = (productId, data) => {
  return axiosPrivate.post(`/product/add-variant/${productId}`, data);
};

// Product Variant APIs
export const getProductVariant = (params = {}) => {
  return axiosPrivate.get(`/product-variant/fetch`, {
    params,
  });
};
export const getProductVariantById = (id) => {
  return axiosPrivate.get(`/product-variant/fetch/${id}`);
};
export const createProductVariant = (data) => {
  return axiosPrivate.post(`/product-variant/create`, data);
};
export const updateProductVariant = (id, data) => {
  return axiosPrivate.patch(`/product-variant/update/${id}`, data);
};
export const deleteProductVariant = (id) => {
  return axiosPrivate.delete(`/product-variant/delete/${id}`);
};
