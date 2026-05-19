import axios from "axios";

/**
 * If VITE_API_URL is NOT set, fall back to relative proxy paths.
 *
 * This is required for dev where `vite.config.ts` proxies:
 *  - /api -> http://localhost:8000
 *  - /sanctum -> http://localhost:8000
 */
const API_URL = import.meta.env.VITE_API_URL || "";

const apiBaseURL = API_URL ? `${API_URL}/api` : "/api";
const sanctumBaseURL = API_URL ? `${API_URL}/sanctum` : "/sanctum";

export const api = axios.create({
  baseURL: apiBaseURL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// Get CSRF cookie before auth requests
// Use direct axios (not the api instance) because /sanctum is NOT under /api
export const csrf = () => axios.get(`${sanctumBaseURL}/csrf-cookie`, { withCredentials: true });


api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Let the caller handle redirect
    }
    if (error.response?.status === 419) {
      // CSRF token mismatch, retry once after getting new cookie
      return csrf().then(() => api.request(error.config));
    }
    return Promise.reject(error);
  }
);

export default api;
