import axios from "../axios";

export const getPublicBanners = () => {
  return axios.get(`/banner/public/list`);
}

export const submitContactForm = (data) => {
  return axios.post(`/contact/create`, data);
}