<template>
  <div class="ordenes-page">
    <AppHeader />

    <main class="page-content">
      <div class="page-header">
        <h2>Mis Órdenes</h2>
        <p>Historial de tus compras</p>
      </div>

      <LoadingSpinner v-if="ordenesStore.isLoading" text="Cargando órdenes..." />

      <div v-else-if="ordenesStore.ordenes.length === 0" class="empty">
        <div class="empty-icon">📋</div>
        <h3>No tienes órdenes</h3>
        <p>Cuando realices una compra, aparecerá aquí</p>
        <router-link to="/catalogo" class="browse-btn">Ir al Catálogo</router-link>
      </div>

      <div v-else class="ordenes-list">
        <div 
          v-for="(orden, index) in ordenesStore.ordenes" 
          :key="orden.id"
          class="orden-card"
          :style="{ animationDelay: `${index * 50}ms` }"
          @click="verDetalle(orden.id)"
        >
          <div class="orden-header">
            <div class="orden-id">
              <span class="label">Orden</span>
              <span class="value">#{{ orden.id.slice(0, 8).toUpperCase() }}</span>
            </div>
            <span class="orden-status" :class="getStatusClass(orden.estado)">
              {{ formatStatus(orden.estado) }}
            </span>
          </div>

          <div class="orden-body">
            <div class="orden-info">
              <div class="info-item">
                <span class="label">Fecha</span>
                <span class="value">{{ formatDate(orden.fechaCreacion) }}</span>
              </div>
              <div class="info-item">
                <span class="label">Productos</span>
                <span class="value">{{ orden.productos?.length || 0 }}</span>
              </div>
              <div class="info-item">
                <span class="label">Total</span>
                <span class="value">${{ formatPrice(orden.total) }}</span>
              </div>
            </div>
          </div>

          <div class="orden-footer">
            <span class="view-detail">Ver detalle →</span>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useOrdenesStore } from '../stores/ordenes';
import { useCarritoStore } from '../stores/carrito';
import AppHeader from '../components/AppHeader.vue';
import LoadingSpinner from '../components/LoadingSpinner.vue';

const router = useRouter();
const ordenesStore = useOrdenesStore();
const carritoStore = useCarritoStore();

function formatPrice(value) {
  if (!value) return '0.00';
  return Number(value).toFixed(2);
}

function formatDate(date) {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatStatus(estado) {
  const statuses = {
    'PENDIENTE': 'Pendiente',
    'EN_PROCESO': 'En Proceso',
    'ENVIADA': 'Enviada',
    'ENTREGADA': 'Entregada',
    'CANCELADA': 'Cancelada',
  };
  return statuses[estado] || estado;
}

function getStatusClass(estado) {
  const classes = {
    'PENDIENTE': 'status-pending',
    'EN_PROCESO': 'status-processing',
    'ENVIADA': 'status-shipped',
    'ENTREGADA': 'status-delivered',
    'CANCELADA': 'status-cancelled',
  };
  return classes[estado] || 'status-default';
}

function verDetalle(id) {
  router.push(`/ordenes/${id}`);
}

onMounted(async () => {
  await Promise.all([
    ordenesStore.fetchOrdenes(),
    carritoStore.initCarrito(),
  ]);
});
</script>

<style scoped>
.ordenes-page {
  min-height: 100vh;
  background: var(--color-bg);
}

.page-content {
  max-width: 1000px;
  margin: 0 auto;
  padding: var(--space-xl);
}

.page-header {
  margin-bottom: var(--space-xl);
  animation: fadeIn 0.5s ease-out;
}

.page-header h2 {
  font-family: var(--font-display);
  font-size: 2.5rem;
  font-weight: 400;
  color: var(--color-primary);
  margin-bottom: var(--space-sm);
}

.page-header p {
  font-size: 1rem;
  color: var(--color-muted);
}

.empty {
  text-align: center;
  padding: var(--space-2xl) var(--space-xl);
  animation: fadeIn 0.5s ease-out;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: var(--space-lg);
  opacity: 0.5;
}

.empty h3 {
  font-family: var(--font-display);
  font-size: 1.75rem;
  color: var(--color-primary);
  margin-bottom: var(--space-sm);
}

.empty p {
  color: var(--color-muted);
  margin-bottom: var(--space-xl);
}

.browse-btn {
  display: inline-block;
  padding: 0.875rem 2rem;
  background: var(--color-primary);
  color: white;
  text-decoration: none;
  border-radius: var(--radius-full);
  font-weight: 500;
  transition: all var(--transition-slow);
}

.browse-btn:hover {
  background: var(--color-secondary);
  transform: translateY(-2px);
}

.ordenes-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.orden-card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  box-shadow: var(--shadow-md);
  cursor: pointer;
  transition: all var(--transition-slow);
  animation: slideUp 0.5s ease-out backwards;
}

.orden-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.orden-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-md);
  padding-bottom: var(--space-md);
  border-bottom: 1px solid var(--color-bg-alt);
}

.orden-id {
  display: flex;
  flex-direction: column;
}

.orden-id .label {
  font-size: 0.75rem;
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.orden-id .value {
  font-family: var(--font-body);
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-primary);
}

.orden-status {
  padding: 0.375rem 0.875rem;
  border-radius: var(--radius-full);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.status-pending {
  background: #fef3c7;
  color: #92400e;
}

.status-confirmed {
  background: #dbeafe;
  color: #1e40af;
}

.status-processing {
  background: #e0e7ff;
  color: #4338ca;
}

.status-shipped {
  background: #d1fae5;
  color: #065f46;
}

.status-delivered {
  background: #dcfce7;
  color: #166534;
}

.status-cancelled {
  background: #fee2e2;
  color: #991b1b;
}

.orden-body {
  margin-bottom: var(--space-md);
}

.orden-info {
  display: flex;
  gap: var(--space-xl);
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.info-item .label {
  font-size: 0.75rem;
  color: var(--color-muted);
}

.info-item .value {
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--color-primary);
}

.orden-footer {
  display: flex;
  justify-content: flex-end;
}

.view-detail {
  font-size: 0.875rem;
  color: var(--color-muted);
  transition: color var(--transition-base);
}

.orden-card:hover .view-detail {
  color: var(--color-primary);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
