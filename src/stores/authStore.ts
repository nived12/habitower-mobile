import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { login as loginAPI, logout as logoutAPI } from '@/services/api/auth';
import { User } from '@/types/domain';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Clear session locally only (no API call). Used when 401 + refresh fails. */
  clearSessionLocally: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  isInitialized: false,

  login: async (email: string, password: string) => {
    try {
      set({ isLoading: true });
      const response = await loginAPI(email, password);

      // Save tokens to SecureStore
      await SecureStore.setItemAsync('access_token', response.token);
      await SecureStore.setItemAsync('refresh_token', response.refresh_token);
      await SecureStore.setItemAsync('user', JSON.stringify(response.user));

      // Update state
      set({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    try {
      // Call API logout (if authenticated)
      const { token } = get();
      if (token) {
        try {
          await logoutAPI();
        } catch (error) {
          // Continue with logout even if API call fails
          console.warn('Logout API call failed:', error);
        }
      }

      // Clear SecureStore
      await SecureStore.deleteItemAsync('access_token');
      await SecureStore.deleteItemAsync('refresh_token');
      await SecureStore.deleteItemAsync('user');

      // Reset state
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error) {
      console.error('Error during logout:', error);
      // Still reset state even if SecureStore operations fail
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  clearSessionLocally: async () => {
    try {
      await SecureStore.deleteItemAsync('access_token');
      await SecureStore.deleteItemAsync('refresh_token');
      await SecureStore.deleteItemAsync('user');
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (e) {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  hydrate: async () => {
    try {
      set({ isLoading: true });

      // Check SecureStore for existing tokens and user
      const [accessToken, refreshToken, userJson] = await Promise.all([
        SecureStore.getItemAsync('access_token'),
        SecureStore.getItemAsync('refresh_token'),
        SecureStore.getItemAsync('user'),
      ]);

      if (accessToken && refreshToken && userJson) {
        try {
          const user = JSON.parse(userJson) as User;
          set({
            user,
            token: accessToken,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (parseError) {
          // If user data is corrupted, clear everything
          console.error('Error parsing user data:', parseError);
          await get().logout();
        }
      } else {
        // No stored session
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    } catch (error) {
      console.error('Error during hydration:', error);
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } finally {
      // Mark as initialized after hydration completes, regardless of outcome
      set({ isInitialized: true });
    }
  },
}));
