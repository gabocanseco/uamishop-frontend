import { defineStore } from 'pinia';
import { ref } from 'vue';

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export const useOrdenesStore = defineStore('ordenes', () => {
  const ordenes = ref([]);
  const ordenActual = ref(null);
  const isLoading = ref(false);
  const error = ref(null);

  function initOrdenes() {
    const stored = localStorage.getItem('ordenes');
    if (stored) {
      try {
        ordenes.value = JSON.parse(stored);
      } catch (e) {
        ordenes.value = [];
      }
    }
  }

  function saveOrdenes() {
    localStorage.setItem('ordenes', JSON.stringify(ordenes.value));
  }

  async function fetchOrdenes() {
    isLoading.value = true;
    try {
      initOrdenes();
    } catch (err) {
      error.value = err.message;
      console.error('Error fetching ordenes:', err);
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchOrdenById(id) {
    isLoading.value = true;
    try {
      initOrdenes();
      ordenActual.value = ordenes.value.find(o => o.id === id) || null;
    } catch (err) {
      error.value = err.message;
      console.error('Error fetching orden:', err);
    } finally {
      isLoading.value = false;
    }
  }

  async function crearOrden(data) {
    const nuevaOrden = {
      id: data.id || generateUUID(),
      productos: data.productos || [],
      total: data.total || 0,
      direccion: data.direccion || '',
      metodoPago: data.metodoPago || 'tarjeta',
      estado: 'PENDIENTE',
      fechaCreacion: data.fechaCreacion || new Date().toISOString()
    };
    ordenes.value.unshift(nuevaOrden);
    saveOrdenes();
    return { success: true, orden: nuevaOrden };
  }

  async function confirmarOrden(id) {
    const orden = ordenes.value.find(o => o.id === id);
    if (orden) {
      orden.estado = 'EN_PROCESO';
      saveOrdenes();
    }
    return { success: true };
  }

  async function cancelarOrden(id) {
    const orden = ordenes.value.find(o => o.id === id);
    if (orden) {
      orden.estado = 'CANCELADA';
      saveOrdenes();
    }
    return { success: true };
  }

  return {
    ordenes,
    ordenActual,
    isLoading,
    error,
    fetchOrdenes,
    fetchOrdenById,
    crearOrden,
    confirmarOrden,
    cancelarOrden,
  };
});
