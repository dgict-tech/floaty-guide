import axios, { AxiosInstance, AxiosError } from "axios";
import { useAuthStore } from "./store";

let apiClient: AxiosInstance;

export function initializeApi(baseURL: string) {
  apiClient = axios.create({
    baseURL,
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Request interceptor - add auth token
  apiClient.interceptors.request.use((config) => {
    const { accessToken } = useAuthStore.getState();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  });

  // Response interceptor - handle token refresh
  apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config;
      if (error.response?.status === 401 && originalRequest) {
        const { refreshToken } = useAuthStore.getState();
        if (refreshToken) {
          try {
            const response = await axios.post(`${baseURL}/auth/refresh`, {
              refreshToken,
            });
            const { accessToken, refreshToken: newRefreshToken } =
              response.data;
            useAuthStore.getState().setTokens(accessToken, newRefreshToken);
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return apiClient(originalRequest);
          } catch (refreshError) {
            useAuthStore.getState().logout();
            window.location.href = "/login";
          }
        }
      }
      return Promise.reject(error);
    },
  );

  return apiClient;
}

export function getApiClient(): AxiosInstance {
  if (!apiClient) {
    const baseURL =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";
    initializeApi(baseURL);
  }
  return apiClient;
}

// API Service Methods
export const api = {
  // Auth
  auth: {
    register: (email: string, password: string, name: string) =>
      getApiClient().post("/auth/register", { email, password, name }),
    login: (email: string, password: string) =>
      getApiClient().post("/auth/login", { email, password }),
    refresh: (refreshToken: string) =>
      getApiClient().post("/auth/refresh", { refreshToken }),
    getMe: () => getApiClient().get("/users/me"),
  },

  // Users
  users: {
    getProfile: () => getApiClient().get("/users/me"),
    updateProfile: (data: any) => getApiClient().put("/users/me", data),
    deleteAccount: () => getApiClient().delete("/users/me"),
  },

  // Projects
  projects: {
    create: (data: any) => getApiClient().post("/projects", data),
    list: () => getApiClient().get("/projects"),
    get: (id: string) => getApiClient().get(`/projects/${id}`),
    update: (id: string, data: any) =>
      getApiClient().put(`/projects/${id}`, data),
    delete: (id: string) => getApiClient().delete(`/projects/${id}`),
  },

  // Guides
  guides: {
    create: (data: any) => getApiClient().post("/guides", data),
    get: (id: string) => getApiClient().get(`/guides/${id}`),
    listByProject: (projectId: string) =>
      getApiClient().get(`/guides/project/${projectId}`),
    update: (id: string, data: any) =>
      getApiClient().put(`/guides/${id}`, data),
    delete: (id: string) => getApiClient().delete(`/guides/${id}`),
    publish: (id: string, projectId: string) =>
      getApiClient().post(`/guides/${id}/publish`, { projectId }),
  },

  // Analytics
  analytics: {
    getMetrics: (
      projectId: string,
      guideId?: string,
      startDate?: string,
      endDate?: string,
    ) =>
      getApiClient().get(`/analytics/metrics/${projectId}`, {
        params: { guideId, startDate, endDate },
      }),
    getSummaries: (projectId: string, guideId?: string, limit?: number) =>
      getApiClient().get(`/analytics/summaries/${projectId}`, {
        params: { guideId, limit },
      }),
    ingestEvents: (events: any[]) =>
      getApiClient().post("/analytics/ingest", { events }),
  },

  // SDK
  sdk: {
    getGuideConfig: (projectId: string) =>
      getApiClient().get(`/sdk/${projectId}`),
    getCdnAssets: () => getApiClient().get("/sdk/assets"),
    generateApiKey: (projectId: string, name: string) =>
      getApiClient().post(`/projects/${projectId}/api-keys`, { name }),
    listApiKeys: (projectId: string) =>
      getApiClient().get(`/projects/${projectId}/api-keys`),
    revokeApiKey: (projectId: string, keyId: string) =>
      getApiClient().delete(`/projects/${projectId}/api-keys/${keyId}`),
  },
};
