import axios from "axios";

// Dedicated axios instance pointing to API Gateway
const authAxios = axios.create({
  baseURL: "http://localhost:8080",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Pass-through token interceptor if token stored in localStorage
authAxios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth Endpoints via API Gateway
export const registerUser = async (userData) => {
  return await authAxios.post("/api/auth/register", userData);
};

export const loginUser = async (credentials) => {
  return await authAxios.post("/api/auth/login", credentials);
};

export const logoutUser = async () => {
  return await authAxios.post("/api/auth/logout");
};

export const getCurrentUser = async () => {
  return await authAxios.get("/api/auth/me");
};

export default authAxios;
