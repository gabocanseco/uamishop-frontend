import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: `${API_URL}/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const ventasAPI = {
  createCarrito: (clienteId) => api.post(`/carritos/${clienteId}`),

  getCarrito: (carritoId) => api.get(`/carritos/${carritoId}`),

  addProducto: (
    carritoId,
    productoId,
    nombreProducto,
    sku,
    cantidad,
    precioUnitario,
  ) =>
    api.post(`/carritos/${carritoId}/productos`, {
      productoRef: {
        productoId,
        nombreProducto,
        sku: sku || 'DEFAULT-SKU',
      },
      cantidad,
      precioUnitario,
    }),

  updateProductoCantidad: (carritoId, productoId, cantidad) =>
    api.put(`/carritos/${carritoId}/productos/${productoId}`, { cantidad }),

  removeProducto: (carritoId, productoId) =>
    api.delete(`/carritos/${carritoId}/productos/${productoId}`),

  clearCarrito: (carritoId) => api.delete(`/carritos/${carritoId}/productos`),

  checkout: (carritoId) => api.post(`/carritos/${carritoId}/checkout`),

  completarVenta: (carritoId) => api.post(`/carritos/${carritoId}/completar`),

  abandonarCarrito: (carritoId) => api.post(`/carritos/${carritoId}/abandonar`),
};

export default api;
