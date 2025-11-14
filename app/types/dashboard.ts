/**
 * Top selling product from API
 */
export interface TopSellingProduct {
  _id: string | null;
  totalQuantity: number;
  totalSell: number;
  totalBuy: number;
  totalProfit: number;
  title: string;
  url: string | null;
}

/**
 * Top selling tag from API
 */
export interface TopSellingTag {
  _id: string;
  ratio: number;
  title: string;
  tag: string;
  totalQuantity: number;
  totalSell: number;
  totalBuy: number;
  url: string;
}

/**
 * Package details from API
 */
export interface PackageDetails {
  packageActive: boolean;
  gracePackageActive: boolean;
  gracePeriod: number;
  expireAt: string;
  gracePeriodExpireAt: string;
}

/**
 * User activity item from API
 */
export interface UserActivity {
  _id: string;
  title: string;
  activityType: string;
  msg: string;
  createdAt: string;
  url: string;
}

/**
 * Dashboard data structure from API
 */
export interface DashboardData {
  completedSteps: number;
  totalProfit: number;
  totalOrders: number;
  totalOrdersDelivered: number;
  totalOrdersPending: number;
  totalSales: number;
  totalCommissions: number;
  topSellingProducts: TopSellingProduct[];
  topSellingTags: TopSellingTag[];
  packageDetails: PackageDetails;
  userActivity: UserActivity[];
}

/**
 * API response structure for dashboard
 */
export interface DashboardResponse {
  data: DashboardData;
}

/**
 * Query parameters for dashboard API
 */
export interface DashboardQueryParams {
  from?: string;
  to?: string;
}
