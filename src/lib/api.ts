import axios from "axios";

const API_BASE = "/api";

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach bearer token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("vpa_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Global response interceptor for session expiration & forced logouts
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // If unauthorized or forbidden, check if logged in and clear session
      const hasToken = localStorage.getItem("vpa_token");
      if (hasToken) {
        localStorage.removeItem("vpa_token");
        localStorage.removeItem("vpa_session_id");
        localStorage.removeItem("vpa_user");
        window.dispatchEvent(new Event("vpa_force_logout"));
      }
    }
    return Promise.reject(error);
  }
);

// Idle logout tracking (Default: 15 minutes session tracking)
let idleTimer: NodeJS.Timeout | null = null;
const IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 mins

export function startIdleTracker(onTimeout: () => void) {
  const resetTimer = () => {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      onTimeout();
    }, IDLE_TIMEOUT_MS);
  };

  // Events that reset the inactivity countdown
  const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"];
  events.forEach((name) => window.addEventListener(name, resetTimer));

  resetTimer(); // Init

  return () => {
    if (idleTimer) clearTimeout(idleTimer);
    events.forEach((name) => window.removeEventListener(name, resetTimer));
  };
}
