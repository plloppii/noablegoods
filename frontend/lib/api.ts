import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (data: { email: string; username: string; password: string; full_name?: string }) =>
    api.post('/auth/register', data),
  login: (data: { username: string; password: string }) =>
    api.post('/auth/login', new URLSearchParams(data), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    }),
};

// Users API
export const usersAPI = {
  getMe: () => api.get('/users/me'),
  getUser: (userId: number) => api.get(`/users/${userId}`),
};

// Models API
export const modelsAPI = {
  upload: (data: FormData) => api.post('/models/upload', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAll: (skip = 0, limit = 100) => api.get(`/models/?skip=${skip}&limit=${limit}`),
  getMy: () => api.get('/models/my-models'),
  getOne: (id: number) => api.get(`/models/${id}`),
  delete: (id: number) => api.delete(`/models/${id}`),
};

// Prints API
export const printsAPI = {
  create: (data: any) => api.post('/prints/', data),
  getAll: (skip = 0, limit = 100, availableOnly = true) =>
    api.get(`/prints/?skip=${skip}&limit=${limit}&available_only=${availableOnly}`),
  getMy: () => api.get('/prints/my-prints'),
  getOne: (id: number) => api.get(`/prints/${id}`),
  update: (id: number, data: any) => api.patch(`/prints/${id}`, data),
  delete: (id: number) => api.delete(`/prints/${id}`),
  adminReupload: (data: any) => api.post('/prints/admin/reupload', data),
};

// Orders API
export const ordersAPI = {
  create: (data: any) => api.post('/orders/', data),
  getMy: () => api.get('/orders/my-orders'),
  getOne: (id: number) => api.get(`/orders/${id}`),
  update: (id: number, data: any) => api.patch(`/orders/${id}`, data),
  getAll: (skip = 0, limit = 100) => api.get(`/orders/?skip=${skip}&limit=${limit}`),
};
