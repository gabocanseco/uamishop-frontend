<template>
  <div class="orden-detalle-page">
    <AppHeader />

    <main class="page-content">
      <div class="back-link">
        <router-link to="/ordenes">← Volver a Mis Órdenes</router-link>
      </div>

      <LoadingSpinner v-if="ordenesStore.isLoading" text="Cargando orden..." />

      <div v-else-if="orden" class="orden-detalle">
        <div class="orden-header">
          <div class="orden-title">
            <h1>Orden #{{ orden.id.slice(0, 8).toUpperCase() }}</h1>
            <span class="orden-status" :class="getStatusClass(orden.estado)">
              {{ formatStatus(orden.estado) }}
            </span>
          </div>
          <p class="orden-fecha">Fecha: {{ formatDate(orden.fechaCreacion) }}</p>
        </div>

        <div class="orden-grid">
          <div class="productos-section">
            <h2>Productos</h2>
            <div class="productos-list">
              <div 
                v-for="item in orden.productos" 
                :key="item.id"
                class="producto-item"
              >
                <div class="producto-image">
                  <img 
                    v-if="item.producto?.imagenes?.length" 
                    :src="item.producto.imagenes[0]" 
                    :alt="item.producto?.nombre"
                  />
                  <div v-else class="no-image">📦</div>
                </div>
                <div class="producto-info">
                  <h3>{{ item.producto?.nombre || 'Producto' }}</h3>
                  <p class="producto-cantidad">Cantidad: {{ item.cantidad }}</p>
                </div>
                <div class="producto-precio">
                  ${{ formatPrice((item.producto?.precio || 0) * item.cantidad) }}
                </div>
              </div>
            </div>
          </div>

          <div class="resumen-section">
            <h2>Resumen</h2>
            <div class="resumen-card">
              <div class="resumen-row">
                <span>Subtotal</span>
                <span>${{ formatPrice(orden.subtotal) }}</span>
              </div>
              <div class="resumen-row">
                <span>Envío</span>
                <span>${{ formatPrice(orden.envio) }}</span>
              </div>
              <div class="resumen-row">
                <span>Impuestos</span>
                <span>${{ formatPrice(orden.impuestos) }}</span>
              </div>
              <div class="resumen-total">
                <span>Total</span>
                <span>${{ formatPrice(orden.total) }}</span>
              </div>
            </div>

            <div v-if="orden.direccion" class="direccion-section">
              <h3>Dirección de envío</h3>
              <p>{{ orden.direccion }}</p>
            </div>

            <div class="acciones-section">
              <button 
                v-if="orden.estado === 'PENDIENTE'"
                class="accion-btn confirmar"
                @click="confirmarOrden"
              >
                Confirmar Orden
              </button>
              <button 
                v-if="['PENDIENTE', 'EN_PROCESO'].includes(orden.estado)"
                class="accion-btn cancelar"
                @click="cancelarOrden"
              >
                Cancelar Orden
              </button>
            </div>
          </div>
        </div>

        <div class="timeline-section">
          <h2>Estado de la Orden</h2>
          <div class="timeline">
            <div 
              v-for="(step, index) in timelineSteps" 
              :key="step.key"
              class="timeline-step"
              :class="{ 
                active: isStepActive(step.key),
                completed: isStepCompleted(step.key)
              }"
            >
              <div class="step-dot">
                <span v-if="isStepCompleted(step.key)">✓</span>
              </div>
              <div class="step-content">
                <span class="step-label">{{ step.label }}</span>
                <span class="step-date" v-if="step.fecha">{{ formatDate(step.fecha) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Toast ref="toast" />
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useOrdenesStore } from '../stores/ordenes';
import { useCarritoStore } from '../stores/carrito';
import AppHeader from '../components/AppHeader.vue';
import LoadingSpinner from '../components/LoadingSpinner.vue';
import Toast from '../components/Toast.vue';

const router = useRouter();
const route = useRoute();
const ordenesStore = useOrdenesStore();
const carritoStore = useCarritoStore();

const toast = ref(null);

const orden = computed(() => ordenesStore.ordenActual);

const timelineSteps = computed(() => {
  if (!orden.value) return [];
  
  const steps = [
    { key: 'PENDIENTE', label: 'Orden creada' },
    { key: 'EN_PROCESO', label: 'En proceso' },
    { key: 'ENVIADA', label: 'Enviada' },
    { key: 'ENTREGADA', label: 'Entregada' },
  ];
  
  return steps;
});

function formatPrice(value) {
  if (!value) return '0.00';
  return Number(value).toFixed(2);
}

function formatDate(date) {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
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
    'EN_PROCESO': 'status-processing',
    'ENVIADA': 'status-shipped',
    'ENTREGADA': 'status-delivered',
    'CANCELADA': 'status-cancelled',
  };
  return classes[estado] || 'status-default';
}

function isStepActive(key) {
  return orden.value?.estado === key;
}

function isStepCompleted(key) {
  const stateOrder = ['PENDIENTE', 'EN_PROCESO', 'ENVIADA', 'ENTREGADA'];
  const currentIndex = stateOrder.indexOf(orden.value?.estado);
  const stepIndex = stateOrder.indexOf(key);
  return stepIndex < currentIndex;
}

async function confirmarOrden() {
  await ordenesStore.confirmarOrden(orden.value.id);
  toast.value?.show('Orden confirmada', 'success');
}

