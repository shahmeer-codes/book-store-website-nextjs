import axios from "axios";

const api = axios.create({
  baseURL: (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000") + "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Attach Clerk token before every request
api.interceptors.request.use(
  async (config) => {
    if (typeof window !== "undefined") {
      try {
        // Clerk v5 exposes getToken on window.__clerk
        const clerk = (window as unknown as { __clerk?: { session?: { getToken: () => Promise<string | null> } } }).__clerk;
        const token = await clerk?.session?.getToken();
        if (token) config.headers.Authorization = `Bearer ${token}`;
      } catch {
        // Not logged in — continue without token
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      console.warn("Session expired or not authenticated");
    }
    if (status === 403) {
      console.warn("Access forbidden — insufficient permissions");
    }
    if (status === 500) {
      console.error("Server error:", error.response?.data?.error);
    }
    return Promise.reject(error);
  }
);

export default api;
