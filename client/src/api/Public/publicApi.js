import axios from "../axios";

export const getPublicBanners = () => {
  return axios.get(`/banner/public/list`);
}