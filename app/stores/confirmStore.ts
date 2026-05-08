import { defineStore } from 'pinia';

interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'primary' | 'danger' | 'warning';
}

export const useConfirmStore = defineStore('confirm', () => {
  const isOpen = ref(false);
  const options = ref<ConfirmOptions>({
    title: 'Confirm Action',
    message: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    type: 'primary'
  });

  let resolveCallback: ((value: boolean) => void) | null = null;

  const confirm = (opts: ConfirmOptions | string) => {
    if (typeof opts === 'string') {
      options.value = {
        title: 'Confirm Action',
        message: opts,
        confirmText: 'Confirm',
        cancelText: 'Cancel',
        type: 'primary'
      };
    } else {
      options.value = {
        title: opts.title || 'Confirm Action',
        message: opts.message,
        confirmText: opts.confirmText || 'Confirm',
        cancelText: opts.cancelText || 'Cancel',
        type: opts.type || 'primary'
      };
    }

    isOpen.value = true;

    return new Promise<boolean>((resolve) => {
      resolveCallback = resolve;
    });
  };

  const handleConfirm = () => {
    isOpen.value = false;
    if (resolveCallback) resolveCallback(true);
  };

  const handleCancel = () => {
    isOpen.value = false;
    if (resolveCallback) resolveCallback(false);
  };

  return {
    isOpen,
    options,
    confirm,
    handleConfirm,
    handleCancel
  };
});
