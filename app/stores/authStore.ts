import { defineStore } from 'pinia';
import { useApi } from '~/composables/useApi';
import type { User } from '~/types/kanban';

export const useAuthStore = defineStore('auth', () => {
  const user = useCookie<User | null>('auth_user', { maxAge: 60 * 60 * 24 * 7 });
  const token = useCookie<string | null>('auth_token', { maxAge: 60 * 60 * 24 * 7 });
  const isAuthenticated = computed(() => !!token.value);

  async function login(credentials: Record<string, string>) {
    const api = useApi();
    try {
      const response = await api.post('/login', credentials);
      token.value = response.data.token;
      user.value = response.data.user;
      return response.data;
    } catch (error) {
      console.error('Login failed', error);
      throw error;
    }
  }

  async function register(data: Record<string, string>) {
    const api = useApi();
    try {
      const response = await api.post('/register', data);
      token.value = response.data.token;
      user.value = response.data.user;
      return response.data;
    } catch (error) {
      console.error('Registration failed', error);
      throw error;
    }
  }

  async function logout() {
    const api = useApi();
    try {
      await api.post('/logout');
    } finally {
      token.value = null;
      user.value = null;
      navigateTo('/login');
    }
  }

  async function fetchUser() {
    if (!token.value) return;
    const api = useApi();
    try {
      const response = await api.get('/user');
      user.value = response.data;
    } catch (error: any) {
      if (error.response?.status === 401) {
        token.value = null;
        user.value = null;
      }
    }
  }

  async function updateProfile(data: { name: string, email: string }) {
    const api = useApi();
    try {
      const response = await api.put('/user/profile', data);
      user.value = response.data?.data || response.data?.user || response.data;
      return user.value;
    } catch (error) {
      console.error('Profile update failed', error);
      throw error;
    }
  }

  return {
    user,
    token,
    isAuthenticated,
    login,
    register,
    logout,
    fetchUser,
    updateProfile,
  };
});
