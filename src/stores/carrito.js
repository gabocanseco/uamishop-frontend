import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useAuthStore } from './auth';
import { ventasAPI } from '@/api/ventas';
import { ordenesAPI } from '@/api/ordenes';

export const useCarritoStore = defineStore('carrito', () => {
  const productos = ref([]);
  const isLoading = ref(false);
  const error = ref(null);
  const carritoBackend = ref(null);

  const totalItems = computed(() => {
    return productos.value.reduce((sum, item) => sum + item.cantidad, 0);
  });

  const totalPrecio = computed(() => {
    return productos.value.reduce((sum, item) => {
      const precio = item.precioUnitario?.cantidad || item.precioUnitario || 0;
      return sum + precio * item.cantidad;
    }, 0);
  });

  async function syncCarritoBackend() {
    const authStore = useAuthStore();
    const carritoId = authStore.getCarritoId();

    if (!carritoId) return;

    try {
      isLoading.value = true;
      const response = await ventasAPI.getCarrito(carritoId);
      if (response.data) {
        carritoBackend.value = response.data;
        productos.value = response.data.items || [];
      }
    } catch (err) {
      console.error('Error syncing carrito:', err);
      error.value = err.message;
    } finally {
      isLoading.value = false;
    }
  }

  function initCarrito() {
    syncCarritoBackend();
  }

  async function loadCarrito() {
    await syncCarritoBackend();
  }

  async function agregarProducto(
    productoId,
    cantidad = 1,
    precio = 0,
    nombre = '',
    imagen = '',
    sku = '',
  ) {
    const authStore = useAuthStore();
    const carritoId = authStore.getCarritoId();

    if (!carritoId) {
      error.value = 'No hay carrito disponible. Inicia sesión.';
      return { success: false, error: error.value };
    }

    try {
      isLoading.value = true;
      const response = await ventasAPI.addProducto(
        carritoId,
        productoId,
        nombre,
        sku,
        cantidad,
        precio,
      );

      if (response.data?.items) {
        productos.value = response.data.items;
        carritoBackend.value = response.data;
      }

      return { success: true };
    } catch (err) {
      console.error('Error adding producto:', err);
      error.value = err.message;
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  }

  async function actualizarCantidad(productoId, cantidad) {
    const authStore = useAuthStore();
    const carritoId = authStore.getCarritoId();

    if (!carritoId) {
      error.value = 'No hay carrito disponible.';
      return { success: false, error: error.value };
    }

    try {
      isLoading.value = true;

      if (cantidad <= 0) {
        const response = await ventasAPI.removeProducto(carritoId, productoId);
        productos.value = response.data?.items || [];
      } else {
        const response = await ventasAPI.updateProductoCantidad(
          carritoId,
          productoId,
          cantidad,
        );
        productos.value = response.data?.items || [];
      }

      if (carritoBackend.value) {
        carritoBackend.value.items = productos.value;
      }

      return { success: true };
    } catch (err) {
      console.error('Error updating cantidad:', err);
      error.value = err.message;
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  }

  async function eliminarProducto(productoId) {
    const authStore = useAuthStore();
    const carritoId = authStore.getCarritoId();

    if (!carritoId) {
      error.value = 'No hay carrito disponible.';
      return { success: false, error: error.value };
    }

    try {
      isLoading.value = true;
      const response = await ventasAPI.removeProducto(carritoId, productoId);
      productos.value = response.data?.items || [];

      if (carritoBackend.value) {
        carritoBackend.value.items = productos.value;
      }

      return { success: true };
    } catch (err) {
      console.error('Error removing producto:', err);
      error.value = err.message;
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  }

  async function limpiarCarrito() {
    const authStore = useAuthStore();
    const carritoId = authStore.getCarritoId();

    if (!carritoId) {
      productos.value = [];
      return { success: true };
    }

    try {
      isLoading.value = true;
      await ventasAPI.clearCarrito(carritoId);
      productos.value = [];
      carritoBackend.value = null;
      return { success: true };
    } catch (err) {
      console.error('Error clearing carrito:', err);
      error.value = err.message;
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  }

  async function checkout(datosPago) {
    const authStore = useAuthStore();
    const carritoId = authStore.getCarritoId();

    if (!carritoId) {
      error.value = 'No hay carrito disponible.';
      return { success: false, error: error.value };
    }

    try {
      isLoading.value = true;

      await ventasAPI.checkout(carritoId);

      const direccionEnvio = {
        nombreDestinatario:
          datosPago.nombreDestinatario || authStore.user?.name || 'Cliente',
        calle: datosPago.calle || '',
        ciudad: datosPago.ciudad || '',
        estado: datosPago.estado || '',
        codigoPostal: datosPago.codigoPostal || '',
        pais: datosPago.pais || 'México',
        telefono: datosPago.telefono || '',
        instrucciones: datosPago.instrucciones || '',
      };

      const ordenResponse = await ordenesAPI.createOrdenFromCarrito(
        carritoId,
        direccionEnvio,
        datosPago.metodoPago || 'tarjeta',
      );

      await ventasAPI.completarVenta(carritoId);

      productos.value = [];
      carritoBackend.value = null;

      return {
        success: true,
        ordenId: ordenResponse.data?.id,
        orden: ordenResponse.data,
      };
    } catch (err) {
      console.error('Error in checkout:', err);
      error.value = err.message;
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  }

  function nuevoCarrito() {
    productos.value = [];
    carritoBackend.value = null;
    localStorage.removeItem('carritoId');
  }

  return {
    productos,
    isLoading,
    error,
    totalItems,
    totalPrecio,
    initCarrito,
    loadCarrito,
    agregarProducto,
    actualizarCantidad,
    eliminarProducto,
    limpiarCarrito,
    checkout,
    nuevoCarrito,
    syncCarritoBackend,
  };
});
