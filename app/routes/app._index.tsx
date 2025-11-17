/* eslint-disable @typescript-eslint/no-explicit-any */
import { Page } from "@shopify/polaris";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { DashboardContent } from "app/components/dashboard/DashboardContent";
import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData, useRouteError } from "react-router";
import { authenticate } from "../shopify.server";
import { storeShopInfo } from "./api/shop-info";
import { ProtectedRoute } from "app/components/auth";
import { useCallback, useEffect, useState } from "react";
import { getDashboard } from "app/services/dashboard.api";
import { transformDashboardData } from "app/utils/helper";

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

  const orders = await admin.graphql(`#graphql
  {
    orders(first: 5) {
      edges {
        node {
          id
          name
          createdAt
        }
      }
    }
  }
`);

  const responseJson = await response.json();
  const ordersJson = await orders.json();
  console.log("responseJson", responseJson);

  //* STORE SHOP INFO TO QUICKDROPX DB.
  await storeShopInfo(responseJson.data.shop, { ...session, sessionToken });

  return {
    scopes: session.scope,
    shop: responseJson.data.shop,
    orders: ordersJson.data.orders,
    auth,
    admin: responseJson.data,
  };
};

export default function Index() {
  const { shop } = useLoaderData<typeof loader>();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [transformedData, setTransformedData] = useState<any>(null);
  const [dateRange, setDateRange] = useState<{
    from: string | null;
    to: string | null;
  }>({
    from: null,
    to: null,
  });
  const [dateRangeLabel, setDateRangeLabel] = useState("Select date range");

  const loadDashboard = useCallback(
    async (from?: string | null, to?: string | null) => {
      try {
        const params: { from?: string; to?: string } = {};
        const fromParam = from !== undefined ? from : dateRange.from;
        const toParam = to !== undefined ? to : dateRange.to;

        if (fromParam) params.from = fromParam;
        if (toParam) params.to = toParam;

        const response = await getDashboard(params);
        setDashboardData(response.data);

        // Transform the data for components
        const transformed = transformDashboardData(response.data, "€");
        setTransformedData(transformed);
      } catch (err: unknown) {
        console.error("Failed to fetch dashboard:", err);
        setDashboardData(null);
        setTransformedData(null);
      }
    },
    [dateRange.from, dateRange.to],
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleDateRangeChange = (from: string, to: string) => {
    setDateRange({ from, to });

    // Format label for display
    const fromDate = new Date(from);
    const toDate = new Date(to);
    const start = fromDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const end = toDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const label = `${start} - ${end}`;
    setDateRangeLabel(label);

    // Reload dashboard with new date range
    loadDashboard(from, to);
  };

  const handleClearDateRange = () => {
    setDateRange({ from: null, to: null });
    setDateRangeLabel("Select date range");

    // Reload dashboard without filters
    loadDashboard(null, null);
  };

  // Show dashboard if token EXISTS
  return (
    <ProtectedRoute>
      <Page fullWidth>
        <DashboardContent
          currencyCode={shop.currencyCode}
          statsData={transformedData?.stats || []}
          topSellingTags={transformedData?.topSellingTags || []}
          topSellingProducts={transformedData?.topSellingProducts || []}
          onDateRangeChange={handleDateRangeChange}
          onClearDateRange={handleClearDateRange}
          dateRangeLabel={dateRangeLabel}
          hasDateFilter={dateRange.from !== null && dateRange.to !== null}
          analyticsData={
            dashboardData
              ? {
                  totalRevenue: dashboardData.totalSales,
                  totalProfit: dashboardData.totalProfit,
                  totalOrders: dashboardData.totalOrders,
                }
              : undefined
          }
        />
      </Page>
    </ProtectedRoute>
  );
}

export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
