import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export const useCarritoStore = defineStore('carrito', () => {
  const productos = ref([]);
  const isLoading = ref(false);
  const error = ref(null);

  const totalItems = computed(() => {
    return productos.value.reduce((sum, item) => sum + item.cantidad, 0);
  });

  const totalPrecio = computed(() => {
    return productos.value.reduce((sum, item) => sum + (item.producto?.precio || 0) * item.cantidad, 0);
  });

  function initCarrito() {
    const stored = localStorage.getItem('carrito');
    if (stored) {
      try {
        productos.value = JSON.parse(stored);
      } catch (e) {
        productos.value = [];
      }
    }
  }

  function loadCarrito() {
    initCarrito();
  }

  function saveCarrito() {
    localStorage.setItem('carrito', JSON.stringify(productos.value));
  }

  async function agregarProducto(productoId, cantidad = 1, precio = 0, nombre = '', imagen = '') {
    const existente = productos.value.find(p => p.id === productoId);
    if (existente) {
      existente.cantidad += cantidad;
    } else {
      productos.value.push({
        id: productoId,
        cantidad,
        producto: {
          nombre,
          precio,
          imagenes: imagen ? [imagen] : []
        }
      });
    }
    saveCarrito();
    return { success: true };
  }

  async function actualizarCantidad(productoId, cantidad) {
    const item = productos.value.find(p => p.id === productoId);
    if (item) {
      if (cantidad <= 0) {
        productos.value = productos.value.filter(p => p.id !== productoId);
      } else {
        item.cantidad = cantidad;
      }
      saveCarrito();
    }
    return { success: true };
  }

  async function eliminarProducto(productoId) {
    productos.value = productos.value.filter(p => p.id !== productoId);
    saveCarrito();
    return { success: true };
  }

  async function limpiarCarrito() {
    productos.value = [];
    saveCarrito();
    return { success: true };
  }

  async function checkout(datosPago) {
    const ordenId = generateUUID();
    const orden = {
      id: ordenId,
      productos: productos.value,
      total: totalPrecio.value,
      direccion: datosPago.direccion,
      metodoPago: datosPago.metodoPago || 'tarjeta',
      estado: 'PENDIENTE',
      fechaCreacion: new Date().toISOString()
    };
    
    const storedOrdenes = localStorage.getItem('ordenes');
    const ordenes = storedOrdenes ? JSON.parse(storedOrdenes) : [];
    ordenes.unshift(orden);
    localStorage.setItem('ordenes', JSON.stringify(ordenes));
    
    productos.value = [];
    saveCarrito();
    return { success: true, ordenId };
  }

  function nuevoCarrito() {
    productos.value = [];
    localStorage.removeItem('carrito');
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
  };
});
