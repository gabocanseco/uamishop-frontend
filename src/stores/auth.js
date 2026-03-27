import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null);
  const token = ref(localStorage.getItem('token') || null);
  const isLoading = ref(false);

  const isAuthenticated = computed(() => !!token.value && !!user.value);

  async function login(email, password) {
    isLoading.value = true;
    try {
      const mockUsers = [
        { id: '1', email: 'admin@uami.com', password: 'admin123', name: 'Admin User', role: 'admin' },
        { id: '2', email: 'user@uami.com', password: 'user123', name: 'Regular User', role: 'user' },
      ];

      const foundUser = mockUsers.find(u => u.email === email && u.password === password);
      
      if (foundUser) {
        const mockToken = btoa(JSON.stringify({ userId: foundUser.id, email: foundUser.email }));
        token.value = mockToken;
        user.value = { id: foundUser.id, email: foundUser.email, name: foundUser.name, role: foundUser.role };
        localStorage.setItem('token', mockToken);
        localStorage.setItem('user', JSON.stringify(user.value));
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

  async function register(name, email, password) {
    isLoading.value = true;
    try {
      const mockToken = btoa(JSON.stringify({ userId: Date.now().toString(), email }));
      token.value = mockToken;
      user.value = { id: Date.now().toString(), email, name, role: 'user' };
      localStorage.setItem('token', mockToken);
      localStorage.setItem('user', JSON.stringify(user.value));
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
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  function initAuth() {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      token.value = savedToken;
      user.value = JSON.parse(savedUser);
    }
  }

  return {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    initAuth,
  };
});
