import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import UniversalCookie from "universal-cookie";
import { ENDPOINT_URL } from "./constants";
import { handleApiError } from "./toast";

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
console.log("token",token)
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

    // Show toast notification for the error
    // Only show toast if the error doesn't have a custom skipToast flag
    const skipToast = (error.config as any)?.skipToast;
    if (!skipToast) {
      handleApiError(error);
    }

    return Promise.reject(error);
  },
);

export default apiClient;
