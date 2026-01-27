import toast from "react-hot-toast";
import { AxiosError } from "axios";

/**
 * Toast utility functions for consistent notification handling across the app
 */

/**
 * Show a success toast notification
 */
export const showSuccess = (message: string) => {
  toast.success(message);
};

/**
 * Show an error toast notification
 */
export const showError = (message: string) => {
  toast.error(message);
};

/**
 * Show a loading toast notification
 * Returns the toast ID which can be used to dismiss it later
 */
export const showLoading = (message: string = "Loading...") => {
  return toast.loading(message);
};

/**
 * Show an info toast notification
 */
export const showInfo = (message: string) => {
  toast(message, {
    icon: "ℹ️",
  });
};

/**
 * Show a warning toast notification
 */
export const showWarning = (message: string) => {
  toast(message, {
    icon: "⚠️",
    style: {
      background: "#f59e0b",
      color: "#fff",
    },
  });
};

/**
 * Dismiss a specific toast by ID
 */
export const dismissToast = (toastId: string) => {
  toast.dismiss(toastId);
};

/**
 * Dismiss all toasts
 */
export const dismissAllToasts = () => {
  toast.dismiss();
};

/**
 * Handle API errors with appropriate toast messages
 */
export const handleApiError = (
  error: unknown,
  defaultMessage = "An error occurred",
) => {
  if (error instanceof AxiosError) {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      defaultMessage;

    // Handle specific error codes
    switch (error.response?.status) {
      case 400:
        showError(`Bad Request: ${message}`);
        break;
      case 401:
        showError("Unauthorized. Please log in again.");
        break;
      case 403:
        showError("Access forbidden. You don't have permission.");
        break;
      case 404:
        showError("Resource not found.");
        break;
      case 409:
        showError(`Conflict: ${message}`);
        break;
      case 422:
        showError(`Validation Error: ${message}`);
        break;
      case 429:
        showError("Too many requests. Please try again later.");
        break;
      case 500:
        showError("Server error. Please try again later.");
        break;
      case 503:
        showError("Service unavailable. Please try again later.");
        break;
      default:
        showError(message);
    }
  } else if (error instanceof Error) {
    showError(error.message || defaultMessage);
  } else {
    showError(defaultMessage);
  }
};

/**
 * Handle API success with appropriate toast messages
 */
export const handleApiSuccess = (
  response: { message?: string; success?: boolean },
  defaultMessage = "Operation successful",
) => {
  const message = response.message || defaultMessage;
  showSuccess(message);
};

/**
 * Show a promise toast - automatically shows loading, success, and error states
 */
export const showPromise = <T>(
  promise: Promise<T>,
  messages: {
    loading: string;
    success: string | ((data: T) => string);
    error: string | ((error: unknown) => string);
  },
) => {
  return toast.promise(promise, messages);
};

/**
 * Custom toast for specific use cases
 */
export const showCustom = (
  message: string,
  options?: {
    icon?: string;
    duration?: number;
    position?:
      | "top-left"
      | "top-center"
      | "top-right"
      | "bottom-left"
      | "bottom-center"
      | "bottom-right";
    style?: React.CSSProperties;
  },
) => {
  toast(message, options);
};
