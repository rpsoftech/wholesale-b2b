import axios from "axios";
const BASE_URL = import.meta.env.VITE_BASE_URL;

export default axios.create({
  baseURL: BASE_URL,
});
console.log("VITE_BASE_URL=", BASE_URL);
export const axiosPrivate = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});
