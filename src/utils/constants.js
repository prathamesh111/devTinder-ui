const configuredApiUrl = import.meta.env.VITE_API_BASE_URL;
export const BASE_URL = "/api";
export const SOCKET_URL = configuredApiUrl || "http://localhost:3000";