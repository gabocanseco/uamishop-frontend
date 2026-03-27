import { defineStore } from 'pinia';
import { ref } from 'vue';
import { catalogoAPI } from '../api/catalogo';

function mapProductoFromApi(producto) {
  return {
    ...producto,
    precio: producto.precio?.cantidad ?? 0,
    imagenes: producto.imagenes?.map(img => img.url) ?? [],
  };
}

export const useProductosStore = defineStore('productos', () => {
  const productos = ref([]);
  const categorias = ref([]);
  const productoActual = ref(null);
  const isLoading = ref(false);
  const error = ref(null);

  async function fetchProductos(params = {}) {
    isLoading.value = true;
    try {
      const response = await catalogoAPI.getProductos(params);
      let productosData = (response.data || []).map(mapProductoFromApi);
      
      // Filtro local por búsqueda
      if (params.search) {
        const searchLower = params.search.toLowerCase();
        productosData = productosData.filter(p => 
          p.nombre.toLowerCase().includes(searchLower) ||
          p.descripcion?.toLowerCase().includes(searchLower)
        );
      }
      
      // Filtro local por categoría
      if (params.categoriaId) {
        productosData = productosData.filter(p => p.categoriaId === params.categoriaId);
      }
      
      productos.value = productosData;
    } catch (err) {
      error.value = err.message;
      console.error('Error fetching productos:', err);
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchProductoById(id) {
    isLoading.value = true;
    try {
      const response = await catalogoAPI.getProductoById(id);
      productoActual.value = mapProductoFromApi(response.data);
    } catch (err) {
      error.value = err.message;
      console.error('Error fetching producto:', err);
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchCategorias() {
    try {
      const response = await catalogoAPI.getCategorias();
      categorias.value = response.data || [];
    } catch (err) {
      error.value = err.message;
      console.error('Error fetching categorias:', err);
    }
  }

  async function fetchProductosMasVendidos() {
    isLoading.value = true;
    try {
      const response = await catalogoAPI.getProductosMasVendidos();
      return (response.data || []).map(mapProductoFromApi);
    } catch (err) {
      error.value = err.message;
      return [];
    } finally {
      isLoading.value = false;
    }
  }

  return {
    productos,
    categorias,
    productoActual,
    isLoading,
    error,
    fetchProductos,
    fetchProductoById,
    fetchCategorias,
    fetchProductosMasVendidos,
  };
});
