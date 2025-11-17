import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import UniversalCookie from "universal-cookie";
import { ENDPOINT_URL } from "./constants";

const cookie = new UniversalCookie();

// Get base URL from environment
const baseURL = ENDPOINT_URL || "https://api.quickdropx.com/platform";

// Create an axios instance
const apiClient = axios.create({
  baseURL,
  timeout: 30000, // 30 seconds timeout
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ Request interceptor - Add auth token to requests
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Get token from cookie
    const token = cookie.get("access_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (process.env.NODE_ENV === "dev") {
      console.log("➡️ API Request:", config.method?.toUpperCase(), config.url);
    }

    return config;
  },
  (error) => {
    console.error("❌ Request error:", error);
    return Promise.reject(error);
  },
);

// ✅ Response interceptor - Handle responses and errors
apiClient.interceptors.response.use(
  (response) => {
    if (process.env.NODE_ENV === "dev") {
      console.log("✅ API Response:", response.status, response.config.url);
    }

    return response; // Return full response (not just data)
  },
  (error: AxiosError) => {
    console.error("❌ API Error:", error.response?.status, error.message);

    // Handle 401 Unauthorized - redirect to QuickDropX login
    if (error.response?.status === 401) {
      // Clear invalid token
      cookie.remove("access_token", { path: "/" });
    }

    // Handle 403 Forbidden
    if (error.response?.status === 403) {
      console.error("Access forbidden:", error.response.data);
    }

    // Handle 404 Not Found
    if (error.response?.status === 404) {
      console.error("Resource not found:", error.config?.url);
    }

    // Handle 500 Server Error
    if (error.response?.status === 500) {
      console.error("Server error:", error.response.data);
    }

    // Handle network errors
    if (!error.response) {
      console.error("Network error - API may be unreachable");
    }

    return Promise.reject(error);
  },
);

export default apiClient;
