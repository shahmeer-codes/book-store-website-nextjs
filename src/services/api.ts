import axios from "axios";

const api = axios.create({
  baseURL: (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000") + "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// No manual auth header needed with http-only cookies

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
      console.log("Server error:", error.response?.data?.error);
    }
    return Promise.reject(error);
  }
);

export default api;
