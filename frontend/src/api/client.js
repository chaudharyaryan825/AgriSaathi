import axios from "axios";
import i18n from "../i18n";

/**
 * Central Axios instance for all backend calls.
 *
 *   .env (dev)        -> VITE_API_BASE_URL=http://localhost:8081/api
 *   Docker / prod     -> VITE_API_BASE_URL=/api   (same origin, proxied by Caddy)
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8081/api",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const TOKEN_KEY = "agrisaathi_token";

/** Fired on window when the server says the login is no longer valid (UserContext listens). */
export const AUTH_EXPIRED_EVENT = "agrisaathi:auth-expired";

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/** Turns an Axios error into a message a farmer can read (the backend's own message when it sent one). */
export function friendlyMessage(error) {
  if (!error) return "Something went wrong. Please try again.";
  if (error.code === "ECONNABORTED") return "The server is taking too long to answer. Please try again.";
  if (!error.response) {
    return typeof navigator !== "undefined" && navigator.onLine === false
      ? "You are offline. Check your internet connection."
      : "Cannot reach the AgriSaathi server. Please try again in a minute.";
  }
  const { status, data } = error.response;
  if (data && typeof data.message === "string" && data.message.trim()) return data.message;
  if (status === 429) return "Too many attempts. Please wait a few minutes and try again.";
  if (status >= 500) return "The server had a problem. Please try again in a minute.";
  return "Something went wrong. Please try again.";
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";
    // 401 on anything except the login/register calls themselves means the saved token expired or is invalid.
    if (status === 401 && !url.startsWith("/auth/") && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    if (import.meta.env.DEV) {
      console.warn("[API error]", url, status ?? error?.message);
    }
    // Keep the Axios error (callers may read .response) but make .message human-readable.
    error.message = i18n.t(friendlyMessage(error));
    return Promise.reject(error);
  }
);

/**
 * Global switch between mock data (offline demo) and the real Spring Boot API.
 * VITE_USE_MOCKS=false -> real backend.
 */
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== "false";

/** Simulates network latency for mock data so loading states behave like the real API. */
export const mockDelay = (data, ms = 500 + Math.random() * 400) =>
  new Promise((resolve) => setTimeout(() => resolve(data), ms));

/**
 * Accepts what people actually type ("+91 98765 43210", "098765-43210") and returns the
 * 10-digit mobile number, or null if it is not a valid Indian mobile number.
 */
export function normalizePhone(input) {
  let digits = String(input || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}
