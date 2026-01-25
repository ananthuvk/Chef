/**
 * @author Ananthapadmanabhan V K
 * Token storage utility for the application
 * This file contains utilities for managing authentication tokens and user data in localStorage
 * Provides consistent key naming and storage operations across the app
 */

// LocalStorage keys - consistent naming across the app
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
  COMPANY_ROLE: 'companyRole',
  IS_SIGNED_IN: 'isSignedIn',
  USER_TYPE: 'userType',
  TOKEN_TYPE: 'token_type',
  TOKEN_EXPIRES_IN: 'token_expires_in',
  REFRESH_TOKEN_EXPIRES_IN: 'refresh_token_expires_in',
} as const;

export interface AuthData {
  access_token: string;
  refresh_token: string;
  token_type?: string;
  expires_in?: number;
  refresh_expires_in?: number;
  user?: any;
  companyRole?: any;
}

export interface StoredUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  name?: string;
  keycloakGlobalRole?: string;
  isActive?: boolean;
  lastLoginAt?: string;
  company?: any;
  companyRole?: any;
}

/**
 * Stores authentication data in localStorage
 * @param authData - Authentication data from API response
 */
export const storeAuthData = (authData: AuthData): void => {
  if (authData.access_token) {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, authData.access_token);
  }
  if (authData.refresh_token) {
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, authData.refresh_token);
  }
  if (authData.token_type) {
    localStorage.setItem(STORAGE_KEYS.TOKEN_TYPE, authData.token_type);
  }
  if (authData.expires_in !== undefined) {
    localStorage.setItem(STORAGE_KEYS.TOKEN_EXPIRES_IN, authData.expires_in.toString());
  }
  if (authData.refresh_expires_in !== undefined) {
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN_EXPIRES_IN, authData.refresh_expires_in.toString());
  }
  if (authData.user) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(authData.user));
  }
  if (authData.companyRole) {
    localStorage.setItem(STORAGE_KEYS.COMPANY_ROLE, JSON.stringify(authData.companyRole));
  }
  localStorage.setItem(STORAGE_KEYS.IS_SIGNED_IN, 'true');
};

/**
 * Updates access and refresh tokens
 * @param accessToken - New access token
 * @param refreshToken - New refresh token
 */
export const updateTokens = (accessToken: string, refreshToken: string): void => {
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
};

/**
 * Gets the access token from localStorage
 * @returns Access token or null
 */
export const getAccessToken = (): string | null => {
  return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
};

/**
 * Gets the refresh token from localStorage
 * @returns Refresh token or null
 */
export const getRefreshToken = (): string | null => {
  return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
};

/**
 * Gets the stored user data from localStorage
 * @returns User object or null
 */
export const getStoredUser = (): StoredUser | null => {
  const userStr = localStorage.getItem(STORAGE_KEYS.USER);
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

/**
 * Gets the stored company role from localStorage
 * @returns Company role object or null
 */
export const getStoredCompanyRole = (): any | null => {
  const roleStr = localStorage.getItem(STORAGE_KEYS.COMPANY_ROLE);
  if (!roleStr) return null;
  try {
    return JSON.parse(roleStr);
  } catch {
    return null;
  }
};

/**
 * Clears all authentication data from localStorage
 */
export const clearAuthData = (): void => {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key);
  });
};

/**
 * Checks if user is signed in
 * @returns True if user is signed in, false otherwise
 */
export const isSignedIn = (): boolean => {
  return localStorage.getItem(STORAGE_KEYS.IS_SIGNED_IN) === 'true' && getAccessToken() !== null;
};
