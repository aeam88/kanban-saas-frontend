<script setup lang="ts">
import { useAuthStore } from '~/stores/authStore';
import { Mail, Lock, LogIn, ArrowRight, LayoutDashboard, KeyRound } from 'lucide-vue-next';

const auth = useAuthStore();
const email = ref('');
const password = ref('');
const isLoading = ref(false);
const error = ref('');

async function handleLogin() {
  isLoading.value = true;
  error.value = '';
  try {
    await auth.login({ email: email.value, password: password.value });
    navigateTo('/workspaces');
  } catch (e) {
    error.value = 'Invalid credentials. Please try again.';
  } finally {
    isLoading.value = false;
  }
}

function fillDemo() {
  email.value = 'admin@test.com';
  password.value = 'password';
}

definePageMeta({
  layout: false
});
</script>

<template>
  <div class="min-h-screen flex bg-base-100">
    <div class="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 relative z-10">
      <div class="w-full max-w-md">
        <div class="flex flex-col items-center lg:items-start gap-4 mb-8">
          <div class="p-4 mb-2 lg:mb-0"></div>
          <div class="text-center lg:text-left">
            <h1 class="text-3xl font-black tracking-tight">Welcome back</h1>
            <p class="text-base-content/60 text-sm mt-1 inline-flex items-center gap-1.5">
              Sign in to manage your Kanban boards
              <span class="tooltip tooltip-right" data-tip="Demo: admin@test.com / password">
                <button
                  type="button"
                  class="btn btn-ghost btn-xs btn-circle text-base-content/30 hover:text-base-content/60 p-0"
                  aria-label="Demo credentials"
                  @click="fillDemo"
                >
                  <KeyRound :size="13" />
                </button>
              </span>
            </p>
          </div>
        </div>

        <BaseAlert v-if="error" type="error" class="mb-6">
          {{ error }}
        </BaseAlert>

        <form @submit.prevent="handleLogin" class="space-y-6">
          <div class="form-control">
            <label class="label mb-2">
              <span class="label-text font-semibold">Email Address</span>
            </label>
            <div class="relative group">
              
              <input 
                v-model="email"
                type="email" 
                placeholder="you@example.com" 
                class="input input-bordered w-full pl-6 bg-base-200 border-base-300 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all" 
                required 
              />
            </div>
          </div>

          <div class="form-control">
            <label class="label flex justify-between mb-2">
              <span class="label-text font-semibold">Password</span>
            </label>
            <div class="relative group">
              
              <input 
                v-model="password"
                type="password" 
                placeholder="••••••••" 
                class="input input-bordered w-full pl-6 bg-base-200 border-base-300 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all" 
                required 
              />
            </div>
          </div>
          <button 
            type="submit" 
            class="btn btn-primary w-full gap-2 shadow-lg shadow-primary/20 h-12"
            :disabled="isLoading"
          >
            <span v-if="isLoading" class="loading loading-spinner"></span>
            <span v-else class="flex items-center gap-2 font-bold">
              Continue <ArrowRight :size="18" />
            </span>
          </button>
        </form>

        <p class="text-center lg:text-left mt-8 text-sm text-base-content/60">
          Don't have an account? 
          <NuxtLink to="/register" class="link link-primary font-bold no-underline hover:underline">Create account</NuxtLink>
        </p>
      </div>
    </div>
    <div class="hidden lg:flex flex-1 bg-neutral text-neutral-content items-center justify-center p-12 relative overflow-hidden">
      <div class="relative z-10 max-w-xl text-center">
        <div class="inline-flex items-center justify-center p-4 bg-primary/20 rounded-full mb-6">
          <div class="bg-primary text-primary-content p-4 rounded-full shadow-lg shadow-primary/30">
            <LayoutDashboard :size="48" />
          </div>
        </div>
        <h2 class="text-4xl font-black tracking-tight mb-4">
          Manage your projects faster
        </h2>
        <p class="text-lg text-neutral-content/70 mb-10 max-w-md mx-auto">
          Stay organized, focused, and on track with our powerful Kanban boards designed for modern teams.
        </p>
        
        <div class="bg-base-100 text-base-content rounded-2xl shadow-2xl p-6 text-left border-none mx-auto max-w-sm relative transform hover:-translate-y-2 transition-transform duration-300">
           <div class="flex items-center gap-4 mb-4">
             <div class="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center shadow-inner">
               <span class="text-primary font-bold text-lg">JD</span>
             </div>
             <div>
               <p class="font-bold">Design System Updates</p>
               <p class="text-sm text-base-content/60">In Progress • Due Tomorrow</p>
             </div>
           </div>
           <div class="h-2.5 w-full bg-base-200 rounded-full overflow-hidden">
             <div class="h-full bg-primary w-2/3 rounded-full"></div>
           </div>
           <div class="mt-4 flex justify-between text-xs font-semibold text-base-content/50">
             <span>Tasks: 8/12</span>
             <span>66%</span>
           </div>
        </div>
      </div>
      <div class="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-primary/10 blur-3xl"></div>
      <div class="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-primary/20 blur-3xl"></div>
    </div>
  </div>
</template>
