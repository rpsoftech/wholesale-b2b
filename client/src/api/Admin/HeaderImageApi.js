import { axiosPrivate } from "../axios";


export const getHeaderImage = () =>{
    return axiosPrivate.get(`/header-image/fetch`);
}

export const updateHeaderImage = (data) => {
    return axiosPrivate.patch(`/header-image/update`,data);
}


export const getDailyWearImage = () =>{
    return axiosPrivate.get(`/daily-wear-image/fetch`);
}
export const updateDailyWearImage = (data) => {
    return axiosPrivate.patch(`/daily-wear-image/update`,data);
}

export const getCaratWeightImage = () => {
    return axiosPrivate.get(`/carat-weight-image/fetch`);
}

export const updateCaratWeightImage = (data) => {
    return axiosPrivate.patch(`/carat-weight-image/update`, data);
}