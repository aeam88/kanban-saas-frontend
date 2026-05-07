import axios from 'axios';

export const useApi = () => {
  const config = useRuntimeConfig();
  const token = useCookie('auth_token');

  const instance = axios.create({
    baseURL: config.public.apiBase as string,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  });

  instance.interceptors.request.use((config) => {
    if (token.value) {
      config.headers.Authorization = `Bearer ${token.value}`;
    }
    return config;
  });

  return instance;
};
