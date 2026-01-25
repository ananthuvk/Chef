/**
 * @author Ananthapadmanabhan V K
 * LoginService service for the application
 * This file contains the login service for the application
 * @returns LoginService class with login method
 */

import API_ROUTES from "../constants/api";
import HttpUtil from "../http-handler/http-util";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data?: {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    refresh_expires_in: number;
    token_type: string;
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      keycloakGlobalRole: string;
      isActive: boolean;
      lastLoginAt: string;
      company?: {
        id: string;
        name: string;
        description: string;
        isActive: boolean;
        status: string;
        email: string;
        phone: string;
        buildingAddress: string;
        streetAddress: string;
        city: string;
        state: string;
        postalCode: string;
        country: string;
        logo: string;
        plan: {
          id: string;
          name: string;
          code: string;
          description: string;
          price: number;
          isActive: boolean;
          createdDate: string;
          updatedDate: string;
        };
      };
      companyRole?: {
        id: string;
        name: string;
        code: string;
        description: string;
        isActive: boolean;
      };
    };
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

export interface LogoutRequest {
  refresh_token: string;
}

export default class LoginService {
  /**
   * Login a user
   * @param loginData - Login data including email and password
   * @returns Promise with login response
   */
  static login(loginData: LoginRequest) {
    return HttpUtil.uniterceptedPost(API_ROUTES.AUTH.LOGIN, loginData);
  }

  /**
   * Logout a user
   * @param refreshToken - Refresh token from localStorage
   * @returns Promise with logout response
   */
  static logout(refreshToken: string) {
    return HttpUtil.uniterceptedPost(API_ROUTES.AUTH.LOGOUT, {
      refresh_token: refreshToken,
    });
  }
}
