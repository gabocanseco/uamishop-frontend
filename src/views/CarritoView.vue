<template>
  <div class="carrito-page">
    <AppHeader />

    <main class="page-content">
      <div class="page-header">
        <h2>Tu Carrito</h2>
        <p v-if="carritoStore.productos.length > 0">
          {{ carritoStore.totalItems }} producto{{ carritoStore.totalItems !== 1 ? 's' : '' }}
        </p>
      </div>

      <LoadingSpinner v-if="carritoStore.isLoading" text="Cargando carrito..." />

      <div v-else-if="carritoStore.productos.length === 0" class="empty-cart">
        <div class="empty-icon">🛒</div>
        <h3>Tu carrito está vacío</h3>
        <p>Explora nuestro catálogo y agrega productos</p>
        <router-link to="/catalogo" class="browse-btn">Ver Catálogo</router-link>
      </div>

      <div v-else class="carrito-layout">
        <div class="carrito-items">
          <div 
            v-for="item in carritoStore.productos" 
            :key="item.id"
            class="carrito-item"
          >
            <div class="item-image">
              <img 
                v-if="item.producto?.imagenes?.length" 
                :src="item.producto.imagenes[0]" 
                :alt="item.producto?.nombre"
              />
              <div v-else class="no-image">📦</div>
            </div>
            
            <div class="item-details">
              <h3>{{ item.producto?.nombre || 'Producto' }}</h3>
              <p class="item-price">${{ formatPrice(item.producto?.precio) }}</p>
            </div>

            <div class="item-quantity">
              <button 
                @click="updateQuantity(item.id, item.cantidad - 1)"
                :disabled="item.cantidad <= 1 || carritoStore.isLoading"
                aria-label="Disminuir cantidad"
              >
                −
              </button>
              <span>{{ item.cantidad }}</span>
              <button 
                @click="updateQuantity(item.id, item.cantidad + 1)"
                :disabled="carritoStore.isLoading"
                aria-label="Aumentar cantidad"
              >
                +
              </button>
            </div>

            <div class="item-total">
              ${{ formatPrice((item.producto?.precio || 0) * item.cantidad) }}
            </div>

            <button 
              class="remove-btn"
              @click="removeItem(item.id)"
              :disabled="carritoStore.isLoading"
              aria-label="Eliminar producto"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>

        <div class="carrito-summary">
          <h3>Resumen</h3>
          
          <div class="summary-row">
            <span>Subtotal</span>
            <span>${{ formatPrice(carritoStore.totalPrecio) }}</span>
          </div>
          
          <div class="summary-row">
            <span>Envío</span>
            <span>Calculado en checkout</span>
          </div>
          
          <div class="summary-total">
            <span>Total</span>
            <span>${{ formatPrice(carritoStore.totalPrecio) }}</span>
          </div>

          <button 
            class="checkout-btn"
            @click="handleCheckout"
            :disabled="carritoStore.isLoading"
          >
            <span v-if="carritoStore.isLoading" class="btn-spinner"></span>
            <span v-else>Proceder al Checkout</span>
          </button>

          <button 
            class="clear-btn"
            @click="clearCart"
            :disabled="carritoStore.isLoading"
          >
            Vaciar Carrito
          </button>
        </div>
      </div>

      <Toast ref="toast" />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useCarritoStore } from '../stores/carrito';
import { useOrdenesStore } from '../stores/ordenes';
import AppHeader from '../components/AppHeader.vue';
import LoadingSpinner from '../components/LoadingSpinner.vue';
import Toast from '../components/Toast.vue';

const router = useRouter();
const authStore = useAuthStore();
const carritoStore = useCarritoStore();
const ordenesStore = useOrdenesStore();

const toast = ref(null);

function formatPrice(value) {
  if (!value) return '0.00';
  return Number(value).toFixed(2);
}

async function updateQuantity(productoId, cantidad) {
  if (cantidad < 1) return;
  await carritoStore.actualizarCantidad(productoId, cantidad);
}

async function removeItem(productoId) {
  await carritoStore.eliminarProducto(productoId);
  toast.value?.show('Producto eliminado del carrito', 'success');
}

async function clearCart() {
  await carritoStore.limpiarCarrito();
  toast.value?.show('Carrito vaciado', 'success');
}

