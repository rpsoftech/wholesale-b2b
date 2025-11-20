import { axiosPrivate } from "../axios";

export const getReturnPolicies = (params = {}) => {
  return axiosPrivate.get(`/return-policy/fetch`, { params });
};

export const getReturnPolicyById = (id) => {
  return axiosPrivate.get(`/return-policy/fetch/${id}`);
};
export const createReturnPolicy = (data) => {
  return axiosPrivate.post(`/return-policy/create`, data);
};
export const updateReturnPolicy = (id, data) => {
  return axiosPrivate.patch(`/return-policy/update/${id}`, data);
};
export const deleteReturnPolicy = (id) => {
  return axiosPrivate.delete(`/return-policy/delete/${id}`);
};
export const toggleReturnPolicyStatus = (id) => {
  return axiosPrivate.patch(`/return-policy/toggle/${id}`);
};
export const getNotes = (params = {}) => {
  return axiosPrivate.get(`/note/fetch`, { params });
};
export const getNoteById = (id) => {
  return axiosPrivate.get(`/note/fetch/${id}`);
};
export const createNote = (data) => {
  return axiosPrivate.post(`/note/create`, data);
};
export const updateNote = (id, data) => {
  return axiosPrivate.patch(`/note/update/${id}`, data);
};
export const deleteNote = (id) => {
  return axiosPrivate.delete(`/note/delete/${id}`);
};
export const toggleNoteStatus = (id) => {
  return axiosPrivate.patch(`/note/toggle/${id}`);
};
