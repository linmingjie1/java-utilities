import axios, { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

import { useAuthStore } from '../stores/auth';

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

const request = axios.create({
  baseURL: '/api/v1',
  timeout: 15000,
});

let refreshingPromise: Promise<string | null> | null = null;

request.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

request.interceptors.response.use(
  (async (response: AxiosResponse<ApiResponse<unknown>>) => {
    const body = response.data as ApiResponse<unknown>;
    if (typeof body?.code === 'number' && body.code !== 0) {
      return Promise.reject(new Error(body.message || '请求失败'));
    }
    return body.data;
  }) as any,
  async (error: AxiosError<ApiResponse<unknown>>) => {
    const status = error.response?.status;
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    const { refreshToken, setSession, clearSession, user, permissions, roles } = useAuthStore.getState();

    if (status === 401 && refreshToken && !originalRequest?._retry && !originalRequest?.url?.includes('/auth/refresh')) {
      originalRequest._retry = true;
      if (!refreshingPromise) {
        refreshingPromise = axios
          .post('/api/v1/auth/refresh', { refresh_token: refreshToken })
          .then((response) => {
            const payload = response.data as ApiResponse<{
              access_token: string;
              refresh_token: string;
              user: typeof user;
              permissions: string[];
              roles: string[];
            }>;
            if (payload.code !== 0 || !payload.data.user) {
              clearSession();
              return null;
            }
            setSession({
              accessToken: payload.data.access_token,
              refreshToken: payload.data.refresh_token,
              user: payload.data.user,
              permissions: payload.data.permissions ?? permissions,
              roles: payload.data.roles ?? roles,
            });
            return payload.data.access_token;
          })
          .catch(() => {
            clearSession();
            return null;
          })
          .finally(() => {
            refreshingPromise = null;
          });
      }

      const accessToken = await refreshingPromise;
      if (accessToken) {
        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return request(originalRequest);
      }
    }

    if (status === 401) {
      clearSession();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    const message = error.response?.data?.message || error.message || '请求失败';
    return Promise.reject(new Error(message));
  },
);

export default request;
