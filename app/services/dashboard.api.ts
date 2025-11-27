/* eslint-disable @typescript-eslint/no-explicit-any */
import { DASHBOARD, VERIFY_STORE } from "app/api/ApiEndpoints";
import {
  DashboardQueryParams,
  DashboardResponse,
} from "app/types/dashboard";
import apiClient from "app/utils/apiClient";
import { handleApiSuccess } from "app/utils/toast";
import axios from "axios";

export const getDashboard = async (
  params: DashboardQueryParams = {},
): Promise<DashboardResponse> => {
  try {
    const response = await apiClient.get<DashboardResponse>(DASHBOARD, {
      params,
    });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch dashboard:", error);
    throw error;
  }
};

export const storeVerification = async (
  token: string,
  body: any,
): Promise<any> => {
  try {
    const response = await axios.put<any>(
      VERIFY_STORE,
      body, // body goes as the second argument
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    );

    // Show success toast
    handleApiSuccess(response.data, "Store verified successfully!");

    return response.data;
  } catch (error) {
    console.error("Failed to verify store:", error);
    throw error;
  }
};
