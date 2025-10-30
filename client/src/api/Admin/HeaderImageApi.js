import { axiosPrivate } from "../axios";


export const getHeaderImage = () =>{
    return axiosPrivate.get(`/header-image/fetch`);
}

export const updateHeaderImage = (data) => {
    return axiosPrivate.patch(`/header-image/update`,data);
}