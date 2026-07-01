import axios from "axios";
import { ENV } from "@/config/env";

const api = axios.create({
  baseURL: ENV.API_BASE_URL,
});

api.interceptors.request.use((config) => {
  // Check localStorage first, then sessionStorage (for Remember Me toggle)
  const token = localStorage.getItem("accessToken") || sessionStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;