import axios from "axios";

const DEFAULT_API_BASE_URL = "http://localhost:3000";
const LOCAL_API_BASE_URL = "http://localhost:3000";
const PREPROD_API_BASE_URL = "https://celebrationsite-preprod.tanishq.co.in";
const PRODUCTION_API_BASE_URL = "https://celebrations.tanishq.co.in";

const HOSTNAME_API_BASE_URLS: Record<string, string> = {
  localhost: LOCAL_API_BASE_URL,
  "127.0.0.1": LOCAL_API_BASE_URL,
  "celebrationsite-preprod.tanishq.co.in": PREPROD_API_BASE_URL,
  "celebrations.tanishq.co.in": PRODUCTION_API_BASE_URL,
};

function resolveApiBaseUrl() {
  const envApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : undefined;
  const hostnameApiBaseUrl = hostname
    ? HOSTNAME_API_BASE_URLS[hostname]
    : undefined;

  return hostnameApiBaseUrl || envApiBaseUrl || DEFAULT_API_BASE_URL;
}

export const API_BASE_URL = resolveApiBaseUrl();

console.log("API BASE URL:", API_BASE_URL);
console.log("Vite mode:", import.meta.env.MODE);
console.log("Window hostname:", typeof window !== "undefined" ? window.location.hostname : "server");
console.log("Env VITE_API_BASE_URL:", import.meta.env.VITE_API_BASE_URL || "(not set)");

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

export function buildApiUrl(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}
