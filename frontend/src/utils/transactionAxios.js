import axios from "axios";

// Dedicated axios instance targeting API Gateway
const transactionAxios = axios.create({
  baseURL: "http://localhost:8080",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Pass JWT token if present in localStorage
transactionAxios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add interceptor to throw errors on 401/403 or server errors
transactionAxios.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export default transactionAxios;