async function cancelarOrden() {
  await ordenesStore.cancelarOrden(orden.value.id);
  toast.value?.show('Orden cancelada', 'info');
}

onMounted(async () => {
  const ordenId = route.params.id;
  await Promise.all([
    ordenesStore.fetchOrdenById(ordenId),
    carritoStore.initCarrito(),
  ]);
});
</script>

<style scoped>
.orden-detalle-page {
  min-height: 100vh;
  background: var(--color-bg);
}

.page-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--space-xl);
}

.back-link {
  margin-bottom: var(--space-lg);
}

.back-link a {
  color: var(--color-muted);
  text-decoration: none;
  font-size: 0.9375rem;
  transition: color var(--transition-base);
}

.back-link a:hover {
  color: var(--color-primary);
}

.orden-detalle {
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.orden-header {
  margin-bottom: var(--space-xl);
}

.orden-title {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-sm);
}

.orden-title h1 {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 400;
  color: var(--color-primary);
}

.orden-status {
  padding: 0.375rem 0.875rem;
  border-radius: var(--radius-full);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-pending { background: #fef3c7; color: #92400e; }
.status-confirmed { background: #dbeafe; color: #1e40af; }
.status-processing { background: #e0e7ff; color: #4338ca; }
.status-shipped { background: #d1fae5; color: #065f46; }
.status-delivered { background: #dcfce7; color: #166534; }
.status-cancelled { background: #fee2e2; color: #991b1b; }

.orden-fecha {
  color: var(--color-muted);
  font-size: 0.9375rem;
}

.orden-grid {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: var(--space-xl);
  margin-bottom: var(--space-2xl);
}

@media (max-width: 900px) {
  .orden-grid {
    grid-template-columns: 1fr;
  }
}

.productos-section h2,
.resumen-section h2 {
  font-family: var(--font-display);
  font-size: 1.5rem;
  color: var(--color-primary);
  margin-bottom: var(--space-md);
}

.productos-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.producto-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  background: var(--color-surface);
  padding: var(--space-md);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
}

.producto-image {
  width: 64px;
  height: 64px;
  border-radius: var(--radius-sm);
  background: var(--color-bg-alt);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.producto-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.no-image {
  font-size: 1.25rem;
  opacity: 0.5;
}

.producto-info {
  flex: 1;
}

.producto-info h3 {
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-primary);
  margin-bottom: var(--space-xs);
}

.producto-cantidad {
  font-size: 0.8125rem;
  color: var(--color-muted);
}

.producto-precio {
  font-weight: 600;
  color: var(--color-primary);
}

.resumen-card {
  background: var(--color-surface);
  padding: var(--space-lg);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  margin-bottom: var(--space-lg);
}

.resumen-row {
  display: flex;
  justify-content: space-between;
  padding: var(--space-sm) 0;
  color: var(--color-secondary);
  font-size: 0.9375rem;
  border-bottom: 1px solid var(--color-bg-alt);
}

.resumen-total {
  display: flex;
  justify-content: space-between;
  padding-top: var(--space-sm);
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-primary);
}

.direccion-section {
  background: var(--color-surface);
  padding: var(--space-lg);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-lg);
}

.direccion-section h3 {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-muted);
  margin-bottom: var(--space-sm);
}

.direccion-section p {
  color: var(--color-primary);
  font-size: 0.9375rem;
}

.acciones-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.accion-btn {
  width: 100%;
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-md);
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-base);
}

.accion-btn.confirmar {
  background: var(--color-primary);
  color: white;
  border: none;
}

.accion-btn.confirmar:hover {
  background: var(--color-secondary);
}

.accion-btn.cancelar {
  background: transparent;
  color: var(--color-error);
  border: 1px solid var(--color-error);
}

.accion-btn.cancelar:hover {
  background: var(--color-error-bg);
}

.timeline-section h2 {
  font-family: var(--font-display);
  font-size: 1.5rem;
  color: var(--color-primary);
  margin-bottom: var(--space-lg);
}

.timeline {
  display: flex;
  justify-content: space-between;
  position: relative;
}

.timeline::before {
  content: '';
  position: absolute;
  top: 14px;
  left: 20px;
  right: 20px;
  height: 2px;
  background: var(--color-border);
}

.timeline-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
  position: relative;
  z-index: 1;
}

.step-dot {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--color-surface);
  border: 2px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  color: var(--color-muted);
  transition: all var(--transition-slow);
}

.timeline-step.completed .step-dot {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: white;
}

.timeline-step.active .step-dot {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 4px rgba(157, 125, 115, 0.2);
}

.step-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.step-label {
  font-size: 0.8125rem;
  color: var(--color-muted);
  font-weight: 500;
}

.timeline-step.completed .step-label,
.timeline-step.active .step-label {
  color: var(--color-primary);
}

.step-date {
  font-size: 0.6875rem;
  color: var(--color-muted-light);
  margin-top: var(--space-xs);
}

@media (max-width: 600px) {
  .timeline {
    flex-direction: column;
    gap: var(--space-md);
  }
  .timeline::before {
    top: 15px;
    bottom: 15px;
    left: 14px;
    right: auto;
    width: 2px;
    height: auto;
  }
  .timeline-step {
    flex-direction: row;
    align-items: flex-start;
  }
  .step-content {
    align-items: flex-start;
    text-align: left;
    margin-left: var(--space-sm);
  }
}
</style>
