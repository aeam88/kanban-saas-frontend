<script setup lang="ts">
import { useToastStore } from '~/stores/toastStore';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-vue-next';

const toastStore = useToastStore();

const getIcon = (type: string) => {
  switch (type) {
    case 'success': return CheckCircle2;
    case 'error': return AlertCircle;
    case 'warning': return AlertTriangle;
    default: return Info;
  }
};

const getAlertClass = (type: string) => {
  switch (type) {
    case 'success': return 'alert-success';
    case 'error': return 'alert-error';
    case 'warning': return 'alert-warning';
    default: return 'alert-info';
  }
};
</script>

<template>
  <div class="toast toast-end toast-bottom z-[100] p-4 gap-2">
    <TransitionGroup 
      name="toast" 
      tag="div" 
      class="flex flex-col gap-2 items-end"
    >
      <div 
        v-for="toast in toastStore.toasts" 
        :key="toast.id"
        class="alert shadow-lg border-none min-w-[300px] flex justify-between items-start"
        :class="[getAlertClass(toast.type)]"
      >
        <div class="flex gap-3">
          <component :is="getIcon(toast.type)" :size="20" class="shrink-0 mt-0.5" />
          <div class="flex flex-col">
            <span class="text-sm font-semibold">{{ toast.message }}</span>
          </div>
        </div>
        <button 
          @click="toastStore.remove(toast.id)" 
          class="btn btn-ghost btn-xs btn-circle hover:bg-black/10"
        >
          <X :size="14" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(30px) scale(0.9);
}

.toast-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
</style>
