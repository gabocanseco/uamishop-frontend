import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: `${API_URL}/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const ordenesAPI = {
  createOrden: (data) => api.post('/ordenes', data),
  getOrdenes: () => api.get('/ordenes'),
  getOrdenById: (id) => api.get(`/ordenes/${id}`),
  confirmarOrden: (id) => api.post(`/ordenes/${id}/confirmar`),
  procesarOrden: (id) => api.post(`/ordenes/${id}/procesar`),
  ordenEnProceso: (id) => api.post(`/ordenes/${id}/enproceso`),
  ordenEnviada: (id) => api.post(`/ordenes/${id}/enviada`),
  ordenEntregada: (id) => api.post(`/ordenes/${id}/entregada`),
  cancelarOrden: (id) => api.post(`/ordenes/${id}/cancelar`),
};

export default api;
