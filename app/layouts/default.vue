<script setup lang="ts">
import { useAuthStore } from '~/stores/authStore';
import { LayoutDashboard, FolderKanban, LogOut, User, Settings } from 'lucide-vue-next';

const auth = useAuthStore();

onMounted(() => {
  if (auth.isAuthenticated && !auth.user) {
    auth.fetchUser();
  }
});
</script>

<template>
  <div class="min-h-screen bg-base-200 font-sans">
    <div class="navbar bg-base-100 shadow-sm px-4 lg:px-8 border-b border-base-300 sticky top-0 z-50">
      <div class="flex-1">
        <NuxtLink to="/" class="flex items-center gap-2 group">
          <div class="bg-primary p-2 rounded-xl text-primary-content transition-transform group-hover:scale-110">
            <FolderKanban :size="24" />
          </div>
          <span class="text-xl font-bold tracking-tight">Kanban<span class="text-primary">SaaS</span></span>
        </NuxtLink>
      </div>

      <div class="flex-none gap-4">
        <ClientOnly>
          <div v-if="auth.isAuthenticated" class="flex items-center gap-4">
            <NuxtLink to="/workspaces" class="btn btn-ghost btn-sm gap-2">
              <LayoutDashboard :size="18" />
              Workspaces
            </NuxtLink>

            <div class="dropdown dropdown-end">
              <label tabindex="0" class="btn btn-ghost btn-circle avatar online">
                <div class="w-10 rounded-full border-2 border-primary/20 p-0.5">
                  <img :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=${auth.user?.name || 'user'}`" />
                </div>
              </label>
              <ul tabindex="0" class="mt-3 z-[1] p-2 shadow-xl menu menu-sm dropdown-content bg-base-100 rounded-box w-52 border border-base-300">
                <li class="menu-title opacity-50">Account</li>
                <li><NuxtLink to="/profile"><User :size="16" /> Profile</NuxtLink></li>
                <li><a><Settings :size="16" /> Settings</a></li>
                <div class="divider my-1"></div>
                <li><a @click="auth.logout" class="text-error"><LogOut :size="16" /> Logout</a></li>
              </ul>
            </div>
          </div>
          <div v-else>
            <NuxtLink to="/login" class="btn btn-primary btn-sm">Login</NuxtLink>
          </div>
        </ClientOnly>
      </div>
    </div>
    <main class="max-w-7xl mx-auto p-4 lg:p-8">
      <slot />
    </main>
    <ToastContainer />
    <ConfirmModal />
  </div>
</template>

<style>
.page-enter-active,
.page-leave-active {
  transition: all 0.2s;
}
.page-enter-from,
.page-leave-to {
  opacity: 0;
  filter: blur(1rem);
}
</style>
