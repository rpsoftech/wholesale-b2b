import { axiosPrivate } from "../axios";


export const fetchUser = (params={}) => {
    return axiosPrivate.get(`/auth/customer/fetch/all`, {params});
}