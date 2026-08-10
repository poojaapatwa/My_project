import axiosInstance from "../utils/axiosInstance";

export const getMyVenues = async () => {
  return await axiosInstance.get("/api/vendors/my-venues");
};

export const createVenue = async (venueData) => {
  return await axiosInstance.post("/api/venues", venueData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const updateVenue = async (id, venueData) => {
  return await axiosInstance.put(`/api/venues/${id}`, venueData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const deleteVenue = async (id) => {
  return await axiosInstance.delete(`/api/venues/${id}`);
};

export const getMasterCities = async () => {
  return await axiosInstance.get("/api/master/cities");
};

export const getMasterVenueTypes = async () => {
  return await axiosInstance.get("/api/master/venue-types");
};
