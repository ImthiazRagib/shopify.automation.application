import { SHOPIFY_APP } from "./constants";

/**
 * Constructs a clean Shopify admin URL for redirect purposes
 * instead of using window.location.href which may contain Cloudflare or proxy URLs
 *
 * @param shopDomain - The shop's myshopify domain (e.g., "quickdropx-2.myshopify.com")
 * @param appPath - Optional path within the app (default: "app")
 * @returns Clean Shopify admin URL
 *
 * @example
 * getShopifyRedirectUrl("quickdropx-2.myshopify.com", "app")
 * // Returns: "https://admin.shopify.com/store/quickdropx-2/apps/quickdropx-frontend/app"
 */
export function getShopifyRedirectUrl(
  shopDomain: string,
  appPath: string = "app",
): string {
  // Extract shop name from myshopify domain
  // "quickdropx-2.myshopify.com" => "quickdropx-2"
  const shopName = shopDomain.replace(".myshopify.com", "");

  // Get app handle from environment or use default
  // This should match your app's handle in Partners dashboard
  // const appHandle = SHOPIFY_APP || "quickdropx-frontend";
  const appHandle = SHOPIFY_APP;

  // Construct clean Shopify admin URL
  const redirectUrl = `https://admin.shopify.com/store/${shopName}/apps/${appHandle}/${appPath}`;

  return redirectUrl;
}

/**
 * Alternative: Get redirect URL from current location if available
 * Falls back to constructing from shop domain
 */
export function getRedirectUrl(shopDomain: string): string {
  // Check if we're in a browser environment
  if (typeof window !== "undefined") {
    const currentPath = window.location.pathname + window.location.search;
    const hash = window.location.hash;

    // Try to use the embedded parameter if available
    const urlParams = new URLSearchParams(window.location.search);
    const embedded = urlParams.get("embedded");
    const shop = urlParams.get("shop");

    // If we have proper Shopify parameters, we can trust the current URL structure
    if (embedded && shop) {
      return window.location.origin + currentPath + hash;
    }
  }

  // Fallback to constructed URL
  return getShopifyRedirectUrl(shopDomain);
}
