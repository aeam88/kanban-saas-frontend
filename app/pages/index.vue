<script setup lang="ts">
import { useAuthStore } from '~/stores/authStore';

const auth = useAuthStore();

onMounted(() => {
  if (auth.isAuthenticated) {
    navigateTo('/workspaces');
  } else {
    navigateTo('/login');
  }
});
</script>

<template>
  <div class="flex items-center justify-center min-h-[60vh]">
    <span class="loading loading-spinner loading-lg text-primary"></span>
  </div>
</template>