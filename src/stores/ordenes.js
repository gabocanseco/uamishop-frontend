import { defineStore } from 'pinia';
import { ref } from 'vue';
import { useAuthStore } from './auth';
import { ordenesAPI } from '@/api/ordenes';

export const useOrdenesStore = defineStore('ordenes', () => {
  const ordenes = ref([]);
  const ordenActual = ref(null);
  const isLoading = ref(false);
  const error = ref(null);

  async function fetchOrdenes() {
    const authStore = useAuthStore();

    if (!authStore.user?.id) {
      ordenes.value = [];
      return;
    }

    try {
      isLoading.value = true;
      const response = await ordenesAPI.getOrdenes();
      const todasOrdenes = response.data || [];
      ordenes.value = todasOrdenes.filter(
        (o) => o.clienteId === authStore.user.id,
      );
    } catch (err) {
      console.error('Error fetching ordenes:', err);
      error.value = err.message;
      ordenes.value = [];
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchOrdenById(id) {
    try {
      isLoading.value = true;
      const response = await ordenesAPI.getOrdenById(id);
      ordenActual.value = response.data;
    } catch (err) {
      console.error('Error fetching orden:', err);
      error.value = err.message;
      ordenActual.value = null;
    } finally {
      isLoading.value = false;
    }
  }

  async function confirmarOrden(id) {
    try {
      isLoading.value = true;
      const response = await ordenesAPI.confirmarOrden(id);

      const index = ordenes.value.findIndex((o) => o.id === id);
      if (index !== -1) {
        ordenes.value[index] = response.data;
      }
      if (ordenActual.value?.id === id) {
        ordenActual.value = response.data;
      }

      return { success: true };
    } catch (err) {
      console.error('Error confirming orden:', err);
      error.value = err.message;
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  }

  async function cancelarOrden(id, motivo = '') {
    try {
      isLoading.value = true;
      const response = await ordenesAPI.cancelarOrden(id, motivo);

      const index = ordenes.value.findIndex((o) => o.id === id);
      if (index !== -1) {
        ordenes.value[index] = response.data;
      }
      if (ordenActual.value?.id === id) {
        ordenActual.value = response.data;
      }

      return { success: true };
    } catch (err) {
      console.error('Error canceling orden:', err);
      error.value = err.message;
      return { success: false, error: err.message };
    } finally {
      isLoading.value = false;
    }
  }

  function clearOrdenes() {
    ordenes.value = [];
    ordenActual.value = null;
  }

  return {
    ordenes,
    ordenActual,
    isLoading,
    error,
    fetchOrdenes,
    fetchOrdenById,
    confirmarOrden,
    cancelarOrden,
    clearOrdenes,
  };
});
