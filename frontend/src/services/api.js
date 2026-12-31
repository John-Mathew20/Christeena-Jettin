import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true, // Sends HttpOnly cookie
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach Bearer token if stored locally as fallback
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('wedding_auth_token');
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Standardize error message
    const message = error.response?.data?.message || error.message || 'Network error';
    return Promise.reject(new Error(message));
  }
);

export default api;
