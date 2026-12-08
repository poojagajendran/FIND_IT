import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

const API = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

export function resolveApiUrl(path) {
  if (!path || /^https?:\/\//i.test(path)) return path;

  const apiPath = path.startsWith('/api/') ? path.slice('/api'.length) : path;
  return `${API_BASE_URL}${apiPath.startsWith('/') ? '' : '/'}${apiPath}`;
}

export function formatApiError(err, fallback = 'Request failed.') {
  if (!err?.response || err.response.status === 404 || err.response.status === 405 || err.response.status >= 500) {
    return 'Cannot reach the backend server. Make sure Spring Boot is running and VITE_API_BASE_URL is configured.';
  }
  const data = err.response.data;
  if (typeof data === 'string' && data.trim() && !data.trim().startsWith('<')) {
    return data;
  }
  return fallback;
}

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-logout on 401
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isAuthRequest = requestUrl.startsWith('/auth/login') || requestUrl.startsWith('/auth/register') || requestUrl.startsWith('/auth/google');
    if (error.response && error.response.status === 401 && !isAuthRequest) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      const basePath = import.meta.env.BASE_URL;
      const currentPath = window.location.pathname.startsWith(basePath)
        ? `/${window.location.pathname.slice(basePath.length)}`
        : window.location.pathname;
      if (!['/login', '/register'].includes(currentPath)) {
        window.location.href = `${basePath}login`;
      }
    }
    return Promise.reject(error);
  }
);

export default API;
