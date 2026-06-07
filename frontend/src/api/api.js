import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || 'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

export const cameraAPI = {
  getAll: (params) => api.get('/cameras', { params }),
  getByZone: (zone) => api.get(`/cameras/zone/${encodeURIComponent(zone)}`),
  getZoneSummary: () => api.get('/cameras/summary/zones'),
  create: (data) => api.post('/cameras', data),
  update: (id, data) => api.put(`/cameras/${id}`, data),
  delete: (id) => api.delete(`/cameras/${id}`),
  import: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/cameras/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const downtimeAPI = {
  getHistory: (params) => api.get('/downtime', { params }),
};

export const reportAPI = {
  downloadExcel: (params) => {
    const query = new URLSearchParams(params).toString();
    window.open(`${BASE_URL}/reports/excel?${query}`, '_blank');
  },
  downloadPDF: (params) => {
    const query = new URLSearchParams(params).toString();
    window.open(`${BASE_URL}/reports/pdf?${query}`, '_blank');
  },
};

export default api;
