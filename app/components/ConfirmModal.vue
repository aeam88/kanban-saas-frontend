<script setup lang="ts">
import { useConfirmStore } from '~/stores/confirmStore';
import { AlertTriangle, Info, AlertCircle, X } from 'lucide-vue-next';

const store = useConfirmStore();

const getIcon = computed(() => {
  switch (store.options.type) {
    case 'danger': return AlertCircle;
    case 'warning': return AlertTriangle;
    default: return Info;
  }
});

const getIconClass = computed(() => {
  switch (store.options.type) {
    case 'danger': return 'bg-error/10 text-error';
    case 'warning': return 'bg-warning/10 text-warning';
    default: return 'bg-primary/10 text-primary';
  }
});

const getButtonClass = computed(() => {
  switch (store.options.type) {
    case 'danger': return 'btn-error';
    case 'warning': return 'btn-warning';
    default: return 'btn-primary';
  }
});
</script>

<template>
  <div v-if="store.isOpen" class="modal modal-open">
    <div class="modal-box max-w-sm p-0 bg-base-100 border border-base-300 shadow-2xl rounded-3xl overflow-hidden">
      <div class="p-6 text-center space-y-4">
        <div :class="['mx-auto w-16 h-16 rounded-2xl flex items-center justify-center transition-transform hover:scale-110', getIconClass]">
          <component :is="getIcon" :size="32" stroke-width="2.5" />
        </div>
        
        <div class="space-y-2">
          <h3 class="text-xl font-black tracking-tight text-base-content">{{ store.options.title }}</h3>
          <p class="text-sm text-base-content/60 font-medium leading-relaxed px-4">
            {{ store.options.message }}
          </p>
        </div>

        <div class="grid grid-cols-2 gap-3 pt-2">
          <button @click="store.handleCancel" class="btn btn-ghost bg-base-200 hover:bg-base-300 border-none rounded-2xl font-bold">
            {{ store.options.cancelText }}
          </button>
          <button @click="store.handleConfirm" :class="['btn rounded-2xl font-bold shadow-lg shadow-current/10', getButtonClass]">
            {{ store.options.confirmText }}
          </button>
        </div>
      </div>
      
      <button @click="store.handleCancel" class="absolute top-4 right-4 btn btn-ghost btn-xs btn-circle opacity-40 hover:opacity-100">
        <X :size="16" />
      </button>
    </div>
    <div class="modal-backdrop bg-base-content/20 backdrop-blur-md" @click="store.handleCancel"></div>
  </div>
</template>
