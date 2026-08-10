import axiosInstance from "../utils/axiosInstance";

export const getAllServiceProviders = async () => {
  return await axiosInstance.get("/api/service-providers");
};

export const getServiceProviderDashboard = async (userid) => {
  return await axiosInstance.get(`/api/service-providers/user/${userid}/dashboard`);
};

export const createServiceProvider = async (providerData) => {
  return await axiosInstance.post("/api/service-providers", providerData);
};

export const updateServiceProvider = async (providerid, providerData) => {
  return await axiosInstance.put(`/api/service-providers/${providerid}`, providerData);
};

export const getServiceTypes = async () => {
  return await axiosInstance.get("/api/service-providers/service-types");
};

export const addProviderService = async (serviceData) => {
  return await axiosInstance.post("/api/service-providers/services", serviceData);
};

export const updateProviderService = async (serviceprovidertypeid, serviceData) => {
  return await axiosInstance.put(`/api/service-providers/services/${serviceprovidertypeid}`, serviceData);
};

export const deleteProviderService = async (serviceprovidertypeid) => {
  return await axiosInstance.delete(`/api/service-providers/services/${serviceprovidertypeid}`);
};

export const updateServiceRequestStatus = async (servicedetailsid, requeststatus) => {
  return await axiosInstance.put(`/api/service-providers/requests/${servicedetailsid}/status`, {
    requeststatus,
  });
};

export const requestServiceForBooking = async (requestData) => {
  return await axiosInstance.post("/api/service-providers/requests", requestData);
};
