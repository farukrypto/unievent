import axios from 'axios';

/**
 * Shared Axios instance. withCredentials is required so the httpOnly
 * JWT cookie set by the backend is sent on every request automatically.
 * baseURL is "/api" and relies on the Vite dev proxy (see vite.config.js)
 * to forward to the Express server - this keeps requests same-origin
 * in development, matching how it will look in production behind
 * a single domain/reverse proxy.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api`
    : '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Normalizes error responses so calling code can always read
 * error.message regardless of whether it was a network failure
 * or a structured API error.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';
    return Promise.reject({ ...error, message });
  },
);

export default apiClient;
