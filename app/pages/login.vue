<script setup lang="ts">
import { useAuthStore } from '~/stores/authStore';
import { Mail, Lock, LogIn, ArrowRight } from 'lucide-vue-next';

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

definePageMeta({
  layout: false
});
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-base-200 p-4 relative overflow-hidden">
    <div class="card w-full max-w-md bg-base-100 shadow-2xl border border-base-300 relative z-10">
      <div class="card-body p-8 sm:p-12">
        <div class="flex flex-col items-center gap-4 mb-8">
          <div class="bg-primary p-4 rounded-2xl text-primary-content shadow-lg shadow-primary/20 scale-110">
            <LogIn :size="32" />
          </div>
          <div class="text-center">
            <h1 class="text-3xl font-black tracking-tight">Welcome back</h1>
            <p class="text-base-content/60 text-sm mt-1">Sign in to manage your Kanban boards</p>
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
              <Mail class="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 transition-colors group-focus-within:text-primary" :size="18" />
              <input 
                v-model="email"
                type="email" 
                placeholder="you@example.com" 
                class="input input-bordered w-full pl-4 bg-base-200 border-base-300 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all" 
                required 
              />
            </div>
          </div>

          <div class="form-control">
            <label class="label flex justify-between mb-2">
              <span class="label-text font-semibold">Password</span>
              <a href="#" class="label-text-alt link link-primary no-underline hover:underline">Forgot?</a>
            </label>
            <div class="relative group">
              <Lock class="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 transition-colors group-focus-within:text-primary" :size="18" />
              <input 
                v-model="password"
                type="password" 
                placeholder="••••••••" 
                class="input input-bordered w-full pl-4 bg-base-200 border-base-300 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all" 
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

        <!-- <div class="divider my-8 text-xs text-base-content/30 uppercase tracking-widest font-bold">Or connect with</div>

        <div class="grid grid-cols-2 gap-4">
          <button class="btn btn-outline border-base-300 hover:bg-base-200 hover:text-base-content gap-2 normal-case font-semibold">
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" class="w-4 h-4" />
            Google
          </button>
          <button class="btn btn-outline border-base-300 hover:bg-base-200 hover:text-base-content gap-2 normal-case font-semibold">
            <img src="https://www.svgrepo.com/show/475647/github-color.svg" class="w-4 h-4" />
            GitHub
          </button>
        </div> -->

        <p class="text-center mt-8 text-sm text-base-content/60">
          Don't have an account? 
          <a href="#" class="link link-primary font-bold no-underline hover:underline">Create account</a>
        </p>
      </div>
    </div>
  </div>
</template>