async function handleCheckout() {
  const result = await carritoStore.checkout({
    direccion: 'Dirección de ejemplo',
    metodoPago: 'tarjeta',
  });

  if (result.success) {
    toast.value?.show('¡Compra realizada con éxito!', 'success');
    await ordenesStore.fetchOrdenes();
    carritoStore.nuevoCarrito();
    await carritoStore.initCarrito();
    router.push('/ordenes');
  } else {
    toast.value?.show('Error al procesar la compra', 'error');
  }
}

onMounted(async () => {
  await carritoStore.loadCarrito();
});
</script>

<style scoped>
.carrito-page {
  min-height: 100vh;
  background: var(--color-bg);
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

.empty-cart {
  text-align: center;
  padding: var(--space-2xl) var(--space-xl);
  animation: fadeIn 0.5s ease-out;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: var(--space-lg);
  opacity: 0.5;
}

.empty-cart h3 {
  font-family: var(--font-display);
  font-size: 1.75rem;
  color: var(--color-primary);
  margin-bottom: var(--space-sm);
}

.empty-cart p {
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

.carrito-layout {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: var(--space-xl);
  animation: fadeIn 0.5s ease-out;
}

@media (max-width: 1024px) {
  .carrito-layout {
    grid-template-columns: 1fr;
  }
}

.carrito-items {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.carrito-item {
  display: grid;
  grid-template-columns: 80px 1fr auto auto auto;
  gap: var(--space-lg);
  align-items: center;
  background: var(--color-surface);
  padding: var(--space-lg);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
}

@media (max-width: 768px) {
  .carrito-item {
    grid-template-columns: 60px 1fr;
    gap: var(--space-md);
  }
  .item-quantity, .item-total {
    grid-column: 2;
  }
}

.item-image {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-md);
  background: var(--color-bg-alt);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.no-image {
  font-size: 1.5rem;
  opacity: 0.5;
}

.item-details h3 {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-primary);
  margin-bottom: var(--space-xs);
}

.item-price {
  font-size: 0.875rem;
  color: var(--color-muted);
}

.item-quantity {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.item-quantity button {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-primary);
  font-size: 1.125rem;
  cursor: pointer;
  transition: all var(--transition-base);
  display: flex;
  align-items: center;
  justify-content: center;
}

.item-quantity button:hover:not(:disabled) {
  background: var(--color-bg-alt);
  border-color: var(--color-accent);
}

.item-quantity button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.item-quantity span {
  font-weight: 600;
  color: var(--color-primary);
  min-width: 24px;
  text-align: center;
}

.item-total {
  font-weight: 600;
  color: var(--color-primary);
  font-size: 1.125rem;
  min-width: 80px;
  text-align: right;
}

.remove-btn {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  border: none;
  background: transparent;
  color: var(--color-muted);
  cursor: pointer;
  transition: all var(--transition-base);
  display: flex;
  align-items: center;
  justify-content: center;
}

.remove-btn:hover {
  background: var(--color-error-bg);
  color: var(--color-error);
}

.carrito-summary {
  background: var(--color-surface);
  padding: var(--space-xl);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  height: fit-content;
  position: sticky;
  top: calc(var(--header-height) + var(--space-xl));
}

.carrito-summary h3 {
  font-family: var(--font-display);
  font-size: 1.5rem;
  color: var(--color-primary);
  margin-bottom: var(--space-lg);
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: var(--space-sm) 0;
  color: var(--color-secondary);
  font-size: 0.9375rem;
  border-bottom: 1px solid var(--color-bg-alt);
}

.summary-total {
  display: flex;
  justify-content: space-between;
  padding: var(--space-md) 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-primary);
}

.checkout-btn {
  width: 100%;
  padding: var(--space-md);
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-slow);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  margin-top: var(--space-md);
}

.checkout-btn:hover:not(:disabled) {
  background: var(--color-secondary);
  transform: translateY(-2px);
}

.checkout-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.clear-btn {
  width: 100%;
  padding: var(--space-sm);
  background: transparent;
  border: none;
  color: var(--color-muted);
  font-size: 0.875rem;
  cursor: pointer;
  margin-top: var(--space-md);
  transition: color var(--transition-base);
}

.clear-btn:hover {
  color: var(--color-error);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
