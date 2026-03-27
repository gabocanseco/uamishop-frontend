<template>
  <div class="loading-spinner" :class="size">
    <div class="spinner"></div>
    <p v-if="text" class="spinner-text">{{ text }}</p>
  </div>
</template>

<script setup>
defineProps({
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['sm', 'md', 'lg'].includes(v)
  },
  text: {
    type: String,
    default: ''
  }
});
</script>

<style scoped>
.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-xl);
  color: var(--color-muted);
}

.spinner {
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.sm .spinner {
  width: 24px;
  height: 24px;
  border: 2px solid var(--color-border);
  border-top-color: var(--color-accent);
}

.md .spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-accent);
}

.lg .spinner {
  width: 56px;
  height: 56px;
  border: 4px solid var(--color-border);
  border-top-color: var(--color-accent);
}

.spinner-text {
  margin-top: var(--space-md);
  font-size: 0.9375rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
