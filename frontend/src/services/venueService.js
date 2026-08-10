import axiosInstance from "../utils/axiosInstance";

export const getAllVenues = async () => {
    return await axiosInstance.get("/api/venues");
};

export const getVenueById = async (id) => {
    return await axiosInstance.get(`/api/venues/${id}`);
};