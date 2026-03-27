import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: `${API_URL}/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const catalogoAPI = {
  getProductos: (params) => api.get('/productos', { params }),
  getProductoById: (id) => api.get(`/productos/${id}`),
  getProductosMasVendidos: () => api.get('/productos/mas-vendidos'),
  createProducto: (data) => api.post('/productos', data),
  updateProducto: (id, data) => api.put(`/productos/${id}`, data),
  activateProducto: (id) => api.post(`/productos/${id}/activar`),
  deactivateProducto: (id) => api.post(`/productos/${id}/desactivar`),
  getCategorias: () => api.get('/categorias'),
  getCategoriaById: (id) => api.get(`/categorias/${id}`),
  createCategoria: (data) => api.post('/categorias', data),
  updateCategoria: (id, data) => api.put(`/categorias/${id}`, data),
};

export default api;
