<template>
  <div class="catalogo-page">
    <AppHeader />

    <main class="page-content">
      <section class="hero">
        <h2>Descubre</h2>
        <p>Explora nuestra colección exclusiva</p>
      </section>

      <section class="filters">
        <div class="search-box">
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="Buscar productos..."
            @input="handleSearch"
            aria-label="Buscar productos"
          />
        </div>
        <div class="categories">
          <button 
            class="category-btn" 
            :class="{ active: !selectedCategory }"
            @click="selectedCategory = null; fetchProductos()"
          >
            Todos
          </button>
          <button 
            v-for="cat in productosStore.categorias" 
            :key="cat.id"
            class="category-btn"
            :class="{ active: selectedCategory === cat.id }"
            @click="selectedCategory = cat.id"
          >
            {{ cat.nombre }}
          </button>
        </div>
      </section>

      <LoadingSpinner v-if="productosStore.isLoading" text="Cargando productos..." />

      <div v-else-if="productosStore.productos.length === 0" class="empty">
        <p>No se encontraron productos</p>
      </div>

      <div v-else class="products-grid">
        <ProductCard 
          v-for="(producto, index) in productosStore.productos" 
          :key="producto.id"
          :product="producto"
          :loading="carritoStore.isLoading"
          :delay="index * 50"
          @add="agregarAlCarrito"
        />
      </div>

      <Toast ref="toast" />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useProductosStore } from '../stores/productos';
import { useCarritoStore } from '../stores/carrito';
import AppHeader from '../components/AppHeader.vue';
import ProductCard from '../components/ProductCard.vue';
import LoadingSpinner from '../components/LoadingSpinner.vue';
import Toast from '../components/Toast.vue';

const productosStore = useProductosStore();
const carritoStore = useCarritoStore();

const searchQuery = ref('');
const selectedCategory = ref(null);
const toast = ref(null);

watch(selectedCategory, (newCategoryId) => {
  productosStore.fetchProductos({ 
    search: searchQuery.value || undefined,
    categoriaId: newCategoryId || undefined
  });
});

function handleSearch() {
  productosStore.fetchProductos({ 
    search: searchQuery.value || undefined,
    categoriaId: selectedCategory.value || undefined
  });
}

async function agregarAlCarrito(productoId) {
  const producto = productosStore.productos.find(p => p.id === productoId);
  const result = await carritoStore.agregarProducto(
    productoId, 
    1, 
    producto?.precio || 0,
    producto?.nombre || '',
    producto?.imagenes?.[0] || ''
  );
  if (result.success) {
    toast.value?.show('Producto agregado al carrito', 'success');
  } else {
    toast.value?.show('Error al agregar producto', 'error');
  }
}

onMounted(async () => {
  await Promise.all([
    productosStore.fetchProductos(),
    productosStore.fetchCategorias(),
    carritoStore.initCarrito(),
  ]);
});
</script>

<style scoped>
.catalogo-page {
  min-height: 100vh;
  background: var(--color-bg);
}

.hero {
  text-align: center;
  margin-bottom: var(--space-2xl);
  animation: fadeIn 0.6s ease-out;
}

.hero h2 {
  font-family: var(--font-display);
  font-size: 3rem;
  font-weight: 400;
  color: var(--color-primary);
  margin-bottom: var(--space-sm);
}

.hero p {
  font-size: 1rem;
  color: var(--color-muted);
}

.filters {
  margin-bottom: var(--space-xl);
}

.search-box {
  margin-bottom: var(--space-lg);
}

.search-box input {
  width: 100%;
  max-width: 400px;
  padding: 0.875rem 1.25rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  font-size: 0.9375rem;
  font-family: var(--font-body);
  background: var(--color-surface);
  transition: all var(--transition-base);
}

.search-box input:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px rgba(157, 125, 115, 0.1);
}

.categories {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.category-btn {
  padding: 0.625rem 1.25rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  font-size: 0.875rem;
  font-family: var(--font-body);
  color: var(--color-secondary);
  cursor: pointer;
  transition: all var(--transition-base);
}

.category-btn:hover {
  border-color: var(--color-accent);
  color: var(--color-primary);
}

.category-btn.active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: white;
}

.empty {
  text-align: center;
  padding: var(--space-2xl);
  color: var(--color-muted);
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--space-xl);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
