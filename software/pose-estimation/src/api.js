import { getApiBaseUrl } from "./api-config.mjs";
import { createApiClient } from "./api-client.mjs";

const API_BASE_URL = getApiBaseUrl({
  configuredBaseUrl: import.meta.env.VITE_API_BASE_URL,
  isDevelopment: import.meta.env.DEV,
});

export { ApiError } from "./api-client.mjs";
export const rehabLensApi = createApiClient(API_BASE_URL);
