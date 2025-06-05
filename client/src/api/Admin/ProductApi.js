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



// Product Size APIs
export const getProductSize = () => {
  return axiosPrivate.get(`/product-size/fetch`);
};
export const getProductSizeById = (id) => {
  return axiosPrivate.get(`/product-size/fetch/${id}`);
};
export const createProductSize = (data) => {
  return axiosPrivate.post(`/product-size/create`, data);
};
export const updateProductSize = (id, data) => {
  return axiosPrivate.patch(`/product-size/update/${id}`, data);
};
export const deleteProductSize = (id) => {
  return axiosPrivate.delete(`/product-size/delete/${id}`);
};


// Product Style APIs
export const getProductStyle = () => {
  return axiosPrivate.get(`/product-style/fetch`);
};
export const getProductStyleById = (id) => {
  return axiosPrivate.get(`/product-style/fetch/${id}`);
};
export const createProductStyle = (data) => {
  return axiosPrivate.post(`/product-style/create`, data);
};
export const updateProductStyle = (id, data) => {
  return axiosPrivate.patch(`/product-style/update/${id}`, data);
};
export const deleteProductStyle = (id) => {
  return axiosPrivate.delete(`/product-style/delete/${id}`);
};