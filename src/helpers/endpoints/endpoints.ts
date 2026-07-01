
export const ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    REFRESH: "/auth/refresh",
    FORGOT_PASSWORD: "/auth/forgot-password",
    RESET_PASSWORD: "/auth/reset-password",
  },

  SCAN: {
    CREATE: "/scans/",
    HISTORY: "/scans/",
    DETAILS: (id: number) => `/scans/${id}`,
    DELETE: (id: number) => `/scans/${id}`,
    SEARCH: "/scans/search",
    STATS: "/scans/stats",
  },
};