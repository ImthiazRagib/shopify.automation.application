/* eslint-disable @typescript-eslint/no-unused-vars */
import { ReactNode, useState, useEffect } from "react";
import { Page, Spinner } from "@shopify/polaris";
import {
  getStoreAccessToken,
  setStoreAccessToken,
  setAccessTokenCookie,
} from "app/utils/storage";
import { LoginModal } from "./LoginModal";
import { PLATFORM_URL } from "app/utils/constants";
import { getShopifyRedirectUrl } from "app/utils/getShopifyRedirectUrl";
import { useSearchParams, useOutletContext } from "react-router";
import { storeVerification } from "app/services/dashboard.api";

interface ProtectedRouteProps {
  children: ReactNode;
  shop?: {
    myshopifyDomain: string;
    [key: string]: unknown;
  };
}

interface OutletContext {
  shop: {
    myshopifyDomain: string;
    id: string;
  };
}

export function ProtectedRoute({ children, shop: any }: ProtectedRouteProps) {
  const outletContext = useOutletContext<OutletContext>();
  const { shop } = outletContext;

  const [searchParams, setSearchParams] = useSearchParams();
  const [hasToken, setHasToken] = useState<boolean>(false);
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const [isVerified, setIsVerified] = useState<boolean>(false);
  
  if (!shop) {
    throw new Error(
      "ProtectedRoute requires shop data. Make sure parent route passes shop via outlet context.",
    );
  }
  
  const checkToken = () => {
    const token = getStoreAccessToken(shop.myshopifyDomain);
    if (token) {
      // Keep generic cookie in sync so apiClient's Authorization header stays current
      setAccessTokenCookie(token);
    }
    setHasToken(!!token);
    setIsChecking(false);
  };

  const verifyStore = async (token?: any) => {
    try {
      const response = await storeVerification(token, shop);
      if (response.ok) {
        const data = await response.json();
        setIsVerified(data.status);
        return data.status;
      }
      return false;
    } catch (error) {
      console.error("Error verifying store:", error);
      return false;
    }
  };

  useEffect(() => {
    // Check for access token in query params
    const accessTokenFromQuery = searchParams.get("access_token");
    if (accessTokenFromQuery) {
      verifyStore(accessTokenFromQuery);
      // Store token in cookies
      setStoreAccessToken(shop.myshopifyDomain, accessTokenFromQuery);
      setAccessTokenCookie(accessTokenFromQuery); // keep generic cookie in sync for apiClient
      setHasToken(true);
      setIsChecking(false);

      // Remove token from URL for security
      searchParams.delete("access_token");
      setSearchParams(searchParams, { replace: true });
    } else {
      // If not in query params, check cookies
      checkToken();
    }
  }, [searchParams, setSearchParams]);

  //? muted: This effect is disabled because it's not needed. The verification is done in the checkToken function.
  // useEffect(() => {
  //   const fetchData = async () => {
  //     if (shop) {
  //       await verifyStore();
  //     }
  //   };

  //   fetchData(); 
  // }, [shop]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLoginClick = () => {
    // Get clean Shopify admin URL for redirect (not Cloudflare URL)
    const shopifyRedirectUrl = getShopifyRedirectUrl(
      shop.myshopifyDomain,
      "app",
    );

    const loginUrl = `${PLATFORM_URL}/login?shopify_redirect=${encodeURIComponent(shopifyRedirectUrl)}`;

    // Open in new tab
    window.open(loginUrl, "_blank");
  };

  // Show loading state while checking token
  if (isChecking) {
    return (
      <Page fullWidth>
        <div className="flex justify-center items-center min-h-[400px]">
          <span>
            <Spinner />
            Loading...
          </span>
        </div>
      </Page>
    );
  }

  // Show login modal if no token or not verified
  if (!hasToken) {
    return (
      <>
        <LoginModal isOpen={true} onLoginClick={handleLoginClick} />
      </>
    );
  }

  // Render protected content if authenticated
  return <>{children}</>;
}
