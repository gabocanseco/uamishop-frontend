<template>
  <header class="app-header">
    <div class="header-content">
      <router-link to="/catalogo" class="brand">
        <h1 class="brand-title">UAMI</h1>
        <span class="brand-subtitle">Shop</span>
      </router-link>
      
      <nav class="nav">
        <router-link 
          v-for="item in navItems" 
          :key="item.to"
          :to="item.to"
          class="nav-link"
          :class="{ active: isActive(item.to) }"
        >
          {{ item.label }}
          <span 
            v-if="item.showBadge && carritoStore.totalItems > 0" 
            class="cart-badge"
          >
            {{ carritoStore.totalItems }}
          </span>
        </router-link>
      </nav>

      <div class="user-menu">
        <span class="user-name">{{ authStore.user?.name }}</span>
        <button @click="handleLogout" class="logout-btn">
          Cerrar Sesión
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useCarritoStore } from '../stores/carrito';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const carritoStore = useCarritoStore();

const navItems = computed(() => [
  { to: '/catalogo', label: 'Catálogo', showBadge: false },
  { to: '/carrito', label: 'Carrito', showBadge: true },
  { to: '/ordenes', label: 'Mis Órdenes', showBadge: false },
]);

function isActive(path) {
  return route.path === path || route.path.startsWith(path + '/');
}

function handleLogout() {
  authStore.logout();
  router.push('/login');
}
</script>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(253, 248, 246, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--color-border);
  height: var(--header-height);
}

.header-content {
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 0 var(--space-xl);
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-xl);
}

.brand {
  display: flex;
  align-items: baseline;
  gap: var(--space-sm);
  text-decoration: none;
}

.brand-title {
  font-family: var(--font-display);
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--color-primary);
  letter-spacing: 0.1em;
  line-height: 1;
}

.brand-subtitle {
  font-size: 0.875rem;
  color: var(--color-muted);
  letter-spacing: 0.3em;
  text-transform: uppercase;
}

.nav {
  display: flex;
  gap: var(--space-xl);
}

.nav-link {
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--color-secondary);
  text-decoration: none;
  padding: var(--space-sm) 0;
  position: relative;
  transition: color var(--transition-base);
  display: flex;
  align-items: center;
  gap: var(--space-xs);
}

.nav-link:hover,
.nav-link.active {
  color: var(--color-primary);
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--color-accent);
}

.cart-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  background: var(--color-accent);
  color: white;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: var(--radius-full);
}

.user-menu {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.user-name {
  font-size: 0.875rem;
  color: var(--color-secondary);
}

.logout-btn {
  padding: var(--space-sm) var(--space-md);
  background: transparent;
  border: 1px solid var(--color-muted-light);
  border-radius: var(--radius-sm);
  font-size: 0.8125rem;
  color: var(--color-secondary);
  cursor: pointer;
  transition: all var(--transition-base);
}

.logout-btn:hover {
  background: var(--color-primary);
  color: white;
  border-color: var(--color-primary);
}
</style>
