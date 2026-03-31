export const API_URL =
  `${import.meta.env.VITE_API_BASE_URL}/crm` || "http://localhost:3000/crm";
//   important => the socket url doesn't contain /api
export const SOCKET_URL =
  `${import.meta.env.VITE_API_SOCKET_URL}` || "http://localhost:3000";
export const BASE_URL =
  `${import.meta.env.VITE_API_BASE_URL}` || "http://localhost:3000";

export const rootPath = "/productivity";
export const mainPath = "/productivity/projects";
