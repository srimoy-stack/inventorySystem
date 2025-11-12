import { apiService } from './api.service';
import { API_CONFIG } from '../config/api.config';
import type { 
  AuthResponse, 
  LoginCredentials, 
  RegisterCredentials,
  User 
} from '../types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return apiService.postWithoutAuth<AuthResponse>(
      API_CONFIG.ENDPOINTS.LOGIN,
      credentials
    );
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    return apiService.postWithoutAuth<AuthResponse>(
      API_CONFIG.ENDPOINTS.REGISTER,
      credentials
    );
  },

  async logout(): Promise<{ status: boolean; message: string }> {
    return apiService.post(API_CONFIG.ENDPOINTS.LOGOUT);
  },

  saveAuthData(token: string, user: User): void {
    localStorage.setItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
    localStorage.setItem(API_CONFIG.STORAGE_KEYS.USER_DATA, JSON.stringify(user));
  },

  clearAuthData(): void {
    localStorage.removeItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(API_CONFIG.STORAGE_KEYS.USER_DATA);
  },

  getStoredUser(): User | null {
    const userData = localStorage.getItem(API_CONFIG.STORAGE_KEYS.USER_DATA);
    return userData ? JSON.parse(userData) : null;
  },

  getStoredToken(): string | null {
    return localStorage.getItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
  },

  isAuthenticated(): boolean {
    return !!this.getStoredToken();
  },
};