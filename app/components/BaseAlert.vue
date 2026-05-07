<script setup lang="ts">
import { CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-vue-next';

interface Props {
  type?: 'info' | 'success' | 'warning' | 'error';
  message?: string;
  class?: string;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'info',
  message: '',
  class: '',
});

const getIcon = computed(() => {
  switch (props.type) {
    case 'success': return CheckCircle2;
    case 'error': return AlertCircle;
    case 'warning': return AlertTriangle;
    default: return Info;
  }
});

const getAlertClass = computed(() => {
  switch (props.type) {
    case 'success': return 'alert-success bg-success/10 border-success/20 text-success';
    case 'error': return 'alert-error bg-error/10 border-error/20 text-error';
    case 'warning': return 'alert-warning bg-warning/10 border-warning/20 text-warning';
    default: return 'alert-info bg-info/10 border-info/20 text-info';
  }
});
</script>

<template>
  <div :class="['alert py-3 rounded-2xl border flex gap-3', getAlertClass, props.class]">
    <component :is="getIcon" :size="18" class="shrink-0" />
    <div class="flex-1 text-sm font-medium">
      <slot>{{ props.message }}</slot>
    </div>
  </div>
</template>
