const env = import.meta.env;

export const ENV = env.VITE_NODE_ENV;
export const SHOPIFY_APP = env.VITE_SHOPIFY_APP_HANDLE;
export const ENDPOINT_URL = env.VITE_ENDPOINT_URL || "https://dev.api.quickdropx.com/platform";

export const PLATFORM_URL =
  env.VITE_ENVIROMENT === "dev"
    ? env.VITE_PLATFORM_URL
    : "https://platform.quickdropx.com";

export const BACKEND_BASE_URL = env.VITE_BACKEND_BASE_URL;
