import { useConfirmStore } from '~/stores/confirmStore';

export const useConfirm = () => {
  const store = useConfirmStore();
  
  return {
    confirm: store.confirm
  };
};
