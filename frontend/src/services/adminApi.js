import axiosInstance from "../utils/axiosInstance";
import transactionAxios from "../utils/transactionAxios";

export const getAllUsers = async () => {
  return await axiosInstance.get("/api/users");
};

export const deleteUser = async (id) => {
  return await axiosInstance.delete(`/api/users/${id}`);
};

export const getAllVenues = async () => {
  return await axiosInstance.get("/api/venues");
};

export const deleteVenue = async (id) => {
  return await axiosInstance.delete(`/api/venues/${id}`);
};

export const getAllBookings = async () => {
  return await transactionAxios.get("/api/bookings/all");
};
