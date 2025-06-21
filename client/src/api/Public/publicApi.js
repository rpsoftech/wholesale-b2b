import axios from "../axios";

export const getPublicBanners = () => {
  return axios.get(`/banner/public/list`);
};

export const submitContactForm = (data) => {
  return axios.post(`/contact/create`, data);
};

export const getPublicProductVariant = (filters) => {
  const {
    page,
    search,
    minWeight,
    maxWeight,
    limit,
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

  const params = {};

  if (page) params.page = page;
  if (search || debounceSearch) params.search = search || debounceSearch;
  if (minWeight) params.minWeight = minWeight;
  if (maxWeight) params.maxWeight = maxWeight;
  if (limit) params.limit = limit;
  if (metalVariantId) params.metalVariantId = metalVariantId;
  if (gemstoneVariantId) params.gemstoneVariantId = gemstoneVariantId;
  if (sortBy) params.sortBy = sortBy;
  if (sortOrder) params.sortOrder = sortOrder;
  if (isActive !== undefined) params.isActive = isActive;
  if (isFeatured !== undefined) params.isFeatured = isFeatured;
  if (isNewArrival !== undefined) params.isNewArrival = isNewArrival;
  if (minPrice) params.minPrice = minPrice;
  if (maxPrice) params.maxPrice = maxPrice;
  if (occasionId) params.occasionId = occasionId;
  if (productStyleId) params.productStyleId = productStyleId;
  if (collectionId) params.collectionId = collectionId;
  if (jewelryTypeId) params.jewelryTypeId = jewelryTypeId;
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  if (globalDiscountId) params.globalDiscountId = globalDiscountId;
  if (globalMakingChargesId)
    params.globalMakingChargesId = globalMakingChargesId;
  if (karigarId) params.karigarId = karigarId;
  if (productSizeId) params.productSizeId = productSizeId;
  if (makingChargeWeightRangeId)
    params.makingChargeWeightRangeId = makingChargeWeightRangeId;
  if (makingChargeCategorySetId)
    params.makingChargeCategorySetId = makingChargeCategorySetId;

  return axios.get(`/product-variant/public/fetch/all`, { params });
};

export const fetchNewArrivalProductVariant = (params) => {
  return axios.get(`/product-variant/public/new/arrival`, { params });
};


export const fetchProductBySlug = (productSlug) => {
  return axios.get(`/product/public/fetch/${productSlug}`);
}