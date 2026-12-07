import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'campusconnect_token';
export const USER_STORAGE_KEY = 'campusconnect_user';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    let message = 'An unexpected error occurred. Please try again.';
    if (data?.message) {
      message = Array.isArray(data.message) ? data.message.join(' ') : String(data.message);
    } else if (error.message) {
      message = error.message;
    }

    if (status === 401 && localStorage.getItem(TOKEN_STORAGE_KEY)) {
      const requestUrl = error.config?.url || '';
      if (!requestUrl.includes('/auth/login') && !requestUrl.includes('/auth/register')) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
        window.dispatchEvent(new Event('campusconnect:unauthorized'));
      }
    }

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.raw = data;
    return Promise.reject(normalizedError);
  },
);

export default api;
