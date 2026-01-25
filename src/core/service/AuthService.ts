/**
 * @author Ananthapadmanabhan V K
 * AuthService service for the application
 * This file contains authentication-related services including token refresh
 * @returns AuthService class with refreshToken method
 */

import API_ROUTES from "../constants/api";
import HttpUtil from "../http-handler/http-util";

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface RefreshTokenResponse {
  success: boolean;
  message: string;
  data?: {
    access_token: string;
    refresh_token: string;
    expires_in?: number;
    refresh_expires_in?: number;
    token_type?: string;
  };
  error?: string;
  timestamp: string;
  meta: {
    requestId: string;
    endpoint: string;
    method: string;
    duration?: number;
  };
}

export default class AuthService {
  /**
   * Refresh access token using refresh token
   * @param refreshToken - Refresh token from localStorage
   * @returns Promise with refresh token response
   */
  static refreshToken(refreshToken: string) {
    return HttpUtil.uniterceptedPost<RefreshTokenResponse>(
      API_ROUTES.AUTH.REFRESH,
      { refresh_token: refreshToken }
    );
  }
}
