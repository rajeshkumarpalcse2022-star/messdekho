// ============================================
// AUTH SERVICES - API Calls
// ============================================

// frontend/src/services/authService.js

import api from './api';

export const authService = {
  // Register user
  async register(userData) {
    return api.post('/auth/register', userData);
  },

  // Login user
  async login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    
    // Store token and user
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }

    return response;
  },

  // Get current user
  async getCurrentUser() {
    return api.get('/auth/me');
  },

  // Update profile
  async updateProfile(userData) {
    return api.put('/auth/profile', userData);
  },

  // Logout
  async logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return api.post('/auth/logout');
  },

  // Get stored token
  getToken() {
    return localStorage.getItem('token');
  },

  // Get stored user
  getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
};

export default authService;
