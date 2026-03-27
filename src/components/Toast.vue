<template>
  <Teleport to="body">
    <Transition name="toast">
      <div v-if="visible" class="toast" :class="type">
        <span class="toast-icon">
          {{ icon }}
        </span>
        <span class="toast-message">{{ message }}</span>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  message: { type: String, default: '' },
  type: { 
    type: String, 
    default: 'success',
    validator: (v) => ['success', 'error', 'info'].includes(v) 
  },
  duration: { type: Number, default: 3000 }
});

const visible = ref(false);

const icons = {
  success: '✓',
  error: '✕',
  info: 'ℹ'
};

const icon = icons[props.type];

defineExpose({ show });

function show(msg, type = 'success', duration = 3000) {
  visible.value = true;
  setTimeout(() => {
    visible.value = false;
  }, duration);
}
</script>

<style scoped>
.toast {
  position: fixed;
  bottom: var(--space-xl);
  left: 50%;
  transform: translateX(-50%);
  padding: var(--space-md) var(--space-xl);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: 0.9375rem;
  font-weight: 500;
  z-index: 1000;
  box-shadow: var(--shadow-xl);
}

.toast.success {
  background: var(--color-success);
  color: white;
}

.toast.error {
  background: var(--color-error);
  color: white;
}

.toast.info {
  background: var(--color-primary);
  color: white;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(20px);
}
</style>
