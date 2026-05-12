import axios from 'axios';

const baseURL = '/api';

const api = axios.create({
  baseURL,
  timeout: 10000
});

export const suppliers = {
  list: (params) => api.get('/suppliers', { params }),
  get: (id) => api.get(`/suppliers/${id}`),
  create: (data) => api.post('/suppliers', data),
  update: (id, data) => api.put(`/suppliers/${id}`, data),
  archive: (id) => api.put(`/suppliers/${id}/archive`),
  deactivate: (id) => api.put(`/suppliers/${id}/deactivate`),
  delete: (id) => api.delete(`/suppliers/${id}`)
};

export const categories = {
  list: (params) => api.get('/categories', { params }),
  tree: (params) => api.get('/categories/tree', { params }),
  get: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  disable: (id) => api.put(`/categories/${id}/disable`),
  delete: (id) => api.delete(`/categories/${id}`)
};

export const approvals = {
  list: (params) => api.get('/approvals', { params }),
  get: (id) => api.get(`/approvals/${id}`),
  create: (data) => api.post('/approvals', data),
  approve: (id, data) => api.put(`/approvals/${id}/approve`, data),
  reject: (id, data) => api.put(`/approvals/${id}/reject`, data),
  delete: (id) => api.delete(`/approvals/${id}`)
};

export const certificates = {
  list: (params) => api.get('/certificates', { params }),
  get: (id) => api.get(`/certificates/${id}`),
  expiring: (params) => api.get('/certificates/expiring', { params }),
  create: (data) => api.post('/certificates', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.put(`/certificates/${id}`, data),
  delete: (id) => api.delete(`/certificates/${id}`)
};

export const ratings = {
  list: (params) => api.get('/ratings', { params }),
  get: (id) => api.get(`/ratings/${id}`),
  levels: () => api.get('/ratings/levels'),
  create: (data) => api.post('/ratings', data),
  update: (id, data) => api.put(`/ratings/${id}`, data),
  delete: (id) => api.delete(`/ratings/${id}`)
};

export const performances = {
  indicators: {
    list: () => api.get('/performances/indicators'),
    create: (data) => api.post('/performances/indicators', data),
    update: (id, data) => api.put(`/performances/indicators/${id}`, data),
    delete: (id) => api.delete(`/performances/indicators/${id}`)
  },
  list: (params) => api.get('/performances', { params }),
  get: (id) => api.get(`/performances/${id}`),
  create: (data) => api.post('/performances', data),
  update: (id, data) => api.put(`/performances/${id}`, data),
  delete: (id) => api.delete(`/performances/${id}`)
};

export default api;