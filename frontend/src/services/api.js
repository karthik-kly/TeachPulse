import axios from 'axios';
import { clearToken, getToken } from './tokenStore.js';

const origin = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');
export const UNAUTHORIZED_EVENT = 'techpulse:unauthorized';

const api = axios.create({ baseURL: `${origin}/api/v1`, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Unwraps { success, message, data } and normalises failures to { status, message }. */
export function toApiError(error) {
  const status = error.response?.status ?? 0;
  const message =
    error.response?.data?.message ||
    (status
      ? `The server returned an error (${status}).`
      : 'Cannot reach the TechPulse server. Check your connection and that the backend is running.');
  return Object.assign(new Error(message), { status, canceled: axios.isCancel(error) });
}

api.interceptors.response.use(
  (response) => response.data.data,
  (error) => {
    const sent = error.config?.headers?.Authorization;
    // A 401 on a request that carried the current token means the session is over.
    // Failed logins send no token, and late replies for an old token are ignored.
    const current = getToken();
    if (error.response?.status === 401 && current && sent === `Bearer ${current}`) {
      clearToken();
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT, { detail: error.response.data?.message }));
    }
    return Promise.reject(toApiError(error));
  }
);

export default api;
