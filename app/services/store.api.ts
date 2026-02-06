import { GET_STORES } from "app/api/ApiEndpoints";
import apiClient from "app/utils/apiClient";

export const getStores = async () => {
  try {
    const response = await apiClient.get(GET_STORES);
    return response.data;
  } catch (error) {
    console.error("Failed to fetch dashboard:", error);
    throw error;
  }
};
