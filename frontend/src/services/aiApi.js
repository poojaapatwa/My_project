import axiosInstance from "../utils/axiosInstance";

export const createEventPlan = async (eventDetails) => {
  return await axiosInstance.post("/api/ai/event-plan", eventDetails);
};
