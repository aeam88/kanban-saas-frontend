import { defineStore } from 'pinia';

export type ToastType = 'info' | 'success' | 'warning' | 'error';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

export const useToastStore = defineStore('toast', () => {
  const toasts = ref<Toast[]>([]);

  function add(message: string, type: ToastType = 'info', duration: number = 5000) {
    const id = Math.random().toString(36).substring(2, 9);
    toasts.value.push({ id, message, type, duration });

    if (duration > 0) {
      setTimeout(() => {
        remove(id);
      }, duration);
    }
  }

  function remove(id: string) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  const success = (msg: string, duration?: number) => add(msg, 'success', duration);
  const error = (msg: string, duration?: number) => add(msg, 'error', duration);
  const warn = (msg: string, duration?: number) => add(msg, 'warning', duration);
  const info = (msg: string, duration?: number) => add(msg, 'info', duration);

  return {
    toasts,
    add,
    remove,
    success,
    error,
    warn,
    info,
  };
});
