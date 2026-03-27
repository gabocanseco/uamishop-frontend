import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const routes = [
  {
    path: '/',
    redirect: '/login',
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/RegisterView.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/catalogo',
    name: 'Catalogo',
    component: () => import('../views/CatalogoView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/carrito',
    name: 'Carrito',
    component: () => import('../views/CarritoView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/ordenes',
    name: 'Ordenes',
    component: () => import('../views/OrdenesView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/ordenes/:id',
    name: 'OrdenDetalle',
    component: () => import('../views/OrdenDetalleView.vue'),
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  authStore.initAuth();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login');
  } else if ((to.path === '/login' || to.path === '/register') && authStore.isAuthenticated) {
    next('/catalogo');
  } else {
    next();
  }
});

export default router;
