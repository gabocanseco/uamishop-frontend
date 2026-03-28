import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: `${API_URL}/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const ordenesAPI = {
  createOrdenFromCarrito: (carritoId, direccionEnvio, metodoPago) =>
    api.post(`/ordenes/${carritoId}`, {
      direccionEnvio,
      resumenPago: {
        metodoPago,
      },
    }),

  getOrdenes: () => api.get('/ordenes'),

  getOrdenById: (id) => api.get(`/ordenes/${id}`),

  confirmarOrden: (id) => api.post(`/ordenes/${id}/confirmar`),

  procesarOrden: (id, referenciaPago) =>
    api.post(`/ordenes/${id}/procesar`, { referenciaExterna: referenciaPago }),

  ordenEnProceso: (id) => api.post(`/ordenes/${id}/enproceso`),

  ordenEnviada: (id, infoEnvio) =>
    api.post(`/ordenes/${id}/enviada`, infoEnvio),

  ordenEntregada: (id) => api.post(`/ordenes/${id}/entregada`),

  cancelarOrden: (id, motivo) =>
    api.post(`/ordenes/${id}/cancelar`, { motivo }),
};

export default api;
