/**
 * @author Ananthapadmanabhan V K
 * HTTP interceptor for authenticated requests
 * This file contains the axios instance with request/response interceptors
 * Handles token refresh, request retry, and 401 error handling
 */

import axios from "axios";
import type { InternalAxiosRequestConfig, AxiosError } from "axios";
import { BASE_URL } from "../constants/api";
import { showErrorToastFromError } from "../utils/toast";
import { getAccessToken, getRefreshToken, updateTokens, clearAuthData } from "../utils/tokenStorage";
import AuthService from "../service/AuthService";

const mainAxios = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-type": "application/json" },
  timeout: 10000,
});

// Request queue for handling concurrent 401 errors
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

const requestHandler = (request: any) => request;
const responseHandler = (response: any) => response;

const errorHandler = async (error: AxiosError) => {
  const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

  // Handle 401 Unauthorized - Token expired (with token refresh logic)
  if (error?.response?.status === 401 && originalRequest && !originalRequest._retry) {
    // Prevent infinite refresh loops
    if (originalRequest.url?.includes('/auth/refresh')) {
      // Refresh token itself failed - clear auth and redirect to login
      clearAuthData();
      window.location.href = "/signin";
      return Promise.reject(error);
    }

    // If already refreshing, queue this request
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ 
          resolve: (token) => {
            if (originalRequest.headers) {
              originalRequest.headers["Authorization"] = `Bearer ${token}`;
            }
            // Retry the original request with new token
            mainAxios(originalRequest)
              .then(resolve)
              .catch(reject);
          }, 
          reject 
        });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    const refreshToken = getRefreshToken();

    if (!refreshToken) {
      // No refresh token available - clear auth and redirect to login
      clearAuthData();
      window.location.href = "/signin";
      processQueue(error, null);
      isRefreshing = false;
      return Promise.reject(error);
    }

    try {
      // Call refresh token API
      const response = await AuthService.refreshToken(refreshToken);

      if (response.data?.success && response.data?.data) {
        const { access_token, refresh_token } = response.data.data;

        // Update tokens in localStorage
        updateTokens(access_token, refresh_token);

        // Update the original request with new token
        if (originalRequest.headers) {
          originalRequest.headers["Authorization"] = `Bearer ${access_token}`;
        }

        // Process queued requests
        processQueue(null, access_token);
        isRefreshing = false;

        // Retry the original request
        return mainAxios(originalRequest);
      } else {
        // Refresh failed - clear auth and redirect to login
        clearAuthData();
        window.location.href = "/signin";
        processQueue(error, null);
        isRefreshing = false;
        return Promise.reject(error);
      }
    } catch (refreshError: any) {
      // Refresh token API call failed - clear auth and redirect to login
      clearAuthData();
      window.location.href = "/signin";
      processQueue(refreshError, null);
      isRefreshing = false;
      return Promise.reject(refreshError);
    }
  } else if (error?.response?.status === 400) {
    // Extract error message from API response (NOT hardcoded)
    showErrorToastFromError(error, "Bad Request");
  } else if (error?.response?.status === 403) {
    // Extract error message from API response (NOT hardcoded)
    showErrorToastFromError(error, "Not Authorized");
  } else if (error?.response?.status && error.response.status >= 500) {
    // Extract error message from API response (NOT hardcoded)
    showErrorToastFromError(error, "Server error - Please retry after some time");
  }
  return Promise.reject(error);
};

// Request interceptor - adds auth token
mainAxios.interceptors.request.use(
  function (config) {
    const accessToken = getAccessToken();
    if (accessToken && config.headers) {
      config.headers["Authorization"] = `Bearer ${accessToken}`;
    }
    return requestHandler(config);
  },
  function (error) {
    return Promise.reject(error);
  }
);

// Response interceptor - handles errors
mainAxios.interceptors.response.use(
  function (response) {
    return responseHandler(response);
  },
  function (error) {
    return errorHandler(error);
  }
);

export default mainAxios;
