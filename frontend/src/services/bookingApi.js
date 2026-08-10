import transactionAxios from "../utils/transactionAxios";

// Fetch bookings for logged-in user or by user ID
export const getMyBookings = async (userId) => {
  if (userId) {
    return await transactionAxios.get(`/api/bookings/user/${userId}`);
  }
  return await transactionAxios.get(`/api/bookings/my-bookings`);
};

// Fetch single booking details
export const getBookingDetails = async (bookingId) => {
  return await transactionAxios.get(`/api/bookings/${bookingId}`);
};

// Create a new booking
export const createBooking = async (bookingData) => {
  return await transactionAxios.post(`/api/bookings`, bookingData);
};

// Cancel an existing booking
export const cancelBooking = async (bookingId) => {
  return await transactionAxios.put(`/api/bookings/${bookingId}/cancel`);
};
