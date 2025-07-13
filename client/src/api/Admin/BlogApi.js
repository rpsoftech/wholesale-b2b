import { axiosPrivate } from "../axios";


export const createBlogCategory = (data) => {
  return axiosPrivate.post(`/blogs/category/create`, data);
};
export const fetchBlogCategory = () => {
  return axiosPrivate.get(`/blogs/category/fetch/all`);
};
export const fetchBlogCategoryById = (id) => {
  return axiosPrivate.get(`/blogs/category/fetch/${id}`);
};
export const updateBlogCategory = (id, data) => {
  return axiosPrivate.patch(`/blogs/category/update/${id}`, data);
};
export const deleteBlogCategory = (id) => {
  return axiosPrivate.delete(`/blogs/category/delete/${id}`);
};
export const toggleBlogCategoryStatus = (id) => {
  return axiosPrivate.patch(`/blogs/category/status/${id}`);
}