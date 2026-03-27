<template>
  <article class="product-card" :style="{ animationDelay: `${delay}ms` }">
    <div class="product-image">
      <img 
        v-if="product.imagenes?.length" 
        :src="product.imagenes[0]" 
        :alt="product.nombre"
        loading="lazy"
      />
      <div v-else class="no-image">
        <span>📦</span>
      </div>
    </div>
    
    <div class="product-info">
      <h3 class="product-name">{{ product.nombre }}</h3>
      <p class="product-description">{{ product.descripcion }}</p>
      <div class="product-footer">
        <span class="product-price">${{ formatPrice(product.precio) }}</span>
        <button 
          class="add-btn"
          @click="$emit('add', product.id)"
          :disabled="loading"
          aria-label="Agregar al carrito"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>
      </div>
    </div>
  </article>
</template>

<script setup>
defineProps({
  product: {
    type: Object,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  delay: {
    type: Number,
    default: 0
  }
});

defineEmits(['add']);

function formatPrice(value) {
  if (!value) return '0.00';
  return Number(value).toFixed(2);
}
</script>

<style scoped>
.product-card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-md);
  transition: all var(--transition-slow);
  animation: slideUp 0.5s ease-out backwards;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.product-image {
  aspect-ratio: 1;
  background: var(--color-bg-alt);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--transition-slow);
}

.product-card:hover .product-image img {
  transform: scale(1.05);
}

.no-image {
  font-size: 3rem;
  opacity: 0.5;
}

.product-info {
  padding: var(--space-lg);
}

.product-name {
  font-family: var(--font-display);
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-primary);
  margin-bottom: var(--space-sm);
}

.product-description {
  font-size: 0.8125rem;
  color: var(--color-muted);
  margin-bottom: var(--space-md);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.product-price {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-primary);
}

.add-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--color-accent);
  color: white;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  transition: all var(--transition-base);
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-btn:hover:not(:disabled) {
  background: var(--color-primary);
  transform: scale(1.1);
}

.add-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
