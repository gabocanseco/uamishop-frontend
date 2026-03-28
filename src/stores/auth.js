import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { ventasAPI } from '@/api/ventas';

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null);
  const token = ref(localStorage.getItem('token') || null);
  const isLoading = ref(false);
  const carritoId = ref(localStorage.getItem('carritoId') || null);

  const isAuthenticated = computed(() => !!token.value && !!user.value);

  async function login(email, password) {
    isLoading.value = true;
    try {
      const mockUsers = [
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          email: 'admin@uami.com',
          password: 'admin123',
          name: 'Admin User',
          role: 'admin',
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          email: 'user@uami.com',
          password: 'user123',
          name: 'Regular User',
          role: 'user',
        },
      ];

      const foundUser = mockUsers.find(
        (u) => u.email === email && u.password === password,
      );

      if (foundUser) {
        const mockToken = btoa(
          JSON.stringify({ userId: foundUser.id, email: foundUser.email }),
        );
        token.value = mockToken;
        user.value = {
          id: foundUser.id,
          email: foundUser.email,
          name: foundUser.name,
          role: foundUser.role,
        };
        localStorage.setItem('token', mockToken);
        localStorage.setItem('user', JSON.stringify(user.value));

        await initCarritoBackend(foundUser.id);

        return { success: true };
      } else {
        return { success: false, error: 'Credenciales inválidas' };
      }
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      isLoading.value = false;
    }
  }

  async function initCarritoBackend(clienteId) {
    try {
      const storedCarritoId = localStorage.getItem('carritoId');

      if (storedCarritoId) {
        const response = await ventasAPI.getCarrito(storedCarritoId);
        if (response.data) {
          carritoId.value = storedCarritoId;
          return storedCarritoId;
        }
      }

      const response = await ventasAPI.createCarrito(clienteId);
      if (response.data?.id) {
        carritoId.value = response.data.id;
        localStorage.setItem('carritoId', response.data.id);
        return response.data.id;
      }
    } catch (error) {
      console.error('Error initializing carrito:', error);
    }
    return null;
  }

  async function register(name, email, password) {
    isLoading.value = true;
    try {
      const newUserId = generateUUID();
      const mockToken = btoa(JSON.stringify({ userId: newUserId, email }));
      token.value = mockToken;
      user.value = { id: newUserId, email, name, role: 'user' };
      localStorage.setItem('token', mockToken);
      localStorage.setItem('user', JSON.stringify(user.value));

      await initCarritoBackend(user.value.id);

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      isLoading.value = false;
    }
  }

  function logout() {
    token.value = null;
    user.value = null;
    carritoId.value = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('carritoId');
  }

  function initAuth() {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    const savedCarritoId = localStorage.getItem('carritoId');
    if (savedToken && savedUser) {
      token.value = savedToken;
      user.value = JSON.parse(savedUser);
      carritoId.value = savedCarritoId;
    }
  }

  function getCarritoId() {
    return carritoId.value;
  }

  return {
    user,
    token,
    isLoading,
    isAuthenticated,
    carritoId,
    login,
    register,
    logout,
    initAuth,
    initCarritoBackend,
    getCarritoId,
  };
});
