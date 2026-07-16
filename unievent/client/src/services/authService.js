import apiClient from './apiClient';

/**
 * Auth service - thin wrapper over the /api/auth endpoints.
 * Every function returns response.data so calling code deals with
 * plain objects, not Axios response envelopes.
 */
const authService = {
  registerUser: async (payload) => {
    const { data } = await apiClient.post('/auth/register', payload);
    return data;
  },

  registerOrganizer: async (payload) => {
    const { data } = await apiClient.post('/auth/organizer/register', payload);
    return data;
  },

  verifyEmail: async (token) => {
    const { data } = await apiClient.get(`/auth/verify-email/${token}`);
    return data;
  },

  verifyEmailCode: async (payload) => {
    const { data } = await apiClient.post('/auth/verify-email', payload);
    return data;
  },

  resendVerification: async (email) => {
    const { data } = await apiClient.post('/auth/resend-verification', {
      email,
    });
    return data;
  },

  login: async (payload) => {
    const { data } = await apiClient.post('/auth/login', payload);
    return data;
  },

  logout: async () => {
    const { data } = await apiClient.post('/auth/logout');
    return data;
  },

  getMe: async () => {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },
};

export default authService;
