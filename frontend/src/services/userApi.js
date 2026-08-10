import axiosInstance from "../utils/axiosInstance";
import transactionAxios from "../utils/transactionAxios";

// User APIs
export const getUserByUsername = async (username) => {
  return await axiosInstance.get(`/api/users/username/${username}`);
};

export const getUserProfile = async (userid) => {
  return await axiosInstance.get(`/api/users/${userid}`);
};

export const updateUserProfile = async (userid, data) => {
  return await axiosInstance.put(`/api/users/${userid}`, data);
};

// Booking & Payment APIs
export const getMyBookings = async (userid) => {
  if (userid) {
    return await transactionAxios.get(`/api/bookings/user/${userid}`);
  }
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const currentUserId = storedUser.userid || storedUser.id;
  if (currentUserId) {
    return await transactionAxios.get(`/api/bookings/user/${currentUserId}`);
  }
  return await transactionAxios.get(`/api/bookings/my-bookings`);
};

export const getBookingDetails = async (bookingid) => {
  return await transactionAxios.get(`/api/bookings/${bookingid}`);
};

export const cancelBooking = async (bookingid) => {
  return await transactionAxios.put(`/api/bookings/${bookingid}/cancel`);
};

export const processPayment = async (paymentData) => {
  return await transactionAxios.post(`/api/payments`, paymentData);
};

export const getAllReviews = async () => {
  return await axiosInstance.get(`/api/reviews`);
};

export const getUserReviews = async (userid) => {
  return await axiosInstance.get(`/api/reviews/user/${userid}`);
};

export const addReview = async (data) => {
  return await axiosInstance.post(`/api/reviews`, data);
};

export const getWishlist = async (userid = 1) => {
  return await axiosInstance.get(`/api/wishlist/user/${userid}`).catch(() => ({ data: [] }));
};

export const getStates = async () => {
  return await axiosInstance.get(`/api/states`);
};

export const getCities = async () => {
  return await axiosInstance.get(`/api/cities`);
};
