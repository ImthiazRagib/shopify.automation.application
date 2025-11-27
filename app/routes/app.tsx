import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { Outlet, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider as ShopifyAppProvider } from "@shopify/shopify-app-react-router/react";
import { AppProvider as PolarisProvider } from "@shopify/polaris";
import enTranslations from "@shopify/polaris/locales/en.json";
import { authenticate } from "../shopify.server";
import { Toaster } from "react-hot-toast";
import "@shopify/polaris/build/esm/styles.css";
import "../index.css";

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

  //* STORE SHOP INFO TO QUICKDROPX DB.
  // await storeShopInfo(responseJson.data.shop, { ...session, sessionToken });

  return {
    apiKey: process.env.SHOPIFY_API_KEY || "",
    scopes: session.scope,
    shop: responseJson.data.shop,
    auth,
    admin: responseJson.data,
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
        <Toaster
          position="top-center"
          reverseOrder={false}
          toastOptions={{
            duration: 4000,
            style: {
              background: "#363636",
              color: "#fff",
              fontSize: "14px",
              borderRadius: "8px",
              padding: "12px 16px",
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: "#10b981",
                secondary: "#fff",
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: "#ef4444",
                secondary: "#fff",
              },
            },
          }}
        />
        <s-app-nav>
          <s-link href="/app">Dashboard</s-link>
          <s-link href="/app/marketplace">Marketplace</s-link>
          <s-link href="/app/products">Products</s-link>
          <s-link href="/app/drafts">Drafts</s-link>
          <s-link href="/app/shop">Shopify App</s-link>
        </s-app-nav>
        <Outlet context={{ shop: storeShop }} />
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
