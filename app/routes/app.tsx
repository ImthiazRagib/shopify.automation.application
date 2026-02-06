import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider as ShopifyAppProvider } from "@shopify/shopify-app-react-router/react";
import { AppProvider as PolarisProvider } from "@shopify/polaris";
import enTranslations from "@shopify/polaris/locales/en.json";
import { authenticate } from "../shopify.server";
import "@shopify/polaris/build/esm/styles.css";
import "../index.css";
import { StoreProvider } from "app/context/StoreContext";
import AppContent from "app/components/AppContent";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const auth = await authenticate.admin(request);
  const { admin, session, sessionToken } = auth;

  // ✅ GraphQL: get shop details
  const response = await admin.graphql(`#graphql
    {
      shop {
        id
        name
        myshopifyDomain
        primaryDomain {
          url
        }
        email
        plan {
          displayName
        }
        currencyCode
      }
    }
  `);

  const responseJson = await response.json();
  return {
    apiKey: process.env.SHOPIFY_API_KEY || "",
    shop: responseJson.data.shop,
    session: session,
    sessionToken: sessionToken,
  };
};

export default function App() {
  const { apiKey, shop, session, sessionToken } =
    useLoaderData<typeof loader>();

  const storeShop = {
    shopId: shop.id,
    name: shop.name,
    myshopifyDomain: shop.myshopifyDomain,
    primaryDomain: shop.primaryDomain,
    email: shop.email,
    accessToken: session.accessToken,
    plan: shop.plan,
    currencyCode: shop.currencyCode,
    session: session,
    sessionToken: sessionToken,
  };

  return (
    <ShopifyAppProvider apiKey={apiKey} embedded>
      <PolarisProvider i18n={enTranslations}>
        <StoreProvider>
          <AppContent storeShop={storeShop} />
        </StoreProvider>
      </PolarisProvider>
    </ShopifyAppProvider>
  );
}

// Error boundary + headers
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
