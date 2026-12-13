export function getApiBaseUrl({
  configuredBaseUrl = "",
  isDevelopment = false,
} = {}) {
  const baseUrl = configuredBaseUrl.trim() ||
    (isDevelopment ? "http://localhost:8787" : "");

  return baseUrl.replace(/\/+$/, "");
}
