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


export const getKarigarDetails = () => {
  return axiosPrivate.get(`/product/karigar/details`);
};

export const addProductVariant = (productId, data) => {
  return axiosPrivate.post(`/product/add-variant/${productId}`, data);
};

// Product Variant APIs
export const getProductVariant = (filters) => {
  const {
    minWeight,
    maxWeight,
    metalVariantId,
    gemstoneVariantId,
    sortBy,
    sortOrder,
    isActive,
    isFeatured,
    isNewArrival,
    minPrice,
    maxPrice,
    occasionId,
    productStyleId,
    collectionId,
    jewelryTypeId,
    startDate,
    endDate,
    globalDiscountId,
    globalMakingChargesId,
    karigarId,
    productSizeId,
    makingChargeWeightRangeId,
    makingChargeCategorySetId,
    debounceSearch,
  } = filters;
  return axiosPrivate.get(`/product-variant/fetch`, {
    params: {
      search: debounceSearch,
      minWeight: minWeight,
      maxWeight: maxWeight && maxWeight,
      metalVariantId: metalVariantId,
      gemstoneVariantId: gemstoneVariantId,
      sortBy: sortBy || "",
      sortOrder: sortOrder || "",
      isActive: isActive,
      isFeatured: isFeatured,
      isNewArrival: isNewArrival,
      minPrice: minPrice,
      maxPrice: maxPrice,
      occasionId: occasionId,
      productStyleId: productStyleId,
      collectionId: collectionId,
      jewelryTypeId: jewelryTypeId,
      startDate: startDate,
      endDate: endDate,
      globalDiscountId: globalDiscountId,
      globalMakingChargesId: globalMakingChargesId,
      karigarId: karigarId,
      productSizeId: productSizeId,
      makingChargeWeightRangeId: makingChargeWeightRangeId,
      makingChargeCategorySetId: makingChargeCategorySetId,
    },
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

export const toggleProductVariantStatus = (id, status) => {
  return axiosPrivate.patch(`/product-variant/update/status/${status}/${id}`);
};

export const addProductVariantImage = (id, data) => {
  return axiosPrivate.post(`/product-variant/add/image/${id}`, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const removeProductVariantImage = (imageId) => {
  return axiosPrivate.delete(`/product-variant/remove/image/${imageId}`);
};

// Product Size APIs
export const getProductSize = (params={}) => {
  return axiosPrivate.get(`/product-size/fetch`,{ params });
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
export const getProductStyle = (params={}) => {
  return axiosPrivate.get(`/product-style/fetch`,{params});
};
export const createProductStyle = (data) => {
  return axiosPrivate.post(`/product-style/create`, data);
};
export const getProductStyleById = (id) => {
  return axiosPrivate.get(`/product-style/fetch/${id}`);
};
export const updateProductStyle = (id, data) => {
  return axiosPrivate.patch(`/product-style/update/${id}`, data);
};
export const deleteProductStyle = (id) => {
  return axiosPrivate.delete(`/product-style/delete/${id}`);
};
export const toggleProductStyle = (id) => {
  return axiosPrivate.patch(`/product-style/toggle/${id}`);
};
